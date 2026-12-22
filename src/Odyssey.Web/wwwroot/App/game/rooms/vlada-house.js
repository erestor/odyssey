import { dither, ellipse, fade, finish, glow, gradient, polygon, rect, speckle, track } from '../../engine/paint.js';
import { paintPavement, sideExit, streetFloor, streetRoom } from '../brno.js';

//Cpt. Vlada's house by Roztyly: a small family house with a garden, and an intercom that gives five seconds
export default {
	name: 'Cpt. Vlada\'s house',
	music: 'prague',
	...streetRoom,
	background: paintBackground,
	entries: {
		map: { x: 30, y: 182, dir: 'E' },
		hall: { x: 160, y: 172, dir: 'S', sound: 'door' }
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
			name: 'Door',
			x: 146,
			y: 104,
			width: 26,
			height: 52,
			walkTo: { x: 160, y: 168, dir: 'N' },
			look: g => g.say('A door with three locks and no handle on the outside.'),
			interact: async g => {
				g.sound('locked');
				await g.say('Locked. Three times.');
			}
		},
		{
			id: 'intercom',
			name: 'Intercom',
			x: 178,
			y: 120,
			width: 8,
			height: 12,
			walkTo: { x: 180, y: 168, dir: 'N' },
			look: g => g.say('An intercom with a bell and a camera. The camera is looking at me.'),
			interact: ring
		},
		{
			id: 'garden',
			name: 'Garden',
			x: 200,
			y: 120,
			width: 110,
			height: 36,
			look: g => g.say('A garden, the lawn cut to regulation length. The gnomes stand at attention.')
		}
	]
};

//Vlada gives five seconds; only the word "free" gets past his own rules, and only with a pizza in sight of the camera
async function ring(g) {
	g.sound('buzzer');
	await g.narrate('Marinel rings.');
	if (g.flag('vladaFed')) {
		await g.say('vlada', 'At ease, soldier. The door is open.');
		await g.goTo('vladaHall', 'door');
		return;
	}

	await g.say('vlada', 'State your business. You have five seconds.');
	const answers = ['I\'m from Macrospore.', 'A free tasting! Pizza with cola!', 'Is Mr. Olda here?', 'Encyclopaedias?'],
		replies = ['Macrospore. Negative. Dismissed.', '', 'Classified. Dismissed.', 'I am an encyclopaedia. Dismissed.'],
		choice = await g.choose(answers, { timeout: 5000, shuffle: true });

	if (choice < 0) {
		await g.say('vlada', 'Five seconds. Dismissed.');
		return;
	}

	await g.say(answers[choice]);
	if (choice !== 1) {
		await g.say('vlada', replies[choice]);
		return;
	}

	if (!g.has('pizza')) {
		await g.say('vlada', 'I see no pizza on the camera, civilian. Dismissed.');
		return;
	}

	await g.say('vlada', ['Free?', '...Free is within regulations. Enter. Wipe your feet.']);
	g.sound('threeLocks');
	await g.narrate('Three locks click.');
	await g.goTo('vladaHall', 'door');
}

function paintBackground(context, width, height) {
	gradient(context, 0, 0, width, 80, ['#88a0c0', '#b0c0d0']);
	for (const [x, y, wide] of [[50, 18, 30], [250, 26, 40]])
		ellipse(context, x, y, wide, 5, fade('#ffffff', 0.6));

	//the blocks of Jižní Město behind the gardens
	for (const [x, top, wide] of [[0, 46, 44], [50, 56, 30], [236, 50, 50], [292, 60, 28]]) {
		rect(context, x, top, wide, 80 - top, '#a8b0b8');
		for (let y = top + 3; y < 78; y += 5)
			rect(context, x + 2, y, wide - 4, 2, '#7a8898');
	}

	dither(context, 0, 80, width, streetFloor - 80, '#5a8a3a', '#4a7a2a', 0.3);
	for (let x = 0; x < width; x += 32)
		rect(context, x, 80, 16, streetFloor - 80, fade('#a8e080', 0.1));

	paintHouse(context);
	paintDoor(context);
	paintFence(context);
	paintGarden(context);
	paintPavement(context, width, height);
	finish(context, width, height, { light: '#fff8d8', shade: '#1a2a3a', tone: 0.12, vignette: 0.35, colors: 192 });
}

//the house: rough plaster on a grey plinth, a tiled roof with its chimney and aerial, a gutter, and windows with flower boxes
function paintHouse(context) {
	rect(context, 100, 70, 120, 86, '#d8c8a0');
	speckle(context, 100, 70, 120, 86, '#c8b890', 240, 111);
	speckle(context, 100, 70, 120, 86, '#e8d8b0', 120, 112);
	rect(context, 100, 146, 120, 10, '#8a8a88');
	rect(context, 100, 146, 120, 1, '#a8a8a0');
	rect(context, 210, 70, 10, 76, fade('#5a4a30', 0.15));
	rect(context, 176, 34, 12, 22, '#a04030');
	rect(context, 174, 32, 16, 3, '#6a6a68');
	polygon(context, [90, 72, 160, 30, 230, 72], '#a04030');
	for (let row = 1; row < 7; row++)
		track(context, [[160 - row * 10 - 4, 30 + row * 6], [160 + row * 10 + 4, 30 + row * 6]], '#7a2e22', 1);

	for (let x = 96; x < 228; x += 6)
		rect(context, x, 68, 1, 4, '#7a2e22');

	track(context, [[90, 72], [160, 30], [230, 72]], '#c85a48', 1);
	rect(context, 92, 71, 136, 3, '#7a7a78');
	rect(context, 216, 74, 3, 72, '#7a7a78');
	rect(context, 144, 18, 1, 20, '#3a3a3a');
	for (const y of [20, 24, 28])
		rect(context, 138, y, 13, 1, '#3a3a3a');

	ellipse(context, 160, 54, 6, 6, '#b8a880');
	ellipse(context, 160, 54, 4, 4, '#4a6a8a');
	for (const x of [112, 184]) {
		rect(context, x - 2, 84, 28, 24, '#f0ece0');
		rect(context, x, 86, 24, 20, '#4a6a8a');
		rect(context, x, 86, 24, 7, '#e8e4d8');
		for (let slat = 87; slat < 93; slat += 2)
			rect(context, x, slat, 24, 1, '#c8c4b8');

		rect(context, x + 11, 86, 2, 20, '#f0ece0');
		rect(context, x + 1, 96, 9, 10, fade('#f0f0f0', 0.5));
		rect(context, x + 14, 96, 9, 10, fade('#f0f0f0', 0.5));
		rect(context, x - 3, 108, 30, 5, '#5a3a1a');
		for (let flower = 0; flower < 7; flower++) {
			rect(context, x - 1 + flower * 4, 105, 2, 3, '#2a7a2a');
			rect(context, x - 1 + flower * 4, 104, 2, 2, '#e02020');
		}
	}
}

//the door: steel painted green, three locks and a spyhole and no handle, a lamp over it, the number, and the intercom
function paintDoor(context) {
	rect(context, 143, 101, 32, 55, '#8a8a88');
	rect(context, 146, 104, 26, 52, '#3a4a2a');
	rect(context, 146, 104, 26, 1, '#5a6a4a');
	rect(context, 148, 108, 22, 20, '#33422a');
	rect(context, 148, 132, 22, 20, '#33422a');
	rect(context, 158, 114, 2, 2, '#c8c8c8');
	for (const y of [116, 128, 140]) {
		rect(context, 166, y - 1, 5, 5, '#8a8a8a');
		rect(context, 167, y, 3, 3, '#c8c8c8');
		rect(context, 168, y + 1, 1, 2, '#1a1a1a');
	}

	rect(context, 156, 94, 8, 5, '#2a2a2a');
	rect(context, 157, 96, 6, 3, '#f8e8a0');
	rect(context, 132, 108, 9, 7, '#2a4a8a');
	rect(context, 134, 110, 1, 3, '#f0f0f0');
	rect(context, 136, 110, 3, 1, '#f0f0f0');
	rect(context, 136, 112, 3, 1, '#f0f0f0');
	rect(context, 138, 110, 1, 3, '#f0f0f0');
	rect(context, 142, 154, 34, 2, '#a8a8a0');
	rect(context, 148, 152, 22, 2, '#5a4a3a');
	rect(context, 177, 119, 10, 14, '#3a3a3a');
	rect(context, 178, 120, 8, 12, '#5a5a5a');
	rect(context, 180, 122, 4, 3, '#1a1a1a');
	rect(context, 181, 123, 2, 1, '#4a6a9a');
	rect(context, 179, 126, 6, 1, '#2a2a2a');
	rect(context, 181, 128, 2, 2, '#e0c040');
	rect(context, 179, 131, 6, 1, '#e8e8e0');
}

//white pickets with points, a gate with a letter box, and a notice that says no
function paintFence(context) {
	for (let x = 0; x < 96; x += 8) {
		rect(context, x, 130, 3, 26, '#e8e8e0');
		rect(context, x + 2, 130, 1, 26, '#b8b8b0');
		polygon(context, [x, 130, x + 1.5, 126, x + 3, 130], '#e8e8e0');
	}

	rect(context, 0, 134, 96, 2, '#e8e8e0');
	rect(context, 0, 148, 96, 2, '#e8e8e0');
	rect(context, 0, 136, 96, 1, '#b8b8b0');
	rect(context, 92, 124, 5, 32, '#d8d8d0');
	rect(context, 60, 136, 12, 9, '#2a4a8a');
	rect(context, 62, 138, 8, 1, '#1a1a1a');
	ellipse(context, 30, 140, 6, 6, '#e8e8e0');
	ellipse(context, 30, 140, 5, 5, '#c82020');
	rect(context, 26, 139, 8, 2, '#f0f0f0');
}

//the garden: gnomes in a rank with their hats and beards, a flagpole, and a flower bed laid out with a ruler
function paintGarden(context) {
	rect(context, 258, 62, 2, 94, '#c8c8c8');
	ellipse(context, 259, 61, 2, 2, '#e0c040');
	rect(context, 204, 150, 110, 6, '#5a3a20');
	for (let x = 206; x < 312; x += 6) {
		rect(context, x, 148, 2, 4, '#2a7a2a');
		rect(context, x, 146, 2, 2, x % 12 ? '#f8e040' : '#e02020');
	}

	for (const x of [224, 248, 272, 296]) {
		rect(context, x, 142, 6, 10, '#2a4a9a');
		rect(context, x, 148, 6, 4, '#3a3a2a');
		polygon(context, [x - 1, 142, x + 3, 132, x + 7, 142], '#c02020');
		rect(context, x + 1, 142, 4, 3, '#f0d0b0');
		rect(context, x + 1, 144, 4, 3, '#f0f0f0');
		rect(context, x + 2, 142, 1, 1, '#1a1a1a');
		rect(context, x + 4, 142, 1, 1, '#1a1a1a');
		rect(context, x + 6, 140, 1, 8, '#f0d0b0');
		ellipse(context, x + 3, 153, 4, 1, fade('#1a2a10', 0.4));
	}

	rect(context, 196, 96, 3, 60, '#e8e8e0');
	for (const [x, y] of [[188, 90], [200, 84], [208, 94], [192, 80]])
		ellipse(context, x, y, 8, 6, x % 8 ? '#5a9a4a' : '#4a8a3a');
}

//the camera of the intercom sweeps the street, the flag flies, a curtain twitches, smoke rises and a sparrow sits on the fence
function paintLife(context, time) {
	const sweep = Math.round(Math.sin(time / 1400)),
		twitch = time % 9000 < 700,
		hop = Math.floor(time / 2300) % 3;

	rect(context, 181 + sweep, 123, 2, 1, '#8ab0e8');
	if (Math.floor(time / 500) % 2)
		rect(context, 184, 120, 1, 1, '#f03030');

	for (let column = 0; column < 15; column++) {
		const y = 64 + Math.round(Math.sin(time / 280 + column / 2.5) * 1.5);
		rect(context, 260 + column, y, 1, 5, '#f0f0f0');
		rect(context, 260 + column, y + 5, 1, 5, '#d02020');
		if (column < 6)
			rect(context, 260 + column, y + column, 1, 10 - column * 2, '#2a4a9a');
	}

	if (twitch)
		rect(context, 126, 96, 4, 10, '#4a6a8a');

	for (let puff = 0; puff < 4; puff++) {
		const age = (time / 3200 + puff / 4) % 1;
		ellipse(context, 182 + age * 14, 30 - age * 26, 3 + age * 5, 2 + age * 3, fade('#e8e8e8', 0.4 * (1 - age)));
	}

	glow(context, 160, 98, 10, 8, '#f8e8a0', 0.3);
	rect(context, 40 + hop * 16, 122, 5, 3, '#7a5a3a');
	rect(context, 44 + hop * 16, 121, 2, 2, '#5a4028');
	rect(context, 46 + hop * 16, 122, 1, 1, '#e8c040');
	rect(context, 38 + hop * 16, 123 - (time % 600 < 100 ? 1 : 0), 2, 1, '#5a4028');
}
