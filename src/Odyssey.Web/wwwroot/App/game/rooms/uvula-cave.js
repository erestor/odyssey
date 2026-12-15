import { dither, ellipse, gradient, polygon, rect } from '../../engine/paint.js';
import { paintPavement, sideExit, streetFloor, streetRoom } from '../brno.js';

//Uvula comes out of the dark only the day after the gold is left in front of the cave
const isOut = g => g.flag('goldLeft') && (g.flag('days') || 0) > g.flag('goldDay');

//Uvula's cave under Vyšehrad: skulls, a sign asking for gold, and Uvula, a human head on a spider's body
export default {
	name: 'Uvula\'s cave',
	music: 'cave',
	...streetRoom,
	background: paintBackground,
	entries: {
		map: { x: 30, y: 182, dir: 'E' }
	},
	onEnter: async g => {
		if (!g.flag('uvulaWantsGold')) {
			await g.cutscene(async () => {
				await g.say('uvula', 'Gold. Or go.');
				await g.say('Hello? I\'m looking for Uvula. Of Score.');
				await g.say('uvula', 'You found him. Gold. Or go.');
			});
			g.setFlag('uvulaWantsGold');
			return;
		}

		if (!isOut(g) || g.flag('uvulaGreeted'))
			return;

		await g.cutscene(async () => {
			g.sound('purr');
			await g.narrate('On the pile of gold sits Uvula: a human head on the body of a spider. He is purring.');
			await g.say('uvula', [
				'Gold! Gold, gold, gold! It came in the night, like a dream!',
				'Ask me anything. Anything at all!',
				'Though... gold only glows. A real treasure needs something that sparkles.'
			]);
		});
		g.setFlag('uvulaGreeted');
		g.setFlag('uvulaWantsGem');
	},
	objects: [
		sideExit('map', 'Prague', 'left', 'pragueMap'),
		{
			id: 'cave',
			name: 'Cave',
			x: 120,
			y: 70,
			width: 80,
			height: 80,
			walkTo: { x: 160, y: 176, dir: 'N' },
			look: g => g.say('A cave under Vyšehrad. Something in there breathes. Slowly, like a miser.'),
			interact: g => isOut(g) ? g.dialog('uvula') : fromTheDark(g),
			useItem: {
				gold: leaveGold
			}
		},
		{
			id: 'stone',
			name: 'Flat stone',
			x: 130,
			y: 150,
			width: 60,
			height: 10,
			walkTo: { x: 160, y: 176, dir: 'N' },
			look: g => g.say(g.flag('goldLeft') ? 'My pile of gold. Well, his now.' : 'A flat stone in front of the cave, worn smooth. Things get left here.'),
			interact: g => g.say(g.flag('goldLeft') ? 'It\'s his now. I\'d rather keep my fingers.' : 'Nothing on it. Yet.'),
			useItem: {
				gold: leaveGold
			}
		},
		{
			id: 'pile',
			x: 0,
			y: 0,
			width: 0,
			height: 0,
			baseline: 158,
			visible: g => g.flag('goldLeft'),
			draw: context => {
				polygon(context, [126, 160, 146, 140, 174, 140, 194, 160], '#e0b030');
				rect(context, 150, 144, 14, 3, '#f8e070');
				rect(context, 168, 150, 10, 2, '#f8e070');
			}
		},
		{
			id: 'uvula',
			name: 'Uvula',
			x: 138,
			y: 104,
			width: 44,
			height: 40,
			baseline: 159,
			visible: isOut,
			draw: paintUvula,
			walkTo: { x: 160, y: 176, dir: 'N' },
			look: g => g.say('Uvula. A human head on a spider\'s body, on a pile of gold. He takes it for granted, so I try to as well.'),
			interact: g => g.dialog('uvula'),
			useItem: {
				diamond: giveDiamond
			}
		},
		{
			id: 'tray',
			name: 'Ice cube tray of jewels',
			x: 206,
			y: 150,
			width: 20,
			height: 8,
			baseline: 159,
			visible: g => isOut(g) && !g.flag('gaveDiamond'),
			draw: context => {
				rect(context, 206, 152, 20, 6, '#80c0e0');
				for (const [x, color] of [[208, '#e02040'], [212, '#20c040'], [216, '#4060e0'], [220, '#e0e040']])
					rect(context, x, 153, 3, 3, color);
			},
			walkTo: { x: 210, y: 176, dir: 'N' },
			look: g => g.say('An ice cube tray, one jewel in each compartment. Uvula\'s treasury, sorted.'),
			interact: g => g.say('uvula', 'My treasury! Hands off!')
		},
		{
			id: 'chest',
			name: 'Treasure chest',
			x: 204,
			y: 140,
			width: 24,
			height: 18,
			baseline: 159,
			visible: g => g.flag('gaveDiamond'),
			draw: context => {
				rect(context, 204, 144, 24, 14, '#6a3a1a');
				rect(context, 204, 140, 24, 5, '#8a4a2a');
				rect(context, 214, 146, 4, 4, '#e0c040');
			},
			walkTo: { x: 210, y: 176, dir: 'N' },
			look: g => g.say('A proper treasure chest, with velvet and a lock. The diamond is on top.')
		},
		{
			id: 'sign',
			name: 'Sign',
			x: 226,
			y: 96,
			width: 40,
			height: 20,
			look: g => g.say('A sign: "GIVE GOLD." Below it, in smaller letters: "Or go."')
		},
		{
			id: 'skulls',
			name: 'Skulls',
			x: 40,
			y: 136,
			width: 56,
			height: 18,
			look: g => g.say('Skulls. Visitors who came without gold, I suppose. Or plastic. I hope plastic.')
		}
	]
};

async function fromTheDark(g) {
	await g.say('uvula', g.flag('goldLeft') ? 'Tomorrow. I\'m counting.' : 'Gold. Or go.');
}

async function leaveGold(g) {
	g.sound('gold');
	g.take('gold');
	g.setFlag('goldLeft');
	g.setFlag('goldDay', g.flag('days') || 0);
	await g.narrate('Marinel leaves the pile of gold on the flat stone in front of the cave.');
	await g.say('uvula', '...Gold. Leave it. Go. Come back tomorrow. I count slowly.');
}

//the diamond goes into a proper chest, and the ice cube tray is worthless to Uvula after that
async function giveDiamond(g) {
	g.sound('sparkle');
	g.take('diamond');
	g.setFlag('gaveDiamond');
	await g.say('uvula', [
		'A diamond! It sparkles! It SPARKLES!',
		'This needs a proper chest. Velvet. A lock.'
	]);
	g.sound('gold');
	await g.narrate('Uvula moves his treasure, jewel by jewel, from the ice cube tray into a chest.');
	await g.say('uvula', 'The tray? Worthless now. Take it. And bring me another diamond some time.');
	g.give('iceTray');
}

//Uvula speaks this when asked where Olda lives
export async function uvulaThinks(g) {
	await g.narrate('Uvula thinks hard, counting on eight legs.');
	await g.say('uvula', [
		'Olda? No idea. He moved, and he sent no gold to say where.',
		'The two at the very top might know. Ice, the editor-in-chief, and Andrew.',
		'Ice lives in the ugliest block in Jižní Město, by Háje. Ugly on purpose. Andrew... ask somebody who isn\'t me.'
	]);
	g.setFlag('uvulaDone');
}

//the hint about the other editor of the pair, useful at any time; once Vlada has eaten it is just a joke
export async function uvulaOnVlada(g) {
	if (g.flag('vladaDone')) {
		await g.say('uvula', 'Vlada fed you? Then you\'ve seen him eat. In silence, like a parade. Brr.');
		return;
	}

	await g.say('uvula', [
		'Vlada? A soldier, and a miser. Eats like a soldier, drinks like an American one.',
		'And he notices everything.'
	]);
}

function paintUvula(context, time) {
	const step = Math.floor(time / 300) % 2;
	for (let leg = 0; leg < 4; leg++) {
		const y = 128 + leg * 4;
		rect(context, 140 - leg * 2, y + (leg + step) % 2, 14, 2, '#7a6a5a');
		rect(context, 166 + leg * 2, y + (leg + step + 1) % 2, 14, 2, '#7a6a5a');
	}

	ellipse(context, 160, 132, 14, 10, '#6a5040');
	ellipse(context, 160, 116, 7, 8, '#d8b090');
	rect(context, 153, 108, 14, 4, '#5a4a3a');
	rect(context, 156, 115, 2, 2, '#1a1a1a');
	rect(context, 162, 115, 2, 2, '#1a1a1a');
}

function paintBackground(context, width, height) {
	gradient(context, 0, 0, width, 60, ['#7a8aa0', '#a0a8b8']);
	dither(context, 0, 30, width, streetFloor - 30, '#6a6a5a', '#5a5a4a', 0.35);

	//the rock of Vyšehrad, the cave mouth, the sign on a post and the skulls
	ellipse(context, 160, 110, 50, 44, '#0a0a08');
	rect(context, 110, 110, 100, 46, '#0a0a08');
	rect(context, 244, 116, 3, 40, '#5a3a1a');
	rect(context, 226, 96, 40, 20, '#c8b890');
	rect(context, 230, 102, 32, 3, '#8a2a1a');
	rect(context, 234, 108, 24, 2, '#8a2a1a');
	for (let x = 44; x < 96; x += 12) {
		ellipse(context, x, 146, 5, 5, '#e8e0c8');
		rect(context, x - 3, 145, 2, 2, '#2a2a2a');
		rect(context, x + 1, 145, 2, 2, '#2a2a2a');
	}

	rect(context, 130, 152, 60, 6, '#8a8a7a');
	paintPavement(context, width, height);
}
