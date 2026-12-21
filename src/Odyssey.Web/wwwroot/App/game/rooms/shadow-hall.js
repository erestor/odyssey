import { blend, ellipse, fade, finish, glow, polygon, ramp, rect, seeded, track } from '../../engine/paint.js';
import { paintPuddles } from '../brno.js';
import { area, paintOn, paintShaded, shadeOn, smallLettering } from '../view.js';

//the hall is narrow and seen along its length: the door is on the wall to the left, the calendar and the umbrella on the wall facing it,
//and the desk with the computer fills the far end. Both walls run from the corners of the end wall towards the camera.
const end = { left: 118, top: 40, right: 202, bottom: 140 },
	sideWall = edge => (along, up = 0) => {
		const near = 1 / (1 - 0.738 * along);
		return [160 + (edge - 160) * near, 84 + (end.bottom - 84 - up * (end.bottom - end.top)) * near];
	},
	left = sideWall(end.left),
	right = sideWall(end.right);

//Shadow's hall: the calendar, the umbrella he forgets, and the computer with the notepad. The pencil rubbing gives the password,
//"format c:" brings Shadow back from the rain, and the last Enter makes him moult feathers with the Pirate's address in every one.
const password = 'PLUMAGE',
	prompt = 'C:\\>',
	confirm = 'Proceed with Format (Y/N)?',
	warning = ['WARNING, ALL DATA ON NON-REMOVABLE DISK', 'DRIVE C: WILL BE LOST!'],
	back = g => g.flag('shadowBack'),
	stage = g => g.flag('format');

export default {
	name: 'Shadow\'s hall',
	music: 'lair',
	background: paintBackground,
	walkArea: [116, 152, 180, 152, 182, 163, 202, 170, 236, 199, 84, 199],
	scaling: { top: 152, topScale: 0.85, bottom: 199, bottomScale: 1.1 },
	entries: {
		door: { x: 104, y: 184, dir: 'E', sound: 'door' }
	},
	onEnter: g => {
		const shadow = g.actor('shadow');
		if (!back(g))
			return;

		shadow.room = 'shadowHall';
		shadow.x = 206;
		shadow.y = 178;
		shadow.visible = true;
		g.pose(stage(g) === 'done' ? 'plucked' : 'wringing', 'shadow');
	},
	objects: [
		{
			id: 'life',
			baseline: 1,
			draw: paintLife
		},
		{
			id: 'puddle',
			baseline: 2,
			visible: back,
			draw: (context, time) => paintPuddles(context, time, [[206, 179, 13], [172, 182, 6], [142, 185, 5]])
		},
		{
			id: 'door',
			name: 'Door',
			...area(left, 0.42, 0.72, 0, 0.72),
			walkTo: { x: 100, y: 184, dir: 'W' },
			look: g => g.say('The way out.'),
			exit: { room: 'houses', entry: 'shadow' }
		},
		{
			id: 'calendar',
			name: 'Calendar',
			...area(right, 0.5, 0.74, 0.41, 0.64),
			walkTo: { x: 204, y: 174, dir: 'E' },
			look: g => g.say('"16:00. Appointment. Dolphine minds the house." Dolphine is doing a lovely job.')
		},
		{
			id: 'umbrella',
			name: 'Umbrella',
			x: 209,
			y: 122,
			width: 13,
			height: 46,
			baseline: 2,
			visible: g => !back(g),
			draw: context => {
				polygon(context, [212, 130, 218, 130, 220, 152, 211, 152], '#54409c');
				polygon(context, [216, 130, 218, 130, 220, 152, 217, 152], '#3a2a6a');
				rect(context, 213, 132, 1, 20, '#8c74d0');
				rect(context, 211, 146, 9, 1, '#2a1c50');
				track(context, [[215, 130], [215, 123], [218, 122], [219, 125]], '#c8a848', 1);
			},
			walkTo: { x: 200, y: 172, dir: 'E' },
			look: g => g.say('An umbrella. Shadow forgot it. And it is raining.'),
			interact: g => g.say('I\'ll leave it. Something tells me he\'ll be back for it.')
		},
		{
			id: 'notepad',
			name: 'Notepad',
			x: 123,
			y: 120,
			width: 18,
			height: 11,
			baseline: 2,
			draw: paintNotepad,
			walkTo: { x: 144, y: 156, dir: 'N' },
			look: g => g.say(g.flag('rubbedNotepad') ? 'The notepad, shaded with pencil. "PLUMAGE" stands out in white.' : 'A notepad. The top sheet is blank, but something was pressed into it.'),
			interact: g => g.say('Blank. But the pen left a dent in it.'),
			useItem: {
				pencils: async g => {
					g.sound('pencil');
					await g.say('An old trick. A pencil over the dents...');
					await g.say('"PLUMAGE". Of course.');
					g.setFlag('rubbedNotepad');
				}
			}
		},
		{
			id: 'computer',
			name: 'Computer',
			x: 147,
			y: 88,
			width: 41,
			height: 43,
			baseline: 2,
			draw: paintScreen,
			walkTo: { x: 138, y: 156, dir: 'E' },
			look: g => g.say(stage(g) === 'done' ? 'An empty disk in a grieving computer.' : 'Shadow\'s computer.'),
			interact: useComputer
		},
		{
			id: 'feathers',
			name: 'Feathers',
			x: 158,
			y: 179,
			width: 78,
			height: 16,
			baseline: 3,
			visible: g => stage(g) === 'done',
			draw: context => {
				const random = seeded(9);
				for (let feather = 0; feather < 26; feather++)
					paintFeather(context, 162 + Math.round(random() * 70), 180 + Math.round(random() * 13), feather % 3 - 1, feather % 4 ? '#c8e4f0' : '#88b8c8');
			},
			walkTo: { x: 176, y: 190, dir: 'E' },
			look: g => g.say('Shadow\'s feathers, all over the floor.'),
			interact: readFeather
		}
	]
};

//every feather carries the Pirate's address; Marinel reads one and lets it float away
async function readFeather(g) {
	if (g.flag('knowsPirate')) {
		await g.say('They all say the same. "In case I forget."');
		return;
	}

	await g.say('There is writing inside the feather. An address, "in case I forget"...');
	await g.say('It\'s the house next door! The Pirate lives next door to Shadow. I\'ve been standing in front of it all the time.');
	await g.narrate('The feather floats out of Marinel\'s fingers.');
	await g.say('Never mind. I have the address anyway.');
	g.setFlag('knowsPirate');
	g.setFlag('raining', false);
}

async function useComputer(g) {
	if (stage(g) === 'done') {
		await g.say('There\'s nothing left on it. Not even a feather.');
		return;
	}

	if (!g.flag('unlocked') && !await logIn(g))
		return;

	if (stage(g) === 'typed')
		await confirmFormat(g, ['MS-DOS Version 6.22', ''], 'format c:');
	else if (stage(g) === 'confirmed')
		await finishFormat(g);
	else
		await dosPrompt(g);
}

async function logIn(g) {
	const lines = ['SHADOW OF THE BEAST', 'Personal computer of S. of the B.', ''];
	for (;;) {
		const result = await g.type({ lines, prompt: 'Password: ' });
		if (!result)
			return false;

		if (result.text.toUpperCase() === password) {
			g.setFlag('unlocked');
			return true;
		}

		lines.push('Password: ' + '*'.repeat(result.text.length), 'Access denied.', '');
	}
}

//the DOS prompt; typing "format c:" is interrupted by Shadow coming back for his umbrella
async function dosPrompt(g) {
	const lines = ['MS-DOS Version 6.22', ''];
	for (;;) {
		const result = await g.type({ lines, prompt, stopAt: ['format c:'] });
		if (!result)
			return;

		const command = result.text.trim().toLowerCase();
		if (!result.entered) {
			g.setFlag('format', 'typed');
			if (!back(g))
				await shadowReturns(g);

			return;
		}

		lines.push(prompt + result.text);
		if (command === 'exit')
			return;

		if (command === 'cls')
			lines.length = 0;
		else if (command === 'ver')
			lines.push('', 'MS-DOS Version 6.22', '');
		else if (command === 'dir')
			lines.push(' Volume in drive C is FEATHERS', ' Directory of C:\\', '', 'DOS          <DIR>', 'WINDOWS      <DIR>',
				'BEAST    EXE    912,384', 'PLUMAGE  TXT      1,024', '        3 file(s)', '');
		else if (command)
			lines.push('Bad command or file name', '');
	}
}

//"format c:" is typed and waits for Enter; Enter asks to confirm, and a typed Y is interrupted for the second threat
async function confirmFormat(g, lines, typed) {
	const result = await g.type({ lines, prompt, text: typed });
	if (!result?.entered)
		return;

	if (result.text.trim().toLowerCase() !== typed) {
		g.setFlag('format', false);
		return;
	}

	if (!g.flag('threatFormat')) {
		await g.say('Not yet. A threat is no fun if you carry it out first.');
		return;
	}

	lines.push(prompt + result.text, '', ...warning);
	for (;;) {
		const answer = await g.type({ lines, prompt: confirm, stopAt: ['y'] });
		if (!answer)
			return;

		if (!answer.entered) {
			g.setFlag('format', 'confirmed');
			await g.say('One more key.');
			return;
		}

		if (answer.text.trim().toLowerCase() === 'n') {
			g.setFlag('format', false);
			return;
		}

		lines.push(confirm + answer.text);
	}
}

//the last Enter, once Charvatská has proved Shadow a liar
async function finishFormat(g) {
	const lines = ['MS-DOS Version 6.22', '', prompt + 'format c:', '', ...warning],
		result = await g.type({ lines, prompt: confirm, text: 'Y' });

	if (!result?.entered)
		return;

	if (result.text.trim().toLowerCase() !== 'y') {
		g.setFlag('format', false);
		return;
	}

	if (!g.flag('shadowLied')) {
		await g.say('First I give him one more chance to talk.');
		return;
	}

	if (!g.flag('visitedCharvatska')) {
		await g.say('Not yet. First I check his address. I\'ll leave it waiting.');
		return;
	}

	g.sound('hardDisk');
	await g.type({ lines: [...lines, confirm + 'Y', '', 'Formatting 503M', '100 percent completed.', '', 'Format complete.'], prompt });
	g.setFlag('format', 'done');
	await g.cutscene(async () => {
		await g.say('shadow', 'My disk! My beautiful disk!');
		g.pose('plucked', 'shadow');
		await g.narrate('Shadow moults with grief. His feathers float to the floor.');
	});
}

//at four the rain brings Shadow back, dripping, for his umbrella, just as Marinel has typed the command
async function shadowReturns(g) {
	const shadow = g.actor('shadow');
	shadow.room = 'shadowHall';
	shadow.x = 98;
	shadow.y = 186;
	shadow.visible = true;
	await g.cutscene(async () => {
		g.sound('doorBang');
		await g.narrate('The door bangs. Shadow is back, dripping, for his umbrella.');
		await g.walk(206, 178, 'shadow');
		g.pose('wringing', 'shadow');
		await g.say('shadow', 'Dolphine? That is not Dolphine. Get away from my computer!');
		await g.say('One more key and your disk is history.');
	});
	g.setFlag('shadowBack');
}

//The light: it rains outside, so the window at the end gives only a cool grey light that rims the computer and the desk. The key
//light is the lamp with its shade of feathers, which hangs halfway down the hall: it lights the walls beside it, the ceiling over it
//and the floor and the runner under it warmly, while the end wall under the window, the corners and what is nearest the camera
//fall into a cool dusk.
function paintBackground(context, width, height) {
	paintShell(context, width);
	paintDoorWall(context);
	paintCalendarWall(context);
	paintEnd(context);
	paintLamp(context);
	finish(context, width, height, { light: '#f8d8a8', shade: '#141a28', tone: 0.18, vignette: 0.45, colors: 192 });
}

//the ceiling, striped wallpaper above dark panels, and floorboards under a worn runner
function paintShell(context, width) {
	blend(context, 0, 0, width, end.top, ['#4c5464', '#727c8a', '#86909a'], 12);
	for (const [wall, paper, panel, rail] of [
		[left, ['#2a3446', '#4c5e70', '#8a8c8c', '#5a6c80'], ['#1a222e', '#2a3848', '#465260', '#34445a'], ['#4c5868', '#a8acac', '#8494a4']],
		[right, ['#566a7e', '#828690', '#44566a', '#222c3c'], ['#2c3a4c', '#3e4c5c', '#263446', '#121a26'], ['#8090a0', '#9ca4ac', '#3c4858']]
	]) {
		shadeOn(context, wall, 0, 1, 0.3, 1, paper, 16, true);
		for (let along = 0.02; along < 1; along += 0.06)
			paintOn(context, wall, along, along + 0.025, 0.3, 1, fade('#16203a', 0.16));

		shadeOn(context, wall, 0, 1, 0, 0.3, panel, 12, true);
		for (let along = 0.04; along < 1; along += 0.12) {
			paintOn(context, wall, along, along + 0.008, 0.06, 0.28, fade('#0a101a', 0.4));
			paintOn(context, wall, along + 0.008, along + 0.012, 0.06, 0.28, fade('#f8d8a8', 0.1));
		}

		shadeOn(context, wall, 0, 1, 0.29, 0.32, rail, 10, true);
		paintOn(context, wall, 0, 1, 0.28, 0.29, fade('#0a101a', 0.3));
		paintOn(context, wall, 0, 1, 0, 0.05, '#141c28');
		shadeOn(context, wall, 0, 1, 0.96, 1, rail, 10, true);
		paintOn(context, wall, 0, 1, 0.93, 0.96, fade('#0a101a', 0.18));
	}

	//the end wall, away from the lamp, and the cool light of the window on it
	blend(context, end.left, end.top, 84, 70, ['#3e4e60', '#4e6074', '#4a5c70'], 10);
	glow(context, 160, 66, 44, 34, '#b8c8d8', 0.3, 12);
	for (let x = end.left + 3; x < end.right; x += 8)
		rect(context, x, end.top, 3, 70, fade('#16203a', 0.16));

	blend(context, end.left, 110, 84, 30, ['#2c3a4a', '#1e2834'], 8);
	rect(context, end.left, 108, 84, 2, '#748494');
	rect(context, end.left, 108, 84, 1, '#98a4ac');
	rect(context, end.left, end.top, 84, 3, '#8494a0');
	rect(context, end.left, end.top + 3, 84, 2, fade('#0a101a', 0.18));
	rect(context, end.left, 136, 84, 4, '#141c28');

	//everything on the floor runs away towards the same point behind the end wall
	const floor = (across, near) => [160 + across * near, 84 + 56 * near],
		strip = (from, to, far, near) => [...floor(from, far), ...floor(to, far), ...floor(to, near), ...floor(from, near)],
		boards = [fade('#f8d0a0', 0.05), fade('#1a0e0a', 0.1), fade('#f8d0a0', 0.1)],
		random = seeded(47);

	paintShaded(context, strip(-42, 42, 1, 2.1), ['#2c1e1a', '#4c3426', '#7c563c', '#6a4834'], 16);
	for (let board = 0; board < 12; board++) {
		polygon(context, strip(-42 + board * 7, -35 + board * 7, 1, 2.1), boards[board % 3]);
		const seam = 1.05 + random() * 0.9;
		polygon(context, strip(-42 + board * 7, -35 + board * 7, seam, seam + 0.02), fade('#1a0e0a', 0.45));
		track(context, [floor(-42 + board * 7, 1), floor(-42 + board * 7, 2.1)], fade('#1a0e0a', 0.5), 1);
	}

	polygon(context, strip(-24, 24, 1.26, 2), '#2a2040');
	paintShaded(context, strip(-22, 22, 1.28, 1.98), ['#6c5c8c', '#9c88bc', '#8c78ac'], 8);
	paintShaded(context, strip(-20, 20, 1.3, 1.95), ['#30284c', '#4c3c74', '#5a4884', '#4c3c70'], 12);
	for (const near of [1.4, 1.56, 1.76])
		polygon(context, [...floor(0, near - 0.06), ...floor(10, near), ...floor(0, near + 0.07), ...floor(-10, near)], fade('#b8a0d8', 0.3));

	//where everybody turns to the computer
	ellipse(context, 150, 162, 12, 3, fade('#a898c0', 0.2));

	//the lamp's pool of light on the floor, and the dusk under the desk and at the near corners
	glow(context, 160, 186, 88, 22, '#f8d098', 0.75, 14);
	glow(context, 160, 158, 44, 10, '#f8d8a0', 0.2, 12);
	for (const near of [1.26, 2]) {
		for (let across = -23; across < 24; across += 4)
			rect(context, floor(across, near)[0], floor(across, near)[1] - (near < 2 ? 2 : 0), 1, 2, '#d8ccdc');
	}

	//the light of the lamp on the walls beside it and on the ceiling over it
	glow(context, 160, 2, 120, 40, '#f8d098', 0.6, 14);
	glow(context, 78, 50, 46, 70, '#f8c888', 0.45, 14);
	glow(context, 242, 50, 46, 70, '#f8c888', 0.45, 14);
}

//a lamp with a shade of feathers, lit from inside
function paintLamp(context) {
	glow(context, 160, 24, 30, 16, '#fff0c0', 0.7, 14);
	rect(context, 160, 0, 1, 14, '#20242c');
	paintShaded(context, [154, 14, 167, 14, 174, 26, 147, 26], ['#b09c70', '#e8d4a4', '#fff0c8'], 8);
	for (let x = 147; x < 174; x += 3) {
		track(context, [[154 + (x - 147) * 0.48, 14], [x, 25 + x % 2 * 2]], fade('#7c6440', 0.45), 1);
		rect(context, x + 1, 26, 2, 1 + x % 2, '#fff4d8');
	}
	ellipse(context, 160, 27, 5, 2, '#fffcec');
}

//the front door from the inside, boas on their hooks behind it, and a poster of the game he lives in
function paintDoorWall(context) {
	const dark = fade('#0a1220', 0.4),
		light = fade('#f8e0b8', 0.18);

	shadeOn(context, left, 0.38, 0.76, 0, 0.78, ['#5c6874', '#b4b8b4', '#8c98a4'], 10, true);
	paintOn(context, left, 0.76, 0.78, 0, 0.78, fade('#0a101a', 0.3));
	shadeOn(context, left, 0.42, 0.72, 0, 0.72, ['#1e3046', '#40607e', '#2e4862'], 12, true);
	for (const [from, to] of [[0.45, 0.56], [0.59, 0.69]]) {
		for (const [low, high] of [[0.07, 0.3], [0.4, 0.67]]) {
			paintOn(context, left, from, to, high - 0.02, high, dark);
			paintOn(context, left, from, from + 0.01, low, high - 0.02, dark);
			paintOn(context, left, to - 0.006, to, low, high - 0.02, light);
			paintOn(context, left, from + 0.01, to - 0.006, low, low + 0.015, light);
		}
	}
	paintOn(context, left, 0.42, 0.72, 0, 0.04, fade('#0a101a', 0.3));
	paintOn(context, left, 0.5, 0.65, 0.33, 0.37, '#b08c38');
	paintOn(context, left, 0.5, 0.65, 0.355, 0.37, '#e8c868');
	paintOn(context, left, 0.44, 0.46, 0.33, 0.39, '#e0c060');

	paintOn(context, left, 0.06, 0.32, 0.7, 0.73, '#4c3024');
	paintOn(context, left, 0.06, 0.32, 0.72, 0.73, '#8c6448');
	for (const [along, color, shine] of [[0.1, '#8c4c84', '#c080b4'], [0.19, '#d8e4ec', '#ffffff'], [0.27, '#4c8c8c', '#80c0b8']]) {
		const [x, y] = left(along, 0.7);
		for (let down = 0; down < 30; down += 3) {
			const sway = Math.round(Math.sin(down / 5));
			ellipse(context, x + sway, y + down, 2, 2, color);
			rect(context, x + sway, y + down - 1, 1, 1, shine);
			rect(context, x + sway - 2, y + down, 1, 2, fade('#0a101a', 0.35));
		}
	}

	//a lone beast under a moon that is too big, on a plain where nothing grows
	const at = (across, up) => left(0.98 - across * 0.18, 0.41 + up * 0.34),
		shape = (points, color) => polygon(context, points.flatMap(([across, up]) => at(across, up)), color),
		bands = ramp(['#e89850', '#d06c54', '#a04c64', '#683c6c', '#3c2c58'], 10);

	shape([[-0.04, -0.04], [1.04, -0.04], [1.04, 1.04], [-0.04, 1.04]], '#1c1c24');
	for (const [band, color] of bands.entries())
		shape([[0, 0.2 + band * 0.08], [1, 0.2 + band * 0.08], [1, 0.28 + band * 0.08], [0, 0.28 + band * 0.08]], color);

	const ring = size => Array.from({ length: 16 }, (_, step) => {
		const angle = step * Math.PI / 8;
		return [0.68 + Math.cos(angle) * size, 0.7 + Math.sin(angle) * size * 0.7];
	});
	shape(ring(0.3), '#e8b88c');
	shape(ring(0.25), '#f0dcb0');
	shape(ring(0.06).map(([across, up]) => [across - 0.08, up + 0.04]), '#d0b48c');
	shape([[0, 0.2], [0.2, 0.36], [0.34, 0.22], [0.8, 0.3], [1, 0.2], [1, 0], [0, 0]], '#4c2c48');
	shape([[0, 0], [1, 0], [1, 0.14], [0, 0.18]], '#1c1424');
	shape([[0.22, 0.14], [0.3, 0.36], [0.26, 0.5], [0.34, 0.64], [0.42, 0.67], [0.36, 0.8], [0.47, 0.71], [0.53, 0.83], [0.55, 0.69], [0.66, 0.62], [0.65, 0.57],
		[0.54, 0.52], [0.64, 0.38], [0.6, 0.32], [0.5, 0.4], [0.5, 0.28], [0.58, 0.14], [0.48, 0.14], [0.4, 0.26], [0.32, 0.14]], '#140c1c');
	shape([[0.52, 0.6], [0.56, 0.6], [0.56, 0.63], [0.52, 0.63]], '#ff5040');

	//the lamp in the glass, and the poster darker the nearer it is to the camera
	shape([[0.05, 0.95], [0.12, 0.95], [0.6, 0.05], [0.53, 0.05]], fade('#f8e8d0', 0.07));
	for (let step = 0; step < 6; step++)
		paintOn(context, left, 0.89 + step * 0.02, 0.91 + step * 0.02, 0.37, 0.79, fade('#0a101a', 0.04 * (step + 1)));
}

//what one sees from the street when the door is open: the shelf with the calendar and the stand for the umbrella. Nearer stands
//the dressing table where he does his feathers
function paintCalendarWall(context) {
	const [farX, farY] = right(0.47, 0.41),
		[nearX, nearY] = right(0.77, 0.41);

	for (const along of [0.52, 0.71]) {
		const [x, y] = right(along, 0.4);
		polygon(context, [x - 6, y, x, y, x, y + 8], '#4c3024');
	}
	polygon(context, [farX - 7, farY + 2, nearX - 10, nearY + 3, nearX - 4, nearY + 9, farX - 3, farY + 7], fade('#0a101a', 0.3));
	polygon(context, [farX, farY, nearX, nearY, nearX - 10, nearY, farX - 7, farY], '#c09468');
	polygon(context, [farX - 7, farY, nearX - 10, nearY, nearX - 10, nearY + 3, farX - 7, farY + 2], '#5c3c2c');

	//a sheet for every day, with today's ringed in red
	paintOn(context, right, 0.5, 0.74, 0.41, 0.64, fade('#0a101a', 0.35));
	paintOn(context, right, 0.5, 0.725, 0.42, 0.64, '#f4ecdc');
	paintOn(context, right, 0.5, 0.725, 0.42, 0.47, fade('#2a2030', 0.12));
	paintOn(context, right, 0.5, 0.725, 0.585, 0.64, '#c02020');
	paintOn(context, right, 0.5, 0.725, 0.625, 0.64, '#e05040');
	for (const [row, dots] of ['.#..###', '##..#..', '.#..###', '.#..#.#', '###.###'].entries()) {
		for (const [column, dot] of [...dots].entries()) {
			if (dot === '#')
				paintOn(context, right, 0.54 + column * 0.02, 0.561 + column * 0.02, 0.538 - row * 0.02, 0.559 - row * 0.02, '#202028');
		}
	}
	track(context, Array.from({ length: 17 }, (_, step) => right(0.612 + Math.cos(step * Math.PI / 8) * 0.1, 0.508 + Math.sin(step * Math.PI / 8) * 0.07)),
		'#e03030', 1);

	//the stand
	ellipse(context, 218, 168, 8, 2, fade('#0a0810', 0.45));
	polygon(context, [209, 151, 222, 151, 221, 168, 210, 168], '#8c6c48');
	polygon(context, [218, 151, 222, 151, 221, 168, 217, 168], '#5c4430');
	rect(context, 210, 151, 1, 17, '#c0a070');
	ellipse(context, 215, 151, 6, 2, '#2c1c14');
	rect(context, 210, 156, 12, 1, '#c8a878');
	rect(context, 210, 163, 12, 1, '#c8a878');
	rect(context, 218, 156, 4, 1, '#8c7050');
	rect(context, 218, 163, 4, 1, '#8c7050');

	//the mirror, with the lamp in it
	shadeOn(context, right, 0.81, 0.99, 0.37, 0.8, ['#e8c868', '#b08c38', '#6c5020'], 10, true);
	shadeOn(context, right, 0.825, 0.98, 0.395, 0.775, ['#8494a8', '#5c7084', '#3a4a5c'], 12);
	glow(context, 283, 44, 9, 7, '#f8e0b0', 0.7, 12);
	ellipse(context, 283, 44, 2, 1, '#fff4d8');
	polygon(context, [...right(0.84, 0.44), ...right(0.9, 0.74), ...right(0.925, 0.74), ...right(0.86, 0.44)], fade('#d8e4ec', 0.35));
	paintOn(context, right, 0.825, 0.84, 0.395, 0.775, fade('#0a101a', 0.3));
	for (const [along, up] of [[0.815, 0.8], [0.84, 0.81], [0.87, 0.81]]) {
		const [x, y] = right(along, up);
		track(context, [[x, y + 3], [x - 2, y - 7]], '#e0f0f8', 2);
		track(context, [[x, y + 3], [x - 1, y - 5]], '#6c98ac', 1);
	}

	//and its table, nearest the camera and out of the lamp's light
	polygon(context, [246, 147, 262, 147, 262, 200, 246, 200], '#3c261c');
	polygon(context, [246, 150, 320, 204, 246, 204], '#5a3c2c');
	paintShaded(context, [246, 147, 262, 147, 320, 183, 320, 202], ['#b0865a', '#8c6644', '#6a4a34'], 10, true);
	track(context, [[246, 148], [319, 202]], '#d0a878', 1);
	polygon(context, [252, 163, 272, 178, 272, 192, 252, 178], '#4a3024');
	polygon(context, [252, 163, 272, 178, 272, 180, 252, 165], fade('#0a0810', 0.4));
	rect(context, 260, 176, 3, 2, '#c8a848');

	//a tin of metal polish, a comb, a brush, and a feather that has been done
	ellipse(context, 266, 158, 6, 2, fade('#0a0810', 0.4));
	ellipse(context, 264, 157, 5, 2, '#24344c');
	rect(context, 259, 151, 11, 6, '#3c64a8');
	rect(context, 259, 151, 2, 6, '#5c84c4');
	rect(context, 266, 151, 4, 6, fade('#0a1020', 0.3));
	rect(context, 259, 153, 11, 2, '#f4f0e4');
	ellipse(context, 264, 151, 5, 2, '#d8dce0');
	track(context, [[277, 165], [289, 172]], fade('#0a0810', 0.35), 2);
	track(context, [[276, 163], [288, 170]], '#e8dcc0', 2);
	for (let tooth = 0; tooth < 6; tooth++)
		rect(context, 276 + tooth * 2, 165 + tooth, 1, 3, '#e8dcc0');

	track(context, [[291, 182], [303, 190]], fade('#0a0810', 0.35), 3);
	track(context, [[290, 180], [302, 188]], '#8c3430', 3);
	track(context, [[289, 178], [295, 182]], '#e8e4d8', 2);
	paintFeather(context, 306, 182, 1, '#d8f0f8');
	polygon(context, [262, 147, 320, 183, 320, 204, 262, 204], fade('#0a0810', 0.12));
}

//the desk under the window with everything a computer of 1994 needs, and the chair he pushed back when he left
function paintEnd(context) {
	rect(context, 135, 45, 50, 40, '#9ca8b0');
	rect(context, 135, 45, 50, 1, '#c4ccd0');
	paintWindow(context, '#aebcc8', '#7c8898');
	rect(context, 132, 84, 56, 3, '#b8c4cc');
	rect(context, 132, 84, 56, 1, '#dce4e8');
	rect(context, 132, 87, 56, 2, fade('#0a101a', 0.3));

	rect(context, 122, 131, 78, 17, '#121018');
	paintShaded(context, [120, 122, 200, 122, 203, 129, 118, 129], ['#8c7462', '#9c6c4a', '#b47c52'], 6);
	rect(context, 120, 122, 80, 1, '#a8a49c');
	rect(context, 118, 129, 85, 3, '#5c3c2c');
	rect(context, 118, 129, 85, 1, '#9c6c48');
	for (const x of [120, 198]) {
		rect(context, x, 132, 4, 18, '#5c3c2c');
		rect(context, x, 132, 1, 18, '#8c6448');
	}
	blend(context, 176, 132, 22, 16, ['#7c5640', '#4c3226'], 6);
	rect(context, 176, 139, 22, 1, '#3c2418');
	rect(context, 176, 140, 22, 1, fade('#f8d0a0', 0.15));
	rect(context, 185, 135, 4, 1, '#c8a848');
	rect(context, 185, 143, 4, 1, '#c8a848');

	//the case lies on its side, the monitor stands on it, and the window rims both with its grey light
	blend(context, 146, 116, 42, 9, ['#dcd4c0', '#bcb4a0'], 6);
	rect(context, 146, 124, 42, 1, '#7c7464');
	rect(context, 168, 118, 16, 2, '#3c382e');
	rect(context, 180, 121, 4, 1, '#8c8474');
	for (let x = 149; x < 160; x += 2)
		rect(context, x, 118, 1, 4, fade('#4c4438', 0.4));
	rect(context, 160, 114, 14, 2, '#7c7464');
	blend(context, 149, 88, 37, 26, ['#e4dcc8', '#d0c8b4', '#b8b09c'], 8);
	rect(context, 149, 88, 37, 1, '#f0f4f4');
	rect(context, 149, 88, 1, 26, '#e8ecec');
	rect(context, 183, 89, 3, 25, '#a09884');
	rect(context, 152, 90, 30, 20, '#7c7464');
	rect(context, 152, 110, 30, 1, '#e8e0cc');
	rect(context, 153, 91, 28, 18, '#08140c');
	rect(context, 178, 111, 3, 1, '#58c060');

	rect(context, 146, 129, 33, 1, fade('#0a0810', 0.3));
	polygon(context, [147, 126, 177, 126, 178, 129, 146, 129], '#e0d8c4');
	rect(context, 146, 128, 32, 1, '#b8b09c');
	for (let x = 148; x < 176; x += 2)
		rect(context, x, 127, 1, 1, '#8c8474');
	ellipse(context, 184, 127, 2, 1, '#e0d8c4');
	track(context, [[186, 126], [191, 123]], '#8c8474', 1);

	//his disks, and a tin of cola that is not from here
	for (const [y, color] of [[120, '#3c64a8'], [118, '#c84038'], [116, '#34343c']])
		rect(context, 191, y, 8, 2, color);
	rect(context, 191, 116, 8, 1, '#c8ccd0');

	ellipse(context, 190, 160, 10, 2, fade('#0a0810', 0.45));
	rect(context, 189, 148, 2, 10, '#2c2c34');
	rect(context, 183, 158, 14, 2, '#2c2c34');
	rect(context, 183, 158, 14, 1, '#5c5c68');
	for (const x of [182, 196])
		rect(context, x, 159, 3, 2, '#14141a');
	polygon(context, [182, 144, 197, 144, 199, 149, 180, 149], '#6c5c9c');
	rect(context, 182, 144, 15, 1, '#9c8cc8');
	rect(context, 180, 148, 19, 2, '#34295a');
	rect(context, 193, 128, 8, 15, '#5c4c8c');
	rect(context, 193, 128, 8, 1, '#9c8cc8');
	rect(context, 193, 128, 1, 15, '#7c6cac');
	rect(context, 199, 128, 2, 16, '#30264e');
}

//a pad with a pen: dents in the top sheet, or the word in white once it is shaded
function paintNotepad(context, time, g) {
	const rubbed = g.flag('rubbedNotepad');
	polygon(context, [126, 123, 140, 123, 139, 129, 123, 129], '#b8b0a0');
	polygon(context, [126, 122, 140, 122, 139, 128, 123, 128], rubbed ? '#70747c' : '#f8f8f0');
	for (let letter = 0; letter < 7; letter++)
		rect(context, 125 + letter * 2, 125 - letter % 2, 1, 2, rubbed ? '#ffffff' : '#dcdcd4');

	rect(context, 126, 122, 14, 1, '#c03030');
	track(context, [[132, 130], [141, 127]], '#2c4c9c', 1);
}

//the computer is where Marinel has left it: the password, the command that waits for Enter, the question, and nothing at all
function paintScreen(context, time, g) {
	const blink = Math.floor(time / 450) % 2,
		green = '#7cf08c',
		cursor = (x, y) => {
			if (blink)
				rect(context, x, y, 3, 1, green);
		};

	rect(context, 153, 91, 28, 18, '#08140c');
	if (stage(g) === 'typed') {
		smallLettering(context, 'FORMAT', 154, 97, green);
		cursor(178, 101);
	}
	else if (stage(g) === 'confirmed') {
		for (const [y, wide] of [[93, 22], [95, 17]])
			rect(context, 155, y, wide, 1, '#f08c50');

		smallLettering(context, 'Y', 155, 100, green);
		cursor(160, 104);
	}
	else if (stage(g) === 'done' || g.flag('unlocked')) {
		track(context, [[155, 93], [157, 95], [155, 97]], green, 1);
		cursor(160, 97);
	}
	else {
		smallLettering(context, 'PASS', 155, 93, green);
		rect(context, 154, 101, 26, 6, '#2c6038');
		rect(context, 155, 102, 24, 4, '#08140c');
		cursor(156, 104);
	}

	rect(context, 153, 91, 28, 1, '#ffffff20');
	if (stage(g) !== 'done' && time % 2300 < 180)
		rect(context, 176, 121, 2, 1, '#f0a040');
}

//a vane on a quill, 5 pixels long and leaning as given (-1 to 1)
function paintFeather(context, x, y, lean, color) {
	track(context, [[x - 2, y + lean], [x + 2, y - lean]], color, 2);
	track(context, [[x - 4, y + lean * 2], [x - 2, y + lean]], '#f8ffff', 1);
}

//the sky over the roofs behind the blinds, and with a time also the rain
function paintWindow(context, sky, roofs, time = null) {
	rect(context, 138, 48, 44, 34, sky);
	rect(context, 138, 68, 44, 14, roofs);
	if (time !== null) {
		for (let drop = 0; drop < 16; drop++)
			rect(context, 139 + drop * 17 % 42, 48 + (time / 16 + drop * 11) % 31, 1, 3, '#b0c4dc');
	}

	//the slats, lit from the room by the lamp
	for (let slat = 0; slat < 7; slat++) {
		rect(context, 138, 48 + slat * 5, 44, 1, fade('#ece0c8', 0.6));
		rect(context, 138, 49 + slat * 5, 44, 1, fade('#a0a8b0', 0.6));
		rect(context, 138, 50 + slat * 5, 44, 1, fade('#1c2834', 0.45));
	}
	for (const x of [145, 174])
		rect(context, x, 48, 1, 34, fade('#e8e4d8', 0.5));

	rect(context, 159, 48, 2, 34, '#9ca8b0');
}

//the weather behind the blinds, lightning that lights up the hall, and feathers that still come down after the format
function paintLife(context, time, g) {
	const raining = g.flag('raining'),
		bolt = time % 11000,
		flash = raining && (bolt < 90 || bolt > 180 && bolt < 300);

	if (raining)
		paintWindow(context, flash ? '#f0f4ff' : '#5c6c84', flash ? '#a8b0c8' : '#46546a', time);

	if (flash)
		rect(context, 0, 0, 320, 200, '#d0e0ff38');

	if (stage(g) !== 'done')
		return;

	for (let feather = 0; feather < 4; feather++) {
		const fall = (time / 5200 + feather * 0.27) % 1,
			swing = fall * 14 + feather * 2,
			x = [190, 222, 206, 176][feather] + Math.sin(swing) * 7;

		paintFeather(context, Math.round(x), Math.round(112 + fall * 72), Math.cos(swing) > 0 ? 1 : -1, '#d8f0f8');
	}
}
