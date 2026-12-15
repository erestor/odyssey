import { dither, rect } from '../../engine/paint.js';
import { groundRoom, jungleExit, paintGround, paintJungle } from '../brazil.js';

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
	paintJungle(context, width);
	paintGround(context, width, height);
	dither(context, 200, 80, 110, 76, '#c8c8c0', '#b8b8b0', 0.3);
	rect(context, 196, 76, 118, 6, '#5a5a5a');
	rect(context, 240, 120, 20, 36, '#3a3a3a');
	rect(context, 214, 96, 50, 10, '#f0f0e8');
	rect(context, 40, 134, 60, 4, '#6a4a2a');
	rect(context, 48, 118, 6, 16, '#3a3a4a');
	rect(context, 70, 122, 12, 12, '#c0c0c0');
}
