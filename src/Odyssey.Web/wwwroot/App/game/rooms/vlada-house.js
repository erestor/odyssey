import { blend, ellipse, fade, finish, glow, polygon, rect, speckle, track } from '../../engine/paint.js';
import { sideExit, streetFloor, streetRoom } from '../brno.js';
import { paintDuskCloud, paintShaded, paintShadows } from '../view.js';
import { paintStreet, sky } from './penguin-house.js';

//the lawn of the autumn late afternoon, with the sun low on the left, as on the other streets of Prague
const lawn = ['#b0b474', '#8aa45c', '#6a9442', '#527e36'],
	shadow = '#2a2448'; //what the shadows lean towards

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
	blend(context, 0, 0, width, 80, sky, 40);
	glow(context, 0, 76, 140, 50, '#f8dcb0', 0.55, 12);
	for (const [x, y, wide] of [[50, 18, 30], [250, 26, 40], [96, 11, 14]])
		paintDuskCloud(context, x - wide, y, wide * 2, -60);

	paintBlocks(context);
	blend(context, 0, 80, width, streetFloor - 80, lawn, 20);
	glow(context, 20, 128, 130, 36, '#f8e0a0', 0.3, 12);
	for (let x = 0; x < width; x += 32)
		rect(context, x, 80, 16, streetFloor - 80, fade('#e8f0a0', 0.07));

	paintCastShadows(context, width, height);
	paintHouse(context);
	paintDoor(context);
	paintFence(context);
	paintGarden(context);
	paintStreet(context, width, height);
	finish(context, width, height, { light: '#f8d8a8', shade: '#221e3a', tone: 0.18, vignette: 0.32, colors: 192 });
}

//the blocks of Jižní Město behind the gardens, hazy, their fronts warm in the low sun and their right sides in shade
function paintBlocks(context) {
	for (const [x, top, wide] of [[0, 46, 44], [50, 56, 30], [236, 50, 50], [292, 60, 28]]) {
		blend(context, x, top, wide - 3, 80 - top, ['#e4d4c0', '#c8bcb8'], 8);
		rect(context, x + wide - 3, top, 3, 80 - top, '#a8a4b8');
		rect(context, x, top, wide - 3, 1, '#f8e4c4');
		rect(context, x, top, 1, 80 - top, '#f4dcbc');
		for (let y = top + 3; y < 78; y += 5) {
			rect(context, x + 2, y, wide - 6, 2, '#8c8ca8');
			rect(context, x + 2, y + 2, wide - 6, 1, fade('#6a6080', 0.25));
		}
	}

	//a few windows catch the sun
	for (const [x, y] of [[8, 54], [30, 64], [60, 59], [244, 58], [270, 68], [300, 63]])
		rect(context, x, y, 4, 2, '#f8e0a8');

	rect(context, 0, 74, 320, 6, fade('#e8d8c4', 0.3));
}

//the shadows of the house, the flagpole and the pickets, which the low sun lays long to the right over the lawn
function paintCastShadows(context, width, height) {
	const pole = (x, y, length) => [x, y, x + 2, y, x + 2 + length, y - length / 3, x + length, y - length / 3];
	paintShadows(context, width, height, [
		[220, 156, 220, 116, 240, 110, 272, 114, 300, 132, 304, 156],
		pole(259, 156, 54),
		pole(94, 156, 30),
		...Array.from({ length: 12 }, (_, picket) => pole(picket * 8 + 1, 156, 24))
	], shadow, 0.35);
}

//the house: rough plaster on a grey plinth, warm where the low sun falls on it from the left and greyer to the right, a tiled roof
//with its chimney and aerial, a gutter, and windows with flower boxes
function paintHouse(context) {
	paintShaded(context, [100, 70, 220, 70, 220, 146, 100, 146], ['#f8e0b0', '#ecd0a0', '#d4b894', '#b8a090'], 16, true);
	speckle(context, 100, 70, 120, 76, fade('#a08868', 0.5), 240, 111);
	speckle(context, 100, 70, 120, 76, fade('#fff0d0', 0.5), 120, 112);
	paintShaded(context, [100, 146, 220, 146, 220, 156, 100, 156], ['#aca69c', '#8c8a90', '#706e7c'], 8, true);
	rect(context, 100, 146, 120, 1, '#d0c8b8');

	//the eaves throw a band of shadow over the top of the wall
	rect(context, 100, 74, 120, 3, fade(shadow, 0.3));
	rect(context, 100, 77, 120, 2, fade(shadow, 0.15));
	rect(context, 176, 34, 12, 22, '#c05a44');
	rect(context, 184, 34, 4, 22, '#8a3a30');
	rect(context, 176, 34, 1, 22, '#f08a68');
	rect(context, 174, 32, 16, 3, '#8c8a8c');
	rect(context, 174, 32, 16, 1, '#d0c8b8');
	paintShaded(context, [90, 72, 160, 30, 230, 72], ['#e07454', '#c45038', '#9a3a2e', '#7a2e28'], 16, true);
	for (let row = 1; row < 7; row++)
		track(context, [[160 - row * 10 + 1, 30 + row * 6], [160 + row * 10 - 1, 30 + row * 6]], fade('#4a1a18', 0.45), 1);

	for (let x = 96; x < 228; x += 6)
		rect(context, x, 68, 1, 4, fade('#4a1a18', 0.5));

	polygon(context, [188, 47, 196, 52, 202, 64, 188, 64], fade(shadow, 0.35));
	track(context, [[90, 72], [160, 30]], '#f8a888', 1);
	track(context, [[160, 30], [230, 72]], '#a84434', 1);
	rect(context, 92, 71, 136, 3, '#8c8a8c');
	rect(context, 92, 71, 136, 1, '#d8d0c4');
	rect(context, 216, 74, 3, 72, '#7c7a84');
	rect(context, 216, 74, 1, 72, '#b8b4b0');
	rect(context, 144, 18, 1, 20, '#3a3440');
	for (const y of [20, 24, 28])
		rect(context, 138, y, 13, 1, '#3a3440');

	ellipse(context, 160, 54, 6, 6, '#d8c0a0');
	ellipse(context, 160, 54, 4, 4, '#6a7a9a');
	rect(context, 157, 51, 2, 2, '#c8d0e0');
	for (const x of [112, 184]) {
		rect(context, x - 2, 84, 28, 24, '#f8f0dc');
		rect(context, x + 24, 84, 2, 24, '#c8c0b8');
		blend(context, x, 86, 24, 20, ['#a8b4cc', '#6a7a9a', '#3a4a68'], 8);
		rect(context, x, 86, 24, 7, '#ece4d4');
		for (let slat = 87; slat < 93; slat += 2)
			rect(context, x, slat, 24, 1, '#c8bcb0');

		rect(context, x + 11, 86, 2, 20, '#f8f0dc');
		rect(context, x + 1, 96, 9, 10, fade('#f0e8e0', 0.45));
		rect(context, x + 14, 96, 9, 10, fade('#f0e8e0', 0.45));

		//the reveal throws its shadow into the left and the top of the window
		rect(context, x, 86, 2, 20, fade(shadow, 0.35));
		rect(context, x + 2, 86, 22, 2, fade(shadow, 0.3));
		rect(context, x - 3, 108, 30, 5, '#6a4426');
		rect(context, x - 3, 108, 30, 1, '#a0703e');
		rect(context, x - 1, 113, 30, 3, fade(shadow, 0.3));
		for (let flower = 0; flower < 7; flower++) {
			rect(context, x - 1 + flower * 4, 105, 2, 3, '#2a7a2a');
			rect(context, x - 1 + flower * 4, 104, 2, 2, '#e02020');
			rect(context, x - 1 + flower * 4, 104, 1, 1, '#f87850');
		}
	}

	//the crown and the stake of the little tree in front lay their shadow on the wall, over the right window
	polygon(context, [188, 86, 198, 78, 214, 80, 220, 88, 220, 104, 208, 106, 194, 100], fade(shadow, 0.3));
	polygon(context, [201, 146, 204, 146, 208, 104, 205, 104], fade(shadow, 0.3));
}

//the door: steel painted green, three locks and a spyhole and no handle, a lamp over it, the number, and the intercom
function paintDoor(context) {
	rect(context, 143, 101, 32, 55, '#aca69e');
	rect(context, 143, 101, 32, 1, '#d8d0c0');
	rect(context, 143, 101, 1, 55, '#d0c8b8');
	rect(context, 173, 101, 2, 55, '#7c7a84');
	paintShaded(context, [146, 104, 172, 104, 172, 156, 146, 156], ['#566842', '#3e4e2e', '#2e3a24'], 8, true);
	for (const y of [108, 132]) {
		rect(context, 148, y, 22, 20, fade('#1a2014', 0.25));
		rect(context, 148, y, 22, 1, fade('#1a2014', 0.4));
		rect(context, 148, y, 1, 20, fade('#1a2014', 0.4));
		rect(context, 148, y + 19, 22, 1, fade('#a8b880', 0.35));
		rect(context, 169, y + 1, 1, 19, fade('#a8b880', 0.25));
	}

	//the frame throws its shadow into the top and the left of the doorway
	rect(context, 146, 104, 3, 52, fade(shadow, 0.4));
	rect(context, 149, 104, 23, 3, fade(shadow, 0.35));
	rect(context, 158, 114, 2, 2, '#d8d4cc');
	for (const y of [116, 128, 140]) {
		rect(context, 166, y - 1, 5, 5, '#8a8a8a');
		rect(context, 167, y, 3, 3, '#d8d4cc');
		rect(context, 168, y + 1, 1, 2, '#1a1a1a');
		rect(context, 171, y, 1, 4, fade(shadow, 0.4));
	}

	rect(context, 156, 94, 8, 5, '#2a2a2a');
	rect(context, 157, 96, 6, 3, '#f8e8a0');
	rect(context, 164, 95, 2, 5, fade(shadow, 0.3));
	rect(context, 132, 108, 9, 7, '#2a4a8a');
	rect(context, 140, 108, 1, 7, '#1a3060');
	rect(context, 141, 109, 1, 7, fade(shadow, 0.3));
	rect(context, 133, 115, 9, 1, fade(shadow, 0.3));
	rect(context, 134, 110, 1, 3, '#f0f0f0');
	rect(context, 136, 110, 3, 1, '#f0f0f0');
	rect(context, 136, 112, 3, 1, '#f0f0f0');
	rect(context, 138, 110, 1, 3, '#f0f0f0');
	rect(context, 142, 154, 34, 2, '#b8b0a4');
	rect(context, 148, 152, 22, 2, '#5a4a3a');
	rect(context, 187, 120, 2, 14, fade(shadow, 0.3));
	rect(context, 177, 119, 10, 14, '#3a3a3a');
	rect(context, 178, 120, 8, 12, '#6a6a6a');
	rect(context, 178, 120, 1, 12, '#8a8884');
	rect(context, 180, 122, 4, 3, '#1a1a1a');
	rect(context, 181, 123, 2, 1, '#4a6a9a');
	rect(context, 179, 126, 6, 1, '#2a2a2a');
	rect(context, 181, 128, 2, 2, '#e0c040');
	rect(context, 179, 131, 6, 1, '#e8e8e0');
}

//white pickets with points, warm on the side of the sun and grey on the other, a gate with a letter box, and a notice that says no
function paintFence(context) {
	for (let x = 0; x < 96; x += 8) {
		rect(context, x, 130, 3, 26, '#fcf0dc');
		rect(context, x + 2, 130, 1, 26, '#aca8b8');
		polygon(context, [x, 130, x + 1.5, 126, x + 3, 130], '#fcf0dc');
	}

	for (const y of [134, 148]) {
		rect(context, 0, y, 96, 2, '#f4e8d4');
		rect(context, 0, y + 2, 96, 1, '#aca8b8');
	}

	rect(context, 92, 124, 5, 32, '#f0e4d0');
	rect(context, 95, 124, 2, 32, '#aca8b8');
	rect(context, 60, 136, 12, 9, '#2a4a8a');
	rect(context, 60, 136, 12, 1, '#5a7ab8');
	rect(context, 70, 137, 2, 8, '#1a3060');
	rect(context, 62, 138, 8, 1, '#1a1a1a');
	ellipse(context, 30, 140, 6, 6, '#e8e8e0');
	ellipse(context, 30, 140, 5, 5, '#c82020');
	rect(context, 26, 139, 8, 2, '#f0f0f0');
}

//the garden: gnomes in a rank with their hats and beards, a flagpole, and a flower bed laid out with a ruler
function paintGarden(context) {
	rect(context, 258, 62, 2, 94, '#f4ecdc');
	rect(context, 259, 62, 1, 94, '#9894a4');
	ellipse(context, 259, 61, 2, 2, '#e0b030');
	rect(context, 258, 60, 1, 1, '#fff0a0');
	rect(context, 204, 150, 110, 6, '#5a3a20');
	rect(context, 204, 150, 110, 1, '#7a5430');
	for (let x = 206; x < 312; x += 6) {
		rect(context, x, 148, 2, 4, '#2a7a2a');
		rect(context, x, 146, 2, 2, x % 12 ? '#f8e040' : '#e02020');
		rect(context, x + 1, 147, 1, 1, fade(shadow, 0.4));
	}

	for (const x of [224, 248, 272, 296]) {
		polygon(context, [x + 6, 153, x + 20, 148, x + 20, 150, x + 6, 155], fade(shadow, 0.35));
		rect(context, x, 142, 6, 10, '#2a4a9a');
		rect(context, x + 4, 142, 2, 10, '#1a2e6a');
		rect(context, x, 148, 6, 4, '#3a3a2a');
		polygon(context, [x - 1, 142, x + 3, 132, x + 7, 142], '#c02020');
		polygon(context, [x + 3, 132, x + 7, 142, x + 4, 142], '#801818');
		rect(context, x + 1, 142, 4, 3, '#f0d0b0');
		rect(context, x + 1, 144, 4, 3, '#f8f4ec');
		rect(context, x + 4, 144, 1, 3, '#b8b4c0');
		rect(context, x + 2, 142, 1, 1, '#1a1a1a');
		rect(context, x + 4, 142, 1, 1, '#1a1a1a');
		rect(context, x + 6, 140, 1, 8, '#c8a890');
	}

	rect(context, 196, 96, 3, 60, '#f0e8d8');
	rect(context, 198, 96, 1, 60, '#a8a4b0');
	for (const [x, y] of [[188, 90], [200, 84], [208, 94], [192, 80]]) {
		ellipse(context, x, y, 8, 6, '#3e6e30');
		ellipse(context, x - 1, y - 1, 6, 4, '#5a9440');
		ellipse(context, x - 3, y - 3, 3, 2, '#8cbc58');
	}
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
		rect(context, 126, 96, 4, 10, '#566888');

	for (let puff = 0; puff < 4; puff++) {
		const age = (time / 3200 + puff / 4) % 1;
		ellipse(context, 182 + age * 14, 30 - age * 26, 3 + age * 5, 2 + age * 3, fade('#e8e8e8', 0.4 * (1 - age)));
	}

	glow(context, 160, 98, 10, 8, '#f8e8a0', 0.3, 12);
	rect(context, 40 + hop * 16, 122, 5, 3, '#7a5a3a');
	rect(context, 44 + hop * 16, 121, 2, 2, '#5a4028');
	rect(context, 46 + hop * 16, 122, 1, 1, '#e8c040');
	rect(context, 38 + hop * 16, 123 - (time % 600 < 100 ? 1 : 0), 2, 1, '#5a4028');
}
