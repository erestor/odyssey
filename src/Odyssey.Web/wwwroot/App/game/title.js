import { blend, ellipse, fade, finish, glow, polygon, rect, speckle, track } from '../engine/paint.js';
import { smallLettering } from './view.js';

const desk = 156,
	//the screen of the monitor, four by three
	tube = { x: 68, y: 12, width: 184, height: 138 },
	//the stops of the journey on the map, and where their names stand
	stops = { newYork: [102, 78], brno: [232, 70], prague: [210, 66], elba: [220, 98], brazil: [114, 136] },
	labels = [
		['NEW YORK', stops.newYork, 72, 84],
		['PRAGUE', stops.prague, 182, 68],
		['BRNO', stops.brno, 232, 76],
		['ELBA', stops.elba, 226, 102],
		['BRAZIL', stops.brazil, 84, 126]
	],
	lands = [
		[[68, 20, 100, 16, 122, 30, 118, 52, 108, 66, 104, 82, 96, 92, 84, 96, 68, 92], '#3a8a3a'],
		[[92, 104, 116, 100, 138, 112, 144, 130, 132, 150, 100, 150, 94, 128], '#3a8a3a'],
		[[190, 44, 204, 30, 230, 22, 252, 26, 252, 96, 238, 92, 232, 112, 224, 110, 214, 90, 196, 88, 186, 70], '#5a9a4a'],
		[[196, 122, 252, 116, 252, 150, 206, 150], '#c8a860'],
		[[172, 28, 182, 24, 186, 36, 176, 42], '#5a9a4a'],
		[[216, 96, 223, 96, 222, 101, 217, 101], '#5a9a4a']
	];

//the title is a reviewer's desk in 1994, at night: the game's name and the menu are drawn by the engine onto the monitor's screen
export function paintTitle(context, width, height) {
	blend(context, 0, 0, width, desk, ['#141020', '#1e182e', '#2a2238'], 24);
	paintWindow(context);
	paintWall(context);
	blend(context, 0, desk, width, height - desk, ['#5a3e28', '#4a3020', '#2e1c12'], 16);
	rect(context, 0, desk, width, 1, '#7a5636');
	for (let x = -40; x < width; x += 46)
		track(context, [[x, height], [x + 30 + (x - 140) / 8, desk + 1]], fade('#2e1c12', 0.35), 1);

	paintMonitor(context);
	paintLeft(context);
	paintRight(context);
	finish(context, width, height, { light: '#a0c8ff', shade: '#08060e', tone: 0.2, vignette: 0.5, colors: 192 });
}

//the window: Brno at dusk over the roofs, with the two spires of Petrov, lit windows and a tram on its wire
function paintWindow(context) {
	rect(context, 2, 12, 52, 92, '#3a2a1c');
	context.save();
	context.beginPath();
	context.rect(6, 16, 44, 84);
	context.clip();
	context.translate(-4, 0);
	blend(context, 8, 16, 54, 84, ['#1a1440', '#4a2058', '#a04a58', '#f09050'], 16);
	speckle(context, 8, 16, 54, 30, '#d0d0ff', 12, 3);
	for (const [x, y, length] of [[12, 52, 22], [34, 44, 24]])
		rect(context, x, y, length, 1, '#6a2a58');

	polygon(context, [8, 86, 8, 72, 20, 70, 28, 62, 44, 60, 62, 70, 62, 86], '#2a1a34');
	for (const x of [34, 40]) {
		rect(context, x, 46, 4, 16, '#1c1228');
		polygon(context, [x - 1, 46, x + 2, 30, x + 5, 46], '#1c1228');
	}

	rect(context, 30, 54, 16, 8, '#1c1228');
	polygon(context, [8, 100, 8, 82, 16, 76, 24, 82, 24, 78, 36, 78, 36, 84, 46, 74, 56, 84, 62, 80, 62, 100], '#120c1c');
	for (const [x, y] of [[11, 86], [18, 90], [28, 84], [31, 92], [42, 86], [49, 90], [56, 88], [14, 96], [46, 96]])
		rect(context, x, y, 2, 2, '#f0d070');

	rect(context, 8, 73, 54, 1, fade('#0a0612', 0.7));
	rect(context, 20, 93, 14, 5, '#c02020');
	rect(context, 20, 93, 14, 2, '#f0e8d0');
	rect(context, 26, 74, 1, 19, '#0a0612');
	context.restore();
	rect(context, 27, 16, 2, 84, '#3a2a1c');
	rect(context, 6, 56, 44, 2, '#3a2a1c');
	rect(context, 0, 102, 56, 4, '#4a3624');
	rect(context, 6, 16, 3, 84, fade('#ffffff', 0.08));
}

//the wall: a shelf of game boxes, a calendar of the year and a few notes pinned under it
function paintWall(context) {
	rect(context, 264, 46, 56, 3, '#4a3624');
	const boxes = ['#c03030', '#3060c0', '#e0c040', '#40a040', '#8040a0', '#e07020'];
	for (let box = 0; box < 9; box++) {
		const tall = 22 + box * 7 % 6;
		rect(context, 266 + box * 6, 46 - tall, 5, tall, boxes[box % 6]);
		rect(context, 267 + box * 6, 52 - tall, 3, 4, '#e8e0d0');
		rect(context, 266 + box * 6, 46 - tall, 1, tall, fade('#ffffff', 0.2));
	}

	rect(context, 266, 60, 26, 30, '#e8e0d0');
	rect(context, 266, 60, 26, 8, '#c02020');
	smallLettering(context, '1994', 271, 62, '#f8f0e0');
	for (let row = 0; row < 4; row++) {
		for (let day = 0; day < 6; day++)
			rect(context, 269 + day * 4, 72 + row * 4, 2, 2, row === 2 && day === 3 ? '#c02020' : '#8a8478');
	}

	rect(context, 298, 62, 18, 14, '#f0e080');
	rect(context, 300, 66, 12, 1, '#6a5a20');
	rect(context, 300, 70, 9, 1, '#6a5a20');
	rect(context, 300, 82, 16, 18, '#e8e0d0');
	rect(context, 302, 86, 12, 1, '#8a8478');
	rect(context, 302, 90, 12, 1, '#8a8478');
	rect(context, 302, 94, 8, 1, '#8a8478');
}

//the monitor on its base unit, with the keyboard in front. Its screen shows the map of the journey; the engine draws the game's name
//and the menu over it. The light of the screen falls on the desk
function paintMonitor(context) {
	glow(context, 160, 84, 160, 110, '#4080d0', 0.35);
	rect(context, 80, 166, 160, 13, '#b8b0a0');
	rect(context, 80, 166, 160, 2, '#d8d0c0');
	rect(context, 80, 177, 160, 2, '#8a8478');
	rect(context, 88, 170, 52, 4, '#3a3a3a');
	rect(context, 90, 171, 36, 1, '#1a1a1a');
	rect(context, 146, 170, 52, 4, '#3a3a3a');
	rect(context, 208, 170, 8, 3, '#8a8478');
	rect(context, 222, 170, 3, 2, '#f0c020');
	rect(context, 228, 170, 3, 2, '#40e060');
	rect(context, 130, 160, 60, 6, '#a8a090');
	rect(context, 58, 3, 204, 158, '#c8c0b0');
	rect(context, 58, 3, 204, 3, '#e0d8c8');
	rect(context, 58, 3, 3, 158, '#e0d8c8');
	rect(context, 259, 3, 3, 158, '#a8a090');
	rect(context, 58, 157, 204, 4, '#a8a090');
	rect(context, tube.x - 3, tube.y - 3, tube.width + 6, tube.height + 6, '#8a8478');
	rect(context, tube.x - 1, tube.y - 1, tube.width + 2, tube.height + 2, '#1a1a1a');
	paintMap(context);
	for (let line = tube.y; line < tube.y + tube.height; line += 2)
		rect(context, tube.x, line, tube.width, 1, fade('#000000', 0.14));

	polygon(context, [tube.x + 2, tube.y + 2, 120, tube.y + 2, 84, 60, tube.x + 2, 60], fade('#ffffff', 0.05));
	rect(context, 236, 153, 8, 2, '#8a8478');
	rect(context, 224, 153, 8, 2, '#8a8478');
	rect(context, 70, 153, 3, 2, '#40e060');
	rect(context, 96, 184, 128, 14, '#d8d0c0');
	rect(context, 96, 184, 128, 1, '#f0e8d8');
	rect(context, 96, 196, 128, 2, '#a8a090');
	for (let row = 0; row < 3; row++) {
		for (let key = 0; key < 23; key++)
			rect(context, 99 + key * 5 + row, 186 + row * 3, 4, 2, '#a8a090');
	}

	rect(context, 126, 195, 60, 1, '#a8a090');
	track(context, [[160, 179], [164, 182], [160, 184]], '#3a3a3a', 1);
	glow(context, 160, 182, 130, 18, '#4080d0', 0.22);
}

//the journey: the Atlantic with the Americas on one side and Europe on the other, and Marinel's route in red from New York to Brno,
//Elba, Brazil, Prague and back, with the jumbo on its way
function paintMap(context) {
	const { x, y, width, height } = tube;
	blend(context, x, y, width, height, ['#123060', '#18407a', '#123060'], 12);
	for (let wave = 0; wave < 40; wave++)
		rect(context, x + wave * 37 % (width - 6), y + 4 + wave * 53 % (height - 8), 4, 1, fade('#6090d0', 0.35));

	for (let line = 1; line < 4; line++) {
		rect(context, x, y + line * 34, width, 1, fade('#80a8e0', 0.12));
		rect(context, x + line * 46, y, 1, height, fade('#80a8e0', 0.12));
	}

	for (const [land, color] of lands) {
		polygon(context, land.map(value => value + 1), '#0c2040');
		polygon(context, land, color, '#3a7a3a', 0.3);
	}

	rect(context, 112, 124, 14, 6, '#2a6a2a');
	rect(context, 100, 132, 10, 4, '#2a6a2a');
	polygon(context, [222, 64, 228, 58, 236, 62, 232, 68], '#8a8a70');
	const route = [stops.newYork, stops.brno, stops.elba, stops.brazil, stops.prague, stops.newYork];
	for (let leg = 0; leg < route.length - 1; leg++) {
		const [fromX, fromY] = route[leg],
			[toX, toY] = route[leg + 1],
			bow = [0, 0, 14, -16, -10][leg];

		for (let step = 0; step <= 1; step += 0.04) {
			const lift = Math.sin(step * Math.PI) * bow;
			rect(context, Math.round(fromX + (toX - fromX) * step), Math.round(fromY + (toY - fromY) * step + lift), 2, 1, '#f04030');
		}
	}

	for (const [name, [stopX, stopY], labelX, labelY] of labels) {
		rect(context, stopX - 2, stopY - 2, 5, 5, '#1a0c04');
		rect(context, stopX - 1, stopY - 1, 3, 3, '#ffe060');
		rect(context, labelX - 1, labelY - 1, name.length * 4 + 1, 7, fade('#0c2040', 0.75));
		smallLettering(context, name, labelX, labelY, '#f0f0e0');
	}

	polygon(context, [146, 66, 160, 64, 166, 58, 169, 58, 166, 64, 172, 63, 174, 60, 176, 60, 175, 65, 148, 69], '#1a0c04');
	polygon(context, [148, 67, 160, 65, 166, 60, 167, 60, 165, 65, 172, 64, 174, 61, 174, 65, 149, 68], '#f0f0f0');
	rect(context, 152, 66, 12, 1, '#3060c0');
	ellipse(context, 236, 136, 9, 9, '#0c2040');
	polygon(context, [236, 128, 239, 136, 236, 144, 233, 136], '#f04030');
	polygon(context, [228, 136, 236, 134, 244, 136, 236, 138], '#f0f0e0');
	smallLettering(context, '1994', 74, 140, '#80a8e0');
}

//left of the monitor: an issue of Score, a joystick with its cable, a mug gone cold and a pencil
function paintLeft(context) {
	polygon(context, [4, 172, 50, 166, 56, 196, 10, 200, 4, 200], '#c02020');
	polygon(context, [4, 172, 50, 166, 51, 169, 4, 175], '#e04030');
	smallLettering(context, 'SCORE', 10, 176, '#f8f0e0');
	rect(context, 12, 184, 30, 12, '#2a3a6a');
	ellipse(context, 27, 190, 6, 4, '#f0c040');
	rect(context, 44, 172, 6, 2, '#f0e040');
	ellipse(context, 40, 160, 18, 5, fade('#08060e', 0.4));
	rect(context, 24, 150, 32, 10, '#2a2a2a');
	rect(context, 24, 150, 32, 2, '#4a4a4a');
	rect(context, 28, 153, 6, 3, '#c02020');
	rect(context, 38, 122, 4, 28, '#3a3a3a');
	ellipse(context, 40, 120, 5, 5, '#c02020');
	ellipse(context, 38, 118, 2, 2, '#f06050');
	track(context, [[56, 156], [64, 162], [62, 170], [80, 174]], '#1a1a1a', 1);
	rect(context, 2, 140, 14, 16, '#e8e8e0');
	rect(context, 2, 140, 14, 2, '#3a2a1a');
	rect(context, 16, 143, 4, 2, '#e8e8e0');
	rect(context, 18, 143, 2, 8, '#e8e8e0');
	rect(context, 16, 149, 4, 2, '#e8e8e0');
	rect(context, 4, 146, 3, 8, fade('#ffffff', 0.4));
	track(context, [[60, 182], [86, 190]], '#e0c040', 2);
	rect(context, 85, 189, 3, 2, '#2a2a2a');
}

//right of the monitor: the desk lamp, the price list, and the disks: the original, and the copies with their labels written by hand
function paintRight(context) {
	rect(context, 296, 150, 20, 4, '#2a5a3a');
	track(context, [[306, 150], [300, 124], [284, 112]], '#2a5a3a', 2);
	polygon(context, [270, 106, 286, 100, 292, 114, 274, 120], '#3a8a5a');
	polygon(context, [274, 120, 292, 114, 290, 117, 276, 122], '#f8f0c0');
	glow(context, 276, 150, 44, 34, '#f8e0a0', 0.4);
	polygon(context, [248, 182, 284, 180, 288, 200, 250, 200], '#f0ecd8');
	smallLettering(context, 'PRICES', 256, 184, '#2a2a2a');
	for (let row = 0; row < 3; row++) {
		rect(context, 255, 191 + row * 3, 18, 1, '#8a8478');
		rect(context, 278, 191 + row * 3, 6, 1, row === 2 ? '#c02020' : '#8a8478');
	}

	for (const [x, y, label] of [[296, 160, '#e8e0d0'], [288, 170, '#f0e080'], [298, 178, '#e8e0d0']]) {
		rect(context, x, y, 22, 22, '#1a1a1a');
		rect(context, x, y, 22, 1, '#3a3a3a');
		rect(context, x + 4, y, 12, 7, '#a8a8b0');
		rect(context, x + 12, y + 1, 3, 5, '#1a1a1a');
		rect(context, x + 2, y + 10, 18, 10, label);
		rect(context, x + 4, y + 13, 12, 1, '#3a3a6a');
		rect(context, x + 4, y + 16, 8, 1, '#3a3a6a');
	}

	rect(context, 264, 136, 44, 16, '#1a1a2a');
	rect(context, 264, 136, 44, 2, '#3a3a5a');
	rect(context, 266, 140, 40, 7, '#c8a848');
	smallLettering(context, 'DARK FORCE', 267, 141, '#1a1a2a');
	rect(context, 264, 152, 44, 3, '#0e0e18');
}
