import { dither, ellipse, fade, finish, glow, gradient, polygon, rect, speckle, track } from '../../engine/paint.js';
import { paintPavement, sideExit, streetFloor, streetRoom } from '../brno.js';
import { area, paintOn, plane } from '../view.js';

//the tenement is seen along the lane, from high enough to show the pavement and what lies on it
const front = plane(0, streetFloor, 150, 320, 148, 100);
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
			id: 'life',
			baseline: 2,
			draw: paintLife
		},
		{
			id: 'door',
			name: 'Open door',
			...area(front, 0.431, 0.512, 0, 0.42),
			walkTo: { x: 150, y: 164, dir: 'N' },
			look: g => g.say('The front door, wide open. Anybody can walk in, and the dogs do.'),
			exit: { room: 'andrewDoor' }
		},
		{
			id: 'bells',
			name: 'Bells',
			...area(front, 0.525, 0.55, 0.15, 0.28),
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

//the dogs wag their tails and now and then one lifts its head
function paintDogs(context, time) {
	for (const x of [224, 246]) {
		const wag = Math.floor(time / 180 + x) % 2,
			up = Math.floor(time / 2300 + x) % 3 ? 0 : 2,
			coat = x % 4 ? '#8a6a3a' : '#c8c0a8';

		ellipse(context, x + 6, 174, 8, 1, fade('#1a1a1a', 0.4));
		rect(context, x, 164, 12, 6, coat);
		rect(context, x, 168, 12, 2, fade('#1a1a1a', 0.2));
		rect(context, x + 10, 160 - up, 5, 5, coat);
		rect(context, x + 14, 162 - up, 2, 2, coat);
		rect(context, x + 15, 162 - up, 1, 1, '#1a1a1a');
		rect(context, x + 12, 161 - up, 1, 1, '#1a1a1a');
		rect(context, x + 10, 159 - up, 2, 3, '#6a4a2a');
		rect(context, x + 1, 170, 2, 4, '#6a4a2a');
		rect(context, x + 9, 170, 2, 4, '#6a4a2a');
		rect(context, x - 2, 163 + wag, 3, 1, '#6a4a2a');
		rect(context, x + 9, 165, 2, 1, '#c02020');
	}
}

//the cat on the ledge flicks its tail
function paintCat(context, time) {
	const flick = Math.floor(time / 600) % 5 === 0 ? 2 : 0;
	rect(context, 66, 124, 10, 5, '#2a2a2a');
	rect(context, 72, 120, 5, 5, '#2a2a2a');
	rect(context, 72, 119, 1, 2, '#2a2a2a');
	rect(context, 76, 119, 1, 2, '#2a2a2a');
	rect(context, 64, 126 - flick, 3, 1, '#2a2a2a');
	if (time % 4300 > 200) {
		rect(context, 73, 122, 1, 1, '#c8e040');
		rect(context, 75, 122, 1, 1, '#c8e040');
	}

	rect(context, 68, 127, 3, 2, '#f0f0f0');
}

function paintBackground(context, width, height) {
	gradient(context, 0, 0, width, streetFloor, ['#88a0c0', '#a0b0c8', '#c0c8d0']);
	paintCastle(context);
	paintFront(context);
	paintDoor(context);
	paintPavement(context, width, height);
	dither(context, 0, streetFloor, width, 8, '#6a6a6a', '#5a4a3a', 0.2);
	paintLane(context, width);
	finish(context, width, height, { light: '#fff0d0', shade: '#1a2030', tone: 0.12, vignette: 0.4, colors: 192 });
}

//the castle on the hill over the far end of the lane: the long palace, the cathedral's spires, red roofs climbing up to them
function paintCastle(context) {
	for (const [x, y, wide] of [[250, 8, 30], [300, 20, 24]])
		ellipse(context, x, y, wide, 4, fade('#ffffff', 0.6));

	rect(context, 236, 26, 84, 30, '#c8c0a8');
	rect(context, 236, 26, 84, 3, '#8a4a3a');
	for (let x = 240; x < 318; x += 6)
		rect(context, x, 32, 2, 4, '#6a6a70');

	rect(context, 258, 14, 10, 14, '#4a6a4a');
	polygon(context, [257, 14, 263, -2, 269, 14], '#3a5a4a');
	rect(context, 274, 10, 6, 18, '#5a5a58');
	polygon(context, [273, 10, 277, -4, 281, 10], '#3a5a4a');
	rect(context, 284, 16, 5, 12, '#5a5a58');
	polygon(context, [283, 16, 286, 4, 290, 16], '#3a5a4a');
	rect(context, 263, 20, 22, 8, '#6a6a68');
	for (const [x, y, wide] of [[240, 46, 20], [264, 50, 18], [286, 44, 22], [306, 52, 14]]) {
		rect(context, x, y + 5, wide, 14, '#d8c8a8');
		polygon(context, [x - 1, y + 5, x + wide / 2, y, x + wide + 1, y + 5], '#a84a34');
	}

	rect(context, 298, 6, 1, 8, '#3a3a3a');
}

//the tenement: pastel plaster coming off its brick, a cornice, stucco round the windows, the house sign and a gas lamp on its bracket
function paintFront(context) {
	paintOn(context, front, 0, 1, 0, 1, '#e0c8a0', '#c8b088', 0.25);
	paintOn(context, front, 0, 1, 0.96, 1, '#a08060');
	paintOn(context, front, 0, 1, 0.94, 0.96, '#f0e0c0');
	paintOn(context, front, 0, 1, 0, 0.1, '#b8a888', '#a89878', 0.3);
	paintOn(context, front, 0, 1, 0.52, 0.54, '#f0e0c0');
	for (const [along, up, wide, tall] of [[0.02, 0.12, 0.07, 0.14], [0.33, 0.62, 0.05, 0.1], [0.62, 0.12, 0.06, 0.12], [0.9, 0.5, 0.06, 0.12], [0.2, 0.84, 0.05, 0.06]]) {
		paintOn(context, front, along, along + wide, up, up + tall, '#a85a44', '#984a38', 0.4);
		for (let row = 0.02; row < tall; row += 0.035)
			paintOn(context, front, along, along + wide, up + row, up + row + 0.006, '#c8b088');
	}

	for (let along = 0.1; along < 0.95; along += 0.15) {
		for (const [low, high] of [[0.6, 0.78], [0.3, 0.48]]) {
			if (low < 0.5 && along > 0.38 && along < 0.52)
				continue;

			paintOn(context, front, along - 0.012, along + 0.072, low - 0.02, high + 0.04, '#f0e0c0');
			paintOn(context, front, along - 0.018, along + 0.078, high + 0.03, high + 0.05, '#d8c098');
			paintOn(context, front, along, along + 0.06, low, high, '#3a3a4a');
			paintOn(context, front, along, along + 0.06, low, low + 0.07, '#e8e4d8');
			paintOn(context, front, along + 0.028, along + 0.032, low, high, '#f0e0c0');
			paintOn(context, front, along, along + 0.06, low + 0.115, low + 0.125, '#f0e0c0');
			paintOn(context, front, along - 0.016, along + 0.076, low - 0.035, low - 0.02, '#d8c098');
		}
	}

	paintOn(context, front, 0.1, 0.16, 0.6, 0.65, '#5a3a1a');
	for (let flower = 0.105; flower < 0.16; flower += 0.012)
		paintOn(context, front, flower, flower + 0.007, 0.65, 0.69, '#e04060');

	paintOn(context, front, 0.125, 0.25, 0.185, 0.21, '#a08060');
	paintOn(context, front, 0.125, 0.25, 0.205, 0.21, '#c8a880');
	paintOn(context, front, 0.14, 0.16, 0.21, 0.25, '#8a4a2a');
	paintOn(context, front, 0.135, 0.165, 0.25, 0.3, '#3a8a3a');
	ellipse(context, ...front(0.345, 0.56), 9, 8, '#f0e0c0');
	ellipse(context, ...front(0.345, 0.56), 7, 6, '#3a5a8a');
	ellipse(context, ...front(0.335, 0.565), 2, 2, '#f8d040');
	ellipse(context, ...front(0.355, 0.565), 2, 2, '#f8d040');
	paintOn(context, front, 0.66, 0.67, 0, 0.96, '#6a6a68');
	const [x, y] = front(0.585, 0.5);
	track(context, [[x, y], [x + 8, y + 4], [x + 8, y + 8]], '#1a1a1a', 1);
	rect(context, x + 5, y + 8, 7, 9, '#2a2a2a');
	rect(context, x + 6, y + 9, 5, 7, '#f8e8a0');
	polygon(context, [x + 4, y + 8, x + 8, y + 5, x + 13, y + 8], '#1a1a1a');
}

//the door stands open in its stone arch on a dark passage with the stairs at the end; the bells beside it, and the number
function paintDoor(context) {
	paintOn(context, front, 0.42, 0.523, 0, 0.45, '#c8b898');
	paintOn(context, front, 0.42, 0.523, 0.42, 0.45, '#a08060');
	paintOn(context, front, 0.431, 0.512, 0, 0.42, '#2a2018');
	paintOn(context, front, 0.46, 0.5, 0, 0.3, '#3a3024');
	for (let stair = 0; stair < 4; stair++)
		paintOn(context, front, 0.462, 0.498, stair * 0.035, stair * 0.035 + 0.012, '#5a4a38');

	paintOn(context, front, 0.47, 0.49, 0.2, 0.28, '#8a7a50');
	paintOn(context, front, 0.431, 0.45, 0, 0.42, '#5a3a20');
	paintOn(context, front, 0.431, 0.435, 0, 0.42, '#7a5230');
	paintOn(context, front, 0.444, 0.448, 0.18, 0.22, '#c8a848');
	paintOn(context, front, 0.462, 0.482, 0.455, 0.5, '#c02020');
	paintOn(context, front, 0.468, 0.476, 0.465, 0.49, '#f0f0f0');
	paintOn(context, front, 0.523, 0.552, 0.14, 0.29, '#c8a848');
	paintOn(context, front, 0.525, 0.55, 0.15, 0.28, '#8a7a5a');
	for (let up = 0.17; up < 0.27; up += 0.03) {
		paintOn(context, front, 0.531, 0.544, up, up + 0.015, '#e0e0d0');
		paintOn(context, front, 0.527, 0.53, up, up + 0.015, '#2a2a2a');
	}
}

//the lane: cobbles, stone bollards along the wall, a bicycle, a bowl for the dogs, a bin and a puddle
function paintLane(context, width) {
	for (let row = 0; row < 7; row++) {
		for (let x = row % 2 * 5 - 4; x < width; x += 10)
			ellipse(context, x + 5, 166 + row * 5, 4, 2, fade(row % 2 ? '#9a9a94' : '#5a5a56', 0.22));
	}

	speckle(context, 0, 164, width, 36, '#3a3a38', 140, 141);
	for (const x of [18, 118, 204, 296]) {
		rect(context, x, 148, 6, 12, '#9a9a90');
		ellipse(context, x + 3, 148, 3, 2, '#b8b8ae');
		rect(context, x + 4, 149, 2, 11, '#7a7a70');
	}

	ellipse(context, 34, 150, 7, 7, '#2a2a2a');
	ellipse(context, 34, 150, 5, 5, '#d8c8a8');
	ellipse(context, 56, 150, 7, 7, '#2a2a2a');
	ellipse(context, 56, 150, 5, 5, '#d8c8a8');
	track(context, [[34, 150], [42, 138], [54, 138], [56, 150]], '#2a5a8a', 1);
	track(context, [[42, 138], [48, 150], [34, 150]], '#2a5a8a', 1);
	rect(context, 40, 135, 6, 2, '#1a1a1a');
	rect(context, 52, 134, 5, 1, '#1a1a1a');
	rect(context, 268, 156, 9, 3, '#c8c8d0');
	rect(context, 269, 156, 7, 1, '#8ab0d0');
	rect(context, 300, 138, 10, 18, '#4a5a4a');
	rect(context, 299, 136, 12, 3, '#3a4a3a');
	ellipse(context, 150, 186, 16, 3, fade('#8aa0c0', 0.5));
	ellipse(context, 148, 185, 8, 1, fade('#e0e8f0', 0.5));
	rect(context, 82, 172, 7, 5, '#e8e0c8');
	rect(context, 83, 173, 5, 1, '#8a8a8a');
}

//the flag flies over the castle, the gas lamp burns, a curtain stirs, pigeons walk the cornice and smoke rises from the roofs
function paintLife(context, time) {
	const wave = Math.floor(time / 300) % 2,
		[lampX, lampY] = front(0.585, 0.5),
		stir = time % 8000 < 900 ? 1 : 0;

	rect(context, 299, 6 + wave, 5, 3, '#f0f0f0');
	rect(context, 299, 8 + wave, 5, 2, '#d02020');
	glow(context, lampX + 8, lampY + 12, 10, 10, '#f8e8a0', 0.3 + (Math.floor(time / 240) % 3) * 0.05);
	paintOn(context, front, 0.7 + stir * 0.004, 0.718 + stir * 0.008, 0.6, 0.78, '#e8e4d8');
	for (const [along, offset] of [[0.22, 0], [0.26, 1300], [0.78, 600]]) {
		const [x, y] = front(along + (Math.floor((time + offset) / 1900) % 3) * 0.006, 0.96);
		rect(context, x, y - 3, 5, 3, '#6a6a78');
		rect(context, x + 4, y - 5 + ((time + offset) % 1900 < 200 ? 1 : 0), 2, 2, '#5a5a68');
	}

	for (let puff = 0; puff < 3; puff++) {
		const age = (time / 3600 + puff / 3) % 1;
		ellipse(context, 250 + age * 10, 44 - age * 20, 2 + age * 4, 2 + age * 2, fade('#e8e8e8', 0.35 * (1 - age)));
	}
}
