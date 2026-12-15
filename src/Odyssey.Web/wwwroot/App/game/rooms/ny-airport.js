import { dither, gradient, rect } from '../../engine/paint.js';

//what the officer finds in Marinel's pockets, in this order, each worse than the last; the police keep all of it
const weapons = [
	{ item: 'waterPistol', officer: 'A gun!', marinel: 'A water pistol. It\'s green. Guns aren\'t green.' },
	{ item: 'rod', officer: 'A fishing rod. In your pocket.', marinel: 'It telescopes.' },
	{ item: 'softwareBadge', officer: 'A police badge. "SOFTWARE", in pencil. Impersonating an officer, too?', marinel: 'Only a software one.' },
	{ item: 'badge', officer: 'A police badge. Police of what?', marinel: 'It doesn\'t say. That\'s the beauty of it.' },
	{ item: 'bayonet', officer: 'A bayonet. Sir, this is getting worse.', marinel: 'It\'s for bread. Brazilian bread is very hard.' },
	{ item: 'magazine', officer: 'Ammunition. Of course.', marinel: 'Bitten, though. It hardly counts.' },
	{ item: 'launcher', officer: 'And what... what in God\'s name is THAT?', marinel: 'A Brazilian bullet launcher. It throws bullets, it doesn\'t fire them. Totally different.' },
	{ item: 'loadedLauncher', officer: 'And what... what in God\'s name is THAT? Is it loaded?', marinel: 'A Brazilian bullet launcher. Loaded, but it only throws them. Totally different.' }
];

//the last question before the cell; the sign over the checks says what not to answer
const questions = [
	{ marinel: 'A price list. It\'s sealed.', officer: 'Sealed. Of course it is.' },
	{ marinel: 'No, sir.', officer: 'That\'s what they all say.' },
	{ marinel: 'Only the bomb in the briefcase.' }
];

//the arrival hall in New York: the checks, where the police already know about the unpaid ticket
export default {
	name: 'New York airport',
	music: 'newYork',
	background: paintBackground,
	walkArea: [0, 154, 320, 154, 320, 199, 0, 199],
	scaling: { top: 154, topScale: 0.9, bottom: 199, bottomScale: 1.05 },
	entries: {
		plane: { x: 30, y: 180, dir: 'E' }
	},
	onEnter: async (g, { entry }) => {
		if (entry !== 'plane')
			return;

		await g.cutscene(async () => {
			await g.narrate('New York.');
			await g.say('Back home, and nobody at the office knows. Let\'s keep it that way. Just walk through like a man with nothing to hide.');
		});
	},
	objects: [
		{
			id: 'checks',
			name: 'Passport control',
			x: 140,
			y: 96,
			width: 60,
			height: 58,
			walkTo: { x: 150, y: 176, dir: 'E' },
			look: g => g.say('Passport control, then customs, then a lot of uniforms. Then New York.'),
			interact: arrest
		},
		{
			id: 'exit',
			name: 'Way out',
			x: 280,
			y: 90,
			width: 34,
			height: 64,
			walkTo: { x: 150, y: 176, dir: 'E' },
			look: g => g.say('The way out to the city. Behind the checks, of course.'),
			interact: arrest
		},
		{
			id: 'sign',
			name: 'Sign',
			x: 100,
			y: 20,
			width: 120,
			height: 14,
			look: g => g.say('"No fruit. No meat. No jokes about bombs." The last line is underlined. Twice.')
		},
		{
			id: 'travellers',
			name: 'Travellers',
			x: 20,
			y: 110,
			width: 100,
			height: 44,
			draw: paintTravellers,
			look: g => g.say('Travellers, every one of them with a stamp in the passport and a paid ticket. Smug.')
		}
	]
};

//the police know the ticket was never paid; an officer empties Marinel's pockets, and the harmless things wait in the guard room.
//a joke about a bomb ends the game
export async function arrest(g) {
	await g.cutscene(async () => {
		await g.walk(150, 176);
		g.face(g.actor('customsOfficer'));
		await g.say('customsOfficer', 'Hold it. Mr. Marinel Smith?');
		await g.say('Who\'s asking?');
		await g.say('customsOfficer', 'The airline. Prague telexed us. One ticket to New York, never paid for.');
		await g.say('A misunderstanding. The money is on its way.');
		await g.say('customsOfficer', 'So are you. Empty your pockets, sir. Slowly.');
		for (const weapon of weapons.filter(weapon => g.has(weapon.item))) {
			g.take(weapon.item);
			await g.say('customsOfficer', weapon.officer);
			await g.say(weapon.marinel);
		}

		await g.say('customsOfficer', 'Anything else you want to tell me? Think before you answer, sir. There\'s a sign.');
		const answer = questions[await g.choose(questions.map(question => question.marinel), { shuffle: true })];
		await g.say(answer.marinel);
		if (!answer.officer)
			await jokeAboutBomb(g);

		await g.say('customsOfficer', answer.officer);
		await g.say('customsOfficer', 'Officers!');
		await g.say('policeman', 'You have the right to remain silent. Use it, pal.');
	});
	g.setFlag('nyStash', [...g.state.inventory]);
	g.state.inventory = [];
	await g.goTo('prisonCell', 'arrest');
}

async function jokeAboutBomb(g) {
	await g.say('customsOfficer', '...');
	await g.say('It was a joke.');
	g.sound('siren');
	await g.narrate('Forty policemen, six dogs and a robot later...');
	await g.say('customsOfficer', 'The judge liked it too. Twenty years.');
	await g.gameOver('Twenty years for one joke. When Marinel Smith gets out, nobody remembers what a floppy disk was.');
}

function paintBackground(context, width, height) {
	dither(context, 0, 0, width, 154, '#c0c4c8', '#b0b4b8', 0.3);
	rect(context, 0, 0, width, 12, '#6a7080');
	gradient(context, 0, 154, width, height - 154, ['#9a9a98', '#8a8a88', '#7a7a78']);

	//the flag, the checks with their booths and the way out
	rect(context, 30, 24, 30, 18, '#f0f0f0');
	for (let y = 24; y < 42; y += 4)
		rect(context, 30, y, 30, 2, '#c02020');

	rect(context, 30, 24, 12, 10, '#2a3a8a');
	rect(context, 100, 20, 120, 14, '#202028');
	rect(context, 106, 25, 108, 3, '#f0f0f0');
	rect(context, 140, 110, 26, 44, '#5a5a6a');
	rect(context, 140, 106, 26, 4, '#3a3a4a');
	rect(context, 174, 110, 26, 44, '#5a5a6a');
	rect(context, 174, 106, 26, 4, '#3a3a4a');
	rect(context, 210, 140, 60, 3, '#c8a848');
	rect(context, 280, 90, 34, 64, '#3a3a4a');
	rect(context, 284, 94, 26, 56, '#8ab0d8');
	rect(context, 284, 80, 26, 8, '#2a8a3a');
}

//the travellers queuing at the back shuffle forward a step at a time, the first leaving and another joining
function paintTravellers(context, time) {
	const step = Math.floor(time / 180) % 28,
		moved = Math.min(step, 14),
		joining = Math.floor(time / 5040);

	for (let place = 0; place < 8; place++) {
		const x = 10 + place * 14 + moved,
			who = place - joining;

		if (x < 20 || x > 112)
			continue;

		rect(context, x, 120, 8, 26, who % 2 ? '#6a5a4a' : '#4a5a7a');
		rect(context, x + 1, 112 - (moved % 4 === 2 ? 1 : 0), 6, 7, who % 3 ? '#d8b090' : '#8a6040');
		rect(context, x + 2, 146, 4, 8, '#3a3a3a');
	}
}
