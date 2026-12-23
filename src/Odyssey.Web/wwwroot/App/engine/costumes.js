import { createCanvas } from './canvas.js';
import { rect } from './paint.js';

//a costume provides animation frames for an actor: frame(animation, dir, time) where animation is 'idle', 'walk' or 'talk',
//or 'sit-idle' and 'sit-talk' for an actor who sits. An actor in a pose has its name before the action: 'phone-idle', 'sit-phone-talk'.
//definition { sheet: 'actors/hero.png', frameWidth, frameHeight, animations } uses a sprite sheet,
//anything else draws a placeholder figure in the given colors.
export async function createCostume(definition, assets) {
	if (definition?.sheet)
		return new SheetCostume(await assets.image(definition.sheet), definition);

	return new PlaceholderCostume(definition?.colors, definition?.poses, definition?.hat);
}

//sprite sheet laid out in a grid of equally sized frames, numbered left to right and top to bottom.
//animations are keyed 'walk-E', 'idle-S' etc.; west falls back to mirrored east.
export class SheetCostume {
	constructor(picture, definition) {
		this.picture = picture;
		this.width = definition.frameWidth;
		this.height = definition.frameHeight;
		this.anchorX = definition.anchorX ?? this.width / 2;
		this.anchorY = definition.anchorY ?? this.height;
		this.animations = definition.animations ?? {};
		this.columns = Math.max(1, Math.floor(picture.width / this.width));
		this.resolution = picture.source.width / picture.width;
	}

	frame(animation, dir, time) {
		let sequence = this.animations[`${animation}-${dir}`], flip = false;
		if (!sequence && dir === 'W') {
			sequence = this.animations[`${animation}-E`];
			flip = !!sequence;
		}

		sequence = sequence ?? this.animations[`${animation}-S`] ?? this.animations[animation] ?? this.animations.idle ?? { frames: [0] };
		const index = sequence.frames[Math.floor(time / 1000 * (sequence.fps ?? 8)) % sequence.frames.length],
			resolution = this.resolution;

		return {
			source: this.picture.source,
			sx: (index % this.columns) * this.width * resolution,
			sy: Math.floor(index / this.columns) * this.height * resolution,
			sw: this.width * resolution,
			sh: this.height * resolution,
			width: this.width,
			height: this.height,
			anchorX: this.anchorX,
			anchorY: this.anchorY,
			flip
		};
	}
}

const placeholderColors = {
	skin: '#e8b080',
	skinShade: '#c08860',
	hair: '#603818',
	shirt: '#d04040',
	shirtShade: '#a02828',
	pants: '#3048a0',
	shoes: '#402818',
	eyes: '#202020',
	mouth: '#802020'
};

const seatDrop = 8,
	poseMargin = 16, //room on both sides of a figure in a pose, for what it reaches out with
	hatRoom = 5, //room above the head of a figure with a hat
	stretch = 6, //how much longer the legs of a standing figure are than the 18 rows the poses count with
	tall = 48 + stretch,
	detail = 2; //the figure is painted this many times its size and drawn shrunk, so it stays sharp when it comes close

//a figure drawn in code, so the game is playable before any art exists; an optional beard color grows a beard down the chest.
//Its head and body take the rows 0-30 of a 16 pixels wide picture and its legs go on from there, longer by the stretch.
//It is painted in the coordinates of those 16x48 pixels at a higher resolution: what is finer than a pixel sits on halves of them,
//and the corners are rounded and the figure shaded afterwards.
//poses are { name: { frames, fps, side, body, paint: (context, index, colors, talking) => {} } }: the figure is drawn without arms and paint adds
//them. It faces the camera, or stands sideways with side, and paint draws the whole of it above the legs with body.
//hat(context, facing, talking, step) paints a hat on the head, which starts at the row 0; facing is 'S', 'N' or 'E',
//and step counts the four frames of a walk, 0 while standing
export class PlaceholderCostume {
	constructor(colors = {}, poses = {}, hat = null) {
		this.colors = { ...placeholderColors, ...colors };
		this.fine = fineColors(this.colors);
		this.poses = poses;
		this.hat = hat;
		this.width = 16;
		this.height = hat ? tall + hatRoom : tall;
		this._frames = new Map();
	}

	frame(animation, dir, time) {
		const count = animation === 'walk' ? 4 : animation.endsWith('talk') ? 2 : 1,
			fps = animation === 'walk' ? 8 : 6,
			index = Math.floor(time / 1000 * fps) % count,
			pose = this.poses[animation.split('-').at(-2)],
			poseIndex = pose ? Math.floor(time / 1000 * (pose.fps ?? 1)) % (pose.frames ?? 1) : 0,
			flip = dir === 'W' && (!pose || !!pose.side),
			facing = pose ? (pose.side ? 'E' : 'S') : flip ? 'E' : dir,
			key = `${animation}-${facing}-${index}-${poseIndex}`;

		let canvas = this._frames.get(key);
		if (!canvas) {
			canvas = this._draw(animation, facing, index, pose, poseIndex);
			this._frames.set(key, canvas);
		}

		return {
			source: canvas,
			sx: 0,
			sy: 0,
			sw: canvas.width,
			sh: canvas.height,
			width: canvas.width / detail,
			height: this.height,
			anchorX: canvas.width / detail / 2,
			anchorY: this.height,
			flip
		};
	}

	_draw(animation, facing, index, pose, poseIndex) {
		const margin = pose ? poseMargin : 0,
			canvas = createCanvas((this.width + margin * 2) * detail, this.height * detail),
			context = canvas.getContext('2d');

		context.scale(detail, detail);
		context.translate(margin, this.height - tall);
		this._paint(context, animation, facing, index, pose, poseIndex);
		model(canvas);
		return canvas;
	}

	_paint(context, animation, facing, index, pose, poseIndex) {
		const c = this.colors,
			f = this.fine,
			side = facing === 'E',
			walking = animation === 'walk',
			sitting = animation.startsWith('sit'),
			talking = animation.endsWith('talk') && index === 1;

		//legs; a sitting figure has its thighs forward and the rest of it lower by the height of the seat
		if (sitting)
			context.translate(0, stretch);

		if (sitting && side) {
			rect(context, 6, 37, 9, 4, c.pants);
			rect(context, 11, 41, 4, 5, c.pants);
			rect(context, 11, 46, 5, 2, c.shoes);
			rect(context, 6, 40.5, 5, 0.5, f.pantsShade);
			rect(context, 11, 47.5, 5, 0.5, f.sole);
		}
		else if (sitting) {
			rect(context, 4, 38, 4, 8, c.pants);
			rect(context, 4, 46, 4, 2, c.shoes);
			rect(context, 8, 38, 4, 8, c.pants);
			rect(context, 8, 46, 4, 2, c.shoes);
			rect(context, 4, 38, 8, 0.5, f.pantsLight);
			rect(context, 7.5, 38.5, 0.5, 7.5, f.pantsShade);
			rect(context, 4, 47.5, 8, 0.5, f.sole);
		}
		else if (side) {
			const stride = walking ? [0, 3, 0, -3][index] : 0,
				shin = 8 + stretch / 2,
				knee = 30 + shin;

			rect(context, 6, 30, 4, shin, c.pants);
			rect(context, 6 - stride, knee, 4, shin, f.pantsShade);
			rect(context, 6 - stride, tall - 2, 6, 2, f.shoesShade);
			rect(context, 6 + stride, knee, 4, shin, c.pants);
			rect(context, 6 + stride, tall - 2, 6, 2, c.shoes);
			rect(context, 6 - stride, tall - 0.5, 6, 0.5, f.sole);
			rect(context, 6 + stride, tall - 0.5, 6, 0.5, f.sole);
		}
		else {
			const lift = walking ? [0, 2, 0, -2][index] : 0,
				leftLift = Math.max(0, lift),
				rightLift = Math.max(0, -lift);

			rect(context, 4, 30, 4, tall - 32 - leftLift, c.pants);
			rect(context, 4, tall - 2 - leftLift, 4, 2, c.shoes);
			rect(context, 8, 30, 4, tall - 32 - rightLift, c.pants);
			rect(context, 8, tall - 2 - rightLift, 4, 2, c.shoes);
			rect(context, 7.5, 31, 0.5, tall - 33 - leftLift, f.pantsShade);
			rect(context, 4, tall - 0.5 - leftLift, 4, 0.5, f.sole);
			rect(context, 8, tall - 0.5 - rightLift, 4, 0.5, f.sole);
		}

		//torso and arms
		context.translate(0, sitting ? seatDrop : 0);
		if (pose?.body) {
			pose.paint(context, poseIndex, c, talking);
			return;
		}

		if (side) {
			const swing = walking ? [0, 2, 0, -2][index] : 0;
			rect(context, 5, 13, 6, 18, c.shirt);
			rect(context, 5, 30.5, 6, 0.5, c.shirtShade);
			if (!pose) {
				rect(context, 7 + swing, 15, 3, 11, c.shirtShade);
				rect(context, 7 + swing, 26, 3, 3, c.skin);
				rect(context, 7 + swing, 25.5, 3, 0.5, f.cuff);
				rect(context, 9.5 + swing, 27, 0.5, 2, c.skinShade);
			}
		}
		else {
			const swing = walking ? [0, 1, 0, -1][index] : 0;
			rect(context, 3, 13, 10, 18, c.shirt);
			rect(context, 3, 30.5, 10, 0.5, c.shirtShade);
			if (facing === 'S')
				rect(context, 7, 13, 2, 0.5, c.skinShade);

			if (!pose) {
				rect(context, 1, 14 + swing, 2, 12, c.shirt);
				rect(context, 1, 26 + swing, 2, 3, c.skin);
				rect(context, 13, 14 - swing, 2, 12, c.shirt);
				rect(context, 13, 26 - swing, 2, 3, c.skin);
				rect(context, 3, 14.5, 0.5, 11.5, c.shirtShade);
				rect(context, 12.5, 14.5, 0.5, 11.5, c.shirtShade);
				rect(context, 1, 25.5 + swing, 2, 0.5, f.cuff);
				rect(context, 13, 25.5 - swing, 2, 0.5, f.cuff);
			}
		}
		rect(context, 7, 12, 2, 1, c.skinShade);

		//head
		if (facing === 'N') {
			rect(context, 4, 1, 8, 11, c.hair);
			rect(context, 5.5, 2, 3, 0.5, f.hairLight);
			rect(context, 3.5, 6, 0.5, 2, c.skin);
			rect(context, 12, 6, 0.5, 2, c.skinShade);
		}
		else if (side) {
			rect(context, 5, 2, 7, 10, c.skin);
			rect(context, 4, 0, 7, 3, c.hair);
			rect(context, 4, 3, 3, 6, c.hair);
			rect(context, 9, 5, 1, 2, c.eyes);
			rect(context, 12, 6, 1, 2, c.skin);
			rect(context, 5.5, 0.5, 3, 0.5, f.hairLight);
			rect(context, 8.5, 4, 2, 0.5, f.brow);
			rect(context, 9, 6.5, 1, 0.5, c.skinShade);
			rect(context, 7, 5.5, 1, 2, c.skinShade);
			rect(context, 7, 6, 0.5, 1, c.skin);
			rect(context, 12, 7.5, 0.5, 0.5, c.skinShade);
			rect(context, 6.5, 11.5, 4.5, 0.5, c.skinShade);
			context.clearRect(11.5, 11, 0.5, 1);
			if (c.beard) {
				rect(context, 7, 8, 5, 4, c.beard);
				rect(context, 8, 12, 4, 7, c.beard);
			}
			rect(context, 10, 9, 2, 1, talking ? c.mouth : c.beard ?? c.skinShade);
			if (!talking && !c.beard)
				rect(context, 10, 9, 2, 0.5, f.lip);
		}
		else {
			rect(context, 4, 2, 8, 10, c.skin);
			rect(context, 4, 0, 8, 3, c.hair);
			rect(context, 4, 3, 1, 4, c.hair);
			rect(context, 11, 3, 1, 4, c.hair);
			rect(context, 6, 6, 1, 2, c.eyes);
			rect(context, 9, 6, 1, 2, c.eyes);
			rect(context, 5.5, 0.5, 3, 0.5, f.hairLight);
			rect(context, 5.5, 5, 2, 0.5, f.brow);
			rect(context, 8.5, 5, 2, 0.5, f.brow);
			rect(context, 6, 7.5, 1, 0.5, c.skinShade);
			rect(context, 9, 7.5, 1, 0.5, c.skinShade);
			rect(context, 8, 7.5, 0.5, 1.5, c.skinShade);
			rect(context, 7.5, 9, 1, 0.5, c.skinShade);
			rect(context, 3.5, 6, 0.5, 2, c.skin);
			rect(context, 12, 6, 0.5, 2, c.skinShade);
			if (c.beard) {
				rect(context, 4, 8, 8, 4, c.beard);
				rect(context, 5, 12, 6, 5, c.beard);
				rect(context, 6, 17, 4, 3, c.beard);
			}
			rect(context, 7, 10, 2, 1, talking ? c.mouth : c.beard ?? c.skinShade);
			if (!talking && !c.beard)
				rect(context, 6.5, 10, 3, 0.5, f.lip);
		}
		this.hat?.(context, facing, talking, walking ? index : 0);
		pose?.paint(context, poseIndex, c, talking);
	}
}

//the colors of what is finer than a pixel of the figure
function fineColors(colors) {
	return {
		hairLight: tone(colors.hair, 0.22),
		brow: tone(colors.hair, -0.4),
		lip: tone(colors.skinShade, -0.3),
		cuff: tone(colors.shirtShade, -0.25),
		pantsLight: tone(colors.pants, 0.18),
		pantsShade: tone(colors.pants, -0.28),
		shoesShade: tone(colors.shoes, -0.2),
		sole: tone(colors.shoes, -0.45)
	};
}

//a color made lighter by the amount, or darker by an amount below zero
function tone(color, amount) {
	const target = amount > 0 ? 255 : 0,
		part = Math.abs(amount),
		channels = [1, 3, 5].map(at => Math.round(parseInt(color.slice(at, at + 2), 16) * (1 - part) + target * part));

	return `#${channels.map(channel => channel.toString(16).padStart(2, '0')).join('')}`;
}

//rounds the corners of a painted figure and shades it as if the light came from the upper left
function model(canvas) {
	const { width, height } = canvas,
		context = canvas.getContext('2d'),
		image = context.getImageData(0, 0, width, height),
		pixels = new Uint32Array(image.data.buffer),
		painted = pixels.slice(),
		at = (from, x, y) => x < 0 || y < 0 || x >= width || y >= height ? 0 : from[y * width + x];

	//a pixel of the figure is a square of four here; a corner of it takes the color of its two neighbors when they agree
	for (let y = 0; y < height; y++) {
		for (let x = 0; x < width; x++) {
			const dx = x % detail ? 1 : -1,
				dy = y % detail ? 1 : -1,
				beside = at(painted, x + dx, y);

			if (beside === at(painted, x, y + dy) && beside !== at(painted, x - dx * detail, y) && beside !== at(painted, x, y - dy * detail))
				pixels[y * width + x] = beside;
		}
	}

	const rounded = pixels.slice(),
		clear = (x, y) => !(at(rounded, x, y) >>> 24);

	for (let y = 0; y < height; y++) {
		for (let x = 0; x < width; x++) {
			if (clear(x, y))
				continue;

			const amount = clear(x + 1, y) || clear(x, y + 1) ? -0.26 : clear(x - 1, y) || clear(x, y - 1) ? 0.14 :
					clear(x + 2, y) ? -0.12 : 0,
				target = amount > 0 ? 255 : 0,
				part = Math.abs(amount),
				offset = (y * width + x) * 4;

			for (let channel = 0; channel < 3; channel++)
				image.data[offset + channel] = Math.round(image.data[offset + channel] * (1 - part) + target * part);
		}
	}
	context.putImageData(image, 0, 0);
}
