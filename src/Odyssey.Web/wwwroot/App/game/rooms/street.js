import { gradient, rect } from '../../engine/paint.js';
import { hotlineBooth, paintPavement, rain, sideExit, streetFloor, streetRoom } from '../brno.js';
import { buyPaper, lookUpPirate, pawnshop, phone } from '../pirate.js';
import { area, paintOn, passers, plane } from '../view.js';

//the passers-by who cross the back of the pavement now and then: speed in pixels per millisecond, the time of one round and when it starts
const walkers = [
		{ speed: 0.03, period: 16000, offset: 0, dir: 1, coat: '#6a4a3a', hat: '#2a2a2a' },
		{ speed: 0.025, period: 23000, offset: 7000, dir: -1, coat: '#3a5a4a', hat: '#8a6a3a' },
		{ speed: 0.04, period: 31000, offset: 15000, dir: 1, coat: '#7a3a4a', hat: '#c8c0b0' }
	],
	//the row of shop fronts is seen at a shallow angle, running away to the right towards the corner with Shadow's house
	front = plane(-10, streetFloor, 140, 330, 148, 96);

//the shopping street in Brno: the shop, the pawnshop window, the newsstand, a phone booth and the phone directory.
//Shadow's and the Pirate's houses are round the corner, once Marinel has Shadow's address.
export default {
	name: 'Street',
	music: 'brno',
	...streetRoom,
	background: paintBackground,
	entries: {
		map: { x: 30, y: 182, dir: 'E' },
		booth: { x: 270, y: 176, dir: 'W' },
		shop: { x: 56, y: 170, dir: 'S', sound: 'shopDoor' },
		houses: { x: 290, y: 182, dir: 'W' }
	},
	objects: [
		{
			id: 'passersBy',
			name: 'Passers-by',
			...passers(walkers, 154),
			look: g => g.say('Brno, going about its business.'),
			interact: g => g.say('They\'re in a hurry. Everybody in Brno is, except Ted.')
		},
		sideExit('map', 'Brno', 'left'),
		{
			...sideExit('houses', 'Shadow\'s house', 'right', 'houses', 'street'),
			visible: g => g.flag('knowsShadow')
		},
		{
			id: 'shop',
			name: 'Shop',
			...area(front, 0.12, 0.265, 0, 0.5),
			walkTo: { x: 56, y: 166, dir: 'N' },
			look: g => g.say('A shop. Groceries, batteries and whatever came in this week.'),
			exit: { room: 'shop', entry: 'street' }
		},
		{
			id: 'pawnshop',
			name: 'Pawnshop window',
			...area(front, 0.32, 0.47, 0.16, 0.47),
			walkTo: { x: 124, y: 166, dir: 'N' },
			look: g => g.say('A pawnshop window. A pawnbroker behind it, and tear gas and a police badge on the shelf. Charming town.'),
			interact: pawnshop
		},
		{
			id: 'newsstand',
			name: 'Newsstand',
			x: 166,
			y: 100,
			width: 40,
			height: 56,
			walkTo: { x: 186, y: 166, dir: 'N' },
			look: g => g.say('A newsstand. Score, Excalibur and the daily papers.'),
			interact: buyPaper
		},
		{
			id: 'directory',
			name: 'Phone directory',
			x: 236,
			y: 120,
			width: 14,
			height: 18,
			walkTo: { x: 240, y: 168, dir: 'N' },
			look: g => g.say('The Brno phone directory, chained to a stand. Somebody has torn out the pizzerias.'),
			interact: lookUp
		},
		{
			...hotlineBooth(272),
			interact: phone
		},
		rain
	]
};

async function lookUp(g) {
	if (g.flag('readPirateBell') && !g.flag('knowsPirateNumber')) {
		await lookUpPirate(g);
		return;
	}

	if (!g.flag('kleinertDead')) {
		await g.say('Thousands of names. I don\'t know whom to look for.');
		return;
	}

	if (g.flag('knowsHaquel')) {
		await g.say('Haquel P. Tickwa. I have his address already.');
		return;
	}

	await g.say('"Tick... Tick..." Ticket? Tickle? Tickwa!');
	await g.say('Tickwa, Haquel P. Just one. A villa, by the look of the street.');
	g.setFlag('knowsHaquel');
}

function paintBackground(context, width, height) {
	gradient(context, 0, 0, width, streetFloor, ['#8a9ab8', '#a8b4c8', '#c0c8d0']);
	rect(context, 0, 146, width, streetFloor - 146, '#848484');
	paintOn(context, front, 0, 1, 0, 1, '#b8a890', '#a89880', 0.35);
	for (let along = 0.05; along < 0.95; along += 0.1)
		paintOn(context, front, along, along + 0.05, 0.66, 0.86, '#4a5a7a');

	//the shop with its awning and the pawnshop window
	paintOn(context, front, 0.12, 0.265, 0, 0.5, '#5a3a20');
	paintOn(context, front, 0.11, 0.275, 0.5, 0.58, '#3a6a3a');
	paintOn(context, front, 0.32, 0.47, 0.16, 0.47, '#3a4a5a');
	paintOn(context, front, 0.332, 0.458, 0.19, 0.44, '#6a7a8a');

	//the newsstand, the phone directory and the booth stand on the pavement
	rect(context, 166, 100, 40, 56, '#a04030');
	rect(context, 170, 106, 32, 20, '#e0d8c0');
	rect(context, 240, 130, 4, 26, '#3a3a3a');
	rect(context, 236, 120, 14, 12, '#d0b040');
	rect(context, 272, 90, 28, 66, '#c02020');
	rect(context, 276, 96, 20, 30, '#8ab0d0');
	paintPavement(context, width, height);
}
