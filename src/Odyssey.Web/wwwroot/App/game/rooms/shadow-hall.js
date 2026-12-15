import { polygon, rect } from '../../engine/paint.js';
import { area, paintOn, plane } from '../view.js';

//the hall is seen from a corner: the door and the calendar are on the wall running to the left, the desk with the computer
//on the wall running to the right
const left = plane(110, 130, 110, 0, 170, 200),
	right = plane(110, 130, 110, 320, 160, 190);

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
	walkArea: [14, 180, 112, 144, 312, 172, 316, 199, 4, 199],
	scaling: { top: 144, topScale: 0.8, bottom: 199, bottomScale: 1.1 },
	entries: {
		door: { x: 52, y: 178, dir: 'E', sound: 'door' }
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
			...area(left, 0.55, 0.85, 0, 0.6),
			walkTo: { x: 50, y: 178, dir: 'W' },
			look: g => g.say('The way out.'),
			exit: { room: 'houses', entry: 'shadow' }
		},
		{
			id: 'calendar',
			name: 'Calendar',
			...area(left, 0.2, 0.36, 0.45, 0.65),
			walkTo: { x: 92, y: 160, dir: 'W' },
			look: g => g.say('"16:00. Appointment. Dolphine minds the house." Dolphine is doing a lovely job.')
		},
		{
			id: 'umbrella',
			name: 'Umbrella',
			x: 56,
			y: 120,
			width: 8,
			height: 30,
			visible: g => !back(g),
			draw: context => {
				rect(context, 59, 120, 2, 30, '#2a2a2a');
				rect(context, 56, 120, 8, 12, '#3a2a6a');
			},
			walkTo: { x: 74, y: 168, dir: 'W' },
			look: g => g.say('An umbrella. Shadow forgot it. And it is raining.'),
			interact: g => g.say('I\'ll leave it. Something tells me he\'ll be back for it.')
		},
		{
			id: 'notepad',
			name: 'Notepad',
			...area(right, 0.14, 0.21, 0.2, 0.25),
			walkTo: { x: 150, y: 158, dir: 'N' },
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
			...area(right, 0.24, 0.42, 0.22, 0.46),
			walkTo: { x: 176, y: 162, dir: 'N' },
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
	rect(context, 0, 0, width, height, '#6a7a8a');
	paintOn(context, left, 0, 1, 0, 1, '#5a6a7a', '#4a5a6a', 0.35);
	paintOn(context, right, 0, 1, 0, 1, '#526272', '#445464', 0.35);
	polygon(context, [...left(1), ...left(0), ...right(1), width, height, 0, height], '#3a3a4a', '#2a2a3a', 0.4);

	//the door and the calendar
	paintOn(context, left, 0.55, 0.85, 0, 0.6, '#3a2a1a');
	paintOn(context, left, 0.58, 0.61, 0.26, 0.3, '#c8a848');
	paintOn(context, left, 0.2, 0.36, 0.45, 0.65, '#f0f0e8');
	paintOn(context, left, 0.2, 0.36, 0.61, 0.65, '#c02020');

	//the desk with the computer and the notepad, and the blinds of the window
	paintOn(context, right, 0.1, 0.13, 0, 0.18, '#3a2a1a');
	paintOn(context, right, 0.5, 0.53, 0, 0.18, '#3a2a1a');
	paintOn(context, right, 0.08, 0.55, 0.18, 0.21, '#5a3a2a');
	paintOn(context, right, 0.24, 0.42, 0.22, 0.46, '#c8c0b0');
	paintOn(context, right, 0.26, 0.4, 0.26, 0.43, '#101010');
	paintOn(context, right, 0.14, 0.21, 0.21, 0.24, '#f8f8f0');
	for (let slat = 0; slat < 6; slat++)
		paintOn(context, right, 0.64, 0.92, 0.5 + slat * 0.06, 0.54 + slat * 0.06, '#8ac0d0');
}
