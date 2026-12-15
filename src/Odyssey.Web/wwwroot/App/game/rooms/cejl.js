import { gradient, polygon, rect } from '../../engine/paint.js';
import { paintPavement, sideExit, streetFloor, streetRoom } from '../brno.js';
import { area, paintOn, plane } from '../view.js';

//the narrow street is seen from low down along its length: the Radost theatre on the left, dark tenements on the right
const left = plane(0, streetFloor, 230, 136, 120, 46),
	right = plane(320, streetFloor, 230, 184, 120, 46);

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
			...area(left, 0.2, 0.72, 0, 0.6),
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
	polygon(context, [...left(1), ...right(1), ...right(0), ...left(0)], '#4a4a4a');
	paintOn(context, left, 0, 1, 0, 1, '#6a6458', '#5a5448', 0.4);
	paintOn(context, right, 0, 1, 0, 1, '#5a544c', '#4a443c', 0.4);

	//the theatre with its sign and door
	paintOn(context, left, 0.2, 0.72, 0, 0.6, '#b8a080');
	paintOn(context, left, 0.23, 0.69, 0.48, 0.57, '#c03030');
	paintOn(context, left, 0.4, 0.54, 0, 0.24, '#4a2a1a');
	for (let along = 0.08; along < 0.9; along += 0.14) {
		paintOn(context, right, along, along + 0.07, 0.26, 0.36, '#2a2a3a');
		paintOn(context, right, along, along + 0.07, 0.5, 0.6, '#2a2a3a');
		paintOn(context, right, along, along + 0.07, 0.74, 0.84, '#2a2a3a');
	}

	//somebody is always waiting at the far end
	for (const x of [150, 158, 167]) {
		rect(context, x, 108, 4, 12, '#1a1a22');
		rect(context, x + 1, 105, 2, 3, '#1a1a22');
	}

	paintPavement(context, width, height);
}
