import { PlaceholderCostume } from '../engine/costumes.js';
import { createCanvas } from '../engine/canvas.js';
import { ground } from '../engine/figure.js';
import { ellipse, fade, rect, track } from '../engine/paint.js';

//The people who only belong to a picture: the crowds, the passers-by and the neighbours in their windows. They are the same figures as
//the actors (engine/figure.js), so nobody looks cut from other cloth.
const costumes = new WeakMap(),
	tinted = new WeakMap(),
	usualStep = 0.064; //how far somebody walks in a millisecond, in units of a figure 54 of them tall

//what anybody may do with his hands, whose places are given in the units of a figure
const poses = {
	//with something before him: a keyboard, a controller, a rail
	plays: { side: true, hands: [[15.6, 22.6], [16.2, 21.8]] },
	reads: {
		side: true,
		hands: [[14, 20.4], [15.4, 19.6]],
		paint: ({ fill, line }) => {
			fill([[13.8, 11.6], [17.6, 12.6], [17.2, 21], [13.6, 20.4]], '#f0f0e8', false);
			fill([[14.6, 13], [17, 13.6], [16.8, 17], [14.5, 16.6]], '#c02020', false);
			line([[14.6, 18.4], [16.6, 18.8]], '#8a8a8a', 0.6);
		}
	},
	//from behind, a hand up over the heads
	raises: { away: true, hands: [[16, 1], null] }
};

//Paints somebody as tall as given in pixels, with the feet at x, y. The look is a constant, as his costume is kept with it: a costume of an actor,
//or { coat, pants, skin, hair, shoes, inner, tie, legs, beard }, all colors as those of a costume, where the coat is the shirt, and any of
//- build, top, skirt, shorts, moustache, rolled: as the style of a costume; cut is the cut of the hair
//- hat, cap, scarf, backpack, bag, briefcase, basket: the color of what he wears or carries
//- wear(context, facing): anything else, painted as the hat of a costume
//- poses: as in a costume
//The state is { dir, walk: how far he has walked (see walked) or null, sitting, talking, pose, time, low: the row of the screen below which
//he is hidden, tint: a color with its strength that is laid over him, index: the frame of the pose instead of the one of the time,
//lying: 'W' or 'E', where the head of somebody is who lies on what is at y, fallen: how far he has got there, from 0 to 1 }.
export function paintPerson(context, x, y, tall, look,
	{ dir = 'S', walk = null, sitting = false, talking = false, pose = null, time = 0, low = Infinity, tint = null, index = null,
		lying = null, fallen = 1 } = {}) {
	const scale = tall / ground,
		costume = costumeOf(look),
		moment = index === null ? time : (index + 0.5) * 1000 / (costume.poses[pose]?.fps ?? 1),
		action = walk !== null ? 'walk' : talking ? 'talk' : 'idle',
		posed = pose ? `${pose}-${action}` : action,
		//a costume counts the walk in the time of an actor who walks at the usual speed
		frame = costume.frame(sitting ? `sit-${posed}` : posed, dir, walk !== null ? Math.max(0, walk) / usualStep : moment, scale,
			context.getTransform?.().a),
		width = Math.round(frame.width * scale),
		height = Math.round(frame.height * scale),
		left = Math.round(x - frame.anchorX * scale),
		top = Math.round(y - frame.anchorY * scale),
		seen = Math.min(height, Math.round(low) - top);

	if (seen <= 0)
		return;

	const source = tint ? tintedFrame(frame.source, tint) : frame.source;
	context.save();
	context.imageSmoothingEnabled = false;
	if (lying) {
		context.translate(Math.round(x), Math.round(y - 5 * scale * fallen));
		context.rotate((lying === 'E' ? Math.PI / 2 : -Math.PI / 2) * fallen);
		context.translate(-Math.round(x), -Math.round(y));
	}
	context.translate(frame.flip ? left + width : left, top);
	context.scale(frame.flip ? -1 : 1, 1);
	context.drawImage(source, 0, 0, frame.sw, frame.sh * seen / height, 0, 0, width, seen);
	context.restore();
}

//how far somebody so tall has walked when he has moved by so many pixels
export function walked(pixels, tall) {
	return Math.abs(pixels) * ground / tall;
}

//how far somebody has walked in the time, at the usual speed or a part of it
export function strolled(time, pace = 1) {
	return time * usualStep * pace;
}

function costumeOf(look) {
	if (!costumes.has(look))
		costumes.set(look, new PlaceholderCostume(look.colors ? look : dressed(look)));

	return costumes.get(look);
}

//the costume of a look, also for an actor
export function dressed(look) {
	const { build, top, skirt, shorts, moustache, rolled, cut } = look,
		bagged = look.bag || look.briefcase || look.basket;

	return {
		colors: { pants: '#2c2e3c', skin: '#e4b08c', hair: '#4a3424', shoes: '#241c1c', ...look, shirt: look.coat, shirtShade: undefined, skinShade: undefined },
		style: { build, top, skirt, shorts, moustache, rolled, hair: cut, hold: bagged ? (brush, hand, facing) => paintHeld(brush, hand, facing, look) : undefined },
		poses: { ...poses, ...look.poses },
		hat: (context, facing, talking, step) => {
			paintWorn(context, facing, look);
			look.wear?.(context, facing, talking, step);
		}
	};
}

//what somebody has in his hand while the arm hangs down
export function paintHeld({ fill, line, dot }, [x, y], facing, { bag, briefcase, basket }) {
	if (bag) {
		const wide = facing === 'E' ? 4.6 : 3.2;
		line([[x - 1.4, y + 3], [x, y - 1], [x + 1.4, y + 3]], bag, 0.8);
		fill([[x - wide + 0.6, y + 2.4], [x + wide - 0.6, y + 2.4], [x + wide, y + 13], [x - wide, y + 13]], bag, false);
		line([[x + wide - 0.8, y + 3], [x + wide - 0.4, y + 12.6]], '#00000038', 1.2);
		dot(x - 1.6, y + 6, 3.4, 2.4, '#c03030');
	}

	if (briefcase) {
		const wide = facing === 'E' ? 6.4 : 2;
		line([[x - 1.6, y + 2], [x - 1.4, y], [x + 1.4, y], [x + 1.6, y + 2]], '#241c18', 0.8);
		fill([[x - wide, y + 1.6], [x + wide, y + 1.6], [x + wide, y + 9.6], [x - wide, y + 9.6]], briefcase, false);
		line([[x - wide, y + 2], [x + wide, y + 2]], '#ffffff50', 0.8);
		line([[x - wide, y + 9.2], [x + wide, y + 9.2]], '#00000050', 0.9);
		dot(x - 0.6, y + 3, 1.2, 1.2, '#d8b050');
	}

	if (basket) {
		line([[x - 4, y + 3.6], [x - 2.6, y], [x + 2.6, y], [x + 4, y + 3.6]], '#80582c', 0.9);
		for (const across of [-2.8, 0, 2.8])
			dot(x + across - 1.2, y + 2, 2.6, 2.6, basket);

		fill([[x - 5, y + 3.6], [x + 5, y + 3.6], [x + 3.8, y + 9], [x - 3.8, y + 9]], '#a87c44');
		line([[x - 5, y + 4], [x + 5, y + 4]], '#d0a464', 0.9);
	}
}

function paintWorn(context, facing, { hat, cap, scarf, backpack }) {
	const side = facing === 'E';
	if (hat) {
		context.shape(side ? [[4, 1.6], [4.4, -2.6], [6.6, -3.6], [9.4, -3.6], [11.6, -2.4], [11.8, 1.6]] :
			[[3.8, 1.6], [4.2, -2.6], [6.4, -3.6], [9.6, -3.6], [11.8, -2.6], [12.2, 1.6]], hat);
		context.shape(side ? [[1.6, 1], [4, 0.4], [12, 0.4], [15, 1.2], [12, 2.4], [4, 2.4]] : [[1, 1], [4, 0.4], [12, 0.4], [15, 1], [12, 2.6], [4, 2.6]],
			hat);
		rect(context, 4, 0, 8, 1, fade('#000000', 0.35));
	}

	if (cap) {
		context.shape([[3.4, 3.2], [3.8, 0], [6, -1.6], [10, -1.6], [12.2, 0], [12.6, 3.2]], cap);
		if (side)
			context.shape([[10.6, 1.4], [13.6, 1.7], [16, 3], [12, 3.4], [10.6, 3.2]], cap);
		else if (facing === 'S')
			context.shape([[3.8, 2], [8, 1.4], [12.2, 2], [11.8, 4.2], [8, 3.8], [4.2, 4.2]], cap);
	}

	if (scarf)
		context.shape(side ? [[5, 12], [10.6, 12], [11, 14.4], [5, 14.6]] : [[4.4, 12], [11.6, 12], [11.8, 14.6], [4.2, 14.6]], scarf);

	if (!backpack)
		return;

	if (side)
		context.shape([[5.4, 14.4], [2.4, 14.2], [0.4, 17], [0, 26], [2, 28], [5.4, 27.6]], backpack);
	else if (facing === 'N') {
		context.shape([[4.2, 14.4], [11.8, 14.4], [12.4, 20], [12, 28], [4, 28], [3.6, 20]], backpack);
		rect(context, 5, 21, 6, 1, fade('#000000', 0.3));
	}
	else {
		for (const strap of [4.4, 10.4])
			rect(context, strap, 14, 1.2, 8, backpack);
	}
}

//a frame with a color laid over it, kept with the frame
function tintedFrame(source, tint) {
	if (!tinted.has(source))
		tinted.set(source, new Map());

	const tints = tinted.get(source);
	if (!tints.has(tint)) {
		const canvas = createCanvas(source.width, source.height),
			context = canvas.getContext('2d');

		context.drawImage(source, 0, 0);
		context.globalCompositeOperation = 'source-atop';
		context.fillStyle = tint;
		context.fillRect(0, 0, canvas.width, canvas.height);
		tints.set(tint, canvas);
	}

	return tints.get(tint);
}

//a suitcase on wheels behind somebody so tall who walks where his dir (1 or -1) says; it is painted before him
export function paintSuitcase(context, x, y, tall, dir, color) {
	const size = tall / ground,
		at = (across, up) => [x - dir * across * size, y - up * size],
		sides = [at(9, 20), at(19, 20)].map(([column]) => column).sort((one, other) => one - other),
		[left, right] = sides.map(Math.round),
		top = Math.round(y - 20 * size),
		foot = Math.round(y - 2 * size);

	track(context, [at(3, 25), at(11, 20)], '#404448', Math.max(1, Math.round(size)));
	for (const wheel of [11, 17])
		ellipse(context, ...at(wheel, 1.4).map(Math.round), Math.max(1, Math.round(1.4 * size)), Math.max(1, Math.round(1.4 * size)), '#18141a');

	rect(context, left + 1, top, right - left - 2, foot - top, color);
	rect(context, left, top + 1, right - left, foot - top - 2, color);
	rect(context, left + 1, top, right - left - 2, 1, '#ffffff40');
	rect(context, right - 1, top + 1, 1, foot - top - 2, '#00000048');
	rect(context, left, Math.round((top + foot) / 2), right - left, 1, '#00000040');
}
