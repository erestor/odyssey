import { blend, clipped, ellipse, fade, finish, glow, polygon, rect, seeded, speckle, track } from '../../engine/paint.js';
import { hallFloor, hallRoom, paintDome, paintHaze, paintWaySign, sideExit, visitorLooks } from '../invex.js';
import { paintPerson, walked } from '../people.js';
import { area, lettering, paintOn, paintShaded, paintShadows, plane, shadeOn } from '../view.js';

//the stand is seen from a little above, as one of many in the hall: its back wall runs away to the right
const back = plane(34, 146, 80, 262, 136, 60),
	lamps = [0.1, 0.3, 0.5, 0.7, 0.9],
	tired = 3, //the lamp that blinks
	//the places of the two TVs along the wall
	tvs = [0.1, 0.225];

//pavilion Sigma: the Score magazine stand, open in both acts
export default {
	name: 'rooms.invexScore',
	music: 'invex',
	...hallRoom,
	//the counter stands in the right corner of the stand
	walkArea: [0, hallFloor, 248, hallFloor, 252, 170, 306, 170, 308, hallFloor, 320, hallFloor, 320, 199, 0, 199],
	background: paintBackground,
	entries: {
		map: { x: 30, y: 180, dir: 'E' },
		exhibition: { x: 312, y: 172, dir: 'S' }
	},
	objects: [
		{
			id: 'life',
			baseline: 2,
			draw: paintLife
		},
		sideExit('map', 'invexScore.invex', 'left', 'invexMap'),
		{
			//the doorway behind the counter and the sign over it
			...sideExit('exhibition', 'invexScore.historyOfComputers', 'right', 'invexHistory', 'score'),
			polygon: [255, 27, 319, 27, 319, 199, 309, 199, 309, 133, 264, 133, 264, 64, 255, 64],
			walkTo: { x: 313, y: 152, dir: 'N' }
		},
		{
			id: 'consoles',
			name: 'invexScore.consoles',
			...area(back, 0.1, 0.34, 0.12, 0.5),
			walkTo: { x: 84, y: 158, dir: 'N' },
			look: g => g.say('invexScore.segaConsolesWithFight'), //Sega consoles, with a fight for every controller.
			interact: g => g.say('invexScore.boyOfTenBeatsMe') //A boy of ten beats me before I sit down.
		},
		{
			id: 'cdPc',
			name: 'invexScore.cdPc',
			...area(back, 0.42, 0.57, 0.14, 0.58),
			walkTo: { x: 146, y: 158, dir: 'N' },
			look: g => g.say('invexScore.pcWithCdDriveSix') //A PC with a CD drive. Six hundred megabytes on one disc. Who could ever fill that?
		},
		{
			id: 'issues',
			name: 'invexScore.issues',
			...area(back, 0.66, 0.8, 0, 0.3),
			walkTo: { x: 196, y: 158, dir: 'N' },
			look: g => g.say('invexScore.newIssueOfScoreExcalibur'), //The new issue of Score. "Excalibur" is not mentioned once. Professional courtesy, I suppose.
			interact: g => g.say('invexScore.theyAreForSubscribers') //They are for subscribers. I am a competitor.
		},
		{
			id: 'crowd',
			name: 'invexScore.crowd',
			x: 20,
			y: 92,
			width: 14,
			height: 48,
			look: g => g.say('invexScore.halfOfBrnoCame') //Half of Brno came to look at a magazine stand.
		}
	]
};

//the light: the skylights of the dome fill the hall with a cool haze that swallows its far end, and the five spotlights on the sign
//light the white stand warm from above; the screens of the TVs and the PC glow blue, and everything stands on a small shadow of its own
function paintBackground(context, width, height) {
	paintDome(context, width, 74);
	paintHaze(context, width, 26, 74, '#c8d0dc', 0.5, true);
	paintShafts(context);
	paintBanners(context);
	blend(context, 0, 70, width, 30, ['#bcc0cc', '#aaacb8', '#9c9aa2'], 12);
	blend(context, 0, 98, width, height - 98, ['#a29c94', '#8c8478', '#70685c', '#544c44'], 32);
	for (let y = 108; y < height; y += 6 + (y - 100) / 5)
		rect(context, 0, Math.round(y), width, 1, fade('#3a3228', 0.3));

	//the neighbour, with a name and a product nobody understands
	paintNeighbour(context, -6, 'RAM', '#3060c0');
	paintCrowd(context);
	paintHaze(context, width, 60, 132, '#b8bcc8', 0.35);
	paintExhibition(context, width);
	paintStand(context);
	paintShadows(context, width, height, shadows(), '#200808', 0.4);
	paintConsoles(context);
	paintComputer(context);
	paintMagazines(context);
	paintCounter(context);
	paintCables(context);
	finish(context, width, height, { light: '#fff0d0', shade: '#1a1828', tone: 0.18, vignette: 0.35, colors: 192 });
}

//the light falls from the skylights in wide pale shafts
function paintShafts(context) {
	for (const [top, bottom] of [[60, 20], [150, 170], [236, 290]])
		polygon(context, [top - 10, 0, top + 10, 0, bottom + 24, 110, bottom - 24, 110], fade('#eef4ff', 0.08));
}

//the shadows of the counter, the pallet and the magazines that slid off it, on the carpet under the spotlights
function shadows() {
	const [left, floor] = back(0.655).map(Math.round),
		issues = [[178, 152, 3], [196, 155, -2], [214, 149, 2], [206, 163, 4]];

	return [
		[252, 170, 305, 170, 309, 174, 248, 174],
		[left - 2, floor + 5, left + 36, floor + 5, left + 38, floor + 8, left - 4, floor + 8],
		...issues.map(([x, y, lean]) => [x + lean + 1, y + 1, x + 12 + lean, y + 1, x + 12, y + 7, x + 1, y + 7])
	];
}

//banners hanging from the ribs, lit from the skylights above
function paintBanners(context) {
	for (const [x, light, color, shade] of [[14, '#e05058', '#c03040', '#902030'], [72, '#5080d0', '#3060b0', '#204888'],
		[228, '#f0b050', '#d09030', '#a06c20']]) {
		rect(context, x + 8, 0, 1, 12, '#d0d4d8');
		rect(context, x, 12, 18, 2, '#f4f4f0');
		paintShaded(context, [x, 14, x + 18, 14, x + 18, 50, x, 50], [light, color, shade], 10);
		rect(context, x + 14, 14, 4, 36, fade(shade, 0.7));
		polygon(context, [x, 50, x + 18, 50, x + 9, 56], shade);

		//a diskette, whatever the hall exhibits
		rect(context, x + 4, 22, 10, 11, '#f0f0e8');
		rect(context, x + 6, 22, 6, 4, color);
		rect(context, x + 6, 28, 6, 4, shade);
	}
}

function paintNeighbour(context, x, name, color) {
	blend(context, x, 70, 30, 34, ['#e8e8ec', '#c8c8d2', '#a8a8b4'], 8);
	rect(context, x + 28, 70, 2, 34, '#8a8a98');
	glow(context, x + 15, 84, 18, 9, '#80c0e8', 0.4, 10);
	rect(context, x, 66, 30, 11, color);
	lettering(context, name, x + 6, 67, '#ffffff');
	rect(context, x + 3, 80, 10, 8, '#2a2a34');
	rect(context, x + 4, 81, 8, 6, '#50a0c0');
	rect(context, x + 16, 80, 10, 8, '#2a2a34');
	rect(context, x + 17, 81, 8, 6, '#60b070');
	rect(context, x + 1, 92, 26, 12, '#8a8a98');
	rect(context, x + 1, 92, 26, 1, '#c8c8d0');
}

//the way into the history of computers: a dark doorway in the bright hall, and the first of its glass cases in the light of a lamp,
//with the line of years that begins over it
function paintExhibition(context, width) {
	paintShaded(context, [260, 66, width, 66, width, 136, 260, 136], ['#343a5a', '#262a46', '#1a1c32'], 12);
	rect(context, 260, 66, width - 260, 2, '#6a74a0');
	rect(context, 266, 76, width - 266, 60, '#e0a030');
	blend(context, 268, 78, width - 268, 58, ['#0c0e1c', '#141830', '#1e2240'], 12);

	//the lamp, its light, and the year on the line that runs on to the right
	glow(context, 291, 108, 22, 26, '#ffe8b8', 0.4, 12);
	polygon(context, [289, 80, 293, 80, 307, 130, 275, 130], '#fff0c028');
	rect(context, 288, 78, 6, 3, '#4a5068');
	rect(context, 289, 81, 4, 1, '#fffbe0');
	lettering(context, '1971', 279, 84, '#f4f0e0');
	rect(context, 291, 95, width - 291, 2, '#e0a030');
	ellipse(context, 291, 96, 3, 3, '#f4f0e0');
	ellipse(context, 291, 96, 2, 2, '#e0a030');

	//the case: a chip under a magnifying glass on a plinth
	paintShaded(context, [277, 122, 305, 122, 305, 136, 277, 136], ['#8c6c50', '#54402e'], 6);
	rect(context, 277, 121, 28, 1, '#c09870');
	polygon(context, [282, 102, 288, 102, 281, 121, 277, 121, 277, 115], '#ffffff24');
	for (const [x, y, wide, high] of [[277, 101, 28, 1], [277, 101, 1, 20], [304, 101, 1, 20]])
		rect(context, x, y, wide, high, '#b0c0e0');

	track(context, [[290, 113], [294, 119]], '#8a8e98', 1);
	ellipse(context, 287, 110, 6, 6, '#e0b040');
	ellipse(context, 287, 110, 4, 4, '#c0dcec');
	rect(context, 285, 109, 4, 2, '#3a3a44');
	paintWaySign(context, 255, 28, 64, ['HISTORY OF', 'COMPUTERS'], ['#343c6c', '#1c2044'], '#e0a030', true);
}

//visitors on the way to the next stand, the further the smaller
function paintCrowd(context) {
	const random = seeded(14),
		people = [];
	for (let x = -2; x < 320; x += 7) {
		if (x < 34)
			people.push([x + random() * 4, 106 + random() * 20]);
	}

	for (const [index, [x, y]] of [...people, [6, 140], [24, 136]].sort((a, b) => a[1] - b[1]).entries())
		paintPerson(context, x, y, 14 + (y - 106) * 0.7, visitorLooks[index * 5 % visitorLooks.length], { dir: 'EWNS'[index % 4] });
}

//white panels in frames of aluminium on a red carpet, the sign with its lamps above
function paintStand(context) {
	polygon(context, [6, 174, 316, 174, 316, 178, 6, 178], fade('#1a1410', 0.3));
	paintShaded(context, [24, 147, 262, 136, 312, 172, 10, 172], ['#a43a36', '#8a2a2c', '#6a1c20'], 12);
	polygon(context, [10, 172, 312, 172, 312, 174, 10, 174], '#40100f');
	shadeOn(context, back, 0, 1, 0, 1, ['#f4f0e4', '#d8d6cc', '#aeaca6'], 12);
	for (const along of lamps)
		paintLight(context, along);

	for (let joint = 0; joint <= 5; joint++)
		track(context, [back(joint / 5), back(joint / 5, 1)], '#a0a6ac', joint % 5 ? 1 : 3);

	paintOn(context, back, 0, 1, 0, 0.03, '#70767e');
	paintOn(context, back, 0, 1, 0.5, 0.515, '#b8bec4');
	paintOn(context, back, -0.01, 1.01, 0.7, 1.08, '#5a0c10');
	shadeOn(context, back, -0.01, 1.01, 0.73, 1.08, ['#e8403a', '#c81c20', '#9a1418'], 10);
	paintOn(context, back, -0.01, 1.01, 1.06, 1.08, '#f88a7c');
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
		glow(context, x + 0.5, y + 6, 7, 4, '#fff4c8', 0.8, 10);
		polygon(context, [x - 3, y - 2, x + 3, y - 2, x + 4, y + 4, x - 4, y + 4], '#2a2e34');
		rect(context, x - 3, y - 2, 6, 1, '#6a7078');
		rect(context, x - 3, y + 4, 7, 1, '#fff8d0');
	}
}

//the pool of light of a lamp on the panels
function paintLight(context, along) {
	const [x, y] = back(along, 0.5);
	polygon(context, [...back(along - 0.04, 0.7), ...back(along + 0.04, 0.7), ...back(along + 0.075, 0.3), ...back(along, 0.2), ...back(along - 0.075, 0.3)],
		fade('#fffcea', 0.5));

	glow(context, x, y, 16, 24, '#fff6d8', 0.6, 12);
}

//a low cabinet with two TVs and the consoles
function paintConsoles(context) {
	shadeOn(context, back, 0.08, 0.36, 0, 0.16, ['#565a66', '#3a3e48', '#2a2c34'], 8);
	paintOn(context, back, 0.08, 0.36, 0.14, 0.17, '#9a9ea8');
	for (const along of tvs) {
		const [x, y] = back(along + 0.055, 0.36);
		glow(context, x, y, 22, 18, '#90b8ff', 0.5, 12);
	}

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
	glow(context, left + 12, top - 16, 20, 16, '#a0c4ff', 0.45, 12);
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
	paintShaded(context, [254, 141, 304, 141, 304, 170, 254, 170], ['#d42a2c', '#b01c20', '#821418'], 10);
	rect(context, 254, 141, 50, 2, '#f0ece0');
	polygon(context, [304, 141, 308, 133, 308, 160, 304, 170], '#62100f');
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
		ellipse(context, x, y + 6, 6, 3, '#40101850');
		polygon(context, [...back(0.61, 0.7), ...back(0.79, 0.7), ...back(0.79, 0.31), ...back(0.61, 0.31)], '#2020303a');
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
		const [x, y] = [[24, 104], [12, 108], [6, 112]][Math.floor(time / 5300) % 3];
		ellipse(context, x, y, 9, 9, '#ffffff80');
		ellipse(context, x, y, 4, 4, '#ffffff');
	}
}

//visitors walking along the aisle, seen beside the stand until they pass behind it
function paintPassing(context, time) {
	clipped(context, [[0, 0, 32, 140]], () => {
		for (const [index, look] of visitorLooks.entries()) {
			const dir = index % 2 ? 1 : -1,
				way = (time * (0.016 + index * 0.0015) + index * 71) % 380 - 30;

			paintPerson(context, dir > 0 ? way : 320 - way, 111 + index % 3, 19, look, { dir: dir > 0 ? 'E' : 'W', walk: walked(way + 30, 19) });
		}
	});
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

const pulls = { side: true, lean: -0.14, hands: [[17.6, 23], [18.4, 22]] },
	boys = [
		{ build: 'child', top: 'sweater', cut: 'tousled', coat: '#d08030', hair: '#5a3018', pants: '#3a4a7a', poses: { pulls } },
		{ build: 'child', top: 'tee', trim: '#f0e0a0', coat: '#408050', hair: '#d8b060', pants: '#5a5048', poses: { pulls } },
		{ build: 'child', top: 'sweater', coat: '#a03a6a', hair: '#2a1c12', pants: '#2e3a5a' }
	];

//two boys who pull at one controller, while a third one plays
function paintBoys(context, time) {
	const tug = Math.round(Math.sin(time / 330) * 2),
		[x, y] = [116 + tug, 133];

	track(context, [[102, 139], [108, 145], [x - 1, y + 1]], '#1a1a1e', 1);
	paintPerson(context, x - 8, 152, 33, boys[0], { dir: 'E', pose: 'pulls' });
	paintPerson(context, x + 11, 151, 31, boys[1], { dir: 'W', pose: 'pulls' });
	rect(context, x - 2, y - 1, 7, 4, '#101014');
	rect(context, x - 1, y, 1, 1, '#8a8a90');
	rect(context, x + 3, y, 1, 1, '#e03030');

	//the third one sits on the carpet with his back to everybody and his legs crossed
	ellipse(context, 57, 152, 5, 2, '#26304c');
	ellipse(context, 67, 152, 5, 2, '#26304c');
	paintPerson(context, 62, 165 + Math.floor(time / 400) % 2, 33, boys[2], { dir: 'N', low: 153 });
}
