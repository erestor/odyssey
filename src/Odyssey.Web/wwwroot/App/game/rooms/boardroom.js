import { dither, gradient, rect } from '../../engine/paint.js';

const excuses = ['I\'m in the middle of something else, sir.', 'I\'ve just started on another case. A big one.', 'I\'m as busy as she is, sir. Busier.'];

//prologue: the briefing, with one choice that changes nothing. It is cut by a look at the Pirate's lair.
export default {
	name: 'Boardroom',
	music: 'newYork',
	background: paintBackground,
	walkArea: [0, 150, 320, 150, 320, 199, 0, 199],
	entries: {
		start: { x: 70, y: 180, dir: 'E' },
		table: { x: 70, y: 180, dir: 'E' }
	},
	onEnter: async g => {
		if (!g.flag('sawLair')) {
			await g.cutscene(briefingStart);
			g.setFlag('sawLair');
			await g.goTo('lair');
			return;
		}

		await g.cutscene(briefingEnd);
		await g.goTo('jumbo');
	}
};

async function briefingStart(g) {
	await g.say('boss', 'Gentlemen, piracy is eating us alive. From today, we lower our prices worldwide.');
	await g.say('boss', 'Somebody has to take the new price list to Czechoslovakia.');
	await g.say('executive', 'It\'s the Czech Republic now, sir.');
	await g.say('boss', 'Since when?');
	await g.say('executive', 'And it is urgent. Our unfinished Dark Force is already on sale there.');
	await g.say('boss', 'How much for?');
	await g.say('executive', 'About the price of a blank disk.');
}

async function briefingEnd(g) {
	await g.say('boss', 'You. Will you go?');
	await g.say('colleague', 'I\'m terribly busy with the spring catalogue, sir.');
	await g.say('boss', 'Of course you are. Marinel, what do you think about it?');
	await g.say(excuses[await g.choose(excuses, { shuffle: true })]);
	await g.say('boss', 'Splendid. You have been picked to go.');
	await g.say('But, sir...');
	await g.say('boss', 'None of that false modesty. You are the best man for the job, and your plane leaves tomorrow.');
	await g.say('boss', 'This came from Brno. A letter from "Napoleon, formerly of Excalibur".');
	g.give('letter');
	await g.say('Is he... all right?');
	await g.say('boss', 'He says he escaped. He didn\'t say from where.');
	await g.say('executive', 'The new price list, for Mr. Olda\'s eyes only. And a review copy of the finished game.');
	g.give('briefcase');
	await g.say('And what are the prices?');
	//the boss and the executive look at each other
	g.face('E', 'executive');
	await g.wait(1200);
	g.face('W', 'executive');
	await g.say('executive', 'Very new.');
	await g.say('boss', 'You will stay in our safe house in Prague. The last agent took early retirement.');
	await g.say('boss', 'Expenses. Bring receipts.');
	g.give('wallet');
	g.setFlag('briefed');
}

function paintBackground(context, width, height) {
	//skyscrapers behind the glass
	gradient(context, 0, 0, width, 110, ['#5a7ab0', '#8aa8d0', '#c8d0e0']);
	rect(context, 20, 40, 40, 70, '#6a7080');
	rect(context, 90, 20, 50, 90, '#5a6070');
	rect(context, 230, 50, 60, 60, '#6a7080');
	for (let x = 0; x < width; x += 64)
		rect(context, x, 0, 4, 110, '#2a2a30');

	//computers along the wall and the long table
	dither(context, 0, 110, width, 40, '#4a4040', '#3a3030', 0.4);
	for (let x = 16; x < width; x += 48) {
		rect(context, x, 116, 22, 16, '#c8c0b0');
		rect(context, x + 3, 119, 16, 10, '#204060');
	}
	dither(context, 0, 150, width, height - 150, '#5a3a2a', '#4a2a1a', 0.3);
	rect(context, 90, 160, 150, 10, '#7a5030');
	rect(context, 90, 170, 150, 3, '#4a3018');
}
