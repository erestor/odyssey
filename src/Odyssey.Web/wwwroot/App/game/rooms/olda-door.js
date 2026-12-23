import { blend, ellipse, fade, finish, glow, polygon, rect, speckle } from '../../engine/paint.js';
import { paintShadows, smallLettering } from '../view.js';
import { evening } from './olda-building.js';

//Mr. Olda's office door, a close-up: shut before six, ajar after it, when he comes in and forgets it
export default {
	name: 'rooms.oldaDoor',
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
			name: 'oldaDoor.stairs',
			polygon: [0, 176, 320, 176, 320, 200, 0, 200],
			look: g => g.say('oldaDoor.liftDownToStreet'), //The lift down to the street.
			exit: { room: 'oldaBuilding', entry: 'door' }
		},
		{
			id: 'door',
			name: 'oldaDoor.door',
			x: 110,
			y: 20,
			width: 100,
			height: 150,
			draw: (context, time, g) => {
				if (!evening(g))
					return;

				const monitor = (time / 200 | 0) % 3 ? '#4080c0' : '#c04040';
				rect(context, 196, 24, 10, 146, '#101018');
				rect(context, 198, 60, 4, 60, monitor);
				rect(context, 196, 24, 1, 146, '#d0d4dc');
				polygon(context, [197, 170, 205, 170, 230, 200, 196, 200], fade(monitor, 0.15));
			},
			look: g => g.say(evening(g) ?
				'oldaDoor.mrOldasDoorAjarThrough' : //Mr. Olda's door, ajar. Through the gap: the glow of a monitor, and gunfire.
				'oldaDoor.mrOldasDoorShut'), //Mr. Olda's door. Shut.
			interact: openDoor
		},
		{
			id: 'plate',
			name: 'oldaDoor.plate',
			x: 136,
			y: 40,
			width: 48,
			height: 12,
			look: g => g.say('oldaDoor.brassPlateMrOldaPublisher'), //A brass plate: "Mr. Olda. Publisher."
			interact: g => g.say('oldaDoor.itDoesntComeOff') //It doesn't come off. I tried, a little.
		},
		{
			id: 'bell',
			name: 'oldaDoor.bell',
			x: 222,
			y: 84,
			width: 10,
			height: 10,
			look: g => g.say('oldaDoor.bell2'), //A bell.
			interact: async g => {
				g.sound('buzzer');
				await g.say(evening(g) ?
					'oldaDoor.bellRingsInsideNobodyComes' : //The bell rings inside. Nobody comes. The gunfire goes on.
					'oldaDoor.nobodyAnswersSomewhereDownCorridor'); //Nobody answers. Somewhere down the corridor, a meeting drones on.
			}
		}
	]
};

async function openDoor(g) {
	if (!evening(g)) {
		g.sound('locked');
		await g.say('oldaDoor.lockedMrOldaIsNot'); //Locked. Mr. Olda is not in. Not yet, anyway.
		return;
	}

	await g.goTo('oldaOffice', 'door');
}

//The light: the strip light in the ceiling over the door, a cool white. It lights the top of the walls and the door most and falls off
//towards the floor and the ends of the corridor, the lintel shades the top of the door, and what hangs on the walls or stands by them
//throws a short shadow down and away from the light.
function paintBackground(context, width, height) {
	paintCorridor(context, width, height);
	paintDoor(context);
	paintThings(context, width, height);
	finish(context, width, height, { light: '#e8f0ff', shade: '#181c2c', tone: 0.15, vignette: 0.45, colors: 192 });
}

//the corridor: panels of grey laminate, a ceiling of tiles with a strip light, carpet tiles, and the lift at its end
function paintCorridor(context, width, height) {
	blend(context, 0, 0, width, 12, ['#c8ccd4', '#dce0e6'], 6);
	for (let x = 0; x < width; x += 32)
		rect(context, x, 0, 1, 12, fade('#5a6070', 0.3));

	blend(context, 0, 12, width, 132, ['#a8aeb8', '#8c929e', '#727888', '#626878'], 24);
	glow(context, 160, 10, 200, 150, '#f4f8ff', 0.4, 16);
	for (let x = 0; x < width; x += 54)
		rect(context, x, 12, 1, 132, fade('#4a5060', 0.35));

	rect(context, 0, 12, width, 2, '#8a909c');
	rect(context, 0, 14, width, 2, fade('#2a3040', 0.2));
	rect(context, 120, 4, 80, 5, '#ffffff');
	rect(context, 120, 8, 80, 1, '#dce8f4');
	rect(context, 118, 9, 84, 1, '#7a808c');
	rect(context, 0, 144, width, 6, '#4a5058');
	rect(context, 0, 144, width, 1, '#7a808a');
	blend(context, 0, 150, width, height - 150, ['#6a707c', '#565c68', '#424652', '#30343e'], 16);
	glow(context, 160, 152, 170, 26, '#e8f0ff', 0.25, 12);
	for (let row = 0; row < 4; row++) {
		for (let column = 0; column < 11; column++) {
			if ((row + column) % 2)
				rect(context, column * 32 - row * 8, 150 + row * 13, 32, 13, fade('#2a3040', 0.12));
		}
	}

	speckle(context, 0, 150, width, 50, '#4a5058', 200, 181);
	rect(context, 0, 176, width, 2, '#30343e');
	rect(context, 0, 178, width, 22, fade('#141826', 0.25));
	rect(context, 8, 30, 52, 116, '#4e5464');
	rect(context, 8, 30, 52, 1, '#9aa0ac');
	blend(context, 12, 34, 44, 112, ['#c4cad2', '#a2aab4', '#7e8694'], 12);
	rect(context, 12, 34, 44, 3, fade('#1a1e2c', 0.3));
	rect(context, 33, 34, 2, 112, '#4e5464');
	rect(context, 52, 34, 4, 112, fade('#1a1e2c', 0.15));
	rect(context, 28, 34, 5, 112, fade('#ffffff', 0.2));
	rect(context, 50, 34, 2, 112, fade('#ffffff', 0.2));
	rect(context, 22, 18, 24, 10, '#1a1a1a');
	rect(context, 22, 28, 24, 1, fade('#1a1e2c', 0.3));
	rect(context, 66, 84, 8, 14, '#d0d4d8');
	rect(context, 66, 98, 8, 1, fade('#1a1e2c', 0.3));
	rect(context, 65, 85, 1, 14, fade('#1a1e2c', 0.2));
	ellipse(context, 70, 88, 2, 2, '#5a6070');
	ellipse(context, 70, 94, 2, 2, '#5a6070');
}

//the door: steel frame, grey veneer shaded under the lintel, the brass plate with its name, a lever handle, a card reader and
//the bell with a speaker
function paintDoor(context) {
	rect(context, 106, 16, 108, 158, '#525868');
	rect(context, 106, 16, 108, 2, '#a8aebc');
	rect(context, 106, 16, 2, 158, '#8a90a0');
	rect(context, 212, 16, 2, 158, '#8a90a0');
	blend(context, 114, 24, 92, 146, ['#a4acba', '#8e98a8', '#76808e'], 16);
	rect(context, 114, 24, 92, 8, fade('#1a1e2c', 0.3));
	rect(context, 114, 24, 92, 3, fade('#1a1e2c', 0.3));
	rect(context, 114, 24, 3, 146, fade('#1a1e2c', 0.25));
	for (let x = 120; x < 204; x += 9)
		rect(context, x, 24, 1, 146, fade('#4a5464', 0.25));

	rect(context, 114, 160, 92, 10, '#74808e');
	rect(context, 114, 159, 92, 1, '#b8c0cc');
	for (const y of [40, 150]) {
		rect(context, 112, y, 4, 10, '#d0d4d8');
		rect(context, 112, y + 4, 4, 1, '#5a6070');
		rect(context, 112, y + 10, 4, 1, fade('#1a1e2c', 0.3));
	}

	rect(context, 135, 54, 52, 2, fade('#1a1e2c', 0.3));
	rect(context, 134, 38, 52, 16, '#8a6a28');
	rect(context, 136, 40, 48, 12, '#c8a848');
	rect(context, 136, 40, 48, 1, '#f8e8a0');
	rect(context, 136, 46, 48, 6, fade('#6a4a18', 0.2));
	smallLettering(context, 'MR OLDA', 146, 41, '#4a3410');
	smallLettering(context, 'PUBLISHER', 142, 47, '#4a3410');
	for (const [x, y] of [[137, 41], [182, 41], [137, 50], [182, 50]])
		rect(context, x, y, 1, 1, '#6a4a18');

	ellipse(context, 160, 72, 3, 3, '#5a6070');
	ellipse(context, 160, 72, 2, 2, '#1a1a2a');
	rect(context, 159, 70, 1, 1, '#c8ccd8');
	rect(context, 189, 112, 10, 2, fade('#1a1e2c', 0.3));
	rect(context, 179, 105, 12, 2, fade('#1a1e2c', 0.3));
	rect(context, 188, 98, 10, 14, '#c0c4cc');
	rect(context, 188, 98, 10, 1, '#eef0f4');
	rect(context, 196, 98, 2, 14, '#8a90a0');
	rect(context, 178, 101, 12, 3, '#e4e4ec');
	rect(context, 178, 101, 12, 1, '#ffffff');
	rect(context, 178, 104, 12, 1, '#7a808e');
	rect(context, 192, 106, 2, 4, '#3a3a4a');
	rect(context, 221, 96, 14, 2, fade('#1a1e2c', 0.3));
	rect(context, 220, 82, 14, 14, '#5a6070');
	rect(context, 222, 84, 10, 10, '#e0e0d4');
	rect(context, 222, 84, 10, 1, '#ffffff');
	rect(context, 225, 87, 4, 4, '#8a8a8a');
	rect(context, 225, 87, 4, 1, '#5a5a5a');
	rect(context, 221, 122, 14, 2, fade('#1a1e2c', 0.3));
	rect(context, 220, 100, 14, 22, '#2a2e38');
	rect(context, 220, 100, 1, 22, '#6a7080');
	rect(context, 222, 102, 10, 6, '#0a1a10');
	for (let key = 0; key < 9; key++)
		rect(context, 222 + key % 3 * 4, 110 + Math.floor(key / 3) * 4, 2, 2, '#9aa0b0');

	blend(context, 100, 170, 120, 6, ['#5a6068', '#3a4048', '#2e323a'], 4);
	rect(context, 100, 170, 120, 1, '#8a909a');
}

//what a publisher keeps in his corridor: framed covers of his games, a ficus, an extinguisher, a water cooler and an umbrella stand,
//each with its shadow away from the light
function paintThings(context, width, height) {
	paintShadows(context, width, height, [
		[70, 38, 72, 34, 98, 34, 98, 68, 96, 71, 70, 71],
		[246, 32, 270, 32, 272, 35, 272, 68, 246, 68],
		[282, 32, 306, 32, 308, 35, 308, 68, 282, 68],
		[80, 118, 86, 104, 96, 100, 104, 112, 100, 130, 96, 150, 82, 150],
		[254, 88, 258, 90, 258, 124, 246, 124, 246, 122, 254, 122],
		[296, 86, 300, 90, 300, 172, 296, 172],
		[312, 128, 315, 130, 315, 172, 312, 172]
	], '#1a1e2c', 0.25);

	for (const [x, y, back, shape] of [[72, 34, '#1a1a3a', '#f0c040'], [244, 30, '#7a1a1a', '#f0f0f0'], [280, 30, '#1a4a2a', '#e0e040']]) {
		rect(context, x, y, 26, 34, '#2a2a2a');
		rect(context, x, y, 26, 1, '#7a7a80');
		rect(context, x + 2, y + 2, 22, 30, back);
		ellipse(context, x + 13, y + 14, 6, 6, shape);
		rect(context, x + 5, y + 25, 16, 3, '#f0f0f0');
		rect(context, x + 2, y + 2, 22, 6, fade('#ffffff', 0.15));
		rect(context, x + 2, y + 2, 4, 30, fade('#ffffff', 0.1));
	}

	ellipse(context, 90, 172, 10, 2, fade('#141826', 0.35));
	rect(context, 82, 150, 16, 22, '#8a5a3a');
	rect(context, 92, 150, 6, 22, '#6a4228');
	rect(context, 82, 150, 16, 3, '#c09068');
	rect(context, 89, 112, 2, 40, '#5a3a20');
	for (const [x, y, wide, tall] of [[90, 108, 12, 10], [82, 116, 9, 8], [98, 120, 9, 8], [90, 126, 11, 8], [84, 100, 8, 7]]) {
		ellipse(context, x, y, wide, tall, '#24583a');
		ellipse(context, x + 1, y - 2, wide - 3, tall - 3, y % 3 ? '#2e6e3e' : '#3a8a4a');
		ellipse(context, x + 2, y - 4, Math.round(wide / 3), 2, '#6aa85a');
	}

	rect(context, 244, 96, 10, 26, '#c02020');
	rect(context, 244, 96, 2, 26, '#f06050');
	rect(context, 251, 96, 3, 26, '#801818');
	rect(context, 246, 90, 6, 6, '#2a2a2a');
	rect(context, 252, 92, 6, 2, '#2a2a2a');
	rect(context, 246, 104, 6, 8, '#f0f0e0');
	rect(context, 242, 86, 14, 3, '#5a6070');
	rect(context, 242, 86, 14, 1, '#a8aebc');
	ellipse(context, 288, 172, 14, 2, fade('#141826', 0.35));
	rect(context, 276, 110, 20, 62, '#e0e4e8');
	rect(context, 276, 110, 20, 2, '#ffffff');
	rect(context, 276, 110, 2, 62, '#f4f6f8');
	rect(context, 290, 110, 6, 62, '#a8acb4');
	rect(context, 276, 150, 20, 22, fade('#1a1e2c', 0.12));
	rect(context, 279, 84, 14, 26, fade('#90c8f0', 0.85));
	rect(context, 288, 84, 5, 26, fade('#3a70a8', 0.35));
	rect(context, 281, 80, 10, 5, '#a0d0f0');
	rect(context, 281, 80, 10, 1, '#e0f4ff');
	rect(context, 280, 84, 2, 26, fade('#ffffff', 0.5));
	rect(context, 280, 122, 3, 4, '#3060c0');
	rect(context, 287, 122, 3, 4, '#c02020');
	ellipse(context, 307, 172, 8, 1, fade('#141826', 0.35));
	rect(context, 300, 150, 12, 22, '#3a3a4a');
	rect(context, 300, 150, 1, 22, '#7a7a8a');
	rect(context, 300, 150, 12, 1, '#6a6a7a');
	rect(context, 304, 128, 2, 24, '#1a1a1a');
	rect(context, 302, 126, 6, 3, '#8a5a3a');
	rect(context, 302, 126, 6, 1, '#c08a5a');
	rect(context, 308, 134, 2, 18, '#2a4a8a');
	rect(context, 308, 134, 1, 18, '#5a7ac0');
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
	if (time % 7300 < 90)
		rect(context, 0, 0, 320, 200, fade('#141826', 0.15));

	if (bubble < 0.5)
		rect(context, 285, Math.round(106 - bubble * 40), 2, 2, '#e0f4ff');

	if (leaf < 0.35)
		rect(context, Math.round(100 + Math.sin(leaf * 30) * 3), Math.round(128 + leaf * 120), 3, 2, '#3a8a4a');
}
