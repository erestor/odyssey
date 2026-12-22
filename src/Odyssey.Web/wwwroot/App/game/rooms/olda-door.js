import { dither, ellipse, fade, finish, glow, rect, speckle } from '../../engine/paint.js';
import { smallLettering } from '../view.js';
import { evening } from './olda-building.js';

//Mr. Olda's office door, a close-up: shut before six, ajar after it, when he comes in and forgets it
export default {
	name: 'Mr. Olda\'s door',
	music: 'prague',
	map: true,
	background: paintBackground,
	objects: [
		{
			id: 'life',
			baseline: 2,
			draw: paintLife
		},
		{
			id: 'stairs',
			name: 'Lift down',
			polygon: [0, 176, 320, 176, 320, 200, 0, 200],
			look: g => g.say('The lift down to the street.'),
			exit: { room: 'oldaBuilding', entry: 'door' }
		},
		{
			id: 'door',
			name: 'Door',
			x: 110,
			y: 20,
			width: 100,
			height: 150,
			draw: (context, time, g) => {
				if (!evening(g))
					return;

				rect(context, 196, 24, 10, 146, '#101018');
				rect(context, 198, 60, 4, 60, (time / 200 | 0) % 3 ? '#4080c0' : '#c04040');
			},
			look: g => g.say(evening(g) ?
				'Mr. Olda\'s door, ajar. Through the gap: the glow of a monitor, and gunfire.' :
				'Mr. Olda\'s door. Shut.'),
			interact: openDoor
		},
		{
			id: 'plate',
			name: 'Door plate',
			x: 136,
			y: 40,
			width: 48,
			height: 12,
			look: g => g.say('A brass plate: "Mr. Olda. Publisher."'),
			interact: g => g.say('It doesn\'t come off. I tried, a little.')
		},
		{
			id: 'bell',
			name: 'Bell',
			x: 222,
			y: 84,
			width: 10,
			height: 10,
			look: g => g.say('A bell.'),
			interact: async g => {
				g.sound('buzzer');
				await g.say(evening(g) ?
					'The bell rings inside. Nobody comes. The gunfire goes on.' :
					'Nobody answers. Somewhere down the corridor, a meeting drones on.');
			}
		}
	]
};

async function openDoor(g) {
	if (!evening(g)) {
		g.sound('locked');
		await g.say('Locked. Mr. Olda is not in. Not yet, anyway.');
		return;
	}

	await g.goTo('oldaOffice', 'door');
}

function paintBackground(context, width, height) {
	dither(context, 0, 0, width, height, '#b8c0c8', '#a8b0b8', 0.3);
	paintCorridor(context, width);
	paintDoor(context);
	paintThings(context);
	finish(context, width, height, { light: '#f0f8ff', shade: '#181c28', tone: 0.12, vignette: 0.4, colors: 192 });
}

//the corridor: panels of grey laminate, a ceiling of tiles with a strip light, carpet tiles, and the lift at its end
function paintCorridor(context, width) {
	rect(context, 0, 0, width, 12, '#d8dce0');
	for (let x = 0; x < width; x += 32)
		rect(context, x, 0, 1, 12, '#b0b4b8');

	rect(context, 120, 4, 80, 5, '#f8fcff');
	rect(context, 120, 9, 80, 1, '#9aa0a8');
	for (let x = 0; x < width; x += 54)
		rect(context, x, 12, 1, 138, '#98a0a8');

	rect(context, 0, 12, width, 2, '#98a0a8');
	rect(context, 0, 144, width, 6, '#4a5058');
	rect(context, 0, 150, width, 50, '#6a7078');
	for (let row = 0; row < 4; row++) {
		for (let column = 0; column < 11; column++) {
			if ((row + column) % 2)
				rect(context, column * 32 - row * 8, 150 + row * 13, 32, 13, '#626870');
		}
	}

	speckle(context, 0, 150, width, 50, '#4a5058', 200, 181);
	rect(context, 0, 176, width, 2, '#3a4048');
	rect(context, 0, 178, width, 22, fade('#1a1a1a', 0.25));
	rect(context, 8, 30, 52, 116, '#5a6070');
	rect(context, 12, 34, 44, 112, '#a8b0b8');
	rect(context, 33, 34, 2, 112, '#5a6070');
	rect(context, 14, 36, 4, 108, fade('#ffffff', 0.3));
	rect(context, 22, 18, 24, 10, '#1a1a1a');
	rect(context, 66, 84, 8, 14, '#c8ccd0');
	ellipse(context, 70, 88, 2, 2, '#5a6070');
	ellipse(context, 70, 94, 2, 2, '#5a6070');
}

//the door: steel frame, grey veneer, the brass plate with its name, a lever handle, a card reader and the bell with a speaker
function paintDoor(context) {
	rect(context, 106, 16, 108, 158, '#5a6070');
	rect(context, 106, 16, 108, 2, '#8a90a0');
	rect(context, 106, 16, 2, 158, '#8a90a0');
	rect(context, 114, 24, 92, 146, '#8a94a4');
	for (let x = 120; x < 204; x += 9)
		rect(context, x, 24, 1, 146, fade('#6a7484', 0.3));

	rect(context, 114, 24, 92, 2, '#6a7484');
	rect(context, 114, 160, 92, 10, '#7a8494');
	rect(context, 114, 159, 92, 1, '#a8b0bc');
	for (const y of [40, 150]) {
		rect(context, 112, y, 4, 10, '#c8ccd0');
		rect(context, 112, y + 4, 4, 1, '#5a6070');
	}

	rect(context, 134, 38, 52, 16, '#8a6a28');
	rect(context, 136, 40, 48, 12, '#c8a848');
	rect(context, 136, 40, 48, 1, '#f0d880');
	smallLettering(context, 'MR OLDA', 146, 41, '#4a3410');
	smallLettering(context, 'PUBLISHER', 142, 47, '#4a3410');
	for (const [x, y] of [[137, 41], [182, 41], [137, 50], [182, 50]])
		rect(context, x, y, 1, 1, '#6a4a18');

	ellipse(context, 160, 72, 3, 3, '#5a6070');
	ellipse(context, 160, 72, 2, 2, '#1a1a2a');
	rect(context, 188, 98, 10, 14, '#b8bcc4');
	rect(context, 178, 101, 12, 3, '#d8d8e0');
	rect(context, 178, 104, 12, 1, '#8a90a0');
	rect(context, 192, 106, 2, 4, '#3a3a4a');
	rect(context, 220, 82, 14, 14, '#5a6070');
	rect(context, 222, 84, 10, 10, '#d8d8c8');
	rect(context, 225, 87, 4, 4, '#8a8a8a');
	rect(context, 220, 100, 14, 22, '#2a2e38');
	rect(context, 222, 102, 10, 6, '#0a1a10');
	for (let key = 0; key < 9; key++)
		rect(context, 222 + key % 3 * 4, 110 + Math.floor(key / 3) * 4, 2, 2, '#8a90a0');

	rect(context, 100, 170, 120, 6, '#3a4048');
	rect(context, 100, 170, 120, 1, '#5a6068');
}

//what a publisher keeps in his corridor: framed covers of his games, a ficus, an extinguisher, a water cooler and an umbrella stand
function paintThings(context) {
	for (const [x, y, back, shape] of [[72, 34, '#1a1a3a', '#f0c040'], [244, 30, '#7a1a1a', '#f0f0f0'], [280, 30, '#1a4a2a', '#e0e040']]) {
		rect(context, x, y, 26, 34, '#2a2a2a');
		rect(context, x + 2, y + 2, 22, 30, back);
		ellipse(context, x + 13, y + 14, 6, 6, shape);
		rect(context, x + 5, y + 25, 16, 3, '#f0f0f0');
		rect(context, x + 2, y + 2, 4, 30, fade('#ffffff', 0.15));
	}

	rect(context, 82, 150, 16, 22, '#8a5a3a');
	rect(context, 82, 150, 16, 3, '#a87a52');
	rect(context, 89, 112, 2, 40, '#5a3a20');
	for (const [x, y, wide, tall] of [[90, 108, 12, 10], [82, 116, 9, 8], [98, 120, 9, 8], [90, 126, 11, 8], [84, 100, 8, 7]])
		ellipse(context, x, y, wide, tall, y % 3 ? '#2a6a3a' : '#3a8a4a');

	rect(context, 244, 96, 10, 26, '#c02020');
	rect(context, 246, 90, 6, 6, '#2a2a2a');
	rect(context, 252, 92, 6, 2, '#2a2a2a');
	rect(context, 246, 104, 6, 8, '#f0f0e0');
	rect(context, 242, 86, 14, 3, '#5a6070');
	rect(context, 276, 110, 20, 62, '#e0e4e8');
	rect(context, 276, 110, 20, 2, '#f8fcff');
	rect(context, 292, 110, 4, 62, '#b0b4b8');
	rect(context, 279, 84, 14, 26, fade('#a0d0f0', 0.85));
	rect(context, 281, 80, 10, 5, '#a0d0f0');
	rect(context, 279, 84, 3, 26, fade('#ffffff', 0.4));
	rect(context, 280, 122, 3, 4, '#3060c0');
	rect(context, 287, 122, 3, 4, '#c02020');
	rect(context, 300, 150, 12, 22, '#3a3a4a');
	rect(context, 304, 128, 2, 24, '#1a1a1a');
	rect(context, 302, 126, 6, 3, '#8a5a3a');
	rect(context, 308, 134, 2, 18, '#2a4a8a');
}

//the lift counts its floors, the card reader's lamp blinks, the strip light hums, a bubble rises in the cooler and the ficus drops a leaf
function paintLife(context, time) {
	const floor = 1 + Math.abs(Math.floor(time / 1400) % 14 - 7),
		leaf = time / 9000 % 1,
		bubble = time / 2600 % 1;

	smallLettering(context, String(floor), 32, 21, '#f04040');
	rect(context, 26, 22, 3, 1, '#f04040');
	rect(context, 27, 21 + (Math.floor(time / 1400) % 14 < 7 ? 0 : 2), 1, 1, '#f04040');
	rect(context, 224, 104, 2, 2, Math.floor(time / 800) % 2 ? '#f03030' : '#601010');
	glow(context, 160, 8, 90, 26, '#f0f8ff', time % 7300 < 90 ? 0.1 : 0.3);
	if (bubble < 0.5)
		rect(context, 285, Math.round(106 - bubble * 40), 2, 2, '#e0f4ff');

	if (leaf < 0.35)
		rect(context, Math.round(100 + Math.sin(leaf * 30) * 3), Math.round(128 + leaf * 120), 3, 2, '#3a8a4a');
}
