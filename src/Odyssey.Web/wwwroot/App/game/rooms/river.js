import { ellipse, gradient, polygon, rect } from '../../engine/paint.js';
import { groundRoom, jungleExit, paintGround } from '../brazil.js';

//the river: a terrorist on his day off fishes with a rod and a submachine gun. With the coin "for a beer" he leaves the rod
//and Marinel follows him to the camp. The rod catches a small fish, then a magazine with a piranha attached.
const gone = g => g.flag('fishermanGone');

export default {
	name: 'River',
	music: 'jungle',
	...groundRoom,
	background: paintBackground,
	entries: {
		map: { x: 30, y: 182, dir: 'E' }
	},
	onEnter: g => {
		g.actor('fisherman').visible = !gone(g);
	},
	objects: [
		jungleExit('map', 'Jungle', 'left'),
		{
			id: 'follow',
			name: 'Path after the fisherman',
			polygon: [306, 156, 320, 156, 320, 199, 306, 199],
			visible: g => gone(g),
			walkTo: { x: 310, y: 182, dir: 'E' },
			look: g => g.say('The fisherman went this way.'),
			interact: follow
		},
		{
			id: 'water',
			name: 'River',
			polygon: [0, 70, 320, 30, 320, 108, 0, 148],
			walkTo: { x: 160, y: 164, dir: 'N' },
			look: g => g.say('A brown river. Things move in it.'),
			interact: g => g.say('I\'m not going in. Something down there has teeth.'),
			useItem: {
				rod: fish
			}
		},
		{
			id: 'bank',
			name: 'Bank',
			polygon: [0, 148, 320, 108, 320, 118, 0, 156],
			look: g => g.say('A steep bank. One step too many and I would be fishing from the inside.')
		},
		{
			id: 'rod',
			name: 'Rod',
			x: 220,
			y: 150,
			width: 30,
			height: 12,
			item: 'rod',
			visible: gone,
			draw: context => rect(context, 220, 158, 30, 2, '#8a6a3a'),
			walkTo: { x: 214, y: 172, dir: 'E' },
			look: g => g.say('The fisherman\'s rod. He won\'t need it. There are no fish here anyway.')
		}
	]
};

//the coin "for a beer" sends the fisherman away, once he doubts there are fish here at all
export async function leaveForBeer(g) {
	const fisherman = g.actor('fisherman');
	g.sound('coins');
	g.take('coin');
	await g.say('fisherman', 'A beer. Yes. Keep the rod, there are no fish here anyway.');
	await g.walk(330, 176, 'fisherman');
	fisherman.visible = false;
	g.setFlag('fishermanGone');
	await g.say('He\'s heading into the jungle, gun and all. I should follow him.');
}

//Marinel asks about his work in spite of the warning: the fisherman shoots, Marinel ends in the river, and the fish bite at last
export async function fishermanShoots(g) {
	await g.cutscene(async () => {
		g.actor('fisherman').face(g.player);
		await g.say('fisherman', 'Dundy. So. And it was such a nice day off.');
		await g.say('I meant... lovely weather for the time of year.');
		g.sound('shots');
		g.player.visible = false;
		await g.narrate('A short burst. A long splash.');
		g.face('N', 'fisherman');
		g.sound('piranha');
		await g.say('fisherman', 'Oh. Now they bite.');
		await g.gameOver('Marinel Smith was the best bait of the season. There are fish in the river after all.');
	});
}

async function follow(g) {
	if (!g.flag('knowsCamp')) {
		await g.cutscene(() => g.narrate('Marinel follows the fisherman through the jungle. He goes straight to the terrorists.'));
		g.setFlag('knowsCamp');
	}

	await g.goTo('camp', 'map');
}

async function fish(g) {
	if (!g.flag('caughtFish')) {
		g.sound('castRod');
		await g.narrate('Marinel casts. Something bites at once.');
		await g.say('A small fish. No fish here, he said.');
		g.give('fish');
		g.setFlag('caughtFish');
		return;
	}

	if (g.flag('caughtMagazine')) {
		await g.say('There\'s nothing else down there that I want.');
		return;
	}

	await g.cutscene(async () => {
		g.sound('castRod');
		await g.narrate('Marinel casts again. Something heavy...');
		await g.say('An ammunition magazine! Somebody\'s day off went badly.');
		g.sound('piranha');
		await g.narrate('A piranha surfaces with the magazine and snaps at his hand. Marinel bites it first.');
		await g.narrate('The piranha goes belly up from the shock.');
		await g.say('Never start what you can\'t finish.');
	});
	g.give('magazine');
	g.setFlag('caughtMagazine');
}

function paintBackground(context, width, height) {
	//seen from the high bank: the river crosses the screen at a slant, the path leaves along it to the right
	gradient(context, 0, 0, width, 70, ['#70a8d8', '#a0c8e0', '#d0e0c0']);
	polygon(context, [0, 44, 320, 4, 320, 30, 0, 70], '#2a6a2a', '#3a8a3a', 0.4);
	for (let x = -10; x < width; x += 26)
		ellipse(context, x + 13, 48 - x / 8, 18, 14, '#2a6a2a', '#3a8a3a', 0.4);

	polygon(context, [0, 70, 320, 30, 320, 108, 0, 148], '#5a5a3a', '#4a6a5a', 0.4);
	for (let x = 12; x < width; x += 38)
		rect(context, x, 112 - Math.round(x / 8) - x % 3 * 9, 14, 1, '#7a9a8a');

	polygon(context, [0, 148, 320, 108, 320, 118, 0, 156], '#7a5a3a');
	polygon(context, [0, 156, 320, 118, 320, 156], '#a8885a', '#987848', 0.4);
	paintGround(context, width, height);
	polygon(context, [230, 176, 320, 168, 320, 184, 230, 186], '#b89868');
}
