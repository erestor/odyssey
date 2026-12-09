import { dither, gradient, rect } from '../engine/paint.js';

//shared parts of the Invex halls: the floor, the walls and the exits at the sides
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

export function paintHall(context, width, height, wall = '#b8bcc8') {
	gradient(context, 0, 0, width, 24, ['#5a5a6a', '#7a7a8a']);
	dither(context, 0, 24, width, hallFloor - 24, wall, '#a8acb8', 0.25);
	for (let x = 0; x < width; x += 40)
		rect(context, x, 0, 2, 24, '#4a4a5a');

	dither(context, 0, hallFloor, width, height - hallFloor, '#8a8478', '#7a7468', 0.35);
}
