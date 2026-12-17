import { dither, ellipse, gradient, polygon, rect, seeded, speckle } from '../../engine/paint.js';
import { sideExit, streetFloor, streetRoom } from '../brno.js';
import { track } from '../maps.js';
import { area, paintOn, plane, smallLettering } from '../view.js';

//the shack is seen at three quarters: the front with the door and the window, and the gable end to the left
const front = plane(108, streetFloor, 72, 232, 150, 60),
	gable = plane(108, streetFloor, 72, 70, 150, 58);

//Bob's wooden shack by Radlická, with smoke from the chimney: the fireplace heats, the power is saved for the computer
export default {
	name: 'Bob\'s shack',
	music: 'prague',
	...streetRoom,
	background: paintBackground,
	entries: {
		map: { x: 30, y: 182, dir: 'E' },
		door: { x: 160, y: 172, dir: 'S', sound: 'door' }
	},
	objects: [
		sideExit('map', 'Prague', 'left', 'pragueMap'),
		{
			id: 'train',
			x: 0,
			y: 0,
			width: 0,
			height: 0,
			draw: paintTrain
		},
		{
			id: 'yard',
			x: 0,
			y: 0,
			width: 0,
			height: 0,
			draw: paintYard
		},
		{
			id: 'life',
			x: 0,
			y: 0,
			width: 0,
			height: 0,
			draw: paintLife
		},
		{
			id: 'hedgehog',
			x: 0,
			y: 0,
			width: 0,
			height: 0,
			baseline: 158,
			draw: paintHedgehog
		},
		{
			id: 'window',
			name: 'Window',
			...area(front, 0.71, 0.935, 0.42, 0.69),
			walkTo: { x: 210, y: 166, dir: 'N' },
			look: g => g.say('A monitor glows inside, and a fire burns. The computer gets the power, the fireplace does the heating.'),
			interact: g => g.say('I knock on doors, not windows.')
		},
		{
			id: 'door',
			name: 'Door',
			...area(front, 0.323, 0.516, 0, 0.76),
			walkTo: { x: 160, y: 170, dir: 'N' },
			look: g => g.say('A plank door. No bell. Bell would use power.'),
			interact: knock,
			useItem: {
				recommendation: g => g.say('The name is still blank. Bob will want a name on it.'),
				filledRecommendation: showRecommendation
			}
		}
	]
};

async function knock(g) {
	g.sound('knock');
	await g.say('(knock knock)');
	await g.wait(600);
	if (!g.flag('bobLetIn')) {
		await g.say('bob', 'Nobody\'s home. Especially not for Macrospore.');
		return;
	}

	await g.say('bob', 'It\'s open, pilot.');
	await g.goTo('bobInside', 'door');
}

//Penguin's recommendation gets Marinel in, but not yet trusted
async function showRecommendation(g) {
	await g.say('bob', 'Who\'s there?');
	await g.say('A friend of Penguin. With a recommendation.');
	await g.say('bob', 'Slide it under the door.');
	g.take('filledRecommendation');
	g.sound('paper');
	await g.narrate('Marinel slides the recommendation under the door.');
	await g.say('bob', [
		'Penguin\'s stamp. Hm.',
		'Come in. But don\'t touch the joystick.'
	]);
	g.setFlag('bobLetIn');
	await g.goTo('bobInside', 'door');
}

function paintBackground(context, width, height) {
	paintRadlicka(context, width, height);
	paintShack(context);
	paintRoof(context);
	paintFront(context);
}

//the grey flats on the hill, the wooded slope, the railway on its embankment, the allotments and the dirt road
function paintRadlicka(context, width, height) {
	const random = seeded(57),
		hill = x => 44 + Math.sin(x / 47) * 5 + Math.sin(x / 19) * 2;

	gradient(context, 0, 0, width, 60, ['#8c9cb0', '#a8b4c0', '#c4ccd0']);
	for (const [x, y, wide] of [[50, 12, 40], [94, 17, 26], [268, 9, 44], [236, 15, 24]])
		ellipse(context, x, y, wide, 4, '#b8c0cc', '#a4b0bc', 0.4);

	for (const [x, top, wide] of [[6, 22, 30], [40, 16, 18], [118, 24, 40], [232, 20, 22], [260, 25, 46]]) {
		rect(context, x, top, wide, 34, '#a8acb0');
		rect(context, x + wide - 3, top, 3, 34, '#949aa2');
		for (let y = top + 3; y < 48; y += 4) {
			for (let column = x + 2; column < x + wide - 4; column += 4)
				rect(context, column, y, 2, 2, random() < 0.15 ? '#e8d8a0' : '#788494');
		}
	}

	for (let x = 0; x < width; x++)
		rect(context, x, Math.round(hill(x)), 1, 66, '#3c5430');
	for (let row = 0; row < 8; row++) {
		for (let x = -6 + row % 2 * 6; x < width + 8; x += 12) {
			const left = x + random() * 7,
				y = hill(left) + 2 + row * 7 + random() * 4,
				size = 6 + random() * 3,
				turned = random() < 0.12;

			const green = ['#4c6838', '#44602f', '#587440'][Math.floor(random() * 3)];
			ellipse(context, left, y, size, Math.round(size * 0.8), turned ? '#907c34' : green, '#34482a', 0.3);
			ellipse(context, left - 2, y - 2, Math.round(size / 2), 2, turned ? '#b09840' : '#6c884c');
		}
	}

	//the railway
	polygon(context, [0, 103, width, 103, width, 116, 0, 116], '#6c6c54', '#5c6440', 0.45);
	rect(context, 0, 102, width, 2, '#948c80');
	for (let x = 1; x < width; x += 4)
		rect(context, x, 101, 2, 1, '#5c4838');
	rect(context, 0, 100, width, 1, '#b0b4b8');

	gradient(context, 0, 115, width, streetFloor - 115, ['#648048', '#5c7c40', '#4c6c34']);
	paintAllotments(context);

	//the road, with ruts and a puddle, and flat stones to the door
	gradient(context, 0, streetFloor, width, height - streetFloor, ['#847860', '#8c7c64', '#786a54']);
	for (const [y, color] of [[171, '#6c5f4a'], [186, '#64573f']]) {
		for (let x = 0; x < width; x += 3)
			rect(context, x, Math.round(y + Math.sin(x / 31) * 2), 3, 3, color);
	}
	speckle(context, 0, 158, width, 41, '#a4967c', 130, 7);
	speckle(context, 0, 158, width, 41, '#5c503c', 130, 8);
	ellipse(context, 262, 180, 22, 4, '#5c503c');
	ellipse(context, 262, 180, 20, 3, '#98a8b4', '#b4c0c8', 0.4);
	for (let x = 0; x < width; x += 5)
		rect(context, x + random() * 4, 154 + random() * 3, 1 + random() * 2, 3, '#5c7c40');
	for (const [x, y, wide] of [[160, 160, 12], [156, 167, 9], [163, 173, 10]]) {
		ellipse(context, x, y + 1, wide, 3, '#54483a');
		ellipse(context, x, y, wide, 3, '#a09c90', '#8c887c', 0.3);
	}
}

//little gardens below the railway, each with a hut, beds and a tree, behind a wire fence
function paintAllotments(context) {
	for (const [x, color, roof] of [[8, '#7c9ca8', '#8c3c30'], [246, '#b0a060', '#4c5c48'], [294, '#a86c50', '#504840']]) {
		rect(context, x, 115, 18, 12, color);
		rect(context, x + 14, 115, 4, 12, '#00000028');
		polygon(context, [x - 2, 115, x + 9, 109, x + 20, 115], roof);
		rect(context, x + 3, 118, 4, 4, '#e8e4c8');
		rect(context, x + 9, 118, 4, 9, '#4c3c2c');
	}
	for (const [x, y] of [[36, 120], [56, 117], [280, 119]]) {
		rect(context, x - 1, y, 2, 10, '#5c4430');
		ellipse(context, x, y - 1, 7, 6, '#54783c', '#6c9048', 0.4);
		for (const [dx, dy] of [[-3, 0], [2, -3], [4, 1], [-1, 3]])
			rect(context, x + dx, y + dy, 1, 1, '#d84030');
	}
	for (let row = 0; row < 3; row++) {
		const y = 130 + row * 4;
		for (const [from, to] of [[0, 62], [238, 320]]) {
			rect(context, from, y, to - from, 2, '#6c5438');
			for (let x = from + row; x < to; x += 4)
				rect(context, x, y - 1, 2, 2, row === 1 ? '#8cac50' : '#4c8040');
		}
	}
	for (const [from, to] of [[0, 66], [236, 320]]) {
		for (const y of [140, 144, 148])
			rect(context, from, y, to - from, 1, '#8c949080');
		for (let x = from + 4; x < to; x += 15)
			rect(context, x, 138, 2, 14, '#74583c');
	}
}

//the walls of old planks in all shades, with knots, nails and odd boards nailed over the holes, and the logs at the corner
function paintShack(context) {
	const random = seeded(23),
		woods = ['#80644a', '#8a6c4c', '#78593e', '#907454', '#84684c'];

	polygon(context, [66, 152, 108, 160, 236, 153, 232, 150, 108, 156], '#00000040');
	polygon(context, [...gable(0, 1), ...gable(1, 1), ...gable(0.5, 1.5)], '#5c4430');
	for (const [surface, boards, shade] of [[gable, 1, '#00000030'], [front, 4, null]]) {
		for (let row = 0; row < 11; row++) {
			const low = row / 11,
				high = (row + 1) / 11;

			let from = 0;
			for (let board = 0; board < boards; board++) {
				const to = board === boards - 1 ? 1 : Math.min(0.95, from + 0.15 + random() * 0.25),
					color = woods[Math.floor(random() * woods.length)];

				paintOn(context, surface, from, to, low, high, color, '#6c5038', 0.12);
				const [x, y] = surface(from + (to - from) * random(), low + 0.045);
				if (random() < 0.4)
					ellipse(context, x, y, 2, 1, '#543a26');

				const [nail, nailY] = surface(from + 0.015, low + 0.045);
				rect(context, nail, nailY, 1, 1, '#3c3430');
				from = to;
			}
			track(context, [surface(0, low), surface(1, low)], '#4c3626', 1);
		}
		if (shade)
			paintOn(context, surface, 0, 1, 0, 1, shade);
	}

	//the boards of the gable under the roof stand upright
	for (let part = 0.1; part < 1; part += 0.13)
		track(context, [gable(part, 1), gable(part, 1.5 - Math.abs(part - 0.5))], '#443222', 1);
	paintOn(context, gable, 0.32, 0.7, 0.55, 0.68, '#8c8c74');
	paintOn(context, gable, 0.4, 0.62, 1.08, 1.24, '#20242c');

	//patches: a board from a crate, a strip of tin and a board painted blue once
	paintOn(context, front, 0.54, 0.69, 0.2, 0.31, '#b09468');
	paintOn(context, front, 0.8, 0.97, 0.12, 0.24, '#8c989c', '#748084', 0.4);
	paintOn(context, front, 0.03, 0.25, 0.83, 0.93, '#5c8098');
	for (const [along, up] of [[0.55, 0.25], [0.675, 0.25], [0.81, 0.18], [0.95, 0.18], [0.04, 0.87], [0.235, 0.87]]) {
		const [x, y] = front(along, up);
		rect(context, x, y, 1, 1, '#282420');
	}
	paintOn(context, front, 0, 1, 0.94, 1, '#00000050');

	for (let y = 92; y < 156; y += 8) {
		ellipse(context, 108, y, 4, 4, '#54402c');
		ellipse(context, 108, y, 3, 3, '#b08c5c');
		rect(context, 107, y - 1, 2, 2, '#80603c');
	}
}

//tar paper in strips, mossy, weighed down with stones and a tyre, and a chimney that was built without a level
function paintRoof(context) {
	const roof = (along, up) => [100 - up * 14 + along * (138 - up * 10), 88 + along * 5 - up * (36 + along * 9)];

	polygon(context, [86, 50, 89, 54, 67, 97, 62, 95], '#4c3828');
	paintOn(context, roof, 0, 1, 0, 1, '#48423e', '#3c3632', 0.3);
	for (let strip = 1; strip < 5; strip++) {
		track(context, [roof(0, strip / 5), roof(1, strip / 5)], '#2c2826', 1);
		track(context, [roof(0, strip / 5 + 0.03), roof(1, strip / 5 + 0.03)], '#5c544e', 1);
	}
	paintOn(context, roof, 0.44, 0.6, 0.42, 0.8, '#5c5048', '#48423e', 0.3);
	paintOn(context, roof, 0, 1, -0.06, 0.02, '#6c5038');
	track(context, [roof(0, 1), roof(1, 1)], '#5c5048', 2);

	for (const [along, up, wide] of [[0.1, 0.2, 9], [0.2, 0.75, 7], [0.66, 0.16, 10], [0.9, 0.35, 7], [0.5, 0.9, 6]]) {
		const [x, y] = roof(along, up);
		ellipse(context, x, y, wide, 3, '#5c7434', '#48423e', 0.35);
		ellipse(context, x - 1, y - 1, Math.round(wide / 2), 1, '#80984c');
	}
	for (const [along, up] of [[0.05, 0.5], [0.36, 0.1], [0.53, 0.14], [0.78, 0.5], [0.94, 0.1]]) {
		const [x, y] = roof(along, up);
		ellipse(context, x, y + 1, 4, 3, '#282422');
		ellipse(context, x, y, 4, 3, '#94948c');
		rect(context, x - 2, y - 2, 3, 1, '#bcbcb0');
	}

	const [x, y] = roof(0.3, 0.48);
	ellipse(context, x, y, 10, 6, '#1c1c20');
	ellipse(context, x, y - 1, 8, 4, '#34343a');
	ellipse(context, x, y, 5, 2, '#48423e');

	for (let row = 0; row < 12; row++) {
		const left = 199 + Math.round(Math.sin(row / 3) * 1.5) + (row > 7 ? 1 : 0),
			top = 67 - row * 3;

		rect(context, left, top, 12, 3, '#54382c');
		for (const [brick, [x, wide]] of (row % 2 ? [[0, 2], [3, 4], [8, 4]] : [[0, 4], [5, 4], [10, 2]]).entries())
			rect(context, left + x, top, wide, 2, ['#945444', '#844838', '#a4604c'][(row + brick) % 3]);

		rect(context, left + 10, top, 2, 3, '#00000040');
	}
	rect(context, 199, 31, 15, 3, '#6c6460');
	rect(context, 199, 31, 15, 1, '#948c84');
}

//the door with its brace, the horseshoe and the spot worn by knocking; the frame of the window, the meter and the old rudder
function paintFront(context) {
	rect(context, 145, 99, 30, 3, '#54402c');
	rect(context, 145, 100, 3, 55, '#54402c');
	rect(context, 172, 100, 3, 54, '#44321f');
	for (let board = 0; board < 4; board++) {
		rect(context, 148 + board * 6, 102, 6, 50, ['#6c4c30', '#745436', '#64462c', '#705032'][board]);
		rect(context, 148 + board * 6, 102, 1, 50, '#38281a');
	}
	polygon(context, [150, 140, 154, 140, 171, 114, 167, 114], '#8c6a44');
	for (const y of [109, 139]) {
		rect(context, 149, y, 22, 5, '#8c6a44');
		rect(context, 149, y, 22, 1, '#a88458');
		rect(context, 151, y + 2, 1, 1, '#282420');
		rect(context, 168, y + 2, 1, 1, '#282420');
	}
	ellipse(context, 160, 122, 4, 3, '#a48864');
	rect(context, 167, 127, 2, 6, '#30302c');
	rect(context, 165, 129, 3, 1, '#8c9094');
	for (const [x, y, wide, high] of [[157, 103, 1, 4], [163, 103, 1, 4], [158, 106, 1, 2], [162, 106, 1, 2], [159, 107, 3, 1]])
		rect(context, x, y, wide, high, '#b0b4b8');

	rect(context, 193, 105, 34, 3, '#a08058');
	rect(context, 193, 105, 3, 22, '#947450');
	rect(context, 224, 105, 3, 22, '#7c6040');
	rect(context, 191, 125, 38, 3, '#a88860');
	rect(context, 191, 128, 38, 1, '#44321f');

	//the meter and its thin cable from the eaves
	rect(context, 183, 92, 1, 20, '#181818');
	rect(context, 178, 111, 11, 14, '#30343a');
	rect(context, 179, 112, 9, 12, '#b8bcc0');
	rect(context, 180, 113, 7, 3, '#181818');
	smallLettering(context, '0', 182, 119, '#b03028');

	//the rudder of some plane that had no more use for it
	polygon(context, [118, 157, 118, 110, 124, 104, 130, 106, 139, 124, 140, 146, 134, 157], '#00000040');
	polygon(context, [116, 157, 116, 109, 121, 103, 127, 104, 136, 122, 137, 146, 131, 157], '#d8d4c8');
	polygon(context, [130, 130, 137, 130, 137, 146, 132, 146], '#b0aca0');
	for (const y of [124, 138, 148])
		rect(context, 118, y, 13, 1, '#b0aca0');
	for (const [y, color] of [[110, '#f4f4f0'], [113, '#c83c30']])
		rect(context, 118, y, 13, 3, color);
	polygon(context, [118, 110, 124, 113, 118, 116], '#28488c');
	rect(context, 116, 109, 1, 48, '#8c8c84');
	for (const y of [114, 131, 149]) {
		rect(context, 112, y, 5, 3, '#50565c');
		rect(context, 113, y + 1, 1, 1, '#c8ccd0');
	}
	smallLettering(context, 'OK', 120, 128, '#28305c');
}

//a red railcar with its trailer on the embankment, seen on both sides of the shack
function paintTrain(context, time) {
	const x = Math.round(time % 52000 * 0.05 - 120);
	if (x > 330)
		return;

	context.save();
	context.beginPath();
	context.rect(0, 80, 64, 24);
	context.rect(238, 80, 82, 24);
	context.clip();
	for (const left of [x, x + 52]) {
		rect(context, left, 88, 50, 11, '#c03c30');
		rect(context, left, 86, 50, 2, '#a8a49c');
		rect(context, left, 89, 50, 5, '#f0e4c4');
		for (let window = 4; window < 46; window += 6)
			rect(context, left + window, 89, 4, 4, window === 22 ? '#38322e' : '#fce8a0');
		rect(context, left + 21, 89, 6, 10, '#982c24');
		rect(context, left, 98, 50, 1, '#68201c');
		for (const wheel of [7, 39]) {
			rect(context, left + wheel, 98, 4, 3, '#202024');
			rect(context, left + wheel + 1, 99, 1, 1, '#8c9094');
		}
		rect(context, left + 50, 96, 2, 1, '#282828');
	}
	rect(context, x + 101, 95, 1, 2, '#fff8c0');
	context.restore();
}

//the yard in front of the railway: the leaning pole with the only cable, the woodshed, the chopping block and the pole of the windsock
function paintYard(context) {
	track(context, [[250, 152], [243, 42]], '#6c5440', 3);
	track(context, [[249, 152], [242, 42]], '#94765a', 1);
	track(context, [[236, 48], [251, 46]], '#5c4634', 2);
	rect(context, 236, 44, 2, 3, '#e8ece8');
	rect(context, 249, 42, 2, 3, '#e8ece8');
	track(context, [[237, 45], [218, 68], [184, 92]], '#181818', 1);
	track(context, [[250, 43], [284, 51], [320, 47]], '#181818', 1);

	//the woodshed: logs under a roof of corrugated tin
	rect(context, 264, 114, 46, 41, '#3c2c20');
	for (let row = 0; row < 6; row++) {
		for (let log = 0; log < 7; log++) {
			const x = 268 + log * 6 + row % 2 * 2,
				y = 152 - row * 6;

			ellipse(context, x, y, 3, 3, '#6c4c30');
			ellipse(context, x, y, 2, 2, (row * 3 + log) % 4 ? '#c89c64' : '#b08450');
			rect(context, x, y, 1, 1, '#80603c');
		}
	}
	rect(context, 261, 112, 4, 45, '#80603c');
	rect(context, 309, 112, 4, 45, '#64482c');
	polygon(context, [256, 113, 262, 103, 312, 103, 319, 113], '#8c9498');
	for (let rib = 0; rib < 8; rib++)
		track(context, [[264 + rib * 6.5, 103], [259 + rib * 7.8, 112]], '#6c7478', 1);
	polygon(context, [290, 103, 298, 103, 301, 110, 291, 110], '#98603c');
	rect(context, 256, 113, 63, 2, '#4c5458');

	//a bow saw hung on the post
	track(context, [[256, 122], [254, 127], [254, 136], [256, 141]], '#d04030', 2);
	rect(context, 260, 121, 1, 21, '#d0d8dc');
	track(context, [[255, 122], [260, 121]], '#d04030', 1);
	track(context, [[255, 141], [260, 141]], '#d04030', 1);

	//the block with the axe in it, and what it has split
	ellipse(context, 240, 158, 10, 2, '#00000040');
	rect(context, 232, 147, 16, 10, '#70502f');
	ellipse(context, 240, 157, 8, 2, '#5c4028');
	ellipse(context, 240, 147, 8, 2, '#c8a06c');
	track(context, [[239, 145], [249, 131]], '#a87c48', 2);
	polygon(context, [234, 142, 241, 141, 243, 146, 236, 148], '#a8b0b8');
	for (const [x, y] of [[224, 157], [252, 158]]) {
		rect(context, x, y, 7, 2, '#c89c64');
		rect(context, x, y + 2, 7, 1, '#70502f');
	}

	rect(context, 44, 84, 2, 72, '#80603c');
	rect(context, 44, 84, 1, 72, '#a8845c');
}

//smoke, the weathervane, the sock, the window and the meter
function paintLife(context, time) {
	const wind = 0.7 + Math.sin(time / 2300) * 0.3;

	for (let i = 0; i < 9; i++) {
		const rise = (time / 110 + i * 8) % 72,
			x = 206 + rise * 0.55 * wind + Math.sin(rise / 11 + i * 2) * 2,
			alpha = Math.round(Math.max(0, 150 - rise * 2)).toString(16).padStart(2, '0');

		ellipse(context, Math.round(x), Math.round(29 - rise * 0.5), Math.round(3 + rise / 8), Math.round(2 + rise / 14), `#d8d8d8${alpha}`);
	}

	paintVane(context, time);
	paintSock(context, time, wind);
	paintWindow(context, time);

	//the wheel of the meter, which barely turns
	rect(context, 180 + Math.floor(time / 2600) % 7, 114, 1, 1, '#f04030');
	rect(context, 148, 152, 24, 2, Math.sin(time / 170) + Math.sin(time / 73) > 0.3 ? '#f0a848' : '#d88838');
}

//a tin plane on the ridge, which turns its nose into the wind, with a propeller
function paintVane(context, time) {
	const turn = Math.sin(time / 3100) * 0.5 + Math.sin(time / 900) * 0.12,
		long = Math.cos(turn),
		at = along => Math.round(100 - along * long);

	rect(context, 100, 34, 1, 19, '#30343a');
	rect(context, 96, 44, 9, 1, '#30343a');
	smallLettering(context, 'S', 91, 42, '#30343a');
	smallLettering(context, 'N', 107, 42, '#30343a');
	polygon(context, [at(9), 31, at(9), 34, at(-9), 34, at(-9), 32], '#484e58');
	polygon(context, [at(-6), 32, at(-9), 27, at(-11), 27, at(-10), 33], '#484e58');
	polygon(context, [at(4), 33, at(-1), 33, at(-3) + Math.round(turn * 8), 37, at(1) + Math.round(turn * 8), 37], '#687080');
	rect(context, at(1), 29, 3, 2, '#687080');
	const blade = [3, 1, 2][Math.floor(time / 60) % 3];
	rect(context, at(10), 32 - blade, 1, blade * 2 + 1, '#30343a');
}

//an old striped sock for a windsock, with a darned heel and a hole at the toe
function paintSock(context, time, wind) {
	for (let part = 0; part < 22; part++) {
		const drop = Math.round(part * part * 0.035 * (1.5 - wind) + Math.sin(time / 190 + part / 3) * part * 0.06),
			high = part > 11 ? 6 : 7,
			color = part < 2 || part > 18 ? '#c83c30' : part > 10 && part < 14 ? '#8c8c94' : part % 4 < 2 ? '#e8e4d8' : '#5878a0';

		rect(context, 46 + part, 85 + drop, 1, high, color);
		if (part > 10 && part < 17)
			rect(context, 46 + part, 85 + high + drop, 1, part < 12 || part > 15 ? 1 : 3, '#8c8c94');
		if (part === 20)
			rect(context, 46 + part, 87 + drop, 1, 2, '#e0b090');
	}
}

//the fire lights one side of the window and the monitor the other; between them Bob leans into the turns he flies
function paintWindow(context, time) {
	const flicker = Math.sin(time / 130) + Math.sin(time / 57) * 0.6,
		lean = Math.sin(time / 1700) * 3;

	for (let x = 0; x < 28; x++) {
		const warm = 14 + flicker - x;
		dither(context, 196 + x, 108, 1, 17, warm > 5 ? '#ffc868' : warm > 0 ? '#f0a860' : warm > -5 ? '#98a8c8' : '#a8d0f0',
			warm > 0 ? '#f09848' : '#80a8d8', 0.35);
	}

	context.save();
	context.beginPath();
	context.rect(196, 108, 28, 17);
	context.clip();
	const head = Math.round(210 + lean);
	polygon(context, [202, 125, 204 + lean * 0.6, 119, 216 + lean * 0.6, 119, 218, 125], '#2c2430');
	rect(context, head - 2, 116, 4, 4, '#2c2430');
	ellipse(context, head, 114, 4, 4, '#2c2430');
	rect(context, head - 5, 112, 2, 4, '#2c2430');
	rect(context, head + 3, 112, 2, 4, '#2c2430');
	context.restore();
	rect(context, 209, 108, 2, 17, '#947450');
	rect(context, 196, 116, 28, 1, '#947450');
}

//a hedgehog that crosses the grass, stopping now and then to sniff
function paintHedgehog(context, time) {
	const round = time % 64000,
		walked = round / 64000 * 46,
		step = Math.floor(walked),
		x = Math.round(334 - (step + Math.min(1, (walked - step) * 1.6)) * 8),
		moves = (walked - step) * 1.6 < 1,
		foot = moves ? Math.floor(time / 140) % 2 : 0;

	if (x < -16)
		return;

	ellipse(context, x + 6, 155, 6, 4, '#5c4834');
	for (let spine = 0; spine < 6; spine++)
		rect(context, x + 1 + spine * 2, 151 + (spine === 0 || spine === 5 ? 1 : spine % 2), 1, 2, '#b09c7c');
	rect(context, x - 2, 155, 4, 3, '#b08c68');
	rect(context, x - 3, 156 - (moves ? 0 : Math.floor(time / 200) % 2), 1, 1, '#181818');
	rect(context, x, 155, 1, 1, '#181818');
	rect(context, x + 3 + foot, 158, 1, 1, '#b08c68');
	rect(context, x + 9 - foot, 158, 1, 1, '#b08c68');
}
