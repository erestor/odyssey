import { blend, fade, glow, rect, track } from '../engine/paint.js';
import { paintShaded, partPainter } from './view.js';

//shared parts of the Invex halls: the floor, the dome, the visitors and the exits at the sides
export const hallFloor = 150;

export const hallRoom = {
	walkArea: [0, hallFloor, 320, hallFloor, 320, 199, 0, 199],
	scaling: { top: hallFloor, topScale: 0.9, bottom: 199, bottomScale: 1.05 }
};

//an exit at the left or right edge of a hall
export function sideExit(id, name, side, room, entry) {
	const left = side === 'left',
		x = left ? 0 : 306;

	return {
		id,
		name,
		polygon: [x, hallFloor, x + 14, hallFloor, x + 14, 199, x, 199],
		walkTo: { x: left ? 10 : 310, y: 180, dir: left ? 'W' : 'E' },
		exit: { room, entry }
	};
}

//the inside of Sigma's dome: ribs that run together far above the middle, rings across them, and skylights in every other field.
//The daylight comes in through the skylights: the shell is dark overhead and hazy where it comes down to the far side of the hall,
//the skylights shine with a halo round them, and the ribs and rings are lit on the side the skylights are
export function paintDome(context, width, foot) {
	const middle = width / 2,
		fields = 20,
		rib = (index, part) => {
			const angle = Math.PI * (0.04 + 0.92 * index / fields);
			return [middle - Math.cos(angle) * width * 0.75 * part, (foot + 34) * (1 - Math.sin(angle) * 0.12) * part - 34];
		},
		ring = (part, shift = 0) => Array.from({ length: fields + 1 }, (_, index) => rib(index, part)).map(([x, y]) => [x, y + shift]);

	blend(context, 0, 0, width, foot, ['#2e3446', '#424a5e', '#5e6878', '#8a929c', '#a8aeb4'], 24);
	for (let index = 1; index < fields; index += 2) {
		const [x, y] = rib(index + 0.5, 0.68);
		glow(context, x, y, 30, 12, '#d8e4ec', 0.4, 12);
	}

	for (let index = 1; index < fields; index += 2) {
		paintShaded(context, [...rib(index, 0.5), ...rib(index + 1, 0.5), ...rib(index + 1, 0.86), ...rib(index, 0.86)],
			['#f0f6fa', '#c4d8e8', '#a4bed4'], 8);
	}

	for (const part of [0.5, 0.68, 0.86, 1]) {
		track(context, ring(part, 1), fade('#c0c8d0', 0.35), 1);
		track(context, ring(part), '#323a4a', 1);
	}

	for (let index = 0; index <= fields; index++) {
		const [x, y] = rib(index, 0.3),
			[footX, footY] = rib(index, 1),
			side = x < middle ? 1 : -1;

		track(context, [[x + side, y], [footX + side, footY]], fade('#1c2232', 0.5), 1);
		track(context, [[x, y], [footX, footY]], '#d8dce0', 1);
	}
}

//somebody in the crowd, as tall as given, with the feet at x, y. The look has a coat, the colours of hair and trousers,
//and maybe a bag or a backpack; step is 0 or 1 for those who walk, dir is 1 or -1
export function paintVisitor(context, x, y, tall, look, step = 0, dir = 1) {
	const part = partPainter(context, x, y, dir, tall / 24);

	part(-3 - step, 10, 3, 10, look.pants ?? '#2a2a3a');
	part(0 + step, 10, 3, 10, look.pants ?? '#2a2a3a');
	if (look.backpack)
		part(-6, 19, 3, 8, look.backpack);

	//the lights of the hall are overhead: the shoulders and the hair catch them, the hem of the coat is in shade
	part(-4, 19, 8, 10, look.coat);
	part(-4, 19, 8, 1, fade('#ffffff', 0.18));
	part(-4, 13, 8, 4, fade('#101020', 0.22));
	part(1, 18, 2, 8, look.sleeve ?? look.coat);
	part(-2, 24, 5, 5, '#e0b090');
	part(-3, 25, 5, look.long ? 6 : 2, look.hair ?? '#3a2a1a');
	part(-3, 25, 5, 1, fade('#ffffff', 0.2));
	if (look.bag) {
		part(2, 10, 5, 6, look.bag);
		part(3, 8, 3, 1, '#c03030');
	}
}

export const visitorLooks = [
	{ coat: '#4a5a8a', bag: '#f0f0f0' },
	{ coat: '#7a3a3a', hair: '#c8a050', long: true, pants: '#3a4a6a' },
	{ coat: '#5a6a4a', backpack: '#c07030', hair: '#1a1a1a' },
	{ coat: '#b8a888', hair: '#8a8a8a', pants: '#4a4038' },
	{ coat: '#2e2e34', bag: '#f0d040', hair: '#6a4020' },
	{ coat: '#8a5a9a', hair: '#5a2a1a', long: true, bag: '#f0f0f0' },
	{ coat: '#308080', backpack: '#2a2a4a', hair: '#d0b070' },
	{ coat: '#c0c0c8', hair: '#2a2018', pants: '#3a5a8a' }
];

//a fade of the colour over the rows between top and bottom, from the strength at the top to none at the bottom, or the other way round
export function paintHaze(context, width, top, bottom, color, strength, rising = false) {
	for (let y = top; y < bottom; y++) {
		const part = (y - top) / (bottom - top);
		rect(context, 0, y, width, 1, fade(color, strength * (rising ? part : 1 - part)));
	}
}
