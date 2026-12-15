import { dither, ellipse, gradient, rect } from '../../engine/paint.js';
import { paintPavement, sideExit, streetFloor, streetRoom } from '../brno.js';

const today = g => g.flag('days') || 0;

//Andrew goes out to buy a new game the first time Marinel comes each day, and is out until Marinel comes down from his door
export const andrewOut = g => g.flag('andrewOutDay') === today(g) && !g.flag('andrewBack');

//once the electrician is called the trap is set for good; until then a new day starts the plan again
const trapSet = g => g.flag('electricianCalled') || g.flag('andrewDone');

//Andrew's tenement in Malá Strana: dog mess on the pavement, dogs and cats about, and the front door always open
export default {
	name: 'Andrew\'s tenement',
	music: 'prague',
	...streetRoom,
	background: paintBackground,
	entries: {
		map: { x: 30, y: 182, dir: 'E' },
		door: { x: 180, y: 172, dir: 'W' }
	},
	onEnter: async (g, { entry }) => {
		g.actor('andrew').visible = false;
		if (trapSet(g))
			return;

		if (entry === 'door') {
			if (andrewOut(g) && g.flag('wasInside'))
				await comeHome(g);

			return;
		}

		if (g.flag('andrewOutDay') !== today(g))
			await goOut(g);
	},
	objects: [
		sideExit('map', 'Prague', 'left', 'pragueMap'),
		{
			id: 'door',
			name: 'Open door',
			x: 138,
			y: 96,
			width: 26,
			height: 60,
			walkTo: { x: 150, y: 164, dir: 'N' },
			look: g => g.say('The front door, wide open. Anybody can walk in, and the dogs do.'),
			exit: { room: 'andrewDoor' }
		},
		{
			id: 'bells',
			name: 'Bells',
			x: 168,
			y: 116,
			width: 8,
			height: 18,
			walkTo: { x: 172, y: 164, dir: 'N' },
			look: g => g.say('Bells. "Andrew" on the third floor, in a font from a game.'),
			interact: async g => {
				g.sound('buzzer');
				await g.say(andrewOut(g) ? 'Nobody home. He\'s out buying a game.' : 'Nobody answers. From a window upstairs: explosions.');
			}
		},
		{
			id: 'dogs',
			name: 'Dogs',
			x: 222,
			y: 160,
			width: 40,
			height: 16,
			draw: paintDogs,
			look: g => g.say('Two dogs, looking pleased with what they have done to the pavement.'),
			interact: g => g.say('They\'d only want to sniff the briefcase. Everyone wants to sniff the briefcase.')
		},
		{
			id: 'cat',
			name: 'Cat',
			x: 64,
			y: 120,
			width: 14,
			height: 10,
			draw: paintCat,
			look: g => g.say('A cat on a window sill, judging the dogs. And me.')
		},
		{
			id: 'mess',
			name: 'Dog mess',
			x: 100,
			y: 178,
			width: 12,
			height: 6,
			draw: context => {
				ellipse(context, 106, 181, 5, 2, '#5a3a1a');
				ellipse(context, 196, 189, 4, 2, '#5a3a1a');
			},
			look: g => g.say('Malá Strana. The castle above, and this below.'),
			interact: g => g.say('No. Not even for Macrospore.')
		}
	]
};

//a new day: Andrew hurries out for a new game, and the plan starts again
async function goOut(g) {
	g.setFlag('andrewOutDay', today(g));
	g.setFlag('andrewBack', false);
	g.setFlag('wasInside', false);
	g.setFlag('fusesOut', false);
	g.setFlag('flatOpen', false);
	const andrew = g.actor('andrew');
	await g.cutscene(async () => {
		Object.assign(andrew, { room: 'andrewStreet', x: 150, y: 160, visible: true });
		await g.say('andrew', 'Release day! Release day! If they\'ve sold out, I\'ll die.');
		await g.walk(300, 176, 'andrew');
		andrew.visible = false;
		await g.say('Pale, in a hurry, with a wallet. That must be Andrew, out for a new game.');
	});
}

//Andrew comes home with the new game; only a locked door and a dead flat send him to the phone for an electrician
async function comeHome(g) {
	const andrew = g.actor('andrew');
	g.setFlag('andrewBack');
	await g.cutscene(async () => {
		Object.assign(andrew, { room: 'andrewStreet', x: 300, y: 176, visible: true });
		await g.walk(150, 162, 'andrew');
		if (g.flag('flatOpen')) {
			await g.say('andrew', 'My door! It\'s open! Somebody\'s been in! Police!');
			andrew.visible = false;
			g.setFlag('fusesOut', false);
			g.setFlag('flatOpen', false);
			g.sound('siren');
			await g.narrate('Marinel strolls away, whistling. By the time the police leave, Andrew has the fuses back in and the door locked.');
			await g.say('He\'ll want another game tomorrow, I suppose.');
			return;
		}

		andrew.visible = false;
		if (!g.flag('fusesOut')) {
			g.sound('muffledGame');
			await g.narrate('A moment later, explosions from a window upstairs.');
			await g.say('Back at the computer. He won\'t come out again today.');
			return;
		}

		await g.wait(1500);
		await g.say('andrew', 'They cut the power? How could they cut the power, man?');
		g.sound('car');
		await g.narrate('Andrew phones an electrician. Twenty minutes later a van pulls up, and a man with a toolbox goes upstairs.');
		g.setFlag('electricianCalled');
	});
}

function paintDogs(context) {
	for (const x of [224, 246]) {
		rect(context, x, 164, 12, 6, '#8a6a3a');
		rect(context, x + 10, 160, 5, 5, '#8a6a3a');
		rect(context, x + 1, 170, 2, 4, '#6a4a2a');
		rect(context, x + 9, 170, 2, 4, '#6a4a2a');
		rect(context, x - 2, 164, 3, 1, '#6a4a2a');
	}
}

function paintCat(context) {
	rect(context, 66, 124, 10, 5, '#2a2a2a');
	rect(context, 72, 120, 5, 5, '#2a2a2a');
	rect(context, 72, 119, 1, 2, '#2a2a2a');
	rect(context, 76, 119, 1, 2, '#2a2a2a');
	rect(context, 64, 126, 3, 1, '#2a2a2a');
}

function paintBackground(context, width, height) {
	gradient(context, 0, 0, width, 30, ['#88a0c0', '#a0b0c8']);

	//a baroque tenement, pastel and peeling, the castle on the hill behind it
	rect(context, 230, 6, 80, 24, '#c8c0a8');
	rect(context, 250, 0, 10, 10, '#4a6a4a');
	dither(context, 20, 30, 280, streetFloor - 30, '#e0c8a0', '#c8b088', 0.25);
	rect(context, 20, 28, 280, 6, '#a08060');
	for (const y of [44, 84]) {
		for (let x = 40; x < 290; x += 48) {
			if (y < 84 || x !== 136)
				rect(context, x, y, 18, 24, '#3a3a4a');
		}
	}

	rect(context, 40, 120, 40, 4, '#a08060');
	rect(context, 138, 96, 26, 60, '#2a2018');
	rect(context, 134, 92, 34, 4, '#a08060');
	rect(context, 168, 116, 8, 18, '#8a7a5a');
	for (let y = 118; y < 132; y += 4)
		rect(context, 170, y, 4, 2, '#e0e0d0');

	paintPavement(context, width, height);
	dither(context, 0, streetFloor, width, 8, '#6a6a6a', '#5a4a3a', 0.2);
}
