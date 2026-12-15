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
			x: 140,
			y: 70,
			width: 40,
			height: 80,
			walkTo: { x: 150, y: 160, dir: 'N' },
			look: g => g.say('A Silicon Graphics supercomputer. It costs more than the house in Prague. And the street.'),
			interact: browse,
			useItem: copy
		},
		{
			id: 'render',
			name: 'Monitor',
			x: 186,
			y: 80,
			width: 36,
			height: 30,
			look: g => g.say(g.flag('sawRender') ? 'The render of the heroine. All Brno is talking about her.' : 'Pictures, one after another.')
		},
		{
			id: 'chair',
			name: 'Chair',
			x: 110,
			y: 120,
			width: 20,
			height: 30,
			walkTo: { x: 120, y: 160, dir: 'N' },
			interact: browse
		},
		{
			id: 'drive',
			name: 'Disk drive',
			x: 144,
			y: 104,
			width: 16,
			height: 6,
			walkTo: { x: 150, y: 160, dir: 'N' },
			look: g => g.say('A disk drive, the only part of the machine I can afford.'),
			useItem: copy
		},
		{
			id: 'magnet',
			name: 'Demonstration stand',
			x: 30,
			y: 104,
			width: 40,
			height: 40,
			walkTo: { x: 50, y: 160, dir: 'N' },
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
		await g.walk(50, 164);
		await g.walk(10, 180);
		await g.goTo('invexVr', 'sgi');
	});
}

function paintBackground(context, width, height) {
	paintHall(context, width, height, '#b0a8c8');
	rect(context, 140, 70, 40, 80, '#6a3a8a');
	rect(context, 144, 104, 16, 3, '#101010');
	rect(context, 186, 80, 36, 30, '#2a2a2a');
	rect(context, 189, 83, 30, 24, '#3a4a6a');
	ellipse(context, 204, 92, 4, 5, '#e0b090');
	polygon(context, [198, 106, 204, 96, 210, 106], '#a03040');
	rect(context, 110, 120, 20, 30, '#3a3a3a');
	rect(context, 30, 104, 40, 40, '#8a8a90');
	polygon(context, [40, 112, 60, 112, 60, 136, 54, 136, 54, 118, 46, 118, 46, 136, 40, 136], '#c02020');
}
