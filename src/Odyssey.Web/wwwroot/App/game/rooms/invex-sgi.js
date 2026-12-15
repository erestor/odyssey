import { ellipse, polygon, rect } from '../../engine/paint.js';
import { hallRoom, paintHall, sideExit } from '../invex.js';

//pavilion A: the Silicon Graphics stand with the showcase render of a heroine, the most beautiful woman at Invex
const copy = {
	floppy: async g => {
		await g.say('Not enough room. Somebody kept a lot of holiday reports.');
		await g.say('I won\'t delete them. They might be evidence.');
	},
	floppies: copyRender
};

export default {
	name: 'Silicon Graphics',
	music: 'invex',
	...hallRoom,
	background: paintBackground,
	entries: {
		vr: { x: 30, y: 180, dir: 'E' }
	},
	objects: [
		sideExit('vr', 'Virtual reality', 'left', 'invexVr', 'sgi'),
		{
			id: 'supercomputer',
			name: 'Supercomputer',
			x: 106,
			y: 34,
			width: 108,
			height: 116,
			walkTo: { x: 160, y: 158, dir: 'N' },
			look: g => g.say('A Silicon Graphics supercomputer. It costs more than the house in Prague. And the street.'),
			interact: browse,
			useItem: copy
		},
		{
			id: 'render',
			name: 'Monitor',
			x: 120,
			y: 44,
			width: 80,
			height: 58,
			look: g => g.say(g.flag('sawRender') ? 'The render of the heroine. All Brno is talking about her.' : 'Pictures, one after another.')
		},
		{
			id: 'chair',
			name: 'Chair',
			x: 76,
			y: 118,
			width: 22,
			height: 32,
			walkTo: { x: 96, y: 160, dir: 'N' },
			interact: browse
		},
		{
			id: 'drive',
			name: 'Disk drive',
			x: 136,
			y: 112,
			width: 48,
			height: 8,
			walkTo: { x: 160, y: 158, dir: 'N' },
			look: g => g.say('A disk drive, the only part of the machine I can afford.'),
			useItem: copy
		},
		{
			id: 'magnet',
			name: 'Demonstration stand',
			x: 16,
			y: 100,
			width: 40,
			height: 46,
			walkTo: { x: 40, y: 160, dir: 'N' },
			look: g => g.say('Some demonstration on the other side. Data storage of the future, or something.')
		}
	]
};

async function browse(g) {
	await g.say('I sit down and browse the pictures. A molecule. A dinosaur. A teapot. And...');
	await g.say('...her. So that\'s the most beautiful woman at Invex.');
	g.setFlag('sawRender');
}

async function copyRender(g) {
	if (!g.flag('sawRender')) {
		await g.say('Copy what? I haven\'t even looked at the pictures.');
		return;
	}

	await g.cutscene(async () => {
		const saleswoman = g.actor('saleswoman');
		saleswoman.face(g.player);
		await g.say('saleswoman', 'Excuse me, sir. Are you interested in buying it?');
		const answers = ['Yes.', 'Just looking.'],
			answer = await g.choose(answers, { shuffle: true });

		await g.say(answers[answer]);
		if (answer === 1) {
			await g.say('saleswoman', 'Then please don\'t touch the million-dollar machine.');
			return;
		}

		await g.say('saleswoman', 'You... want to buy it? Nobody has ever... I\'ll get the forms!');
		await g.walk(300, 160, 'saleswoman');
		await g.say('Quick, before she comes back.');
		g.sound('floppyDrive');
		g.take('floppies');
		g.give('renderDisk');
		g.setFlag('copiedRender');
		await g.walk(220, 170, 'saleswoman');
		await g.say('saleswoman', 'Sir? Sir! The forms!');
		await g.walk(40, 164);
		await g.walk(10, 180);
		await g.goTo('invexVr', 'sgi');
	});
}

function paintBackground(context, width, height) {
	paintHall(context, width, height, '#b0a8c8');

	//the supercomputer stands in the middle, its big screen with the heroine turned to us
	rect(context, 106, 34, 108, 116, '#6a3a8a');
	rect(context, 106, 34, 108, 4, '#8a5aaa');
	rect(context, 116, 40, 88, 66, '#2a2a2a');
	rect(context, 120, 44, 80, 58, '#3a4a6a');
	ellipse(context, 160, 62, 10, 12, '#e0b090');
	polygon(context, [150, 54, 160, 46, 170, 54, 172, 72, 168, 60, 152, 60, 148, 72], '#6a3a1a');
	polygon(context, [140, 102, 150, 78, 170, 78, 180, 102], '#a03040');
	rect(context, 136, 112, 48, 8, '#3a2a4a');
	rect(context, 140, 115, 40, 2, '#101010');
	for (let x = 114; x < 208; x += 8)
		rect(context, x, 130, 4, 12, '#4a2a6a');

	//the chair to sit at it, and the demonstration stand with the big magnet
	rect(context, 78, 118, 18, 16, '#3a3a3a');
	rect(context, 76, 134, 22, 4, '#2a2a2a');
	rect(context, 86, 138, 2, 12, '#1a1a1a');
	rect(context, 16, 100, 40, 46, '#8a8a90');
	polygon(context, [26, 108, 46, 108, 46, 136, 40, 136, 40, 114, 32, 114, 32, 136, 26, 136], '#c02020');
}
