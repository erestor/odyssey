import { gradient, rect } from '../engine/paint.js';

//shared parts of the Brno street screens: the pavement, the exits at the sides and the hotline booth
export const streetFloor = 156;

export const streetRoom = {
	walkArea: [0, streetFloor, 320, streetFloor, 320, 199, 0, 199],
	scaling: { top: streetFloor, topScale: 0.95, bottom: 199, bottomScale: 1.05 }
};

//an exit at the left or right edge of a street screen; without a room it leads to the map of Brno
export function sideExit(id, name, side, room = 'brnoMap', entry = undefined) {
	const left = side === 'left',
		x = left ? 0 : 306;

	return {
		id,
		name,
		polygon: [x, streetFloor, x + 14, streetFloor, x + 14, 199, x, 199],
		walkTo: { x: left ? 10 : 310, y: 182, dir: left ? 'W' : 'E' },
		exit: entry ? { room, entry } : { room }
	};
}

//a Macrospore hotline booth that calls the safe house
export function hotlineBooth(x, y = 90) {
	return {
		id: 'booth',
		name: 'Phone booth',
		x,
		y,
		width: 28,
		height: 66,
		walkTo: { x: x - 2, y: 172, dir: 'E' },
		look: g => g.say('A Macrospore hotline booth. It calls straight to the safe house.'),
		interact: async g => {
			g.sound('dial');
			await g.say('Hello, hotline? Home, please.');
			await g.goTo('house', 'booth');
		}
	};
}

//the booth itself, 28 by 66: the phone and its handset behind the glass, and a plate with a handset over it
export function paintBooth(context, x, y = 90) {
	rect(context, x, y, 28, 66, '#c02020');
	rect(context, x, y, 2, 66, '#901818');
	rect(context, x + 4, y + 12, 20, 34, '#8ab0d0');
	rect(context, x + 10, y + 22, 9, 16, '#2a2a2a');
	rect(context, x + 12, y + 25, 5, 4, '#c8c8c8');
	rect(context, x + 6, y + 22, 2, 14, '#101010');
	rect(context, x + 8, y + 22, 2, 2, '#101010');
	rect(context, x + 13, y + 12, 1, 34, '#c02020');
	rect(context, x + 4, y + 28, 20, 1, '#c02020');
	rect(context, x + 4, y + 3, 20, 7, '#f0e8d8');
	rect(context, x + 9, y + 5, 10, 1, '#202020');
	rect(context, x + 9, y + 5, 2, 4, '#202020');
	rect(context, x + 17, y + 5, 2, 4, '#202020');
	rect(context, x + 22, y + 34, 2, 4, '#f0d890');
	rect(context, x, y + 62, 28, 4, '#901818');
}

//the rain that starts at four o'clock, drawn over everything on the open-air screens until Shadow's disk is wiped.
//It takes the colours away from all that is under it.
export const rain = {
	id: 'rain',
	x: 0,
	y: 0,
	width: 0,
	height: 0,
	baseline: 1000,
	visible: g => g.flag('raining'),
	draw: (context, time) => {
		rect(context, 0, 0, 320, 200, '#38405870');
		for (let i = 0; i < 90; i++)
			rect(context, Math.floor(i * 37 + time / 30) % 320, Math.floor(i * 53 + time / 6) % 200, 1, 4, '#a0b0d0');
	}
};

export function paintPavement(context, width, height) {
	gradient(context, 0, streetFloor, width, height - streetFloor, ['#7a7a7a', '#6a6a6a', '#5a5a5a']);
}
