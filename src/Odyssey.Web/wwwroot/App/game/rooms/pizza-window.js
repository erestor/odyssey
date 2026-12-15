import { dither, gradient, rect } from '../../engine/paint.js';
import { paintPavement, sideExit, streetFloor, streetRoom } from '../brno.js';

//the pizza window by I. P. Pavlova, with the mailbox next to it
export default {
	name: 'Pizza window',
	music: 'prague',
	...streetRoom,
	background: paintBackground,
	entries: {
		map: { x: 30, y: 182, dir: 'E' }
	},
	objects: [
		sideExit('map', 'Prague', 'left', 'pragueMap'),
		{
			id: 'kiosk',
			name: 'Pizza window',
			x: 100,
			y: 130,
			width: 120,
			height: 26,
			baseline: 160,
			draw: paintCounter,
			walkTo: { x: 160, y: 172, dir: 'N' },
			look: g => g.say('A pizza window. Margherita, salami, and a "special" nobody asks about.'),
			interact: g => g.say('Better ask the seller.')
		},
		{
			id: 'mailbox',
			name: 'Mailbox',
			x: 250,
			y: 112,
			width: 18,
			height: 30,
			walkTo: { x: 258, y: 170, dir: 'N' },
			look: g => g.say('A mailbox. Collection every morning, it says.'),
			interact: g => g.say('I have nothing to post.'),
			useItem: {
				registrationCard: g => g.say('Without the password it\'s just a card with a plane on it.'),
				filledCard: postCard
			}
		}
	]
};

//the pizza for Cpt. Vlada, paid from the wallet; the special is a margherita with an olive
export async function orderPizza(g) {
	if (g.has('pizza')) {
		await g.say('pizzaSeller', 'You\'ve got one already. Eat it while it\'s hot.');
		await g.say('It\'s not for me.');
		return;
	}

	const answers = ['Margherita.', 'Salami.', 'The special.', 'Not now, thanks.'];
	await g.say('pizzaSeller', 'Pizza? Margherita, salami, or the special.');
	const choice = await g.choose(answers);
	await g.say(answers[choice]);
	if (choice === 3)
		return;

	if (choice === 2)
		await g.say('pizzaSeller', 'Nobody orders the special. It\'s a margherita with an olive.');

	g.sound('coins');
	await g.narrate('Marinel pays from the wallet.');
	await g.say('pizzaSeller', 'In a box. Don\'t tilt it.');
	g.give('pizza');
}

async function postCard(g) {
	g.sound('letterbox');
	g.take('filledCard');
	g.setFlag('cardPosted');
	await g.narrate('Marinel posts the card to Spectral Software.');
	await g.say('Collection every morning. I\'ll sleep on it.');
}

function paintCounter(context) {
	rect(context, 100, 130, 120, 26, '#c85a2a');
	rect(context, 96, 128, 128, 4, '#e0e0d0');
	rect(context, 110, 138, 100, 10, '#e8c040');
	for (let x = 116; x < 206; x += 18)
		rect(context, x, 141, 8, 4, '#c02020');
}

function paintBackground(context, width, height) {
	gradient(context, 0, 0, width, 70, ['#90a8c8', '#b8c8d8']);
	dither(context, 0, 70, width, streetFloor - 70, '#b8a890', '#a89880', 0.3);

	//the kiosk with its sign and window, and the yellow mailbox on a post
	rect(context, 100, 60, 120, 96, '#c85a2a');
	rect(context, 108, 66, 104, 14, '#f0e0b0');
	rect(context, 116, 70, 88, 6, '#c02020');
	rect(context, 116, 90, 88, 40, '#3a2a20');
	rect(context, 258, 142, 2, 14, '#5a5a5a');
	rect(context, 250, 112, 18, 30, '#e8c020');
	rect(context, 253, 118, 12, 2, '#3a3a3a');
	rect(context, 252, 128, 14, 6, '#3060c0');
	paintPavement(context, width, height);
}
