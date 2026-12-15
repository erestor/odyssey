import { dither, gradient, rect } from '../../engine/paint.js';
import { paintPavement, sideExit, streetFloor, streetRoom } from '../brno.js';

//Cejl, on the way to Ludwig: the gang mugs Marinel the first time, then only eyes him
export default {
	name: 'Cejl',
	music: 'brno',
	...streetRoom,
	background: paintBackground,
	entries: {
		map: { x: 30, y: 182, dir: 'E' },
		ludwig: { x: 290, y: 182, dir: 'W' }
	},
	onEnter: async g => {
		if (!g.flag('mugged'))
			await g.cutscene(mugging);
	},
	objects: [
		sideExit('map', 'Brno', 'left'),
		sideExit('ludwig', 'Ludwig\'s house', 'right', 'ludwigHouse', 'cejl'),
		{
			id: 'radost',
			name: 'Radost theatre',
			x: 60,
			y: 40,
			width: 90,
			height: 110,
			look: g => g.say('The Radost theatre. Puppets for children by day. Tonight the show is me.')
		},
		{
			id: 'pistol',
			name: 'Water pistol',
			x: 150,
			y: 176,
			width: 10,
			height: 6,
			item: 'waterPistol',
			visible: g => g.flag('mugged'),
			draw: context => {
				rect(context, 150, 176, 8, 3, '#40a040');
				rect(context, 151, 179, 2, 3, '#40a040');
			},
			look: g => g.say('A water pistol. The youngest of the gang forgot it in the scuffle.')
		}
	]
};

//the tear gas from the pawnshop: the gang cries, and Marinel searches them for his wallet and briefcase
export async function gasGang(g) {
	await g.cutscene(async () => {
		await g.say('Smile, boys.');
		g.sound('spray');
		await g.narrate('Marinel sprays the tear gas. The gang weeps like a matinee audience at the Radost.');
		g.take('tearGas');
		await g.say('Excuse me. Just looking for my things.');
		g.give('wallet');
		g.give('briefcase');
		g.setFlag('gassedGang');
		await g.say('My wallet. And the briefcase, still sealed. The Black Sheriffs are off duty, I hope.');
	});
}

async function mugging(g) {
	const sheriff = g.actor('sheriff');
	await g.walk(120, 180);
	await g.say('gang', 'Nice briefcase.');
	const answers = ['It\'s sealed.', 'It\'s from Macrospore.', 'I\'m just passing through.'],
		replies = ['We like sealed.', 'We like Macrospore.', 'So is your briefcase.'],
		answer = await g.choose(answers, { shuffle: true });

	await g.say(answers[answer]);
	await g.say('gang', replies[answer]);
	sheriff.visible = true;
	await g.walk(250, 176, 'sheriff');
	await g.say('The law! Officers, these men...');
	await g.say('sheriff', 'Black Sheriffs. We keep the peace around here.');
	await g.say('gang', 'Evening, boys.');
	await g.say('sheriff', 'Evening.');
	await g.say('...oh.');
	g.sound('punches');
	await g.narrate('Some time later...');
	sheriff.visible = false;
	g.take('wallet');
	g.take('briefcase');
	g.setFlag('mugged');
	await g.say(['My wallet. And the briefcase, with the price list and the review copy.', 'They left me everything else. Generous.']);
}

function paintBackground(context, width, height) {
	gradient(context, 0, 0, width, streetFloor, ['#3a3a5a', '#5a5a7a', '#7a7a8a']);
	dither(context, 0, 30, width, streetFloor - 30, '#6a6458', '#5a5448', 0.4);
	rect(context, 60, 40, 90, 110, '#b8a080');
	rect(context, 64, 46, 82, 16, '#c03030');
	rect(context, 92, 110, 26, 40, '#4a2a1a');
	for (let x = 180; x < 300; x += 30) {
		rect(context, x, 60, 14, 18, '#2a2a3a');
		rect(context, x, 100, 14, 18, '#2a2a3a');
	}
	paintPavement(context, width, height);
}
