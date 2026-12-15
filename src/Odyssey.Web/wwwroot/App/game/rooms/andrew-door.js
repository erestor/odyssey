import { dither, ellipse, rect } from '../../engine/paint.js';
import { andrewOut } from './andrew-street.js';

const electricianStanding = g => g.flag('electricianCalled') && !g.flag('electricianDown'),
	electricianLying = g => g.flag('electricianDown') && !g.flag('andrewDone');

//Andrew's door on the third floor, a close-up: the bell, the peephole, the doormat with the spare key under it, and later the electrician
export default {
	name: 'Andrew\'s door',
	music: 'prague',
	map: true,
	background: paintBackground,
	objects: [
		{
			id: 'stairs',
			name: 'Stairs down',
			polygon: [0, 176, 320, 176, 320, 200, 0, 200],
			look: g => g.say('The stairs down to the street.'),
			exit: { room: 'andrewStreet', entry: 'door' }
		},
		{
			id: 'door',
			name: 'Door',
			x: 110,
			y: 20,
			width: 100,
			height: 150,
			draw: (context, time, g) => {
				if (g.flag('flatOpen'))
					rect(context, 114, 24, 92, 146, '#141018');
			},
			look: g => g.say(g.flag('flatOpen') ? 'Andrew\'s door, unlocked and open.' : 'Andrew\'s door. A sticker on it: "Do not disturb. Ever."'),
			interact: openDoor,
			useItem: {
				key: useKey
			}
		},
		{
			id: 'bell',
			name: 'Bell',
			x: 222,
			y: 84,
			width: 10,
			height: 10,
			look: g => g.say('A bell. Andrew doesn\'t hear it, Ice says. Not with the computer on.'),
			interact: ring
		},
		{
			id: 'peephole',
			name: 'Peephole',
			x: 154,
			y: 60,
			width: 12,
			height: 10,
			look: g => g.say('A peephole. From this side it shows nothing, which is how it should be.'),
			interact: g => g.say('All I can see is my own eye, backwards.')
		},
		{
			id: 'doormat',
			name: 'Doormat',
			x: 104,
			y: 166,
			width: 112,
			height: 10,
			look: g => g.say('A doormat that says "GAME OVER". Something under one corner makes a bump.'),
			interact: async g => {
				if (g.has('key')) {
					await g.say('The key is in my pocket. It goes back when the door is locked.');
					return;
				}

				g.give('key');
				await g.say('A key under the doormat. Rusty: he never needed it. He never goes out.');
			}
		},
		{
			id: 'electrician',
			name: 'Electrician',
			x: 236,
			y: 70,
			width: 40,
			height: 106,
			visible: g => electricianStanding(g) || electricianLying(g),
			draw: paintElectrician,
			look: g => g.say(electricianLying(g) ? 'The electrician. Out cold, and smiling.' : 'An electrician in blue overalls, with a toolbox. He is reading the sticker on the door.'),
			interact: async g => {
				if (electricianLying(g)) {
					await g.say('Let him sleep. He\'s earned it.');
					return;
				}

				await g.say('electrician', ['Andrew, third floor, they said. But the sticker says "Do not disturb. Ever."', 'So I\'m not disturbing. I\'m paid by the hour.']);
			},
			useItem: {
				waterBottle: douse,
				bottle: g => g.say('An empty bottle? He\'d only laugh. Water first.')
			}
		}
	]
};

//Andrew is home unless he is out; the door opens with the spare key only while he is away
async function openDoor(g) {
	if (g.flag('flatOpen')) {
		g.setFlag('wasInside');
		await g.goTo('andrewFlat', 'door');
		return;
	}

	g.sound('locked');
	if (g.flag('andrewDone') || !andrewOut(g))
		g.sound('muffledGame');

	if (g.flag('andrewDone'))
		await g.say('Locked. Behind it, explosions. Level nine.');
	else if (andrewOut(g))
		await g.say('Locked. Andrew is out, and the spare key is where spare keys always are, I bet.');
	else
		await g.say('Locked. Behind it, explosions and someone saying "yes!".');
}

//the key opens the door while Andrew is out, and locks it again; locked, it goes back under the doormat
async function useKey(g) {
	if (g.flag('flatOpen')) {
		g.setFlag('flatOpen', false);
		g.sound('keyTurn');
		g.take('key');
		await g.say('Locked, and the key back under the mat. As if I\'d never been here.');
		return;
	}

	if (!andrewOut(g)) {
		await g.say('Not while he\'s at home. Even Andrew would notice a man in his hall. Eventually.');
		return;
	}

	g.setFlag('flatOpen');
	g.setFlag('wasInside');
	g.sound('keyTurn');
	await g.narrate('The key turns. The door opens on darkness and the hum of a computer.');
	await g.goTo('andrewFlat', 'door');
}

//water and an electrician: he conducts it nicely
async function douse(g) {
	g.take('waterBottle');
	g.setFlag('electricianDown');
	g.sound('zap');
	await g.narrate('Marinel throws the water. The electrician conducts it nicely, and lies down for a rest.');
	await g.say('Sorry. Andrew needs an interview more than he needs light.');
}

//the bell: nobody answers while the computer is on; in the dark, only the electrician is let in
async function ring(g) {
	if (electricianStanding(g)) {
		await g.say('electrician', 'Hey, queue up. I was here first.');
		return;
	}

	g.sound('buzzer');
	if (!electricianLying(g)) {
		await g.say(andrewOut(g) ? 'Nobody home. He\'s out buying a game.' : 'Nobody answers. Ice was right: not with the computer on.');
		return;
	}

	await g.narrate('Marinel rings.');
	await g.say('andrew', 'Who is it?');
	const answers = ['Macrospore.', 'The electrician.', 'A Score reader.', 'Your new game.'],
		replies = ['Go away. I have no power and no patience.', '', 'Readers write letters. Go away.', 'I\'ve got my new game. I can\'t play it. Thanks for reminding me.'],
		choice = await g.choose(answers, { shuffle: true });

	await g.say(answers[choice]);
	if (choice !== 1) {
		await g.say('andrew', replies[choice]);
		return;
	}

	await g.say('andrew', 'Finally! Come in, it\'s dark as a dungeon in here.');
	await g.narrate('The door opens. Marinel steps past the electrician.');
	await g.goTo('andrewFlat', 'interview');
}

function paintElectrician(context, time, g) {
	if (electricianLying(g)) {
		rect(context, 236, 164, 34, 8, '#3a5a9a');
		ellipse(context, 276, 167, 5, 4, '#e0b890');
		rect(context, 230, 166, 6, 5, '#2a2a2a');
		rect(context, 246, 156, 16, 8, '#c03020');
		return;
	}

	ellipse(context, 256, 80, 8, 9, '#e0b890');
	rect(context, 248, 70, 16, 5, '#e0d040');
	rect(context, 244, 90, 24, 50, '#3a5a9a');
	rect(context, 246, 140, 8, 34, '#2a4a7a');
	rect(context, 258, 140, 8, 34, '#2a4a7a');
	rect(context, 266, 140, 16, 12, '#c03020');
}

function paintBackground(context, width, height) {
	dither(context, 0, 0, width, height, '#6a7a5a', '#5a6a4a', 0.3);
	rect(context, 0, 150, width, 50, '#5a5048');

	//the door with its sticker and peephole, the bell and the doormat
	rect(context, 106, 16, 108, 158, '#4a3020');
	rect(context, 114, 24, 92, 146, '#7a5030');
	rect(context, 124, 34, 72, 56, '#6a4428');
	rect(context, 124, 104, 72, 56, '#6a4428');
	ellipse(context, 160, 65, 4, 4, '#1a1a1a');
	ellipse(context, 160, 65, 2, 2, '#c8c8d0');
	rect(context, 140, 94, 40, 8, '#f0f0e0');
	rect(context, 144, 97, 32, 2, '#c02020');
	rect(context, 190, 100, 6, 8, '#c8a848');
	rect(context, 222, 84, 10, 10, '#d8d8c8');
	ellipse(context, 227, 89, 2, 2, '#8a8a8a');
	rect(context, 104, 166, 112, 10, '#3a3a2a');
	rect(context, 112, 169, 96, 3, '#8a8a5a');
}
