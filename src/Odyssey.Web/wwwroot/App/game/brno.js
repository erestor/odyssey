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

//the rain that starts at four o'clock, drawn over everything on the open-air screens until Shadow's disk is wiped
export const rain = {
	id: 'rain',
	x: 0,
	y: 0,
	width: 0,
	height: 0,
	baseline: 1000,
	visible: g => g.flag('raining'),
	draw: (context, time) => {
		for (let i = 0; i < 90; i++)
			rect(context, Math.floor(i * 37 + time / 30) % 320, Math.floor(i * 53 + time / 6) % 200, 1, 4, '#a0b0d0');
	}
};

export function paintPavement(context, width, height) {
	gradient(context, 0, streetFloor, width, height - streetFloor, ['#7a7a7a', '#6a6a6a', '#5a5a5a']);
}
