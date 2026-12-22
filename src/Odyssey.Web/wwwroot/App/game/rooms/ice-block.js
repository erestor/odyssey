import { blend, ellipse, fade, finish, glow, rect, speckle, track } from '../../engine/paint.js';
import { sideExit, streetFloor, streetRoom } from '../brno.js';
import { area, paintDuskCloud, paintOn, paintShadows, plane, shadeOn } from '../view.js';
import { sky } from './penguin-house.js';

//the corner of the block Marinel hides behind; it is painted in front of him
const corner = { x: 276, width: 22 },
	//the face of the block runs away from the corner Marinel hides behind, and up
	front = plane(corner.x, streetFloor, 150, 30, 148, 84),
	shadow = '#2a2448'; //what the shadows lean towards


//Ice's block of flats in Jižní Město: the ugliest block in Prague, three storeys, and things poured out of the windows
export default {
	name: 'Ice\'s block of flats',
	music: 'prague',
	...streetRoom,
	background: paintBackground,
	entries: {
		map: { x: 30, y: 182, dir: 'E' }
	},
	onEnter: g => {
		g.actor('ice').visible = false;
	},
	objects: [
		sideExit('map', 'Prague', 'left', 'pragueMap'),
		{
			id: 'life',
			baseline: 2,
			draw: paintLife
		},
		{
			id: 'block',
			name: 'Block of flats',
			x: 30,
			y: 6,
			width: 246,
			height: 150,
			walkTo: { x: 150, y: 176, dir: 'N' },
			look: g => g.say('Concrete, three storeys, every balcony a different colour of wrong. A man of taste lives up there, on purpose.'),
			interact: g => g.say('I\'d have to throw something up there to get anyone\'s attention.'),
			useItem: {
				iceCubes: throwIce
			}
		},
		{
			id: 'window',
			name: 'Third floor window',
			...area(front, 0.6, 0.69, 0.76, 0.91),
			walkTo: { x: 150, y: 176, dir: 'N' },
			look: g => g.say('The third floor, second window from the left. The only clean window in the block. That\'s Ice\'s.'),
			interact: g => g.say('Too high to knock. Something small and cold might reach it.'),
			useItem: {
				iceCubes: throwIce,
				iceTray: g => g.say('An empty tray would only bounce off. It wants ice in it first.'),
				waterTray: g => g.say('Throw water at the third floor? I\'d only get myself wet.')
			}
		},
		{
			id: 'door',
			name: 'Door',
			...area(front, 0.35, 0.447, 0, 0.38),
			walkTo: { x: 178, y: 168, dir: 'N' },
			look: g => g.say('The door of the block. Next to it, thirty bells and not one name.'),
			interact: g => g.say('Ice answers no bell. Not since Olda\'s warning.')
		},
		{
			id: 'corner',
			name: 'Corner',
			x: corner.x,
			y: 40,
			width: corner.width,
			height: 159,
			baseline: 1000,
			draw: paintCorner,
			walkTo: { x: 266, y: 176, dir: 'E' },
			look: g => g.say('The corner of the block. A good place to hide, if anybody were looking.'),
			interact: g => g.say('Hide from whom? Nobody\'s looking. Yet.')
		},
		{
			id: 'pouring',
			draw: paintPouring
		}
	]
};

//the ice cube flies to the right window by itself; Ice looks out, and only if he sees nobody does he run down with his photo
async function throwIce(g) {
	if (g.flag('iceDone')) {
		await g.say('He\'s had his interview. Once a decade is enough for him.');
		return;
	}

	g.sound('iceThrow');
	await g.narrate('Marinel throws an ice cube. It flies up to the third floor, to the second window from the left. Tock.');
	const choice = await g.choose(['Hide behind the corner.', 'Wave up at the window.', 'Stay where I am.'], { timeout: 3000, shuffle: true });
	if (choice !== 0) {
		g.sound('window');
		await g.narrate('The window opens. A cool face looks out, sees a man with a Macrospore briefcase, and shuts the window.');
		await g.say('Too slow. Another cube, then.');
		return;
	}

	await g.walk(corner.x + 8, 178);
	g.sound('window');
	await g.narrate('The window opens. A cool face looks out, sees nobody at all, and disappears.');
	await g.wait(1500);
	const ice = g.actor('ice');
	ice.x = 178;
	ice.y = 170;
	ice.visible = true;
	await g.say('ice', 'A fan? A fan has found me! I have a signed photo ready, of course...');
	await g.walk(220, 176);
	g.face(ice);
	await g.say('ice', '...Oh. Only you. With a briefcase.');
	await g.dialog('ice');
}

//Ice gives in to the cover interview, and gives Andrew's address and the only way to reach him
export async function iceReports(g) {
	await g.say('ice', [
		'Olda moved, and told nobody. Not even me. A man of taste would have told me.',
		'Andrew might know. Malá Strana, by the castle steps. I\'ll write the address down for you.',
		'But as long as his computer is on, he won\'t hear the bell, the phone or the end of the world. The only way is a power cut.',
		'And he leaves the house only to buy new games.'
	]);
	g.setFlag('iceDone');
	g.take('iceCubes');
	g.give('iceTray');
	await goBackUp(g);
	await g.say('The rest of the ice can melt. The tray I\'ll keep.');
}

export async function goBackUp(g) {
	g.actor('ice').visible = false;
	g.sound('door');
	await g.narrate('Ice goes back in. The door shuts with taste.');
}

function paintCorner(context) {
	rect(context, corner.x, 40, corner.width, 159, '#6a6a78');
	rect(context, corner.x, 40, 3, 159, '#545464');
	rect(context, corner.x, 40, corner.width, 1, '#c8b4a8');
	speckle(context, corner.x, 40, corner.width, 159, '#5e5e6c', 70, 131);
	for (let y = 54; y < 199; y += 14)
		rect(context, corner.x, y, corner.width, 1, '#5a5a68');

	rect(context, corner.x, 150, corner.width, 49, fade(shadow, 0.25));
	rect(context, corner.x + 15, 40, 4, 159, '#484856');
	rect(context, corner.x + 15, 40, 1, 159, '#747484');
	for (const y of [70, 120, 170])
		rect(context, corner.x + 14, y, 6, 2, '#2e2e38');

	rect(context, corner.x + 4, 96, 10, 14, '#c8c0bc');
	rect(context, corner.x + 5, 98, 8, 4, '#a82024');
	rect(context, corner.x + 5, 104, 6, 1, '#3a3a3a');
	rect(context, corner.x + 5, 106, 8, 1, '#3a3a3a');
	track(context, [[corner.x + 3, 140], [corner.x + 8, 132], [corner.x + 10, 142], [corner.x + 14, 134]], '#2a7888', 1);
	for (const [x, tall] of [[2, 6], [7, 4], [18, 7]])
		track(context, [[corner.x + x, 199], [corner.x + x + 1, 199 - tall]], '#4a7a34', 1);
}

//now and then somebody empties a pot out of a window: a few drops fall down the facade
function paintPouring(context, time) {
	const cycle = time % 4000;
	if (cycle > 1200)
		return;

	for (let i = 0; i < 6; i++) {
		const y = 66 + (cycle / 8 + i * 9) % 86;
		rect(context, 236, Math.floor(y), 2, 3, '#8a7a4a');
	}
}

//a clear autumn late afternoon, as on the other streets of Prague: the sun low on the left, behind the far end of the block, whose
//front is turned away from it and stands in its own cool shade; the shadow of the block lies over the pavement but for a wedge of sun
//on the left
function paintBackground(context, width, height) {
	blend(context, 0, 0, width, 120, sky, 32);
	glow(context, 0, 104, 130, 64, '#f8dcb0', 0.5, 12);
	for (const [x, y, wide] of [[6, 26, 50], [70, 12, 40], [294, 22, 30]])
		paintDuskCloud(context, x, y, wide, -60);

	for (const [x, top, wide, lit] of [[0, 58, 24, true], [300, 44, 20, false]]) {
		blend(context, x, top, wide, 120 - top, lit ? ['#d8c0b0', '#b8a8b0'] : ['#a4a0b4', '#8a8a9e'], 8);
		for (let y = top + 4; y < 118; y += 6)
			rect(context, x + 2, y, wide - 4, 3, lit ? '#a4a0b0' : '#7c7c94');

		rect(context, x, top, wide, 1, lit ? '#f8dcb8' : '#c0b8c4');
	}

	blend(context, 0, 120, width, streetFloor - 120, ['#a0a070', '#84905c', '#6a7a50'], 12);
	speckle(context, 0, 120, width, streetFloor - 120, '#4e6a3c', 200, 132);
	paintBlock(context);
	paintStreet(context, width, height);
	paintYard(context);
	track(context, [[40, 172], [70, 168], [84, 180], [120, 184]], fade('#2a2a2a', 0.5), 1);
	track(context, [[200, 190], [226, 184], [240, 192]], fade('#2a2a2a', 0.5), 1);
	ellipse(context, 120, 190, 14, 3, fade('#8a98b8', 0.5));
	ellipse(context, 118, 189, 7, 1, fade('#e8d0b8', 0.4));
	for (let square = 0; square < 5; square++)
		rect(context, 190 + square * 8, 174 + square % 2 * 2, 7, 5, fade('#f0f0e0', 0.2));

	finish(context, width, height, { light: '#f8d8a8', shade: '#221e3a', tone: 0.18, vignette: 0.32, colors: 192 });
}

//the pavement, warm in the wedge of sun on the left, and the shadow of the block over the rest of it, the bins' and the bench's with it
function paintStreet(context, width, height) {
	blend(context, 0, streetFloor, width, height - streetFloor, ['#a09894', '#86828a', '#6a6874', '#50505e'], 16);
	glow(context, 24, 182, 100, 30, '#f8d8a8', 0.35, 12);
	rect(context, 0, streetFloor, width, 1, '#c8bcb0');
	paintShadows(context, width, height, [
		[30, 148, 276, 156, 320, 156, 320, 200, 116, 200],
		[36, 157, 49, 157, 62, 165, 49, 165],
		[52, 157, 65, 157, 78, 165, 65, 165]
	], shadow, 0.38);
}

//the block: stained panels, aerials on the roof, a different curtain in every window and a balcony in every wrong colour
function paintBlock(context) {
	shadeOn(context, front, 0, 1, 0, 1, ['#b4b0ae', '#a0a0a2', '#8c8e96', '#7a7c88'], 16, true);
	for (let step = 0; step < 5; step++)
		paintOn(context, front, 0, 1, 0, 0.3 - step * 0.06, fade('#2a2c48', 0.05));

	paintOn(context, front, 0, 1, 1, 1.03, '#5a5a62');
	for (const up of [0.13, 0.41, 0.69, 0.97])
		paintOn(context, front, 0, 1, up, up + 0.008, '#7a7a6c');

	for (let along = 0.151; along < 1; along += 0.203)
		paintOn(context, front, along, along + 0.004, 0, 1, '#7a7a6c');

	for (const along of [0.2, 0.52, 0.74]) {
		track(context, [front(along, 1.03), front(along, 1.16)], '#3a3a3a', 1);
		track(context, [front(along - 0.02, 1.13), front(along + 0.02, 1.13)], '#3a3a3a', 1);
		track(context, [front(along - 0.015, 1.09), front(along + 0.015, 1.09)], '#3a3a3a', 1);
	}

	ellipse(context, ...front(0.9, 1.07), 5, 4, '#a8a8b4');
	ellipse(context, ...front(0.905, 1.07), 3, 3, '#e8d4c0');
	const balconies = ['#c04080', '#40a040', '#e0a020', '#4060c0'],
		curtains = ['#e8d890', '#c88080', '#80a8c8', '#d8d8d0', '#a0c890'];

	for (let floor = 0; floor < 3; floor++) {
		for (let i = 0; i < 4; i++) {
			const along = 0.805 - i * 0.203,
				up = 0.76 - floor * 0.28,
				clean = i === 1 && floor === 0;

			if (floor === 2 && i === 2)
				continue;

			paintOn(context, front, along + 0.02, along + 0.07, up - 0.2, up - 0.035, fade('#3a3a30', clean ? 0 : 0.18));
			paintOn(context, front, along - 0.006, along + 0.096, up - 0.01, up + 0.16, '#d8d8c8');
			paintOn(context, front, along, along + 0.09, up, up + 0.15, clean ? '#a0c0e0' : '#4a5a6a');
			if (clean)
				paintOn(context, front, along + 0.01, along + 0.03, up + 0.02, up + 0.13, '#d0e4f8');
			else {
				paintOn(context, front, along, along + 0.03, up, up + 0.15, curtains[(i * 2 + floor) % 5]);
				paintOn(context, front, along + 0.07, along + 0.09, up, up + 0.15, curtains[(i * 2 + floor) % 5]);
			}

			paintOn(context, front, along + 0.043, along + 0.047, up, up + 0.15, '#d8d8c8');
			paintOn(context, front, along - 0.01, along + 0.1, up - 0.035, up + 0.03, balconies[(i + floor) % 4]);
			paintOn(context, front, along - 0.01, along + 0.1, up + 0.022, up + 0.03, fade('#ffffff', 0.35));
			paintOn(context, front, along - 0.01, along + 0.1, up - 0.035, up - 0.02, fade('#1a1a1a', 0.35));
			for (let rust = 0.01; rust < 0.09; rust += 0.03)
				paintOn(context, front, along + rust, along + rust + 0.004, up - 0.09, up - 0.035, fade('#8a4a2a', clean ? 0 : 0.5));
		}
	}

	paintOn(context, front, 0.66, 0.68, 0.5, 0.56, '#c8c8c8');
	paintOn(context, front, 0.25, 0.3, 0.8, 0.84, '#8a8a8a');
	paintOn(context, front, 0.34, 0.457, 0, 0.4, '#6a6a60');
	paintOn(context, front, 0.35, 0.447, 0, 0.38, '#4a4a40');
	paintOn(context, front, 0.36, 0.395, 0.1, 0.34, '#6a7a88');
	paintOn(context, front, 0.402, 0.437, 0.1, 0.34, '#6a7a88');
	paintOn(context, front, 0.36, 0.437, 0.2, 0.21, '#4a4a40');
	paintOn(context, front, 0.405, 0.412, 0.16, 0.2, '#c8c8c8');
	paintOn(context, front, 0.37, 0.43, 0.4, 0.43, '#f0e8b0');
	paintOn(context, front, 0.31, 0.34, 0.17, 0.31, '#3a3a3a');
	for (let bell = 0; bell < 15; bell++) {
		const along = 0.314 + bell % 3 * 0.008,
			up = 0.18 + Math.floor(bell / 3) * 0.025;

		paintOn(context, front, along, along + 0.004, up, up + 0.012, '#c8c8b8');
	}

	paintOn(context, front, 0.46, 0.54, 0.14, 0.24, '#5a6a5a');
	for (let box = 0.465; box < 0.535; box += 0.014)
		paintOn(context, front, box, box + 0.01, 0.16, 0.22, '#3a4a3a');

	track(context, [front(0.2, 0.05), front(0.23, 0.14), front(0.26, 0.06), front(0.29, 0.13)], '#c04080', 1);
	paintOn(context, front, 0.146, 0.171, 0.63, 0.665, '#3a3a3a');
	paintOn(context, front, 0.13, 0.19, 0, 0.3, fade('#6a5a3a', 0.25));
	//the whole front in its own shade, and only the parapet and the far edge catching the sun
	paintOn(context, front, 0, 1, 0, 1.03, fade('#28324a', 0.2));
	track(context, [front(0, 1.03), front(1, 1.03)], '#e8c4a4', 1);
	track(context, [front(1, 0), front(1, 1.03)], '#e0bca0', 1);
}

//in front of the block: the bins, the frame for beating carpets with a rug on it, and a bench nobody sits on
function paintYard(context) {
	for (const [x, color] of [[36, '#3a6a3a'], [52, '#3a4a8a']]) {
		rect(context, x, 138, 13, 18, color);
		rect(context, x - 1, 136, 15, 3, '#2a2a2a');
		rect(context, x + 9, 139, 4, 17, fade('#1a1a1a', 0.3));
		rect(context, x + 1, 154, 3, 3, '#1a1a1a');
		rect(context, x + 9, 154, 3, 3, '#1a1a1a');
	}

	rect(context, 44, 133, 5, 3, '#e8e0c8');
	rect(context, 90, 126, 2, 30, '#5a5a5a');
	rect(context, 118, 126, 2, 30, '#5a5a5a');
	rect(context, 88, 126, 34, 2, '#5a5a5a');
	rect(context, 96, 128, 18, 16, '#8a2a3a');
	rect(context, 98, 130, 14, 12, '#a84a4a');
	rect(context, 102, 133, 6, 6, '#e0c040');
	rect(context, 208, 148, 28, 2, '#6a4a2a');
	rect(context, 208, 142, 28, 2, '#6a4a2a');
	rect(context, 210, 150, 2, 7, '#3a3a3a');
	rect(context, 232, 150, 2, 7, '#3a3a3a');
	ellipse(context, 236, 156, 8, 2, fade('#5a4a2a', 0.6));
}

//a television flickers behind a curtain, washing sways on a balcony, pigeons sit on the roof and a plastic bag crosses the pavement
function paintLife(context, time) {
	const flicker = ['#8ab0e8', '#c8d8f0', '#6a88c0', '#e8e0c0'][Math.floor(time / 170) * 7 % 4],
		sway = Math.round(Math.sin(time / 700) * 1.5),
		bag = time % 12000;

	paintOn(context, front, 0.23, 0.26, 0.5, 0.6, fade(flicker, 0.7));
	const [x, y] = front(0.8, 0.6);
	track(context, [front(0.895, 0.62), front(0.795, 0.62)], '#3a3a3a', 1);
	for (const [offset, wide, color] of [[2, 5, '#f0f0f0'], [9, 4, '#c02020'], [15, 6, '#4060c0']])
		rect(context, x + offset + sway, y - 1, wide, 7 + offset % 3, color);

	for (const [along, offset] of [[0.4, 0], [0.43, 900], [0.62, 400]]) {
		const [roofX, roofY] = front(along, 1.03),
			bob = (time + offset) % 2100 < 250 ? 1 : 0;

		rect(context, roofX, roofY - 3, 5, 3, '#5a5a68');
		rect(context, roofX + 4, roofY - 5 + bob, 2, 2, '#4a4a58');
	}

	if (bag < 7000) {
		const puff = Math.floor(bag / 250) % 2;
		rect(context, Math.round(bag / 20), Math.round(186 - Math.abs(Math.sin(bag / 500)) * 8), 4 + puff, 4 - puff, fade('#f0f0f0', 0.85));
	}
}
