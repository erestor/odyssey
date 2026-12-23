import { blend, ellipse, fade, finish, glow, polygon, rect, speckle, track } from '../../engine/paint.js';
import { sideExit, streetFloor, streetRoom } from '../brno.js';
import { area, outline, oval, paintDuskCloud, paintOn, paintShaded, paintShadows, plane, shadeOn } from '../view.js';
import { sky } from './penguin-house.js';

//the tenement is seen along the lane, from high enough to show the pavement and what lies on it
const front = plane(0, streetFloor, 150, 320, 148, 100),
	shadow = '#2a2448'; //what the shadows lean towards

const today = g => g.flag('days') || 0;

//Andrew goes out to buy a new game the first time Marinel comes each day, and is out until Marinel comes down from his door
export const andrewOut = g => g.flag('andrewOutDay') === today(g) && !g.flag('andrewBack');

//once the electrician is called the trap is set for good; until then a new day starts the plan again
const trapSet = g => g.flag('electricianCalled') || g.flag('andrewDone');

//Andrew's tenement in Malá Strana: dog mess on the pavement, dogs and cats about, and the front door always open
export default {
	name: 'rooms.andrewStreet',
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
		sideExit('map', 'andrewStreet.prague', 'left', 'pragueMap'),
		{
			id: 'life',
			baseline: 2,
			draw: paintLife
		},
		{
			id: 'door',
			name: 'andrewStreet.door',
			...area(front, 0.431, 0.512, 0, 0.42),
			walkTo: { x: 150, y: 164, dir: 'N' },
			look: g => g.say('andrewStreet.frontDoorWideOpenAnybody'), //The front door, wide open. Anybody can walk in, and the dogs do.
			exit: { room: 'andrewDoor' }
		},
		{
			id: 'bells',
			name: 'andrewStreet.bells',
			...area(front, 0.525, 0.55, 0.15, 0.28),
			walkTo: { x: 172, y: 164, dir: 'N' },
			look: g => g.say('andrewStreet.bellsAndrewOnThirdFloor'), //Bells. "Andrew" on the third floor, in a font from a game.
			interact: async g => {
				g.sound('buzzer');
				await g.say(andrewOut(g) ? 'andrewStreet.nobodyHomeHesOutBuying' : 'andrewStreet.nobodyAnswersFromWindowUpstairs'); //Nobody home. He's out buying a game. | Nobody answers. From a window upstairs: explosions.
			}
		},
		{
			id: 'dogs',
			name: 'andrewStreet.dogs',
			x: 222,
			y: 160,
			width: 40,
			height: 16,
			draw: paintDogs,
			look: g => g.say('andrewStreet.twoDogsLookingPleased'), //Two dogs, looking pleased with what they have done to the pavement.
			interact: g => g.say('andrewStreet.theydOnlyWantToSniff') //They'd only want to sniff the briefcase. Everyone wants to sniff the briefcase.
		},
		{
			id: 'cat',
			name: 'andrewStreet.cat',
			x: 64,
			y: 120,
			width: 14,
			height: 10,
			draw: paintCat,
			look: g => g.say('andrewStreet.catOnWindowSillJudging') //A cat on a window sill, judging the dogs. And me.
		},
		{
			id: 'mess',
			name: 'andrewStreet.mess',
			x: 100,
			y: 178,
			width: 12,
			height: 6,
			draw: context => {
				ellipse(context, 106, 181, 5, 2, '#5a3a1a');
				ellipse(context, 196, 189, 4, 2, '#5a3a1a');
			},
			look: g => g.say('andrewStreet.malaStranaCastleAbove'), //Malá Strana. The castle above, and this below.
			interact: g => g.say('andrewStreet.noNotEvenForMacrospore') //No. Not even for Macrospore.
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
		await g.say('andrew', 'andrewStreet.releaseDayReleaseDay'); //Release day! Release day! If they've sold out, I'll die.
		await g.walk(300, 176, 'andrew');
		andrew.visible = false;
		await g.say('andrewStreet.paleInHurryWithWallet'); //Pale, in a hurry, with a wallet. That must be Andrew, out for a new game.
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
			await g.say('andrew', 'andrewStreet.myDoorItsOpenSomebodys'); //My door! It's open! Somebody's been in! Police!
			andrew.visible = false;
			g.setFlag('fusesOut', false);
			g.setFlag('flatOpen', false);
			g.sound('siren');
			await g.narrate('andrewStreet.marinelStrollsAwayWhistling'); //Marinel strolls away, whistling. By the time the police leave, Andrew has the fuses back in and the door locked.
			await g.say('andrewStreet.hellWantAnotherGameTomorrow'); //He'll want another game tomorrow, I suppose.
			return;
		}

		andrew.visible = false;
		if (!g.flag('fusesOut')) {
			g.sound('muffledGame');
			await g.narrate('andrewStreet.momentLaterExplosionsFromWindow'); //A moment later, explosions from a window upstairs.
			await g.say('andrewStreet.backAtComputerHeWont'); //Back at the computer. He won't come out again today.
			return;
		}

		await g.wait(1500);
		await g.say('andrew', 'andrewStreet.theyCutPowerHowCould'); //They cut the power? How could they cut the power, man?
		g.sound('car');
		await g.narrate('andrewStreet.andrewPhonesElectricianTwentyMinutes'); //Andrew phones an electrician. Twenty minutes later a van pulls up, and a man with a toolbox goes upstairs.
		g.setFlag('electricianCalled');
	});
}

//the dogs wag their tails and now and then one lifts its head
function paintDogs(context, time) {
	for (const x of [224, 246]) {
		const wag = Math.floor(time / 180 + x) % 2,
			up = Math.floor(time / 2300 + x) % 3 ? 0 : 2,
			coat = x % 4 ? '#8a6a3a' : '#c8c0a8';

		ellipse(context, x + 9, 174, 10, 1, fade(shadow, 0.4));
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

//a clear autumn late afternoon, as on the other streets of Prague: the sun low on the left lights the front of the tenement,
//which faces it, and lays the shadows to the right; the houses behind the camera shade the near edge of the lane
function paintBackground(context, width, height) {
	blend(context, 0, 0, width, 64, sky, 32);
	for (const [x, y, wide] of [[222, 8, 56], [278, 20, 46]])
		paintDuskCloud(context, x, y, wide, -60);

	paintCastle(context);
	paintFront(context);
	paintDoor(context);
	paintStreet(context, width, height);
	paintLane(context, width, height);
	finish(context, width, height, { light: '#f8d8a8', shade: '#221e3a', tone: 0.18, vignette: 0.32, colors: 192 });
}

//the castle on the hill over the far end of the lane, pale in the haze: the long palace, the cathedral's spires, red roofs climbing up
//to them, each lit on its left
function paintCastle(context) {
	blend(context, 236, 26, 84, 30, ['#e8ccb0', '#d0b8a8'], 8);
	rect(context, 236, 26, 84, 3, '#b07868');
	rect(context, 236, 26, 84, 1, '#e8b498');
	for (let x = 240; x < 318; x += 6)
		rect(context, x, 32, 2, 4, '#9a90a0');

	for (const [x, top, wide, tall, spire] of [[258, 14, 10, 14, 16], [274, 10, 6, 18, 14], [284, 16, 5, 12, 12]]) {
		const middle = x + wide / 2;
		rect(context, x, top, wide, tall, '#a49ca8');
		rect(context, x, top, Math.ceil(wide / 2), tall, '#c8b4a8');
		polygon(context, [x - 1, top, middle, top - spire, x + wide + 1, top], '#80a09c');
		polygon(context, [x - 1, top, middle, top - spire, middle, top], '#a8c4b0');
	}

	rect(context, 263, 20, 22, 8, '#aaa0a8');
	rect(context, 263, 20, 22, 1, '#d0bcac');
	for (const [x, y, wide] of [[240, 46, 20], [264, 50, 18], [286, 44, 22], [306, 52, 14]]) {
		rect(context, x, y + 5, wide, 14, '#e8d0b4');
		rect(context, x + wide - 5, y + 5, 5, 14, '#c8b4ac');
		polygon(context, [x - 1, y + 5, x + wide / 2, y, x + wide + 1, y + 5], '#b86a54');
		polygon(context, [x - 1, y + 5, x + wide / 2, y, x + wide / 2, y + 5], '#d08a68');
	}

	rect(context, 298, 6, 1, 8, '#5a5060');
}

//the tenement: pastel plaster coming off its brick, a cornice, stucco round the windows, the house sign and a gas lamp on its bracket
function paintFront(context) {
	shadeOn(context, front, 0, 1, 0, 1, ['#f8d49c', '#f0c490', '#deb08c', '#c4a49a'], 16, true);
	for (let step = 0; step < 6; step++)
		paintOn(context, front, 0, 1, 0.1, 0.34 - step * 0.04, fade('#5a3a5a', 0.05));

	shadeOn(context, front, 0, 1, 0, 0.1, ['#c8ae8c', '#ae9a86', '#968a8c'], 12, true);
	paintOn(context, front, 0, 1, 0.092, 0.1, '#e8d0a8');
	shadeOn(context, front, 0, 1, 0.96, 1, ['#b47c5a', '#9a6c5a', '#826670'], 12, true);
	paintOn(context, front, 0, 1, 0.94, 0.96, '#fce8c4');
	track(context, [front(0, 1), front(1, 1)], '#f8dcb0', 1);
	paintOn(context, front, 0, 1, 0.52, 0.54, '#fce8c4');
	for (const [along, up, wide, tall] of [[0.02, 0.12, 0.07, 0.14], [0.33, 0.62, 0.05, 0.1], [0.62, 0.12, 0.06, 0.12], [0.9, 0.5, 0.06, 0.12], [0.2, 0.84, 0.05, 0.06]]) {
		paintOn(context, front, along, along + wide, up, up + tall, '#b05e46');
		for (let row = 0.02; row < tall; row += 0.035)
			paintOn(context, front, along, along + wide, up + row, up + row + 0.006, fade('#e8c8a0', 0.6));

		//the edge of the plaster shades the bricks on the left and at the top
		paintOn(context, front, along, along + 0.006, up, up + tall, fade('#3a2040', 0.35));
		paintOn(context, front, along, along + wide, up + tall - 0.012, up + tall, fade('#3a2040', 0.35));
	}

	paintShadows(context, 320, 200, frontShadows(), shadow, 0.3);
	for (let along = 0.1; along < 0.95; along += 0.15) {
		for (const [low, high] of [[0.6, 0.78], [0.3, 0.48]]) {
			if (low < 0.5 && along > 0.38 && along < 0.52)
				continue;

			paintWindow(context, along, low, high);
		}
	}

	paintOn(context, front, 0.1, 0.16, 0.6, 0.65, '#6a4422');
	paintOn(context, front, 0.15, 0.16, 0.6, 0.65, '#4a2e1a');
	for (let flower = 0.105; flower < 0.16; flower += 0.012)
		paintOn(context, front, flower, flower + 0.007, 0.65, 0.69, flower < 0.14 ? '#f05070' : '#c03458');

	paintOn(context, front, 0.125, 0.25, 0.185, 0.21, '#a08060');
	paintOn(context, front, 0.125, 0.25, 0.205, 0.21, '#e8c898');
	paintOn(context, front, 0.14, 0.16, 0.21, 0.25, '#9a5430');
	paintOn(context, front, 0.152, 0.16, 0.21, 0.25, '#6a3a24');
	paintOn(context, front, 0.135, 0.165, 0.25, 0.3, '#3a7a3a');
	paintOn(context, front, 0.135, 0.15, 0.26, 0.3, '#5aa04a');
	ellipse(context, ...front(0.345, 0.56), 9, 8, '#fce8c4');
	ellipse(context, ...front(0.345, 0.56), 7, 6, '#3a5a8a');
	ellipse(context, ...front(0.342, 0.555), 5, 4, '#4a6c9c');
	ellipse(context, ...front(0.335, 0.565), 2, 2, '#f8d040');
	ellipse(context, ...front(0.355, 0.565), 2, 2, '#f8d040');
	paintOn(context, front, 0.66, 0.67, 0, 0.96, '#5a5a66');
	paintOn(context, front, 0.66, 0.663, 0, 0.96, '#a8a0a0');
	const [x, y] = front(0.585, 0.5);
	track(context, [[x, y], [x + 8, y + 4], [x + 8, y + 8]], '#1a1a1a', 1);
	rect(context, x + 5, y + 8, 7, 9, '#2a2a2a');
	rect(context, x + 6, y + 9, 5, 7, '#f8e8a0');
	rect(context, x + 6, y + 9, 5, 2, '#fcf4c8');
	polygon(context, [x + 4, y + 8, x + 8, y + 5, x + 13, y + 8], '#1a1a1a');
	rect(context, x + 5, y + 7, 4, 1, '#8a6a4a');
}

//the shadows the low sun lays on the front, to the right of what stands out of it and under the cornices
function frontShadows() {
	const [x, y] = front(0.585, 0.5),
		[signX, signY] = front(0.345, 0.56),
		windows = [];

	for (let along = 0.1; along < 0.95; along += 0.15) {
		for (const [low, high] of [[0.6, 0.78], [0.3, 0.48]]) {
			if (low >= 0.5 || along < 0.38 || along > 0.52) {
				windows.push(outline(front, along + 0.072, along + 0.084, low - 0.05, high + 0.03));
				windows.push(outline(front, along - 0.016, along + 0.086, low - 0.05, low - 0.035));
				windows.push(outline(front, along - 0.018, along + 0.088, high + 0.014, high + 0.03));
			}
		}
	}

	return [
		...windows,
		outline(front, 0, 1, 0.905, 0.94),
		outline(front, 0, 1, 0.5, 0.52),
		outline(front, 0.67, 0.682, 0, 0.94),
		outline(front, 0.523, 0.536, 0, 0.44),
		outline(front, 0.552, 0.562, 0.13, 0.28),
		outline(front, 0.105, 0.17, 0.57, 0.6),
		outline(front, 0.125, 0.258, 0.165, 0.185),
		oval(signX + 4, signY + 2, 9, 8),
		[x + 10, y + 9, x + 15, y + 8, x + 15, y + 17, x + 12, y + 18]
	];
}

//a window in its stucco frame, recessed: the glass mirrors the sky, the left reveal shades it, the lintel and the sill catch the sun
function paintWindow(context, along, low, high) {
	paintOn(context, front, along - 0.012, along + 0.072, low - 0.02, high + 0.04, '#fce8c4');
	paintOn(context, front, along + 0.064, along + 0.072, low - 0.02, high + 0.03, '#e8c8a4');
	paintOn(context, front, along - 0.018, along + 0.078, high + 0.03, high + 0.05, '#e8c89c');
	paintOn(context, front, along - 0.018, along + 0.078, high + 0.045, high + 0.05, '#fff0d0');
	shadeOn(context, front, along, along + 0.06, low, high, ['#8a9cc0', '#58648a', '#30324a'], 8);
	paintOn(context, front, along, along + 0.06, low, low + 0.07, '#ece4d4');
	paintOn(context, front, along, along + 0.06, low + 0.06, low + 0.07, '#c8bcb4');
	paintOn(context, front, along, along + 0.012, low, high, fade('#1a1430', 0.45));
	paintOn(context, front, along, along + 0.06, high - 0.02, high, fade('#1a1430', 0.4));
	paintOn(context, front, along + 0.028, along + 0.032, low, high, '#f0dcbc');
	paintOn(context, front, along, along + 0.06, low + 0.115, low + 0.125, '#f0dcbc');
	paintOn(context, front, along + 0.054, along + 0.06, low, high, '#f8e4c4');
	paintOn(context, front, along - 0.016, along + 0.076, low - 0.035, low - 0.02, '#e8c89c');
	paintOn(context, front, along - 0.016, along + 0.076, low - 0.024, low - 0.02, '#fff0d0');
}

//the points round an ellipse, the first one again at the end
function ovalPoints(cx, cy, rx, ry) {
	return Array.from({ length: 17 }, (_, i) => [cx + Math.cos(i * Math.PI / 8) * rx, cy + Math.sin(i * Math.PI / 8) * ry]);
}

//the door stands open in its stone arch on a dark passage with the stairs at the end; the bells beside it, and the number
function paintDoor(context) {
	shadeOn(context, front, 0.42, 0.523, 0, 0.45, ['#e0c8a4', '#c8b098', '#a89490'], 8, true);
	paintOn(context, front, 0.42, 0.424, 0, 0.45, '#f8e4c0');
	paintOn(context, front, 0.42, 0.523, 0.42, 0.45, '#a87e60');
	paintOn(context, front, 0.42, 0.523, 0.444, 0.45, '#f0d4a8');
	paintOn(context, front, 0.431, 0.512, 0, 0.42, '#221a1c');
	shadeOn(context, front, 0.46, 0.5, 0, 0.3, ['#2e2624', '#463a30'], 6);
	for (let stair = 0; stair < 4; stair++)
		paintOn(context, front, 0.462, 0.498, stair * 0.035, stair * 0.035 + 0.012, '#5a4a38');

	paintOn(context, front, 0.47, 0.49, 0.2, 0.28, '#9a8858');
	paintOn(context, front, 0.47, 0.49, 0.26, 0.28, '#c8b070');
	//the sun reaches into the passage past the open door: its right side and a patch of the floor
	paintOn(context, front, 0.5, 0.512, 0, 0.36, fade('#f8c890', 0.35));
	polygon(context, [...front(0.47, 0), ...front(0.512, 0), ...front(0.512, 0.04), ...front(0.49, 0.06)], fade('#f8c890', 0.3));
	paintOn(context, front, 0.431, 0.45, 0, 0.42, '#5a3a20');
	paintOn(context, front, 0.431, 0.435, 0, 0.42, '#9a6a3a');
	paintOn(context, front, 0.444, 0.448, 0.18, 0.22, '#d8b850');
	paintOn(context, front, 0.462, 0.482, 0.455, 0.5, '#d02828');
	paintOn(context, front, 0.468, 0.476, 0.465, 0.49, '#f8f0e8');
	paintOn(context, front, 0.523, 0.552, 0.14, 0.29, '#d8b850');
	paintOn(context, front, 0.523, 0.527, 0.14, 0.29, '#f8e090');
	paintOn(context, front, 0.525, 0.55, 0.15, 0.28, '#8a7a5a');
	for (let up = 0.17; up < 0.27; up += 0.03) {
		paintOn(context, front, 0.531, 0.544, up, up + 0.015, '#e0e0d0');
		paintOn(context, front, 0.527, 0.53, up, up + 0.015, '#2a2a2a');
	}
}

//the lane from the foot of the front down: a strip of flagstones by the wall, warm where the low sun reaches, cooler towards the camera
function paintStreet(context, width, height) {
	paintShaded(context, [...front(0, 0), ...front(1, 0), width, height, 0, height], ['#b4a492', '#968a88', '#78707c', '#58546a'], 16);
	glow(context, 40, 172, 150, 30, '#f8d8a8', 0.25, 12);
	polygon(context, [...front(0, 0), ...front(1, 0), width, 163, 0, 164], fade('#d8c4a8', 0.25));
	rect(context, 0, 163, width, 1, fade('#f0dcbc', 0.4));
	rect(context, 0, 164, width, 1, fade(shadow, 0.3));
	for (let x = 14; x < width; x += 26)
		track(context, [[x, 163], [x + 3, 156 - Math.round(x / 40)]], fade(shadow, 0.15), 1);
}

//the lane: cobbles, stone bollards along the wall, a bicycle, a bowl for the dogs, a bin and a puddle, their shadows long to the right
function paintLane(context, width, height) {
	for (let row = 0; row < 7; row++) {
		for (let x = row % 2 * 5 - 4; x < width; x += 10) {
			ellipse(context, x + 5, 166 + row * 5, 4, 2, fade('#4a4458', 0.22));
			ellipse(context, x + 4, 165 + row * 5, 3, 1, fade('#e8d4b8', 0.16));
		}
	}

	speckle(context, 0, 164, width, 36, '#3a3444', 140, 141);
	paintShadows(context, width, height, [
		...[18, 118, 204, 296].map(x => [x, 160, x + 6, 160, x + 26, 156, x + 20, 156]),
		oval(44, 157, 10, 2),
		oval(66, 157, 10, 2),
		[300, 156, 320, 156, 320, 151, 312, 151],
		[268, 159, 277, 159, 284, 157, 275, 157],
		[82, 177, 89, 177, 96, 175, 89, 175],
		[0, 189, 46, 187, 52, 183, 96, 182, 104, 185, 176, 184, 186, 180, 232, 179, 240, 183, 320, 181, width, height, 0, height]
	], shadow, 0.38);
	for (const x of [18, 118, 204, 296]) {
		rect(context, x, 148, 6, 12, '#a8a098');
		rect(context, x, 148, 2, 12, '#d0c4b0');
		ellipse(context, x + 3, 148, 3, 2, '#d8ccb8');
		rect(context, x + 4, 149, 2, 11, '#6e6878');
	}

	for (const wheel of [34, 56]) {
		for (const size of [6, 7])
			track(context, ovalPoints(wheel, 150, size, size), '#2a2a2a', 1);

		track(context, ovalPoints(wheel, 150, 6, 6).slice(5, 12), '#6a6a74', 1);
	}

	track(context, [[34, 150], [42, 138], [54, 138], [56, 150]], '#2a5a8a', 1);
	track(context, [[42, 138], [48, 150], [34, 150]], '#2a5a8a', 1);
	track(context, [[42, 137], [54, 137]], '#6a9ac8', 1);
	rect(context, 40, 135, 6, 2, '#1a1a1a');
	rect(context, 52, 134, 5, 1, '#1a1a1a');
	rect(context, 268, 156, 9, 3, '#d8d8dc');
	rect(context, 269, 156, 7, 1, '#8ab0d0');
	rect(context, 300, 138, 10, 18, '#3e5244');
	rect(context, 300, 138, 3, 18, '#6a8466');
	rect(context, 299, 136, 12, 3, '#33443a');
	rect(context, 299, 136, 12, 1, '#7a9474');
	ellipse(context, 150, 186, 16, 3, fade('#8aa0c0', 0.5));
	ellipse(context, 148, 185, 8, 1, fade('#f0e0c8', 0.5));
	rect(context, 82, 172, 7, 5, '#f0e8d0');
	rect(context, 83, 173, 5, 1, '#8a8a8a');
}

//the flag flies over the castle, the gas lamp burns, a curtain stirs, pigeons walk the cornice and smoke rises from the roofs
function paintLife(context, time) {
	const wave = Math.floor(time / 300) % 2,
		[lampX, lampY] = front(0.585, 0.5),
		stir = time % 8000 < 900 ? 1 : 0;

	rect(context, 299, 6 + wave, 5, 3, '#f0f0f0');
	rect(context, 299, 8 + wave, 5, 2, '#d02020');
	glow(context, lampX + 8, lampY + 12, 10, 10, '#f8e8a0', 0.25 + (Math.floor(time / 240) % 3) * 0.05, 12);
	paintOn(context, front, 0.7 + stir * 0.004, 0.718 + stir * 0.008, 0.6, 0.78, '#ece4d4');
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
