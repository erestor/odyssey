import { createCanvas } from './canvas.js';
import { ground, middle, paintFigure, strideLength } from './figure.js';

//a costume provides animation frames for an actor: frame(animation, dir, time) where animation is 'idle', 'walk' or 'talk',
//or 'sit-idle' and 'sit-talk' for an actor who sits. An actor in a pose has its name before the action: 'phone-idle', 'sit-phone-talk'.
//definition { sheet: 'actors/hero.png', frameWidth, frameHeight, animations } uses a sprite sheet,
//anything else draws a figure in code (figure.js) in the given colors and style.
export async function createCostume(definition, assets) {
	if (definition?.sheet)
		return new SheetCostume(await assets.image(definition.sheet), definition);

	return new PlaceholderCostume(definition);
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
	whites: '#f0ece4',
	mouth: '#802020'
};

const margin = 16, //room on both sides of a figure, for its steps and for what it reaches out with
	headRoom = 6, //room above the head for a hat
	footRoom = 3, //room below the ground for a foot nearer to the camera
	walkFrames = 12,
	walkTime = strideLength / 64 * 1000, //so that the feet of an actor who walks at the usual speed stay where they step
	firstFrame = 3, //a walk starts with the feet side by side
	talkFps = 7,
	//the mouth and the hand of somebody who talks, frame by frame
	mouths = [1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0],
	hands = [0, 0, 0.5, 1, 1, 0.8, 1, 1, 0.5, 0, 0, 0, 0, 0, 0, 0, 0, 0],
	blinkEvery = 3700,
	blinkTime = 140,
	mostFrames = 400;

//A figure drawn in code, so the game is playable before any art exists. Each frame is painted in the size it is shown in and kept for the next time.
//colors may have a beard, which grows down the chest, and what the clothes need (inner, tie, belt, trim); style is { build, hair, top, skirt, moustache,
//arms }, see docs/AUTHORING.md.
//poses are { name: { frames, fps, side, body, hat, paint: (context, index, colors, talking) => {} } }: the figure is drawn without arms and paint adds
//them. It faces the camera, or stands sideways with side, and paint draws the whole of it above the legs with body. hat replaces the hat, null for none.
//hat(context, facing, talking, step) paints a hat on the head, which starts at the row 0; facing is 'S', 'N' or 'E',
//and step counts the quarters of a walk, 0 while standing.
//A pose may also give hands: [one, other], the places its hands are at, or a function of the index; the arms are drawn then, and under(brush, index)
//paints what is behind them. lean bows the body, in radians, and away turns the back to the camera. parts replace the pieces of the figure (figure.js).
export class PlaceholderCostume {
	constructor({ colors, style, poses = {}, hat = null, parts } = {}) {
		this.look = { colors: { ...placeholderColors, ...colors }, style, hat, parts };
		this.poses = poses;
		this.width = 19;
		this.height = ground;
		this._blinkFrom = Math.random() * blinkEvery;
		this._frames = new Map();
	}

	//scale is the size the frame is shown in and resolution how many pixels there are to a logical one
	frame(animation, dir, time, scale = 1, resolution = 1) {
		const action = animation.split('-').at(-1),
			pose = this.poses[animation.split('-').at(-2)],
			index = action === 'walk' ? (Math.floor(time / walkTime * walkFrames) + firstFrame) % walkFrames :
				action === 'talk' ? Math.floor(time / 1000 * talkFps) % mouths.length :
				(time + this._blinkFrom) % blinkEvery < blinkTime ? 1 : 0,
			poseIndex = pose ? Math.floor(time / 1000 * (pose.fps ?? 1)) % (pose.frames ?? 1) : 0,
			flip = dir === 'W' && (!pose || !!pose.side),
			facing = pose ? (pose.side ? 'E' : pose.away ? 'N' : 'S') : flip ? 'E' : dir,
			width = middle * 2 + margin * 2,
			height = headRoom + ground + footRoom,
			columns = Math.max(1, Math.round(width * scale) * resolution),
			rows = Math.max(1, Math.round(height * scale) * resolution),
			key = `${animation}-${facing}-${index}-${poseIndex}-${columns}-${rows}`;

		let canvas = this._frames.get(key);
		if (!canvas) {
			if (this._frames.size >= mostFrames)
				this._frames.clear();

			canvas = createCanvas(columns, rows);
			this._paint(canvas, columns / width, rows / height, {
				facing,
				phase: action === 'walk' ? index / walkFrames : null,
				step: action === 'walk' ? Math.floor(index / walkFrames * 4) : 0,
				sitting: animation.startsWith('sit'),
				talking: action === 'talk' && !!mouths[index],
				gesture: action === 'talk' ? hands[index] : 0,
				blink: action === 'idle' && index === 1,
				pose,
				poseIndex
			});
			this._frames.set(key, canvas);
		}

		return {
			source: canvas,
			sx: 0,
			sy: 0,
			sw: canvas.width,
			sh: canvas.height,
			width,
			height,
			anchorX: width / 2,
			anchorY: height - footRoom,
			flip
		};
	}

	_paint(canvas, scaleX, scaleY, state) {
		const context = canvas.getContext('2d', { willReadFrequently: true });
		context.scale(scaleX, scaleY);
		context.translate(margin, headRoom);
		context.lineCap = 'round';
		context.lineJoin = 'round';
		paintFigure(context, this.look, state);
		model(canvas);
	}
}

//gives a painted figure the hard edge of a sprite, and shades it as if the light came from the upper left
function model(canvas) {
	const { width, height } = canvas,
		context = canvas.getContext('2d'),
		image = context.getImageData(0, 0, width, height),
		data = image.data,
		solid = new Uint8Array(width * height),
		clear = (x, y) => x < 0 || y < 0 || x >= width || y >= height || !solid[y * width + x];

	for (let at = 0; at < solid.length; at++) {
		solid[at] = data[at * 4 + 3] > 127 ? 1 : 0;
		data[at * 4 + 3] = solid[at] * 255;
	}

	for (let y = 0; y < height; y++) {
		for (let x = 0; x < width; x++) {
			if (clear(x, y))
				continue;

			const amount = clear(x + 1, y) || clear(x, y + 1) ? -0.24 : clear(x - 1, y) || clear(x, y - 1) ? 0.08 : 0,
				target = amount > 0 ? 255 : 0,
				part = Math.abs(amount),
				offset = (y * width + x) * 4;

			for (let channel = 0; channel < 3; channel++)
				data[offset + channel] = Math.round(data[offset + channel] * (1 - part) + target * part);
		}
	}
	context.putImageData(image, 0, 0);
}
