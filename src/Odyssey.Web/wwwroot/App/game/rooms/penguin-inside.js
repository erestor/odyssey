import { dither, rect } from '../../engine/paint.js';

//how long Penguin admires the box before he reaches for the computer
const patience = 7000;

//Penguin's house in cross-section: the stairs to the first floor, the door, and Penguin at his computer
export default {
	name: 'Penguin\'s house',
	music: 'indoors',
	background: paintBackground,
	walkArea: [0, 156, 320, 156, 320, 199, 0, 199],
	scaling: { top: 156, topScale: 0.95, bottom: 199, bottomScale: 1.05 },
	entries: {
		door: { x: 40, y: 182, dir: 'E', sound: 'door' }
	},
	onEnter: async (g, { firstVisit }) => {
		if (!firstVisit)
			return;

		g.actor('penguin').face(g.player);
		await g.say('penguin', [
			'A Macrospore briefcase. Olda said you\'d come.',
			'Planes, yes. Olda, no.'
		]);
	},
	objects: [
		{
			id: 'door',
			name: 'Door',
			x: 6,
			y: 96,
			width: 26,
			height: 60,
			walkTo: { x: 24, y: 176, dir: 'W' },
			look: g => g.say('The way out, through the belly.'),
			exit: { room: 'penguinHouse', entry: 'door' }
		},
		{
			id: 'stairs',
			name: 'Stairs',
			x: 230,
			y: 40,
			width: 80,
			height: 116,
			look: g => g.say('Stairs to the first floor. The penguin\'s head, I suppose.'),
			interact: g => g.say('penguin', 'Upstairs is the hangar. Nobody goes into the hangar.')
		},
		{
			id: 'computer',
			name: 'Computer',
			x: 150,
			y: 104,
			width: 30,
			height: 26,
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

function paintComputer(context) {
	rect(context, 150, 104, 30, 22, '#c8c0b0');
	rect(context, 153, 107, 24, 15, '#204060');
	rect(context, 156, 112, 18, 2, '#80c0f0');
	rect(context, 164, 109, 2, 8, '#80c0f0');
	rect(context, 184, 122, 3, 8, '#2a2a2a');
	rect(context, 183, 120, 5, 3, '#c02020');
}

function paintBackground(context, width, height) {
	dither(context, 0, 0, width, 156, '#d8d0c0', '#c8c0b0', 0.25);
	rect(context, 0, 0, width, 6, '#1a1a22');
	rect(context, 0, 0, 6, 156, '#1a1a22');
	rect(context, 6, 96, 26, 60, '#3a3a5a');

	//the desk, the hanging model planes and the stairs up into the head
	rect(context, 130, 130, 80, 4, '#7a5a3a');
	rect(context, 134, 134, 3, 22, '#5a3a20');
	rect(context, 202, 134, 3, 22, '#5a3a20');
	for (const [x, y] of [[60, 30], [100, 46], [150, 26], [190, 40]]) {
		rect(context, x, 6, 1, y - 6, '#5a5a5a');
		rect(context, x - 6, y, 13, 2, '#8a8a92');
		rect(context, x - 1, y - 3, 3, 8, '#8a8a92');
	}

	for (let step = 0; step < 10; step++)
		rect(context, 230 + step * 8, 146 - step * 11, 80 - step * 8, 10, step % 2 ? '#8a6a4a' : '#7a5a3a');

	rect(context, 226, 30, 4, 126, '#5a3a20');
	dither(context, 0, 156, width, height - 156, '#7a6a5a', '#6a5a4a', 0.3);
}
