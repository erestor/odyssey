import { dither, gradient, rect } from '../../engine/paint.js';
import { hotlineBooth, paintPavement, rain, sideExit, streetFloor, streetRoom } from '../brno.js';
import { buyPaper, lookUpPirate, pawnshop, phone } from '../pirate.js';

//the passers-by who cross the back of the pavement now and then: speed in pixels per millisecond, the time of one round and when it starts
const walkers = [
		{ speed: 0.03, period: 16000, offset: 0, dir: 1, coat: '#6a4a3a', hat: '#2a2a2a' },
		{ speed: 0.025, period: 23000, offset: 7000, dir: -1, coat: '#3a5a4a', hat: '#8a6a3a' },
		{ speed: 0.04, period: 31000, offset: 15000, dir: 1, coat: '#7a3a4a', hat: '#c8c0b0' }
	],
	crossing = 360;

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
			x: 0,
			y: 104,
			width: 320,
			height: 52,
			visible: g => walkers.some(walker => walkerX(walker, g.time) !== null),
			draw: (context, time) => {
				for (const walker of walkers) {
					const x = walkerX(walker, time);
					if (x !== null)
						paintPasserBy(context, x, walker, Math.floor(time / 200) % 2);
				}
			},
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
			x: 30,
			y: 90,
			width: 50,
			height: 66,
			walkTo: { x: 56, y: 166, dir: 'N' },
			look: g => g.say('A shop. Groceries, batteries and whatever came in this week.'),
			exit: { room: 'shop', entry: 'street' }
		},
		{
			id: 'pawnshop',
			name: 'Pawnshop window',
			x: 100,
			y: 96,
			width: 50,
			height: 40,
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

//where a passer-by is at the time, or null while he is off the screen between his rounds
function walkerX(walker, time) {
	const distance = (time + walker.offset) % walker.period * walker.speed;
	if (distance > crossing)
		return null;

	return Math.round(walker.dir > 0 ? distance - 20 : crossing - 20 - distance);
}

function paintPasserBy(context, x, walker, step) {
	rect(context, x + 1 + step, 138, 3, 16, '#2a2a34');
	rect(context, x + 5 - step, 138, 3, 16, '#2a2a34');
	rect(context, x, 116, 9, 24, walker.coat);
	rect(context, x + 2, 106, 6, 10, '#e0b090');
	rect(context, x + 1, 104, 8, 3, walker.hat);
}

function paintBackground(context, width, height) {
	gradient(context, 0, 0, width, 40, ['#8a9ab8', '#a8b4c8']);
	dither(context, 0, 30, width, streetFloor - 30, '#b8a890', '#a89880', 0.35);
	rect(context, 30, 90, 50, 66, '#5a3a20');
	rect(context, 30, 80, 50, 10, '#3a6a3a');
	rect(context, 100, 96, 50, 40, '#3a4a5a');
	rect(context, 104, 100, 42, 32, '#6a7a8a');
	rect(context, 166, 100, 40, 56, '#a04030');
	rect(context, 170, 106, 32, 20, '#e0d8c0');
	rect(context, 240, 130, 4, 26, '#3a3a3a');
	rect(context, 236, 120, 14, 12, '#d0b040');
	rect(context, 272, 90, 28, 66, '#c02020');
	rect(context, 276, 96, 20, 30, '#8ab0d0');
	paintPavement(context, width, height);
}
