import { dither, ellipse, fade, finish, glow, gradient, polygon, rect, speckle, track } from '../../engine/paint.js';
import { sideExit, streetFloor, streetRoom } from '../brno.js';
import { smallLettering } from '../view.js';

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
			id: 'life',
			baseline: 2,
			draw: paintLife
		},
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
	const step = Math.floor(time / 300) % 2,
		blink = time % 3700 < 140;

	for (let leg = 0; leg < 4; leg++) {
		for (const side of [-1, 1]) {
			const lift = (leg + step + (side > 0 ? 1 : 0)) % 2;
			track(context, [[160 + side * 10, 130 + leg * 2], [160 + side * (22 + leg * 3), 120 + leg * 4 - lift],
				[160 + side * (28 + leg * 4), 138 + leg * 5 - lift]], '#5a4a3a', 2);
		}
	}

	ellipse(context, 160, 134, 15, 11, '#6a5040');
	ellipse(context, 160, 137, 11, 7, '#5a4030');
	ellipse(context, 156, 129, 5, 3, '#8a6a50');
	rect(context, 157, 135, 6, 1, '#e0b030');
	rect(context, 159, 133, 2, 5, '#e0b030');
	ellipse(context, 160, 116, 7, 8, '#d8b090');
	rect(context, 153, 108, 14, 4, '#5a4a3a');
	rect(context, 152, 110, 2, 6, '#5a4a3a');
	rect(context, 166, 110, 2, 6, '#5a4a3a');
	rect(context, 155, 113, 4, 1, '#3a2a1a');
	rect(context, 161, 113, 4, 1, '#3a2a1a');
	if (!blink) {
		rect(context, 156, 115, 2, 2, '#1a1a1a');
		rect(context, 162, 115, 2, 2, '#1a1a1a');
	}

	rect(context, 159, 117, 2, 3, '#c09878');
	rect(context, 157, 121, 6, 1, '#7a3a2a');
}

function paintBackground(context, width, height) {
	gradient(context, 0, 0, width, 60, ['#5a6a90', '#9a90a0', '#d8b090']);
	paintFortress(context);
	dither(context, 0, 30, width, streetFloor - 30, '#6a6a5a', '#5a5a4a', 0.35);
	paintRock(context, width);
	paintMouth(context);
	paintSign(context);
	paintSkulls(context);
	paintGround(context, width, height);
	finish(context, width, height, { light: '#f8d8a0', shade: '#14141c', tone: 0.2, vignette: 0.5, colors: 192 });
}

//Vyšehrad on top of its rock: the walls, the trees and the two spires of the basilica against the evening
function paintFortress(context) {
	rect(context, 0, 24, 320, 8, '#4a4a48');
	for (let x = 0; x < 320; x += 8)
		rect(context, x, 22, 4, 2, '#4a4a48');

	for (const x of [58, 72]) {
		rect(context, x, 6, 6, 20, '#3a3a40');
		polygon(context, [x - 1, 7, x + 3, -6, x + 7, 7], '#2a2a30');
	}

	rect(context, 54, 16, 28, 10, '#3a3a40');
	for (const [x, wide] of [[120, 16], [150, 22], [200, 14], [250, 20], [290, 16]])
		ellipse(context, x, 22, wide, 7, '#2a3a2a');
}

//the rock: layers and cracks, moss, ivy over the mouth and roots hanging into it
function paintRock(context, width) {
	for (const [y, bend] of [[44, 4], [62, -3], [84, 5], [106, -4], [128, 3]])
		track(context, [[0, y], [80, y + bend], [200, y - bend], [width, y + bend]], fade('#2a2a20', 0.35), 1);

	for (const points of [[[30, 34], [40, 60], [34, 90]], [[280, 40], [270, 70], [284, 110], [276, 140]], [[96, 60], [104, 84]], [[226, 50], [218, 76]]])
		track(context, points, '#3a3a30', 1);

	speckle(context, 0, 32, width, 124, '#7a7a68', 200, 101);
	speckle(context, 0, 32, width, 124, '#4a4a3c', 200, 102);
	speckle(context, 0, 130, width, 26, '#4a6a34', 80, 103);
	polygon(context, [0, 32, 60, 32, 24, 150, 0, 156], fade('#14141c', 0.25));
	polygon(context, [320, 32, 270, 32, 300, 150, 320, 156], fade('#f8d8a0', 0.1));
}

//the mouth: a rim worn pale, teeth of stone, a cobweb in the corner, and nothing at all inside
function paintMouth(context) {
	ellipse(context, 160, 110, 54, 48, '#4a4a3c');
	rect(context, 106, 110, 108, 46, '#4a4a3c');
	ellipse(context, 160, 110, 50, 44, '#0a0a08');
	rect(context, 110, 110, 100, 46, '#0a0a08');
	ellipse(context, 160, 150, 44, 10, '#1a1814');
	for (let x = 120; x <= 200; x += 10) {
		const y = Math.round(110 - 44 * Math.sqrt(1 - ((x - 160) / 50) ** 2));
		polygon(context, [x - 4, y - 1, x + 4, y - 1, x + (x % 20 ? 1 : -1), y + 8 + x % 7], '#5a5a4a');
	}

	for (const [x, long] of [[136, 14], [152, 22], [171, 16], [186, 10]])
		track(context, [[x, 64 + Math.abs(x - 160) / 4], [x + 2, 70 + long], [x - 1, 76 + long]], '#4a3a2a', 1);

	speckle(context, 110, 58, 100, 14, '#3a6a2a', 90, 104);
	speckle(context, 104, 66, 20, 30, '#3a6a2a', 30, 105);
	for (const [x, y] of [[112, 124], [124, 136], [134, 118]])
		track(context, [[112, 100], [x, y + 4]], fade('#e8e8e8', 0.35), 1);

	track(context, [[112, 112], [120, 116], [124, 108]], fade('#e8e8e8', 0.35), 1);
	track(context, [[112, 124], [124, 126], [130, 114]], fade('#e8e8e8', 0.35), 1);
	polygon(context, [128, 152, 192, 152, 198, 158, 122, 158], '#9a9a88');
	rect(context, 122, 158, 76, 2, '#6a6a5a');
	track(context, [[140, 154], [156, 155], [170, 153]], '#7a7a6a', 1);
	speckle(context, 124, 152, 20, 6, '#4a6a34', 14, 106);
	ellipse(context, 176, 155, 6, 2, fade('#e0b030', 0.3));
}

//the sign on its crooked post
function paintSign(context) {
	track(context, [[246, 156], [244, 116]], '#5a3a1a', 3);
	rect(context, 226, 96, 40, 20, '#c8b890');
	rect(context, 226, 96, 40, 1, '#e8d8b0');
	rect(context, 226, 114, 40, 2, '#8a7a5a');
	rect(context, 226, 102, 40, 1, fade('#8a7a5a', 0.5));
	rect(context, 226, 109, 40, 1, fade('#8a7a5a', 0.5));
	smallLettering(context, 'GIVE GOLD', 229, 99, '#8a2a1a');
	smallLettering(context, 'OR GO', 237, 108, '#8a2a1a');
	rect(context, 228, 98, 1, 1, '#3a3a3a');
	rect(context, 263, 98, 1, 1, '#3a3a3a');
}

//the visitors who came without gold: skulls with their jaws, bones, a soldier's helmet and a candle end
function paintSkulls(context) {
	track(context, [[38, 152], [58, 147]], '#d8d0b8', 2);
	track(context, [[40, 147], [56, 153]], '#d8d0b8', 2);
	track(context, [[78, 154], [98, 151]], '#d8d0b8', 2);
	for (let x = 44; x < 96; x += 12) {
		ellipse(context, x, 146, 5, 5, '#e8e0c8');
		ellipse(context, x + 1, 147, 4, 4, '#d0c8b0');
		rect(context, x - 3, 150, 6, 3, '#d8d0b8');
		rect(context, x - 3, 145, 2, 2, '#2a2a2a');
		rect(context, x + 1, 145, 2, 2, '#2a2a2a');
		rect(context, x - 1, 148, 1, 2, '#2a2a2a');
		for (let tooth = -2; tooth < 3; tooth += 2)
			rect(context, x + tooth, 152, 1, 1, '#2a2a2a');
	}

	ellipse(context, 68, 143, 7, 4, '#4a5a3a');
	rect(context, 61, 143, 14, 2, '#3a4a2a');
	track(context, [[90, 141], [93, 144]], '#2a2a2a', 1);
	rect(context, 43, 137, 3, 5, '#f0ece0');
}

//bare earth trodden to the stone, with weeds, pebbles and a coin somebody dropped
function paintGround(context, width, height) {
	gradient(context, 0, streetFloor, width, height - streetFloor, ['#6a5a44', '#5a4a38', '#4a3c2e']);
	speckle(context, 0, streetFloor, width, height - streetFloor, '#8a7a60', 260, 107);
	speckle(context, 0, streetFloor, width, height - streetFloor, '#3a2e22', 260, 108);
	polygon(context, [124, 160, 196, 160, 230, height, 90, height], fade('#9a8a6a', 0.25));
	for (const [x, y] of [[20, 164], [70, 180], [104, 160], [236, 166], [280, 186], [300, 162], [44, 194]]) {
		track(context, [[x, y], [x - 3, y - 6]], '#4a6a34', 1);
		track(context, [[x, y], [x + 1, y - 8]], '#5a7a3a', 1);
		track(context, [[x, y], [x + 4, y - 5]], '#4a6a34', 1);
	}

	for (const [x, y] of [[60, 170], [130, 190], [220, 182], [260, 172]])
		ellipse(context, x, y, 3, 1, '#8a8a7a');

	ellipse(context, 204, 172, 2, 1, '#e0b030');
}

//a bat crosses the evening, a crow nods on the sign, water drips in the mouth, the candle burns,
//and while Uvula stays inside two eyes open in the dark
function paintLife(context, time, g) {
	const flight = time % 11000,
		nod = time % 2900 < 300 ? 1 : 0,
		drop = time % 2700,
		flame = Math.floor(time / 140) % 2;

	if (flight < 5000) {
		const x = Math.round(340 - flight / 14),
			y = Math.round(16 + Math.sin(flight / 300) * 6),
			flap = Math.floor(flight / 110) % 2 ? -2 : 1;

		rect(context, x, y, 2, 2, '#1a1a20');
		track(context, [[x - 4, y + flap], [x, y], [x + 5, y + flap]], '#1a1a20', 1);
	}

	rect(context, 250, 90 + nod, 7, 4, '#1a1a1a');
	rect(context, 255, 88 + nod * 2, 3, 3, '#1a1a1a');
	rect(context, 258, 89 + nod * 2, 2, 1, '#6a6a6a');
	rect(context, 247, 92, 4, 2, '#1a1a1a');
	rect(context, 253, 94, 1, 2, '#3a3a3a');
	if (drop < 800)
		rect(context, 150, Math.round(76 + (drop / 800) ** 2 * 74), 1, 2, '#8aa8c0');

	rect(context, 44, 134 - flame, 1, 3 + flame, '#f8c040');
	glow(context, 44, 135, 8, 7, '#f8c040', 0.35);
	if (g.flag('goldLeft'))
		rect(context, 140 + Math.floor(time / 500) * 17 % 40, 144 + Math.floor(time / 500) * 5 % 12, 1, 1, '#fff8c0');

	if (!isOut(g) && time % 4100 > 200) {
		rect(context, 152, 118, 3, 2, '#e8d040');
		rect(context, 165, 118, 3, 2, '#e8d040');
		rect(context, 153, 118, 1, 2, '#1a1a1a');
		rect(context, 166, 118, 1, 2, '#1a1a1a');
	}
}
