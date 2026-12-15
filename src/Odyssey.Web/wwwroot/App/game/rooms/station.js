import { polygon, rect } from '../../engine/paint.js';
import { groundFloor, groundRoom, jungleExit, paintClearing, paintGround } from '../brazil.js';
import { paintOn, plane } from '../view.js';

//the shed is seen at three quarters: its near corner, a wall to either side
const front = plane(248, groundFloor, 80, 196, 148, 62),
	side = plane(248, groundFloor, 80, 316, 150, 64);

//the research station: a botanist who talks only about the rare wood, a weapons engineer bored in botany and an absent-minded professor
//who decides everything after long deliberation, and wrongly. The rare wood buys the bullet launcher.
export default {
	name: 'Research station',
	music: 'jungle',
	...groundRoom,
	background: paintBackground,
	entries: {
		map: { x: 30, y: 182, dir: 'E' }
	},
	objects: [
		jungleExit('map', 'Jungle', 'left'),
		{
			id: 'instruments',
			name: 'Instruments',
			x: 40,
			y: 120,
			width: 60,
			height: 36,
			look: g => g.say('Microscopes, scales, a barometer and a very large magnifying glass. All of it for wood.'),
			interact: g => g.say('The botanist would have my hands. Possibly as a sample.')
		},
		{
			id: 'shed',
			name: 'Shed',
			x: 200,
			y: 80,
			width: 110,
			height: 76,
			look: g => g.say('The shed they live in. The research station is mostly the sign.')
		}
	]
};

//the ordinary wood is the wrong wood, after long deliberation; Marinel promises whatever they ask for, if they build him a weapon
export async function showOrdinaryWood(g) {
	await g.say('professor', 'Wood! Let us deliberate.');
	await g.narrate('The professor deliberates. At length.');
	await g.say('professor', 'It is the wrong wood.');
	g.take('ordinaryWood');
	await promiseWeapon(g);
}

async function promiseWeapon(g) {
	if (g.flag('weaponDeal'))
		return;

	await g.say('I\'ll bring you the right one. Whatever you ask for. If you build me a weapon.');
	await g.say('engineer', 'A weapon? Finally, somebody needs me!');
	await g.say('professor', 'After due deliberation... agreed.');
	g.setFlag('weaponDeal');
}

export async function giveRareWood(g) {
	await promiseWeapon(g);
	g.take('rareWood');
	await g.say('botanist', 'The rare wood! Look at the grain! Look at the rings!');
	await g.say('engineer', 'And here is your weapon. A bullet launcher. It throws the bullets rather than firing them. Much safer for a botanical station.');
	await g.say('engineer', 'There is a knife built in, like a bayonet. In case of a very stubborn plant.');
	g.give('launcher');
}

function paintBackground(context, width, height) {
	paintClearing(context, width, 100);
	paintGround(context, width, height);
	paintOn(context, front, 0, 1, 0, 1, '#b8b8b0', '#a8a8a0', 0.3);
	paintOn(context, side, 0, 1, 0, 1, '#c8c8c0', '#b8b8b0', 0.3);
	polygon(context, [...front(1, 1), ...front(0, 1.06), ...side(1, 1), ...side(1, 1.1), ...front(0, 1.16), ...front(1, 1.1)], '#5a5a5a');
	paintOn(context, front, 0.3, 0.66, 0, 0.56, '#3a3a3a');
	paintOn(context, side, 0.16, 0.84, 0.62, 0.8, '#f0f0e8');
	paintOn(context, side, 0.3, 0.6, 0.2, 0.46, '#4a6a8a');

	//the instruments on their table in the clearing
	polygon(context, [38, 134, 100, 134, 104, 140, 34, 140], '#6a4a2a');
	rect(context, 40, 140, 3, 14, '#5a3a1a');
	rect(context, 96, 140, 3, 14, '#5a3a1a');
	rect(context, 48, 118, 6, 16, '#3a3a4a');
	rect(context, 70, 122, 12, 12, '#c0c0c0');
}
