import { blend, fade, glow, polygon, rect, track } from '../engine/paint.js';
import { lettering, paintShaded } from './view.js';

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
		side,
		polygon: [x, hallFloor, x + 14, hallFloor, x + 14, 199, x, 199],
		walkTo: { x: left ? 10 : 310, y: 180, dir: left ? 'W' : 'E' },
		exit: { room, entry }
	};
}

//a sign that hangs from the roof and shows the way to the next stand, with an arrow to the right, or down under the lines
export function paintWaySign(context, x, y, width, lines, face, edge, down = false) {
	const height = lines.length * 10 + (down ? 13 : 5),
		[tipX, tipY] = down ? [x + width / 2, y + height - 3] : [x + width - 4, y + height / 2];

	for (const wire of [x + 5, x + width - 6])
		rect(context, wire, 0, 1, y, '#3a3e48');

	rect(context, x + 2, y + 2, width, height, fade('#101018', 0.35));
	rect(context, x, y, width, height, edge);
	paintShaded(context, [x + 1, y + 1, x + width - 1, y + 1, x + width - 1, y + height - 1, x + 1, y + height - 1], face, 8);
	for (const [index, line] of lines.entries())
		lettering(context, line, x + 4, y + 4 + index * 10, '#ffffff');

	if (down) {
		rect(context, tipX - 2, tipY - 8, 4, 4, '#f8e060');
		polygon(context, [tipX - 6, tipY - 5, tipX + 6, tipY - 5, tipX, tipY + 1], '#f8e060');
	}
	else {
		rect(context, tipX - 10, tipY - 2, 5, 4, '#f8e060');
		polygon(context, [tipX - 6, tipY - 6, tipX, tipY, tipX - 6, tipY + 6], '#f8e060');
	}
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

//the looks of those who came to see the fair
export const visitorLooks = [
	{ coat: '#4a5a8a', bag: '#f0f0f0', top: 'jacket', inner: '#c8d0d8' },
	{ coat: '#a04444', hair: '#c8a050', cut: 'long', build: 'woman', top: 'sweater', pants: '#3a4a6a' },
	{ coat: '#5a6a4a', backpack: '#c07030', hair: '#1a1a1a', top: 'open', inner: '#d8d4c8' },
	{ coat: '#b8a888', hair: '#8a8a8a', cut: 'receding', pants: '#4a4038', build: 'large', top: 'coat', inner: '#e8e4d8' },
	{ coat: '#3a3a44', bag: '#f0d040', hair: '#6a4020', cut: 'tousled', top: 'tee', trim: '#d04040', pants: '#3a4a7a' },
	{ coat: '#8a5a9a', hair: '#5a2a1a', cut: 'bob', build: 'woman', top: 'blouse', skirt: true, pants: '#4a3a5a', bag: '#f0f0f0' },
	{ coat: '#308080', backpack: '#2a2a4a', hair: '#d0b070', cut: 'tousled', top: 'sweater', pants: '#3a4a7a' },
	{ coat: '#c0c0c8', hair: '#2a2018', pants: '#3a5a8a', top: 'shirt', moustache: true }
];

//a fade of the colour over the rows between top and bottom, from the strength at the top to none at the bottom, or the other way round
export function paintHaze(context, width, top, bottom, color, strength, rising = false) {
	for (let y = top; y < bottom; y++) {
		const part = (y - top) / (bottom - top);
		rect(context, 0, y, width, 1, fade(color, strength * (rising ? part : 1 - part)));
	}
}
