import { gradient, rect } from '../../engine/paint.js';
import { paintPavement, sideExit, streetFloor, streetRoom } from '../brno.js';
import { area, paintOn, plane } from '../view.js';

//the corner of the block Marinel hides behind; it is painted in front of him
const corner = { x: 276, width: 22 },
	//the face of the block runs away from the corner Marinel hides behind, and up
	front = plane(corner.x, streetFloor, 150, 30, 148, 84);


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
			x: 0,
			y: 0,
			width: 0,
			height: 0,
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
	rect(context, corner.x, 40, corner.width, 159, '#8a8a7a');
	rect(context, corner.x, 40, 3, 159, '#6a6a5a');
	for (let y = 54; y < 199; y += 14)
		rect(context, corner.x, y, corner.width, 1, '#7a7a6a');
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

function paintBackground(context, width, height) {
	gradient(context, 0, 0, width, 120, ['#9aa0a8', '#b8b8b0']);
	rect(context, 0, 120, width, streetFloor - 120, '#7a7a70');

	//the block: three storeys of grey panels, four windows each, balconies in mismatched colours
	paintOn(context, front, 0, 1, 0, 1, '#a8a898', '#8a8a7a', 0.35);
	const balconies = ['#c04080', '#40a040', '#e0a020', '#4060c0'];
	for (let floor = 0; floor < 3; floor++) {
		for (let i = 0; i < 4; i++) {
			const along = 0.805 - i * 0.203,
				up = 0.76 - floor * 0.28;

			if (floor === 2 && i === 2)
				continue;

			paintOn(context, front, along, along + 0.09, up, up + 0.15, i === 1 && floor === 0 ? '#a0c0e0' : '#4a5a6a');
			paintOn(context, front, along - 0.01, along + 0.1, up - 0.035, up, balconies[(i + floor) % 4]);
		}
	}

	paintOn(context, front, 0.35, 0.447, 0, 0.38, '#4a4a40');
	paintOn(context, front, 0.31, 0.34, 0.17, 0.31, '#3a3a3a');
	paintOn(context, front, 0.146, 0.171, 0.63, 0.665, '#3a3a3a');
	paintPavement(context, width, height);
}
