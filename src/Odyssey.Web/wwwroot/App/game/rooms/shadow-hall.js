import { dither, gradient, rect } from '../../engine/paint.js';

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
	walkArea: [10, 150, 310, 150, 316, 199, 4, 199],
	scaling: { top: 150, topScale: 0.9, bottom: 199, bottomScale: 1.05 },
	entries: {
		door: { x: 40, y: 180, dir: 'E', sound: 'door' }
	},
	onEnter: g => {
		const shadow = g.actor('shadow');
		if (!back(g))
			return;

		shadow.room = 'shadowHall';
		shadow.x = 250;
		shadow.y = 176;
		shadow.visible = true;
	},
	objects: [
		{
			id: 'door',
			name: 'Door',
			polygon: [0, 150, 14, 150, 14, 199, 0, 199],
			walkTo: { x: 8, y: 180, dir: 'W' },
			look: g => g.say('The way out.'),
			exit: { room: 'houses', entry: 'shadow' }
		},
		{
			id: 'calendar',
			name: 'Calendar',
			x: 40,
			y: 80,
			width: 20,
			height: 24,
			walkTo: { x: 50, y: 160, dir: 'N' },
			look: g => g.say('"16:00. Appointment. Dolphine minds the house." Dolphine is doing a lovely job.')
		},
		{
			id: 'umbrella',
			name: 'Umbrella',
			x: 80,
			y: 120,
			width: 8,
			height: 30,
			visible: g => !back(g),
			draw: context => {
				rect(context, 83, 120, 2, 30, '#2a2a2a');
				rect(context, 80, 120, 8, 12, '#3a2a6a');
			},
			walkTo: { x: 90, y: 160, dir: 'N' },
			look: g => g.say('An umbrella. Shadow forgot it. And it is raining.'),
			interact: g => g.say('I\'ll leave it. Something tells me he\'ll be back for it.')
		},
		{
			id: 'notepad',
			name: 'Notepad',
			x: 130,
			y: 124,
			width: 14,
			height: 6,
			walkTo: { x: 138, y: 160, dir: 'N' },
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
			x: 160,
			y: 100,
			width: 40,
			height: 30,
			walkTo: { x: 180, y: 160, dir: 'N' },
			look: g => g.say(stage(g) === 'done' ? 'An empty disk in a grieving computer.' : 'Shadow\'s computer.'),
			interact: useComputer
		},
		{
			id: 'feathers',
			name: 'Feathers',
			x: 220,
			y: 176,
			width: 50,
			height: 8,
			visible: g => stage(g) === 'done',
			draw: context => {
				for (let x = 222; x < 268; x += 7)
					rect(context, x, 178 + x % 5, 5, 2, '#c0d8e0');
			},
			walkTo: { x: 214, y: 182, dir: 'E' },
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
		await g.narrate('Shadow moults with grief. His feathers float to the floor.');
	});
}

//at four the rain brings Shadow back, dripping, for his umbrella, just as Marinel has typed the command
async function shadowReturns(g) {
	const shadow = g.actor('shadow');
	shadow.room = 'shadowHall';
	shadow.x = 20;
	shadow.y = 180;
	shadow.visible = true;
	await g.cutscene(async () => {
		g.sound('doorBang');
		await g.narrate('The door bangs. Shadow is back, dripping, for his umbrella.');
		await g.walk(250, 176, 'shadow');
		await g.say('shadow', 'Dolphine? That is not Dolphine. Get away from my computer!');
		await g.say('One more key and your disk is history.');
	});
	g.setFlag('shadowBack');
}

function paintBackground(context, width, height) {
	dither(context, 0, 0, width, 150, '#5a6a7a', '#4a5a6a', 0.35);
	gradient(context, 0, 150, width, height - 150, ['#4a4a5a', '#3a3a4a', '#2a2a3a']);
	rect(context, 40, 80, 20, 24, '#f0f0e8');
	rect(context, 40, 80, 20, 4, '#c02020');
	rect(context, 120, 130, 100, 4, '#5a3a2a');
	rect(context, 126, 134, 4, 16, '#3a2a1a');
	rect(context, 210, 134, 4, 16, '#3a2a1a');
	rect(context, 160, 100, 40, 28, '#c8c0b0');
	rect(context, 164, 104, 32, 20, '#101010');
	rect(context, 130, 124, 14, 6, '#f8f8f0');
	for (let x = 240; x < 300; x += 12)
		rect(context, x, 40, 6, 20, '#8ac0d0');
}
