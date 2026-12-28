import { blend, ellipse, fade, paintDots, polygon, rect } from '../engine/paint.js';
import { paintPerson } from './people.js';
import { paintBox } from './view.js';

//shared parts of the Brno street screens: the pavement, the exits at the sides and the hotline booth
export const streetFloor = 156;

//the trolleybus of Slovanské náměstí and Charvatská: how often one passes, and the number of its line
export const trolleybusEvery = 21000;
const lineNumber = ['.#..###.###', '##....#...#', '.#..###.###', '.#....#.#..', '###.###.###']; //132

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
		side,
		polygon: [x, streetFloor, x + 14, streetFloor, x + 14, 199, x, 199],
		walkTo: { x: left ? 10 : 310, y: 182, dir: left ? 'W' : 'E' },
		exit: entry ? { room, entry } : { room }
	};
}

//a Macrospore hotline booth that calls the safe house
export function hotlineBooth(x, y = 90) {
	return {
		id: 'booth',
		name: 'brno.booth',
		x,
		y,
		width: 28,
		height: 66,
		walkTo: { x: x - 2, y: 172, dir: 'E' },
		look: g => g.say('brno.macrosporeHotlineBoothItCalls'), //A Macrospore hotline booth. It calls straight to the safe house.
		interact: async g => {
			g.sound('dial');
			await g.say('brno.helloHotlineHomePlease'); //Hello, hotline? Home, please.
			await g.goTo('house', 'booth');
		}
	};
}

//The booth itself, 28 by 66: the phone and its handset behind the glass, and a plate with a handset over it. The light comes from
//the side given (-1 from the left, 1 from the right): the edge facing it is lit, the other side is in shade, and the glass mirrors the sky.
export function paintBooth(context, x, y = 90, light = -1) {
	rect(context, x, y, 28, 66, '#c02020');
	rect(context, light < 0 ? x : x + 26, y, 2, 66, '#e05038');
	rect(context, light < 0 ? x + 2 : x + 25, y, 1, 66, '#f08868');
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
	rect(context, x + 4, y + 12, 20, 6, fade('#f8e0c0', 0.3));
	rect(context, light < 0 ? x + 22 : x, y, 6, 66, fade('#1a0818', 0.3));
	rect(context, x, y + 62, 28, 4, '#901818');
	rect(context, x, y + 62, 28, 4, fade('#1a0818', 0.25));
}

//The booth as a box in the view of a camera (see camera in view.js) with its door towards the camera, 26 wide and deep and 70 tall,
//at the place of its near left corner on the ground. The side that shows is in the shade.
export function paintBoothBox(context, view, left, near) {
	const paint = (from, to, low, high, color) => polygon(context, view.facing(left + from, left + to, low, high, near), color);
	paintBox(context, view, { left, right: left + 26, high: 70, far: near + 26, near }, { top: '#901818', side: '#7a1420', front: '#c02020' });
	paint(24, 26, 0, 70, '#e05038');
	paint(3.5, 22.5, 20, 58, '#8ab0d0');
	paint(3.5, 22.5, 50, 58, '#c0c8d0');
	paint(9, 18, 30, 47, '#2a2a2a');
	paint(11, 16, 39, 44, '#c8c8c8');
	paint(5.5, 7.5, 32, 47, '#101010');
	paint(12.5, 13.5, 20, 58, '#c02020');
	paint(3.5, 22.5, 39, 40.4, '#c02020');
	paint(3.5, 22.5, 60, 67, '#f0e8d8');
	paint(9, 17, 62, 65, '#202020');
	paint(0, 26, 0, 4, '#901818');
}

//the rain that starts at four o'clock, drawn over everything on the open-air screens until Shadow's disk is wiped.
//It takes the colours away from all that is under it. A room wider than the screen gives its width.
export const rain = rainOver(320);

export function rainOver(width) {
	return {
		id: 'rain',
		baseline: 1000,
		visible: g => g.flag('raining'),
		draw: (context, time) => {
			rect(context, 0, 0, width, 200, '#38405870');
			for (let i = 0; i < width * 90 / 320; i++)
				rect(context, Math.floor(i * 37 + time / 30) % width, Math.floor(i * 53 + time / 6) % 200, 1, 4, '#a0b0d0');
		}
	};
}

//puddles with rings of raindrops, each given by its middle and half its width
export function paintPuddles(context, time, puddles) {
	for (const [x, y, wide] of puddles) {
		ellipse(context, x, y, wide, 3, '#5c6880');
		ellipse(context, x - 2, y - 1, wide - 5, 1, '#94a4bc');
		const ring = time / 70 % 10;
		ellipse(context, x + Math.floor(time / 700) * 7 % wide - wide / 2, y, ring / 2, 1, '#b8c8dc');
	}
}

//how far away the trolleybus is at the time, from the given distance on, or null while none is passing
export function trolleybusDistance(time, nearest = 0.75) {
	const part = time % trolleybusEvery / 9000;
	if (part > 1)
		return null;

	return nearest + 11 * (trolleybusComing(time) ? 1 - part : part);
}

//every other one comes towards the camera
export const trolleybusComing = time => Math.floor(time / trolleybusEvery) % 2 === 1;

//the number of its line, 11 by 5
export function paintLineNumber(context, x, y, color, size = 1) {
	paintDots(context, lineNumber, x, y, color, size);
}

const driver = { coat: '#4c6080', cap: '#283050', skin: '#d8a888', moustache: true };

//the trolleybus, so wide and with its wheels at the given place, seen from behind or from the front, with its poles up to the wires
export function paintTrolleybus(context, middle, y, width, coming) {
	const height = Math.round(width * 1.2),
		x = Math.round(middle - width / 2),
		top = y - height,
		//a part of it, given in hundredths of its width and height
		part = (left, down, wide, tall, color) => {
			const from = x + Math.round(width * left / 100),
				start = top + Math.round(height * down / 100);

			rect(context, from, start, Math.max(1, x + Math.round(width * (left + wide) / 100) - from),
				Math.max(1, top + Math.round(height * (down + tall) / 100) - start), color);
		};

	for (const side of [-1, 1])
		polygon(context, [middle + side * width * 0.15, top, middle + side * width * 0.15 + 1, top, middle + side * width * 0.14 + 1, y - width * 2.9,
			middle + side * width * 0.14, y - width * 2.9], '#2a2a2a');

	part(-4, 97, 108, 5, '#00000050');
	part(8, 88, 18, 12, '#141418');
	part(74, 88, 18, 12, '#141418');
	part(3, 0, 94, 4, '#a09880');
	part(0, 3, 100, 89, '#e4dcc0');
	part(0, 54, 100, 34, '#b02c28');
	part(0, 54, 100, 3, '#d85048');
	part(0, 88, 100, 4, '#3c3a40');
	part(0, 3, 4, 85, '#00000020');
	part(96, 3, 4, 85, '#00000038');

	//the number of the line in its window
	if (width >= 16) {
		const size = width >= 44 ? 2 : 1;
		rect(context, Math.round(middle - 5.5 * size) - 2, top + 1, 11 * size + 4, 5 * size + 2, '#181818');
		paintLineNumber(context, Math.round(middle - 5.5 * size), top + 2, '#f8e860', size);
	}

	if (coming) {
		part(6, 19, 88, 33, '#2c3850');
		part(8, 21, 40, 20, '#50688c');
		part(52, 21, 40, 12, '#50688c');
		part(49, 19, 2, 33, '#1c1c20');

		//the driver with his cap
		paintPerson(context, x + width * 0.69, top + height * 0.96, height * 0.7, driver, { low: top + height * 0.52 });
		part(14, 46, 20, 2, '#101014');
		part(60, 48, 22, 2, '#101014');
		part(36, 62, 28, 8, '#901c1c');
		part(8, 68, 14, 9, '#fff8d0');
		part(78, 68, 14, 9, '#fff8d0');
		part(24, 71, 5, 4, '#f0a030');
		part(71, 71, 5, 4, '#f0a030');
		part(40, 78, 20, 6, '#f0f0f0');
		part(-6, 24, 5, 12, '#202024');
		part(101, 24, 5, 12, '#202024');
	}
	else {
		part(14, 19, 72, 26, '#2c3850');
		part(16, 21, 30, 10, '#50688c');
		part(26, 34, 10, 11, '#584438');
		part(56, 32, 11, 13, '#48404c');
		part(22, 60, 56, 20, '#982420');
		for (let slat = 63; slat < 79; slat += 5)
			part(26, slat, 48, 2, '#701818');
		part(5, 60, 9, 12, '#ff4830');
		part(86, 60, 9, 12, '#ff4830');
		part(5, 74, 9, 6, '#f0a030');
		part(86, 74, 9, 6, '#f0a030');
		part(88, 4, 2, 52, '#60605c');
		part(95, 4, 2, 52, '#60605c');
		for (let rung = 10; rung < 54; rung += 9)
			part(88, rung, 9, 2, '#60605c');
	}
}

export function paintPavement(context, width, height) {
	blend(context, 0, streetFloor, width, height - streetFloor, ['#7a7a7a', '#6a6a6a', '#5a5a5a'], 16);
}
