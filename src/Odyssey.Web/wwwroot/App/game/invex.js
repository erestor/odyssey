import { gradient, polygon, rect } from '../engine/paint.js';
import { track } from './maps.js';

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

//the inside of Sigma's dome: ribs that run together far above the middle, rings across them, and skylights in every other field
export function paintDome(context, width, foot) {
	const middle = width / 2,
		fields = 20,
		rib = (index, part) => {
			const angle = Math.PI * (0.04 + 0.92 * index / fields);
			return [middle - Math.cos(angle) * width * 0.75 * part, (foot + 34) * (1 - Math.sin(angle) * 0.12) * part - 34];
		};

	gradient(context, 0, 0, width, foot, ['#4c5668', '#66727f', '#8a949e']);
	for (let index = 1; index < fields; index += 2)
		polygon(context, [...rib(index, 0.5), ...rib(index + 1, 0.5), ...rib(index + 1, 0.86), ...rib(index, 0.86)], '#b4cce0', '#9cb8d0', 0.4);

	for (const part of [0.5, 0.68, 0.86, 1])
		track(context, Array.from({ length: fields + 1 }, (_, index) => rib(index, part)), '#3c4454', 1);

	for (let index = 0; index <= fields; index++)
		track(context, [rib(index, 0.3), rib(index, 1)], '#d0d4d8', 1);
}

//somebody in the crowd, as tall as given, with the feet at x, y. The look has a coat, the colours of hair and trousers,
//and maybe a bag or a backpack; step is 0 or 1 for those who walk, dir is 1 or -1
export function paintVisitor(context, x, y, tall, look, step = 0, dir = 1) {
	const unit = tall / 24,
		part = (left, top, wide, high, color) => rect(context, Math.round(x + (dir > 0 ? left : -left - wide) * unit), Math.round(y - top * unit),
			Math.max(1, Math.round(wide * unit)), Math.max(1, Math.round(high * unit)), color);

	part(-3 - step, 10, 3, 10, look.pants ?? '#2a2a3a');
	part(0 + step, 10, 3, 10, look.pants ?? '#2a2a3a');
	if (look.backpack)
		part(-6, 19, 3, 8, look.backpack);

	part(-4, 19, 8, 10, look.coat);
	part(1, 18, 2, 8, look.sleeve ?? look.coat);
	part(-2, 24, 5, 5, '#e0b090');
	part(-3, 25, 5, look.long ? 6 : 2, look.hair ?? '#3a2a1a');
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
