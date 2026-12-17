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
	hatRoom = 5; //room above the head of a figure with a hat

//a 16x48 figure drawn in code, so the game is playable before any art exists; an optional beard color grows a beard down the chest.
//poses are { name: { frames, fps, side, body, paint: (context, index, colors, talking) => {} } }: the figure is drawn without arms and paint adds
//them. It faces the camera, or stands sideways with side, and paint draws the whole of it above the legs with body.
//hat(context, facing, talking, step) paints a hat on the head, which starts at the row 0; facing is 'S', 'N' or 'E',
//and step counts the four frames of a walk, 0 while standing
export class PlaceholderCostume {
	constructor(colors = {}, poses = {}, hat = null) {
		this.colors = { ...placeholderColors, ...colors };
		this.poses = poses;
		this.hat = hat;
		this.width = 16;
		this.height = hat ? 48 + hatRoom : 48;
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
			sh: this.height,
			width: canvas.width,
			height: this.height,
			anchorX: canvas.width / 2,
			anchorY: this.height,
			flip
		};
	}

	_draw(animation, facing, index, pose, poseIndex) {
		const margin = pose ? poseMargin : 0,
			canvas = createCanvas(this.width + margin * 2, this.height),
			context = canvas.getContext('2d'),
			c = this.colors,
			side = facing === 'E',
			walking = animation === 'walk',
			sitting = animation.startsWith('sit'),
			talking = animation.endsWith('talk') && index === 1;

		context.translate(margin, this.height - 48);

		//legs; a sitting figure has its thighs forward and the rest of it lower by the height of the seat
		if (sitting && side) {
			rect(context, 6, 37, 9, 4, c.pants);
			rect(context, 11, 41, 4, 5, c.pants);
			rect(context, 11, 46, 5, 2, c.shoes);
		}
		else if (sitting) {
			rect(context, 4, 38, 4, 8, c.pants);
			rect(context, 4, 46, 4, 2, c.shoes);
			rect(context, 8, 38, 4, 8, c.pants);
			rect(context, 8, 46, 4, 2, c.shoes);
		}
		else if (side) {
			const stride = walking ? [0, 3, 0, -3][index] : 0;
			rect(context, 6, 30, 4, 8, c.pants);
			rect(context, 6 - stride, 38, 4, 8, c.pants);
			rect(context, 6 + stride, 38, 4, 8, c.pants);
			rect(context, 6 - stride, 46, 6, 2, c.shoes);
			rect(context, 6 + stride, 46, 6, 2, c.shoes);
		}
		else {
			const lift = walking ? [0, 2, 0, -2][index] : 0,
				leftLift = Math.max(0, lift),
				rightLift = Math.max(0, -lift);

			rect(context, 4, 30, 4, 16 - leftLift, c.pants);
			rect(context, 4, 46 - leftLift, 4, 2, c.shoes);
			rect(context, 8, 30, 4, 16 - rightLift, c.pants);
			rect(context, 8, 46 - rightLift, 4, 2, c.shoes);
		}

		//torso and arms
		context.translate(0, sitting ? seatDrop : 0);
		if (pose?.body) {
			pose.paint(context, poseIndex, c, talking);
			return canvas;
		}

		if (side) {
			const swing = walking ? [0, 2, 0, -2][index] : 0;
			rect(context, 5, 13, 6, 18, c.shirt);
			if (!pose) {
				rect(context, 7 + swing, 15, 3, 11, c.shirtShade);
				rect(context, 7 + swing, 26, 3, 3, c.skin);
			}
		}
		else {
			const swing = walking ? [0, 1, 0, -1][index] : 0;
			rect(context, 3, 13, 10, 18, c.shirt);
			if (!pose) {
				rect(context, 1, 14 + swing, 2, 12, c.shirt);
				rect(context, 1, 26 + swing, 2, 3, c.skin);
				rect(context, 13, 14 - swing, 2, 12, c.shirt);
				rect(context, 13, 26 - swing, 2, 3, c.skin);
			}
		}
		rect(context, 7, 12, 2, 1, c.skinShade);

		//head
		if (facing === 'N')
			rect(context, 4, 1, 8, 11, c.hair);
		else if (side) {
			rect(context, 5, 2, 7, 10, c.skin);
			rect(context, 4, 0, 7, 3, c.hair);
			rect(context, 4, 3, 3, 6, c.hair);
			rect(context, 9, 5, 1, 2, c.eyes);
			rect(context, 12, 6, 1, 2, c.skin);
			if (c.beard) {
				rect(context, 7, 8, 5, 4, c.beard);
				rect(context, 8, 12, 4, 7, c.beard);
			}
			rect(context, 10, 9, 2, 1, talking ? c.mouth : c.beard ?? c.skinShade);
		}
		else {
			rect(context, 4, 2, 8, 10, c.skin);
			rect(context, 4, 0, 8, 3, c.hair);
			rect(context, 4, 3, 1, 4, c.hair);
			rect(context, 11, 3, 1, 4, c.hair);
			rect(context, 6, 6, 1, 2, c.eyes);
			rect(context, 9, 6, 1, 2, c.eyes);
			if (c.beard) {
				rect(context, 4, 8, 8, 4, c.beard);
				rect(context, 5, 12, 6, 5, c.beard);
				rect(context, 6, 17, 4, 3, c.beard);
			}
			rect(context, 7, 10, 2, 1, talking ? c.mouth : c.beard ?? c.skinShade);
		}
		this.hat?.(context, facing, talking, walking ? index : 0);
		pose?.paint(context, poseIndex, c, talking);
		return canvas;
	}
}
