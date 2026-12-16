import { dither, ellipse, polygon, rect, seeded, speckle } from '../../engine/paint.js';
import { hallFloor, hallRoom, paintDome, paintVisitor, sideExit, visitorLooks } from '../invex.js';
import { track } from '../maps.js';
import { area, lettering, paintOn, plane } from '../view.js';

//the stand is seen from a little above, as one of many in the hall: its back wall runs away to the right
const back = plane(34, 146, 80, 262, 136, 60),
	lamps = [0.1, 0.3, 0.5, 0.7, 0.9],
	tired = 3, //the lamp that blinks
	//the places of the two TVs along the wall
	tvs = [0.1, 0.225];

//pavilion Sigma: the Score magazine stand, open in both acts
export default {
	name: 'Score stand',
	music: 'invex',
	...hallRoom,
	//the counter stands in the right corner of the stand
	walkArea: [0, hallFloor, 248, hallFloor, 252, 170, 306, 170, 308, hallFloor, 320, hallFloor, 320, 199, 0, 199],
	background: paintBackground,
	entries: {
		map: { x: 30, y: 180, dir: 'E' },
		exhibition: { x: 290, y: 180, dir: 'W' }
	},
	objects: [
		{
			id: 'life',
			x: 0,
			y: 0,
			width: 0,
			height: 0,
			baseline: 2,
			draw: paintLife
		},
		sideExit('map', 'Invex', 'left', 'invexMap'),
		sideExit('exhibition', 'History of computers', 'right', 'invexHistory', 'score'),
		{
			id: 'consoles',
			name: 'Sega consoles',
			...area(back, 0.1, 0.34, 0.12, 0.5),
			walkTo: { x: 84, y: 158, dir: 'N' },
			look: g => g.say('Sega consoles, with a fight for every controller.'),
			interact: g => g.say('A boy of ten beats me before I sit down.')
		},
		{
			id: 'cdPc',
			name: 'PC with a CD drive',
			...area(back, 0.42, 0.57, 0.14, 0.58),
			walkTo: { x: 146, y: 158, dir: 'N' },
			look: g => g.say('A PC with a CD drive. Six hundred megabytes on one disc. Who could ever fill that?')
		},
		{
			id: 'issues',
			name: 'Pile of Score',
			...area(back, 0.66, 0.8, 0, 0.3),
			walkTo: { x: 196, y: 158, dir: 'N' },
			look: g => g.say('The new issue of Score. "Excalibur" is not mentioned once. Professional courtesy, I suppose.'),
			interact: g => g.say('They are for subscribers. I am a competitor.')
		},
		{
			id: 'crowd',
			name: 'Crowd',
			x: 264,
			y: 84,
			width: 56,
			height: 46,
			look: g => g.say('Half of Brno came to look at a magazine stand.')
		}
	]
};

function paintBackground(context, width, height) {
	paintDome(context, width, 74);
	paintBanners(context);
	dither(context, 0, 70, width, 30, '#a8a8b0', '#9a9aa4', 0.3);
	dither(context, 0, 98, width, height - 98, '#8a8478', '#7a7468', 0.35);
	for (let y = 108; y < height; y += 6 + (y - 100) / 5)
		rect(context, 0, Math.round(y), width, 1, '#7c766a');

	//the neighbours, each with a name and a product nobody understands
	paintNeighbour(context, -6, 'RAM', '#3060c0');
	paintNeighbour(context, 262, 'FAX', '#c06030');
	paintNeighbour(context, 294, 'CAD', '#3a8a6a');
	paintCrowd(context);
	paintStand(context);
	paintConsoles(context);
	paintComputer(context);
	paintMagazines(context);
	paintCounter(context);
	paintCables(context);
}

//banners hanging from the ribs
function paintBanners(context) {
	for (const [x, color, shade] of [[14, '#c03040', '#902030'], [72, '#3060b0', '#204888'], [228, '#d09030', '#a06c20'], [288, '#3a8a5a', '#2a6a44']]) {
		rect(context, x + 8, 0, 1, 12, '#d0d4d8');
		rect(context, x, 12, 18, 2, '#e8e8e8');
		rect(context, x, 14, 18, 36, color);
		rect(context, x + 14, 14, 4, 36, shade);
		polygon(context, [x, 50, x + 18, 50, x + 9, 56], color);

		//a diskette, whatever the hall exhibits
		rect(context, x + 4, 22, 10, 11, '#f0f0e8');
		rect(context, x + 6, 22, 6, 4, color);
		rect(context, x + 6, 28, 6, 4, shade);
	}
}

function paintNeighbour(context, x, name, color) {
	rect(context, x, 70, 30, 34, '#d8d8e0');
	rect(context, x + 28, 70, 2, 34, '#a0a0ac');
	rect(context, x, 66, 30, 11, color);
	lettering(context, name, x + 6, 67, '#ffffff');
	rect(context, x + 3, 80, 10, 8, '#2a2a34');
	rect(context, x + 4, 81, 8, 6, '#50a0c0');
	rect(context, x + 16, 80, 10, 8, '#2a2a34');
	rect(context, x + 17, 81, 8, 6, '#60b070');
	rect(context, x + 1, 92, 26, 12, '#8a8a98');
	rect(context, x + 1, 92, 26, 1, '#c8c8d0');
}

//visitors between the stands, the further the smaller
function paintCrowd(context) {
	const random = seeded(14),
		people = [];
	for (let x = -2; x < 320; x += 7) {
		if (x < 34 || x > 256)
			people.push([x + random() * 4, 106 + random() * 20]);
	}

	for (const [index, [x, y]] of [...people, [6, 140], [24, 136], [270, 132], [308, 134]].sort((a, b) => a[1] - b[1]).entries())
		paintVisitor(context, x, y, 14 + (y - 106) * 0.7, visitorLooks[index * 5 % visitorLooks.length], 0, index % 3 ? 1 : -1);
}

//white panels in frames of aluminium on a red carpet, the sign with its lamps above
function paintStand(context) {
	polygon(context, [24, 147, 262, 136, 312, 172, 10, 172], '#8a2a2c', '#7c2426', 0.4);
	polygon(context, [10, 172, 312, 172, 312, 174, 10, 174], '#5c1a1c');
	paintOn(context, back, 0, 1, 0, 1, '#ecebe4', '#e0dfd8', 0.3);
	for (const along of lamps)
		paintLight(context, along);

	for (let joint = 0; joint <= 5; joint++)
		track(context, [back(joint / 5), back(joint / 5, 1)], '#a0a6ac', joint % 5 ? 1 : 3);

	paintOn(context, back, 0, 1, 0, 0.03, '#8a9096');
	paintOn(context, back, 0, 1, 0.5, 0.515, '#b8bec4');
	paintOn(context, back, -0.01, 1.01, 0.7, 1.08, '#701014');
	paintOn(context, back, -0.01, 1.01, 0.73, 1.08, '#c81c20');
	paintOn(context, back, -0.01, 1.01, 1.06, 1.08, '#f07068');
	lettering(context, 'SCORE', 109, 67, '#601014', 0.045, 2);
	lettering(context, 'SCORE', 107, 65, '#ffffff', 0.045, 2);
	for (const along of [0.06, 0.16, 0.76, 0.86]) {
		const [x, y] = back(along, 0.9).map(Math.round);
		ellipse(context, x + 8, y, 6, 6, '#f0d040');
		polygon(context, [x + 8, y, x + 15, y - 4, x + 15, y + 4], '#c81c20');
		rect(context, x + 8, y - 4, 1, 2, '#601014');
	}

	track(context, [back(-0.01, 1.14), back(1.01, 1.14)], '#3a3e44', 1);
	for (const along of lamps) {
		const [x, y] = back(along, 1.12).map(Math.round);
		polygon(context, [x - 3, y - 2, x + 3, y - 2, x + 4, y + 4, x - 4, y + 4], '#2a2e34');
		rect(context, x - 3, y + 4, 7, 1, '#fff8d0');
	}
}

//the pool of light of a lamp on the panels
function paintLight(context, along) {
	polygon(context, [...back(along - 0.04, 0.7), ...back(along + 0.04, 0.7), ...back(along + 0.075, 0.3), ...back(along, 0.2), ...back(along - 0.075, 0.3)],
		'#fffdf0', '#ecebe4', 0.3);
}

//a low cabinet with two TVs and the consoles
function paintConsoles(context) {
	paintOn(context, back, 0.08, 0.36, 0, 0.16, '#4a4e58');
	paintOn(context, back, 0.08, 0.36, 0.14, 0.17, '#8a8e98');
	for (const along of tvs) {
		paintOn(context, back, along, along + 0.11, 0.17, 0.54, '#1c1c22');
		paintOn(context, back, along + 0.004, along + 0.106, 0.5, 0.53, '#3a3a42');
		const [x, y] = back(along + 0.03, 0.16).map(Math.round);
		rect(context, x, y + 1, 15, 4, '#101014');
		rect(context, x + 5, y, 5, 1, '#c02020');
		rect(context, x + 12, y + 2, 1, 1, '#ff4030');
	}
}

//the PC on its table, with a card that says why everybody stops here
function paintComputer(context) {
	const at = (along, up) => back(along, up).map(Math.round),
		[left, top] = at(0.415, 0.18);

	paintOn(context, back, 0.4, 0.6, 0.15, 0.19, '#a08060');
	for (const along of [0.405, 0.58])
		paintOn(context, back, along, along + 0.015, 0, 0.15, '#6a5440');

	//the monitor, the keyboard, the tower with its drives, and the speakers
	rect(context, left + 1, top - 25, 22, 20, '#d8ceb4');
	rect(context, left + 22, top - 25, 1, 20, '#a89e84');
	rect(context, left + 3, top - 23, 17, 14, '#182030');
	rect(context, left + 8, top - 5, 8, 4, '#b8ae94');
	rect(context, left + 1, top - 1, 21, 2, '#e8dec4');
	rect(context, left + 26, top - 29, 12, 29, '#d8ceb4');
	rect(context, left + 37, top - 29, 1, 29, '#a89e84');
	rect(context, left + 28, top - 26, 8, 3, '#b8ae94');
	rect(context, left + 28, top - 21, 8, 1, '#3a3a3a');
	rect(context, left + 30, top - 14, 4, 1, '#3a3a3a');
	rect(context, left + 28, top - 6, 2, 2, '#30d050');
	for (const x of [left - 4, left + 39]) {
		rect(context, x, top - 9, 4, 9, '#c8bea4');
		rect(context, x + 1, top - 7, 2, 2, '#3a3a3a');
		rect(context, x + 1, top - 4, 2, 3, '#3a3a3a');
	}

	const [cardX, cardY] = at(0.42, 0.69);
	rect(context, cardX, cardY, 40, 11, '#a08010');
	rect(context, cardX, cardY, 39, 10, '#f8e060');
	lettering(context, '600 MB', cardX + 3, cardY + 1, '#c01818');
}

//stacks of the new issue on a pallet, and those that slid off it
function paintMagazines(context) {
	const [left, floor] = back(0.655).map(Math.round),
		random = seeded(3);

	rect(context, left - 1, floor, 36, 2, '#a88050');
	for (const x of [left, left + 15, left + 30])
		rect(context, x, floor + 2, 4, 3, '#7a5a34');

	for (const [index, tall] of [17, 20, 13].entries()) {
		const x = left + index * 12;
		for (let issue = 0; issue < tall; issue++)
			rect(context, x + Math.floor(random() * 2), floor - 1 - issue, 10, 1, issue % 2 ? '#e8e4d8' : ['#c02828', '#b0a890', '#d0b030'][Math.floor(random() * 3)]);

		polygon(context, [x, floor - tall, x + 10, floor - tall, x + 12, floor - tall - 4, x + 2, floor - tall - 4], '#e0c030');
		polygon(context, [x + 2, floor - tall - 2, x + 11, floor - tall - 2, x + 12, floor - tall - 4, x + 2, floor - tall - 4], '#c02020');
	}

	for (const [x, y, lean] of [[178, 152, 3], [196, 155, -2], [214, 149, 2], [206, 163, 4]]) {
		polygon(context, [x + lean, y, x + 11 + lean, y, x + 11, y + 5, x, y + 5], '#e0c030');
		polygon(context, [x + lean, y, x + 11 + lean, y, x + 10 + lean * 0.7, y + 2, x + lean * 0.7, y + 2], '#c02020');
	}
}

//the desk for subscribers, and a T-shirt on the wall over it
function paintCounter(context) {
	polygon(context, [254, 141, 262, 133, 308, 133, 304, 141], '#e8e0cc');
	rect(context, 254, 141, 50, 29, '#b81c20');
	rect(context, 254, 141, 50, 2, '#f0ece0');
	polygon(context, [304, 141, 308, 133, 308, 160, 304, 170], '#801418');
	rect(context, 254, 167, 50, 3, '#5a1014');
	ellipse(context, 279, 155, 9, 9, '#f0d040');
	polygon(context, [279, 155, 290, 149, 290, 161], '#b81c20');
	rect(context, 279, 149, 2, 3, '#601014');

	//the forms with a pen, the cash box, and posters in their tubes
	polygon(context, [260, 139, 263, 135, 274, 135, 271, 139], '#ffffff');
	track(context, [[263, 137], [271, 137]], '#8a8a9a', 1);
	track(context, [[273, 138], [278, 135]], '#2040a0', 1);
	rect(context, 279, 130, 13, 8, '#4a6a4a');
	rect(context, 279, 130, 13, 2, '#6a8a6a');
	rect(context, 284, 133, 3, 2, '#d0d0d0');
	for (const [x, top, color] of [[294, 115, '#f0ece0'], [297, 119, '#d8c8a8'], [300, 113, '#f0ece0'], [302, 118, '#c8b890']]) {
		rect(context, x, top, 3, 17, color);
		rect(context, x, top, 3, 1, '#4a4038');
	}

	rect(context, 293, 126, 13, 12, '#5a5e68');
	rect(context, 293, 126, 13, 1, '#8a8e98');

	const [x, y] = back(0.89, 0.66).map(Math.round);
	rect(context, x + 7, y - 2, 1, 3, '#5a5a5a');
	track(context, [[x + 1, y + 3], [x + 7, y], [x + 14, y + 3]], '#5a5a5a', 1);
	polygon(context, [x + 3, y + 2, x + 12, y + 2, x + 18, y + 7, x + 15, y + 11, x + 12, y + 8, x + 12, y + 22, x + 3, y + 22, x + 3, y + 8, x, y + 11, x - 3, y + 7],
		'#202028');
	ellipse(context, x + 7, y + 12, 3, 3, '#f0d040');
	polygon(context, [x + 7, y + 12, x + 12, y + 10, x + 12, y + 14], '#202028');
}

//the cables taped across the carpet
function paintCables(context) {
	const cable = [[160, 143], [164, 152], [152, 164], [148, 176], [140, 199]];
	track(context, cable, '#1a1a1e', 2);
	track(context, [[92, 146], [104, 154], [130, 158], [154, 162]], '#1a1a1e', 1);
	for (const [x, y] of [[158, 157], [148, 173], [143, 188], [112, 155]]) {
		rect(context, x - 5, y, 12, 3, '#d8c030');
		for (let stripe = -4; stripe < 6; stripe += 4)
			rect(context, x + stripe, y, 2, 3, '#2a2a2a');
	}

	speckle(context, 20, 152, 230, 18, '#a04040', 40, 6);
}

//what moves here: visitors behind the stand, the games, the boys with one controller, the disc tray, flashes of cameras and a tired lamp
function paintLife(context, time) {
	paintPassing(context, time);
	if (time % 9000 > 7600 && Math.floor(time / 90) % 3) {
		const [x, y] = back(lamps[tired], 1.12).map(Math.round);
		rect(context, x - 3, y + 4, 7, 1, '#5a5648');
		context.globalAlpha = 0.16;
		polygon(context, [...back(0.61, 0.7), ...back(0.79, 0.7), ...back(0.79, 0.31), ...back(0.61, 0.31)], '#202030');
		context.globalAlpha = 1;
	}

	paintJumper(context, time);
	paintFight(context, time);
	paintBoys(context, time);

	//the encyclopedia on the monitor, and the tray that slides out with the disc on it
	const [left, top] = back(0.415, 0.18).map(Math.round),
		page = Math.floor(time / 2500) % 3,
		tray = Math.round(Math.max(0, Math.min(1, Math.sin(time / 1500) * 2)) * 6);
	rect(context, left + 4, top - 22, 15, 12, ['#205080', '#306040', '#703050'][page]);
	rect(context, left + 5, top - 21, 6, 5, ['#f0d070', '#80c0f0', '#f0a0a0'][page]);
	for (let line = 0; line < 4; line++)
		rect(context, left + 12 - (line > 1 ? 7 : 0), top - 21 + line * 3, line > 1 ? 13 : 6, 1, '#e0e8f0');

	if (tray) {
		rect(context, left + 28, top - 25, 8, 1 + tray / 2, '#8a8270');
		rect(context, left + 29, top - 25 + tray / 2, 6, 2, '#e8f0ff');
		rect(context, left + 31, top - 25 + tray / 2, 2, 1, '#f080c0');
	}

	const flash = time % 5300;
	if (flash < 140) {
		const [x, y] = [[276, 104], [12, 108], [312, 110]][Math.floor(time / 5300) % 3];
		context.globalAlpha = 0.5;
		ellipse(context, x, y, 9, 9, '#ffffff');
		context.globalAlpha = 1;
		ellipse(context, x, y, 4, 4, '#ffffff');
	}
}

//visitors walking along the aisle, seen on both sides of the stand
function paintPassing(context, time) {
	context.save();
	context.beginPath();
	context.rect(0, 0, 32, 140);
	context.rect(264, 0, 56, 113);
	context.clip();
	for (const [index, look] of visitorLooks.entries()) {
		const dir = index % 2 ? 1 : -1,
			way = (time * (0.016 + index * 0.0015) + index * 71) % 380 - 30;

		paintVisitor(context, Math.round(dir > 0 ? way : 320 - way), 111 + index % 3, 19, look, Math.floor(time / 190 + index) % 2, dir);
	}

	context.restore();
}

//the top left corner of the picture of a TV, 20x21 pixels
function screenOf(tv) {
	return back(tvs[tv] + 0.012, 0.48).map(Math.round);
}

//a game where somebody runs and jumps for coins
function paintJumper(context, time) {
	const [x, y] = screenOf(0),
		shift = Math.floor(time / 90),
		jump = Math.max(0, Math.round(Math.sin(time / 260) * 6));

	rect(context, x, y, 20, 21, '#50a0f0');
	for (let column = 0; column < 20; column++) {
		const ground = (column + shift) % 26;
		if (ground < 21)
			rect(context, x + column, y + 16, 1, 5, ground % 4 ? '#b07030' : '#804818');
		if (ground < 21)
			rect(context, x + column, y + 15, 1, 1, '#40b040');
		if ((column + shift) % 9 === 0)
			rect(context, x + column, y + 7, 1, 2, '#f8e040');
	}

	rect(context, x + 6, y + 10 - jump, 3, 3, '#2040d0');
	rect(context, x + 6, y + 13 - jump, 3, 2, '#e03030');
}

//a game where two fighters hit each other
function paintFight(context, time) {
	const [x, y] = screenOf(1),
		beat = Math.floor(time / 240) % 6,
		life = Math.floor(time / 1500) % 7;

	rect(context, x, y, 20, 21, '#702848');
	rect(context, x, y + 15, 20, 6, '#a07850');
	rect(context, x + 1, y + 1, 8 - life, 1, '#f0e040');
	rect(context, x + 11, y + 1, 8 - life / 2, 1, '#f0e040');
	const reach = beat === 2 || beat === 3 ? 2 : 0;
	rect(context, x + 5 + reach, y + 7, 2, 2, '#f0c0a0');
	rect(context, x + 4 + reach, y + 9, 3, 4, '#f0f0f0');
	rect(context, x + 4 + reach, y + 13, 3, 4, '#f0f0f0');
	rect(context, x + 13, y + 7 + (beat === 3 ? 1 : 0), 2, 2, '#c08060');
	rect(context, x + 13, y + 9, 3, 4, '#3080e0');
	rect(context, x + 13, y + 13, 3, 4, '#3080e0');
	if (reach)
		rect(context, x + 9, y + 9, 4, 1, '#f0c0a0');
	if (beat === 5)
		rect(context, x + 9, y + 10, 4, 1, '#c08060');
}

//two boys who pull at one controller, while a third one plays
function paintBoys(context, time) {
	const tug = Math.round(Math.sin(time / 330) * 2),
		[x, y] = [116 + tug, 133];

	track(context, [[102, 139], [108, 145], [x - 1, y + 1]], '#1a1a1e', 1);
	paintVisitor(context, x - 11, 152, 31, { coat: '#d08030', hair: '#5a3018', pants: '#3a4a7a' });
	paintVisitor(context, x + 13, 151, 29, { coat: '#408050', hair: '#d8b060', pants: '#5a5048' }, 0, -1);
	rect(context, x - 8, y, 7, 2, '#b86c24');
	rect(context, x + 4, y, 7, 2, '#306840');
	rect(context, x - 2, y - 1, 7, 4, '#101014');
	rect(context, x - 1, y, 1, 1, '#8a8a90');
	rect(context, x + 3, y, 1, 1, '#e03030');

	//the third one sits on the carpet with his back to everybody
	ellipse(context, 62, 152, 8, 5, '#2e3a5a');
	rect(context, 56, 139, 12, 12, '#a03a6a');
	ellipse(context, 62, 135 + Math.floor(time / 400) % 2, 4, 4, '#2a1c12');
}
