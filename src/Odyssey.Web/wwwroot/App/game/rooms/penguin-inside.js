import { blend, ellipse, fade, finish, glow, polygon, rect, track } from '../../engine/paint.js';
import { lettering, paintShaded, paintShadows, smallLettering } from '../view.js';
import { lawn, paintAirliner, paintBiplane, paintFighter, paintSpitfire, sky } from './penguin-house.js';

//how long Penguin admires the box before he reaches for the computer
const patience = 7000,
	floor = 156, //where the walls meet it
	cockpit = { x: 184, y: 161, dir: 'N', sitting: true }, //where Penguin flies
	models = [{ x: 72, y: 24, paint: paintBiplane }, { x: 136, y: 46, paint: paintSpitfire }, { x: 168, y: 28, paint: paintAirliner },
		{ x: 206, y: 60, paint: paintFighter }],
	clocks = [[63, 'PRG', 2], [83, 'NYC', 8], [103, 'TYO', 10]], //where each hangs, its city and the hour there
	shadow = '#2a2030'; //what the shadows lean towards

//Penguin's house in cross-section: the stairs to the first floor, the door, and Penguin at his computer
export default {
	name: 'Penguin\'s house',
	music: 'indoors',
	background: paintBackground,
	walkArea: [22, 162, 166, 162, 166, 170, 202, 170, 202, 162, 298, 162, 298, 199, 22, 199],
	scaling: { top: 156, topScale: 0.95, bottom: 199, bottomScale: 1.05 },
	entries: {
		door: { x: 40, y: 182, dir: 'E', sound: 'door' }
	},
	onEnter: async (g, { firstVisit }) => {
		//he is flying when Marinel comes in, and gets up
		const penguin = g.actor('penguin');
		Object.assign(penguin, cockpit);
		await g.wait(1200);
		await g.walk(120, 166, 'penguin');
		penguin.face(g.player);
		if (!firstVisit)
			return;

		await g.say('penguin', [
			'A Macrospore briefcase. Olda said you\'d come.',
			'Planes, yes. Olda, no.'
		]);
	},
	objects: [
		{
			id: 'life',
			draw: paintLife
		},
		{
			id: 'case',
			draw: paintCase
		},
		{
			id: 'seat',
			baseline: 165,
			draw: paintSeat
		},
		{
			id: 'door',
			name: 'Door',
			x: 17,
			y: 101,
			width: 30,
			height: 55,
			walkTo: { x: 32, y: 170, dir: 'N' },
			look: g => g.say('The way out, through the belly.'),
			exit: { room: 'penguinHouse', entry: 'door' }
		},
		{
			id: 'stairs',
			name: 'Stairs',
			polygon: [220, 156, 238, 156, 302, 14, 302, 8, 270, 8, 220, 122],
			walkTo: { x: 234, y: 168, dir: 'N' },
			look: g => g.say('Stairs to the first floor. The penguin\'s head, I suppose.'),
			interact: g => g.say('penguin', 'Upstairs is the hangar. Nobody goes into the hangar.')
		},
		{
			id: 'computer',
			name: 'Computer',
			x: 148,
			y: 87,
			width: 73,
			height: 70,
			walkTo: { x: 212, y: 170, dir: 'N' },
			draw: paintComputer,
			look: g => g.say('A computer with a joystick, a throttle and a set of pedals. More cockpit than computer.'),
			interact: g => g.say('penguin', 'Hands off the joystick. It\'s calibrated.')
		}
	]
};

//Penguin admires the forged sequel; praise it and ask for the interview before he reaches for the computer
export async function showSequel(g) {
	await g.say('penguin', [
		'Strike Captain II?! Nineteen ninety-five?!',
		'That\'s not even announced! Nobody has this!'
	]);

	const praise = 'The finest simulator ever made. And this one is even better.',
		interview = 'So, about that interview...',
		planes = 'Nice model planes.';

	let praised = false;
	for (;;) {
		const options = praised ? [interview, planes] : [praise, interview, planes],
			choice = options[await g.choose(options, { timeout: patience, shuffle: true })];

		if (choice)
			await g.say(choice);

		if (choice === praise) {
			praised = true;
			await g.say('penguin', 'Better. Yes. You can feel it through the cellophane.');
			continue;
		}

		if (choice === interview && praised)
			return giveInterview(g);

		await g.say('penguin', choice === interview ? 'Interview? Later. First let\'s see it run.' :
			choice === planes ? 'Mm. Let\'s see it run.' : 'Well. Let\'s see it run.');
		await g.narrate('Penguin reaches for the computer. Marinel snatches the box back.');
		await g.say('It\'s... a collector\'s edition. Unopened is worth more.');
		await g.say('penguin', 'Unopened. Of course. Can I hold it again?');
		return;
	}
}

async function giveInterview(g) {
	await g.say('penguin', [
		'Olda said not to talk to you.',
		'But Olda doesn\'t have Strike Captain II. Ask.'
	]);
	await g.say('Where does Mr. Olda live?');
	await g.say('penguin', [
		'No idea. He moves more often than I upgrade.',
		'Bob might know more. But Bob trusts nobody except pilots.'
	]);
	g.sound('stamp');
	await g.narrate('Penguin stamps a card with a penguin and hands it over.');
	g.give('recommendation');
	await g.say('penguin', 'A gamer\'s recommendation. Fill in your name and show it to Bob.');
	await g.say('Keep the box. But don\'t open it.');
	g.take('sequelBox');
	await g.say('penguin', 'Never. It goes straight into the glass case.');
	g.setFlag('penguinDone');
}

//half the width of the house inside at each height, for it is cut open: the walls belly out like the penguin's
function half(y) {
	const up = (Math.min(y, floor) - 112) / 190;
	return Math.round(150 * Math.sqrt(1 - up * up));
}

//The light: the same late afternoon as outside. The low sun falls in from the left through the cut, so the plaster is warm on the left
//and cools to grey on the right, where the stairs keep the light from the wall beneath them; the beams of the hangar floor leave the top
//in shadow. The lit case and the screen of the computer glow in the middle, and the round window lets in the cool light of the sky.
function paintBackground(context, width, height) {
	paintShell(context, width, height);
	paintDoor(context);
	paintMap(context);
	paintWorkbench(context);
	paintStairs(context);
	paintFloor(context, width, height);
	finish(context, width, height, { light: '#f8d8a8', shade: '#1e1824', tone: 0.18, vignette: 0.4, colors: 192 });
}

//the outline of the room's wall between two heights, row by row, as a flat list
function wall(top, bottom) {
	const left = [],
		right = [];

	for (let y = top; y < bottom; y++) {
		left.push(160 - half(y), y, 160 - half(y), y + 1);
		right.unshift(160 + half(y), y + 1, 160 + half(y), y);
	}
	return [...left, ...right];
}

//the garden outside, the cut through the tiled wall, and the plaster of the room with its ceiling of beams
function paintShell(context, width, height) {
	blend(context, 0, 0, width, 112, sky, 40);
	glow(context, 0, 100, 150, 70, '#f8dcb0', 0.6, 12);
	blend(context, 0, 112, width, floor - 112, lawn, 12);
	blend(context, 0, floor, width, height - floor, ['#7c6450', '#5c4838'], 8);
	for (let y = 0; y < floor; y++) {
		const wide = half(y),
			row = Math.floor(y / 4);

		rect(context, 160 - wide - 7, y, wide * 2 + 14, 1, y % 4 === 3 ? '#10121a' : row % 2 ? '#262a38' : '#2e3344');
		rect(context, 160 - wide - 4, y, wide * 2 + 8, 1, '#8c5c44');
		if (y % 4 === 0)
			rect(context, 160 - wide - 4, y, wide * 2 + 8, 1, '#b89078');
	}

	//the plaster and the blue below the rail, warm where the sun comes in, the shadow under the beams, and the light round the window
	paintShaded(context, wall(0, 112), ['#fce4bc', '#f0d8b8', '#d4c8bc', '#aca8b4'], 16, true);
	paintShaded(context, wall(112, floor), ['#bcccd8', '#a4b4c8', '#7c88a4'], 12, true);
	glow(context, 30, 70, 130, 90, '#f8d8a0', 0.4, 12);
	glow(context, 288, 132, 30, 26, '#d8e4f0', 0.4, 12);
	glow(context, 132, 84, 34, 30, '#fff0c0', 0.35, 12);
	glow(context, 184, 104, 46, 34, '#a8d4f8', 0.35, 12);
	for (let y = 9; y < 40; y++)
		rect(context, 160 - half(y), y, half(y) * 2, 1, fade(shadow, (40 - y) / 31 * 0.4));

	for (let y = 0; y < floor; y++) {
		const stairs = Math.round(236 + (floor - y) * 60 / (floor - 9));
		if (y >= 9 && stairs < 160 + half(y))
			rect(context, stairs, y, 160 + half(y) - stairs, 1, fade(shadow, 0.22));

		rect(context, 160 - half(y), y, 3, 1, fade(shadow, 0.2));
		rect(context, 160 + half(y) - 8, y, 8, 1, fade(shadow, 0.12));
	}

	rect(context, 160 - half(111), 110, half(111) * 2, 1, '#f8f0e0');
	rect(context, 160 - half(111), 111, half(111) * 2, 2, '#28305c');
	rect(context, 160 - half(floor), floor - 4, half(floor) * 2, 4, '#f0e8dc');
	rect(context, 160 - half(floor), floor - 4, half(floor) * 2, 1, '#fcf4e4');
	rect(context, 160 - half(floor), floor - 1, half(floor) * 2, 1, '#988c78');

	//the floor of the hangar above, its joists casting their shadows to the right
	rect(context, 160 - half(0) - 3, 0, half(0) * 2 + 6, 3, '#5c4028');
	rect(context, 160 - half(0) - 3, 3, half(0) * 2 + 6, 5, '#8c6440');
	rect(context, 160 - half(0) - 3, 3, half(0) * 2 + 6, 1, '#b08458');
	rect(context, 160 - half(0) - 3, 8, half(0) * 2 + 6, 1, '#4c3420');
	rect(context, 160 - half(0), 9, half(0) * 2, 1, fade(shadow, 0.3));
	for (let x = 48; x < 260; x += 30) {
		rect(context, x, 6, 7, 5, '#70502f');
		rect(context, x, 6, 1, 5, '#a07850');
		rect(context, x, 10, 7, 1, '#4c3420');
		rect(context, x + 7, 9, 3, 4, fade(shadow, 0.25));
	}

	//a round window under the stairs, with the garden in it
	ellipse(context, 288, 132, 11, 11, '#d0a848');
	ellipse(context, 288, 132, 9, 9, '#b8c0d4');
	for (let y = 123; y < 130; y++) {
		const wide = Math.round(Math.sqrt(81 - (y - 131.5) ** 2));
		rect(context, 288 - wide, y, wide * 2, 1, y < 126 ? '#9cacc8' : '#a8b4cc');
	}
	for (let y = 134; y < 141; y++) {
		const wide = Math.round(Math.sqrt(81 - (y - 131.5) ** 2));
		rect(context, 288 - wide, y, wide * 2, 1, y < 136 ? '#86a05a' : '#669040');
	}
	rect(context, 287, 123, 1, 18, '#c8a848');
	rect(context, 280, 125, 1, 3, '#f8f4ec');
}

//the navy door from inside, with its porthole, a coat hook with a pilot's cap, and the mat
function paintDoor(context) {
	rect(context, 17, 101, 30, 55, '#f8ecdc');
	rect(context, 44, 101, 3, 55, '#c8bcb4');
	blend(context, 20, 104, 24, 52, ['#3c4884', '#2c3464', '#222850'], 10);
	rect(context, 20, 104, 24, 1, '#141830');
	rect(context, 43, 104, 1, 52, '#141830');
	rect(context, 20, 105, 1, 51, '#4c5890');
	rect(context, 23, 137, 18, 15, '#2e3868');
	rect(context, 23, 137, 18, 1, '#1c2248');
	ellipse(context, 32, 118, 8, 8, '#d0a848');
	ellipse(context, 32, 118, 6, 6, '#b8c0d4');
	rect(context, 27, 119, 10, 2, '#86a05a');
	rect(context, 28, 121, 8, 2, '#669040');
	rect(context, 29, 114, 2, 2, '#f8f0e0');
	rect(context, 24, 131, 4, 2, '#f0d070');
}

//a map of the world with the flights Penguin has flown from his chair: pins joined by red threads
function paintMap(context) {
	const land = [[58, 69, 70, 67, 74, 71, 69, 76, 67, 81, 63, 79, 59, 74], [67, 81, 73, 83, 74, 88, 70, 95, 68, 89], [75, 66, 80, 66, 78, 70],
		[80, 72, 86, 69, 90, 72, 88, 76, 82, 77], [81, 78, 89, 78, 92, 83, 88, 91, 85, 93, 84, 85, 80, 82],
		[88, 69, 104, 67, 109, 71, 105, 77, 102, 82, 98, 79, 95, 83, 92, 78], [102, 88, 108, 87, 109, 92, 104, 93]];

	rect(context, 52, 61, 62, 39, '#70502f');
	rect(context, 52, 61, 62, 1, '#a88058');
	rect(context, 52, 61, 1, 39, '#a07850');
	rect(context, 114, 63, 2, 38, fade(shadow, 0.3));
	rect(context, 54, 101, 62, 2, fade(shadow, 0.3));
	blend(context, 54, 63, 58, 35, ['#9cc4d4', '#80acc4'], 8);
	for (const shape of land)
		polygon(context, shape, '#d0bc7c');
	for (let x = 64; x < 112; x += 10)
		rect(context, x, 63, 1, 35, fade('#ffffff', 0.18));

	rect(context, 54, 80, 58, 1, fade('#ffffff', 0.25));
	polygon(context, [56, 98, 70, 63, 76, 63, 62, 98], fade('#fff8e8', 0.2));
	const home = [86, 73];
	for (const pin of [[69, 75], [71, 88], [86, 89], [104, 77], [106, 89], [62, 72]]) {
		const high = [(home[0] + pin[0]) / 2, Math.min(home[1], pin[1]) - 4];
		track(context, [home, high, pin], '#c83028', 1);
		rect(context, pin[0] - 1, pin[1] - 1, 2, 2, '#f0d040');
	}
	rect(context, 85, 72, 3, 3, '#f4f4f4');
	rect(context, 86, 73, 1, 1, '#c83028');
}

//a half-built airliner on a newspaper, with its other wing, the glue and the paints
function paintWorkbench(context) {
	polygon(context, [110, 134, 116, 134, 116, 156, 110, 156], fade(shadow, 0.2));
	rect(context, 54, 134, 56, 4, fade(shadow, 0.25));
	rect(context, 56, 134, 4, 25, '#6c4a2c');
	rect(context, 56, 134, 1, 25, '#94683c');
	rect(context, 102, 134, 4, 25, '#5c3c24');
	rect(context, 60, 146, 42, 2, '#5c3c24');
	for (const [x, wide, high, color] of [[63, 14, 7, '#b83c30'], [79, 18, 5, '#2c6c9c'], [81, 14, 4, '#d8b040']])
		rect(context, x, 146 - high - (color === '#d8b040' ? 5 : 0), wide, high, color);

	rect(context, 52, 130, 58, 4, '#a87848');
	rect(context, 52, 130, 58, 1, '#e0b078');
	rect(context, 52, 133, 58, 1, '#7c5434');
	polygon(context, [58, 130, 62, 126, 96, 126, 94, 130], '#e8e4d4');
	for (let x = 62; x < 92; x += 4)
		rect(context, x, 128, 3, 1, '#a8a498');

	polygon(context, [60, 123, 63, 120, 84, 120, 90, 122, 84, 125, 63, 125], '#f0f0ec');
	rect(context, 63, 124, 22, 1, '#a8b0b8');
	for (let x = 66; x < 84; x += 2)
		rect(context, x, 122, 1, 1, '#50606c');
	for (const x of [70, 74, 78])
		rect(context, x, 120, 1, 5, '#b8a070');
	polygon(context, [72, 124, 77, 124, 84, 129, 80, 129], '#c8a870');
	rect(context, 70, 125, 2, 2, '#8c6440');
	rect(context, 82, 125, 2, 2, '#8c6440');
	polygon(context, [87, 127, 94, 125, 95, 127], '#c8a870');

	for (const [x, color] of [[98, '#c83028'], [102, '#2858b0'], [106, '#e0b030']]) {
		rect(context, x, 126, 3, 4, '#d0d8dc');
		rect(context, x, 125, 3, 2, color);
	}
	rect(context, 54, 124, 2, 6, '#f0c830');
	rect(context, 54, 122, 1, 2, '#c03028');
}

//the stairs up into the head, steep as on a ship, with a rail, the striped hatch and the sign
function paintStairs(context) {
	const at = step => [222 + step * 5, floor - step * 12];

	//model kits that wait under the stairs
	for (const [x, y, wide, color, shade] of [[250, 148, 24, '#3c6ca8', '#2c5080'], [253, 140, 20, '#b84838', '#883028'],
		[251, 133, 19, '#d0a038', '#a07820']]) {
		rect(context, x, y, wide, 8, color);
		rect(context, x, y + 6, wide, 2, shade);
		rect(context, x + wide - 3, y, 3, 6, fade(shadow, 0.25));
		rect(context, x + 3, y + 2, 8, 2, '#f4f0e0');
	}
	rect(context, 251, 133, 19, 1, '#f0c868');

	polygon(context, [222, floor, 230, floor, 290, 9, 282, 9], '#7c5430');
	track(context, [[222, floor - 1], [282, 9]], '#a87848', 1);
	polygon(context, [230, floor, 236, floor, 296, 9, 290, 9], '#4c3020');
	for (let step = 1; step < 12; step++) {
		const [x, y] = at(step);
		rect(context, x, y, 17, 3, '#b08050');
		rect(context, x, y, 17, 1, '#e8b880');
		rect(context, x + 12, y + 1, 5, 2, fade(shadow, 0.2));
		rect(context, x, y + 3, 17, 2, fade(shadow, 0.3));
	}
	for (let step = 1; step < 10; step += 2) {
		const [x, y] = at(step);
		rect(context, x + 1, y - 22, 1, 22, '#c8a848');
	}
	track(context, [[222, 122], [276, 10]], '#e8d080', 2);

	lettering(context, 'HANGAR', plate(context), 22, '#f0d040');
}

//the plate of the sign; returns where its letters start
function plate(context) {
	rect(context, 218, 18, 44, 14, '#f0d040');
	rect(context, 219, 19, 42, 12, '#20242c');
	return 222;
}

//a carpet with the yellow line of a taxiway from the door to the cockpit and on to the stairs
function paintFloor(context, width, height) {
	const left = 160 - half(floor),
		right = 160 + half(floor);

	rect(context, left - 7, floor, right - left + 14, height - floor, '#262a38');
	rect(context, left - 4, floor, right - left + 8, height - floor, '#8c5c44');
	blend(context, left, floor, right - left, height - floor, ['#444a60', '#545c72', '#646c84'], 12);
	glow(context, 40, 184, 130, 36, '#f8d8a0', 0.35, 12);
	glow(context, 132, 162, 30, 8, '#fff0c0', 0.4, 12);
	glow(context, 184, 162, 34, 8, '#a8d0f0', 0.25, 12);
	paintShadows(context, width, height, [
		[56, floor, 110, floor, 118, 162, 64, 162],
		[150, floor, 158, floor, 166, 160, 156, 160],
		[212, floor, 222, floor, 240, 162, 226, 162],
		[236, floor, 300, floor, 300, 164, 248, 164]
	], shadow, 0.3);
	track(context,[[32, 159], [34, 172], [46, 181], [66, 184], [214, 184], [232, 180], [238, 170], [238, 159]], '#e0b830', 2);
	track(context, [[160, 184], [174, 181], [183, 174], [184, 166]], '#e0b830', 2);
	for (let y = 188; y < 197; y += 2)
		rect(context, 112, y, 8, 1, '#f0f0e8');
	smallLettering(context, 'A1', 124, 190, '#f0d040');
	for (const x of [60, 96, 200, 250]) {
		rect(context, x, 194, 2, 2, '#3068d0');
		rect(context, x, 194, 1, 1, '#a0c8ff');
	}
}

//the lit case with the boxes of his games; the sequel gets the place kept free on the top shelf
function paintCase(context, time, g) {
	const done = g.flag('penguinDone'),
		colors = ['#b83c30', '#2c7c54', '#d8a030', '#6c3c90', '#303844', '#c86828', '#2c6c9c'];

	rect(context, 114, 66, 36, 92, '#4c3420');
	rect(context, 114, 66, 36, 2, '#a07850');
	rect(context, 114, 66, 1, 92, '#8c6440');
	rect(context, 147, 68, 3, 90, '#3a2818');
	rect(context, 116, 70, 32, 84, '#30405c');
	rect(context, 116, 69, 32, 1, '#fff4c8');
	rect(context, 116, 70, 32, 18, '#9c9ca0');
	for (let y = 0; y < 18; y++)
		rect(context, 116, 70 + y, 32, 1, fade('#f8ecc0', 0.6 - y * 0.03));

	for (let shelf = 0; shelf < 4; shelf++) {
		const y = 90 + shelf * 21;
		rect(context, 116, y, 32, 1, '#c0d8e0');
		for (let box = 0; box < 4; box++) {
			const x = 117 + box * 8;
			if (shelf === 0 && (box === 1 || box === 2))
				continue;

			rect(context, x, y - 13, 7, 13, colors[(shelf * 3 + box * 2) % 7]);
			rect(context, x + 1, y - 11, 5, 2, '#f4f0e0');
			rect(context, x + 1 + box % 2, y - 6, 4, 1, '#00000050');
			rect(context, x + 2, y - 7 + box % 3, 2, 3, '#f4f0e0a0');
		}
	}

	//the place in the middle, on a cushion under its own light
	polygon(context, [130, 70, 134, 70, 140, 87, 124, 87], '#fff8d060');
	rect(context, 126, 87, 12, 3, '#a02838');
	rect(context, 126, 87, 12, 1, '#d04858');
	if (done) {
		rect(context, 127, 74, 10, 13, '#2050a8');
		rect(context, 128, 76, 8, 2, '#f0d040');
		rect(context, 130, 79, 1, 2, '#f4f4f4');
		rect(context, 132, 79, 1, 2, '#f4f4f4');
		polygon(context, [128, 86, 135, 81, 135, 84], '#f4f4f4');
	}
	polygon(context, [119, 154, 129, 92, 133, 92, 123, 154], '#ffffff18');
	rect(context, 131, 70, 1, 84, '#8c6440');
}

//The computer built into a cockpit: the horizon tilts and a runway comes closer. While Penguin is away, the plane starts to roll.
function paintComputer(context, time, g) {
	const away = !g.actor('penguin').sitting,
		tilt = Math.sin(time / 1900) * (away ? 0.5 : 0.16),
		pitch = Math.sin(time / 2700) * 3,
		near = time % 15000 / 15000;

	//the console with its wings
	polygon(context, [158, 158, 160, 126, 210, 126, 212, 158], '#707a88');
	polygon(context, [196, 158, 196, 126, 210, 126, 212, 158], fade(shadow, 0.3));
	rect(context, 159, 128, 1, 30, '#9ca2b0');
	rect(context, 154, 126, 62, 4, '#808894');
	rect(context, 154, 126, 62, 1, '#a8b0bc');
	rect(context, 166, 152, 36, 6, '#20242c');
	rect(context, 174, 151, 7, 4, '#a0a8b0');
	rect(context, 188, 151, 7, 4, '#a0a8b0');

	rect(context, 161, 87, 47, 36, '#c8c0b0');
	rect(context, 161, 87, 47, 1, '#f4ecdc');
	rect(context, 161, 88, 1, 35, '#ece4d4');
	rect(context, 206, 87, 2, 36, '#989080');
	rect(context, 176, 123, 16, 3, '#989080');
	rect(context, 164, 90, 41, 29, '#101820');
	rect(context, 201, 120, 2, 1, '#40e060');
	for (let x = 0; x < 39; x++) {
		const line = Math.max(0, Math.min(27, Math.round(12 + pitch + (x - 19) * tilt)));
		rect(context, 165 + x, 91, 1, line, '#60a8e8');
		rect(context, 165 + x, 91 + line, 1, 27 - line, '#489040');
		if (line < 27)
			rect(context, 165 + x, 91 + line, 1, 1, '#c8e8c0');
	}

	const top = Math.round(104 + pitch),
		deep = Math.min(118 - top, Math.round(2 + near * near * 16));

	for (let y = 0; y < deep; y++) {
		const wide = 1 + Math.round(y * (0.3 + near * 0.6)),
			x = Math.round(184 - y * tilt);

		rect(context, x - wide, top + y, wide * 2, 1, '#606068');
		if (y % 3 === 1)
			rect(context, x, top + y, 1, 1, '#f4f4f4');
	}
	rect(context, 177, 104, 5, 1, '#f0d040');
	rect(context, 187, 104, 5, 1, '#f0d040');
	rect(context, 184, 103, 1, 2, '#f0d040');

	//dials on both sides, their hands turning as the plane does
	for (const [index, [x, y]] of [[156, 96], [156, 110], [215, 96], [215, 110]].entries()) {
		rect(context, x - 6, y - 7, 12, 14, '#58606c');
		ellipse(context, x, y, 5, 5, '#101418');
		const turn = index % 2 ? time / 2600 + index : tilt * 4 + index;
		track(context, [[x, y], [x + Math.cos(turn) * 3, y + Math.sin(turn) * 3]], index === 2 ? '#f08030' : '#f4f4f4', 1);
	}
	rect(context, 154, 117, 4, 9, '#58606c');
	rect(context, 213, 117, 4, 9, '#58606c');

	//the throttle on the left, the joystick on the right
	rect(context, 161, 124, 9, 3, '#20242c');
	rect(context, 164, 118, 2, 7, '#c0c8d0');
	rect(context, 162, 116, 6, 3, '#d83028');
	rect(context, 197, 124, 8, 3, '#20242c');
	rect(context, 200, 116, 2, 9, '#20242c');
	rect(context, 199, 113, 4, 5, '#303844');
	rect(context, 199, 113, 2, 2, '#e03028');
}

//the airliner seat in front of it, from behind
function paintSeat(context) {
	rect(context, 182, 160, 5, 5, '#484c54');
	rect(context, 176, 164, 17, 2, '#303438');
	for (const x of [170, 195]) {
		rect(context, x, 145, 4, 3, '#a8b0b8');
		rect(context, x + 1, 148, 2, 10, '#707880');
	}
	polygon(context, [174, 138, 195, 138, 196, 160, 173, 160], '#2c4c88');
	rect(context, 174, 138, 2, 22, '#4468a8');
	rect(context, 193, 138, 2, 22, '#1c3464');
	rect(context, 178, 143, 13, 12, '#223c70');
	rect(context, 179, 144, 11, 1, '#1a2c54');
	rect(context, 178, 136, 13, 4, '#e8e8e0');
	smallLettering(context, '1A', 181, 147, '#f0d040');
}

//what moves in the room: the models on their threads, the clocks, and the hatch when something stirs in the hangar
function paintLife(context, time) {
	for (const [index, { x, y, paint }] of models.entries()) {
		const sway = Math.sin(time / 1300 + index * 1.9) * 2.4;
		track(context, [[x, 10], [x + sway, y - 4]], '#8c8474', 1);
		paint(context, Math.round(x + sway), y);
	}

	for (const [index, [x, name, hours]] of clocks.entries()) {
		const minutes = time / 60000 + 24,
			second = Math.floor(time / 1000) / 60 * Math.PI * 2,
			minute = minutes / 60 * Math.PI * 2 - Math.PI / 2,
			hour = (hours + minutes / 60) / 12 * Math.PI * 2 - Math.PI / 2;

		ellipse(context, x, 43, 7, 7, '#20242c');
		ellipse(context, x, 43, 6, 6, '#f8f8f0');
		track(context, [[x, 43], [x + Math.cos(hour) * 3, 43 + Math.sin(hour) * 3]], '#202020', 1);
		track(context, [[x, 43], [x + Math.cos(minute) * 4.5, 43 + Math.sin(minute) * 4.5]], '#202020', 1);
		rect(context, Math.round(x + Math.sin(second) * 4.5), Math.round(43 - Math.cos(second) * 4.5), 1, 1, '#e03028');
		rect(context, x - 7, 52, 14, 7, index ? '#28305c' : '#a02838');
		smallLettering(context, name, x - 5, 53, '#f4f4f0');
	}

	const stir = time % 17000,
		shakes = stir < 1300,
		jolt = shakes ? Math.floor(time / 70) % 2 : 0;

	for (let x = 0; x < 32; x++) {
		for (let y = 0; y < 5; y++)
			rect(context, 270 + x, 8 + y + jolt, 1, 1, (x + y) % 8 < 4 ? '#e8c030' : '#202428');
	}
	rect(context, 270, 13 + jolt, 32, 1, '#101418');
	if (stir < 4200) {
		for (let grain = 0; grain < 14; grain++) {
			const fall = stir - grain * 83,
				y = 15 + fall * 0.045;

			if (fall > 0 && y < 110)
				rect(context, Math.round(272 + grain * 7 % 27 + Math.sin(fall / 300 + grain) * 1.5), Math.round(y), 1, 1, '#a89c84');
		}
	}
}
