import { blend, ellipse, fade, finish, glow, polygon, rect, speckle, track } from '../../engine/paint.js';
import { moment } from '../moments.js';
import { paintPerson } from '../people.js';
import { paintInFront, paintShaded, paintShadows, smallLettering } from '../view.js';

//Uvula comes out of the dark only the day after the gold is left in front of the cave
const isOut = g => g.flag('goldLeft') && (g.flag('days') || 0) > g.flag('goldDay');

//The cave is seen from the path that climbs to it between two boulders: the rock runs away to the left, where the evening sky is open
//over Vyšehrad, and leans over the camera at the top right. The shapes of the rock are flat coordinate lists.
const candle = [104, 110], //the flame on the skulls
	stone = [198, 135], //the middle of the near edge of the flat stone; the gold, Uvula and his treasury are placed by it
	eyes = [204, 97],
	sign = [251, 82], //the corner of its board
	rockTop = [0, 72, 60, 54, 120, 34, 165, 14, 190, 0],
	rockFoot = [320, 142, 290, 136, 253, 130, 150, 130, 100, 124, 60, 120, 0, 118],
	mouth = [150, 130, 151, 108, 156, 86, 166, 66, 182, 52, 202, 46, 222, 50, 238, 62, 248, 82, 252, 106, 253, 130],
	overhang = [186, 0, 196, 12, 214, 20, 236, 18, 256, 26, 276, 24, 294, 34, 306, 54, 304, 82, 309, 110, 315, 134, 320, 140, 320, 0],
	//the boulders nearest to the camera: the outline, then the face that looks up at the sky and the one turned to the candle
	boulders = [
		{
			outline: [0, 146, 14, 138, 34, 136, 52, 144, 64, 160, 70, 182, 66, 199, 0, 199],
			top: [0, 146, 14, 138, 34, 136, 52, 144, 40, 153, 16, 152, 0, 157],
			lit: [52, 144, 64, 160, 70, 182, 66, 199, 32, 199, 45, 176, 40, 153],
			cracks: [[[16, 152], [22, 170], [18, 186]], [[45, 176], [54, 180]], [[30, 137], [34, 146], [40, 153]]]
		},
		{
			outline: [320, 150, 300, 146, 274, 150, 252, 162, 240, 180, 236, 199, 320, 199],
			top: [320, 150, 300, 146, 274, 150, 252, 162, 268, 167, 296, 161, 320, 162],
			lit: [252, 162, 240, 180, 236, 199, 262, 199, 271, 181, 268, 167],
			cracks: [[[296, 161], [290, 178], [298, 199]], [[271, 181], [282, 186]], [[284, 148], [288, 156], [296, 161]]]
		}
	],
	//what stands by the flat stone is painted where it stood in front of the old cave, and moved
	moved = (context, right, down, paint) => {
		context.save();
		context.translate(right, down);
		paint();
		context.restore();
	};

//Uvula's treasure on the move: he drags the chest in, puts the jewels into it one by one and the diamond on top, and shuts it
const jewels = ['#e02040', '#20c040', '#4060e0', '#e0e040'],
	slideTime = 900,
	jewelTime = 620,
	shutsAt = slideTime + jewelTime * (jewels.length + 1) + 200,
	moveTime = shutsAt + 700;

//when he began, and in which game, as another one may be loaded meanwhile; only the picture depends on them, so they are not saved
let movedAt = -Infinity,
	movedIn = null;

const countTime = 400, //for each of his legs
	counting = moment(),
	moving = g => movedIn === g.state && !g.flag('gaveDiamond');

//Uvula's cave under Vyšehrad: skulls, a sign asking for gold, and Uvula, a human head on a spider's body
export default {
	name: 'rooms.uvulaCave',
	music: 'cave',
	background: paintBackground,
	walkArea: [74, 198, 76, 180, 96, 163, 126, 150, 148, 141, 152, 134, 163, 134, 163, 141, 268, 141, 270, 146, 250, 154, 228, 168,
		224, 198],
	scaling: { top: 134, topScale: 1, bottom: 198, bottomScale: 1.45 },
	entries: {
		map: { x: 140, y: 188, dir: 'N' }
	},
	onEnter: async g => {
		if (!g.flag('uvulaWantsGold')) {
			await g.cutscene(async () => {
				await g.say('uvula', 'uvulaCave.goldOrGo'); //Gold. Or go.
				await g.say('uvulaCave.helloImLookingForUvula'); //Hello? I'm looking for Uvula. Of Score.
				await g.say('uvula', 'uvulaCave.youFoundHimGold'); //You found him. Gold. Or go.
			});
			g.setFlag('uvulaWantsGold');
			return;
		}

		if (!isOut(g) || g.flag('uvulaGreeted'))
			return;

		await g.cutscene(async () => {
			g.sound('purr');
			await g.narrate('uvulaCave.onPileOfGoldSits'); //On the pile of gold sits Uvula: a human head on the body of a spider. He is purring.
			await g.say('uvula', [
				'uvulaCave.goldGoldGoldGold', //Gold! Gold, gold, gold! It came in the night, like a dream!
				'uvulaCave.askMeAnythingAnything', //Ask me anything. Anything at all!
				'uvulaCave.thoughGoldOnlyGlowsReal' //Though... gold only glows. A real treasure needs something that sparkles.
			]);
		});
		g.setFlag('uvulaGreeted');
		g.setFlag('uvulaWantsGem');
	},
	objects: [
		{
			id: 'map',
			name: 'uvulaCave.map',
			side: 'bottom',
			polygon: [72, 190, 226, 190, 226, 199, 72, 199],
			walkTo: { x: 140, y: 195, dir: 'S' },
			exit: { room: 'pragueMap' }
		},
		{
			id: 'life',
			baseline: 2,
			draw: paintLife
		},
		{
			id: 'cave',
			name: 'uvulaCave.cave',
			x: 152,
			y: 48,
			width: 100,
			height: 80,
			walkTo: { x: stone[0], y: 144, dir: 'N' },
			look: g => g.say('uvulaCave.caveUnderVysehradSomething'), //A cave under Vyšehrad. Something in there breathes. Slowly, like a miser.
			interact: g => isOut(g) ? g.dialog('uvula') : fromTheDark(g),
			useItem: {
				gold: leaveGold
			}
		},
		{
			id: 'stone',
			name: 'uvulaCave.stone',
			x: stone[0] - 35,
			y: stone[1] - 9,
			width: 70,
			height: 13,
			walkTo: { x: stone[0], y: 144, dir: 'N' },
			look: g => g.say(g.flag('goldLeft') ? 'uvulaCave.myPileOfGoldWell' : 'uvulaCave.flatStoneInFront'), //My pile of gold. Well, his now. | A flat stone in front of the cave, worn smooth. Things get left here.
			interact: g => g.say(g.flag('goldLeft') ? 'uvulaCave.itsHisNowIdRather' : 'uvulaCave.nothingOnItYet'), //It's his now. I'd rather keep my fingers. | Nothing on it. Yet.
			useItem: {
				gold: leaveGold
			}
		},
		{
			id: 'pile',
			baseline: stone[1] + 2,
			visible: g => g.flag('goldLeft'),
			draw: context => moved(context, stone[0] - 160, stone[1] - 160, () => {
				polygon(context, [126, 160, 146, 140, 174, 140, 194, 160], '#a8782a');
				polygon(context, [134, 152, 148, 141, 172, 141, 186, 152], '#d0a038');
				rect(context, 150, 144, 14, 3, '#f8e070');
				rect(context, 168, 150, 10, 2, '#f8e070');
			})
		},
		{
			id: 'uvula',
			name: 'uvulaCave.uvula',
			x: stone[0] - 22,
			y: stone[1] - 56,
			width: 44,
			height: 40,
			baseline: stone[1] + 3,
			visible: isOut,
			draw: (context, time, g) => moved(context, stone[0] - 160, stone[1] - 160,
				() => paintUvula(context, time, counting.since(g) < 0 ? -1 : Math.floor(counting.since(g) / countTime))),
			walkTo: { x: stone[0], y: 144, dir: 'N' },
			look: g => g.say('uvulaCave.uvulaHumanHeadOnSpiders'), //Uvula. A human head on a spider's body, on a pile of gold. He takes it for granted, so I try to as well.
			interact: g => g.dialog('uvula'),
			useItem: {
				diamond: giveDiamond
			}
		},
		{
			id: 'tray',
			name: 'uvulaCave.tray',
			x: stone[0] + 40,
			y: stone[1] - 4,
			width: 20,
			height: 8,
			baseline: stone[1] + 3,
			visible: g => isOut(g) && !g.flag('gaveDiamond') && !moving(g),
			draw: context => moved(context, stone[0] - 166, stone[1] - 154, () => paintTray(context)),
			walkTo: { x: stone[0] + 50, y: 144, dir: 'N' },
			look: g => g.say('uvulaCave.iceCubeTrayOneJewel'), //An ice cube tray, one jewel in each compartment. Uvula's treasury, sorted.
			interact: g => g.say('uvula', 'uvulaCave.myTreasuryHandsOff') //My treasury! Hands off!
		},
		{
			id: 'chest',
			name: 'uvulaCave.chest',
			x: stone[0] + 38,
			y: stone[1] - 15,
			width: 24,
			height: 18,
			baseline: stone[1] + 3,
			visible: g => g.flag('gaveDiamond'),
			draw: context => moved(context, stone[0] - 166, stone[1] - 155, () => paintChest(context)),
			walkTo: { x: stone[0] + 50, y: 144, dir: 'N' },
			look: g => g.say('uvulaCave.properTreasureChestWithVelvet') //A proper treasure chest, with velvet and a lock. The diamond is on top.
		},
		{
			//the chest comes from behind him
			id: 'moving',
			baseline: g => stone[1] + (g.time - movedAt < slideTime ? 1 : 4),
			visible: moving,
			draw: paintMoving
		},
		{
			id: 'sign',
			name: 'uvulaCave.sign',
			x: sign[0],
			y: sign[1],
			width: 42,
			height: 21,
			look: g => g.say('uvulaCave.signGiveGoldBelow') //A sign: "GIVE GOLD." Below it, in smaller letters: "Or go."
		},
		{
			id: 'skulls',
			name: 'uvulaCave.skulls',
			x: 96,
			y: 108,
			width: 54,
			height: 22,
			look: g => g.say('uvulaCave.skullsVisitorsWhoCameWithout') //Skulls. Visitors who came without gold, I suppose. Or plastic. I hope plastic.
		},
		{
			//the boulders nearest to the camera stand in front of everybody
			id: 'boulders',
			x: 0,
			y: 0,
			width: 320,
			height: 200,
			baseline: 1000,
			picture: (context, width, height) => paintInFront(context, width, height, boulders.map(boulder => boulder.outline), paintBackground)
		}
	]
};

async function fromTheDark(g) {
	await g.say('uvula', g.flag('goldLeft') ? 'uvulaCave.tomorrowImCounting' : 'uvulaCave.goldOrGo'); //Tomorrow. I'm counting. | Gold. Or go.
}

async function leaveGold(g) {
	g.sound('gold');
	g.take('gold');
	g.setFlag('goldLeft');
	g.setFlag('goldDay', g.flag('days') || 0);
	await g.narrate('uvulaCave.marinelLeavesPileOfGold'); //Marinel leaves the pile of gold on the flat stone in front of the cave.
	await g.say('uvula', 'uvulaCave.goldLeaveItGoCome'); //...Gold. Leave it. Go. Come back tomorrow. I count slowly.
}

//the diamond goes into a proper chest, and the ice cube tray is worthless to Uvula after that
async function giveDiamond(g) {
	g.sound('sparkle');
	g.take('diamond');
	await g.say('uvula', [
		'uvulaCave.diamondItSparklesItSparkles', //A diamond! It sparkles! It SPARKLES!
		'uvulaCave.thisNeedsProperChestVelvet' //This needs a proper chest. Velvet. A lock.
	]);
	await g.cutscene(async () => {
		await g.walk(160, 148);
		g.face('E');
		movedAt = g.time;
		movedIn = g.state;
		const caption = g.narrate('uvulaCave.uvulaMovesHisTreasureJewel'); //Uvula moves his treasure, jewel by jewel, from the ice cube tray into a chest.
		await g.wait(slideTime);
		g.sound('gold');
		await g.wait(jewelTime * (jewels.length + 0.5));
		g.sound('sparkle');
		await g.wait(moveTime - slideTime - jewelTime * (jewels.length + 0.5));
		g.setFlag('gaveDiamond');
		await caption;
	});
	await g.say('uvula', 'uvulaCave.trayWorthlessNowTake'); //The tray? Worthless now. Take it. And bring me another diamond some time.
	g.give('iceTray');
}

//Uvula speaks this when asked where Olda lives
export async function uvulaThinks(g) {
	counting.start(g);
	await g.narrate('uvulaCave.uvulaThinksHardCounting', 9 * countTime); //Uvula thinks hard, counting on eight legs.
	await g.say('uvula', [
		'uvulaCave.oldaNoIdeaHeMoved', //Olda? No idea. He moved, and he sent no gold to say where.
		'uvulaCave.twoAtVeryTopMight', //The two at the very top might know. Ice, the editor-in-chief, and Andrew.
		'uvulaCave.iceLivesInUgliestBlock' //Ice lives in the ugliest block in Jižní Město, by Háje. Ugly on purpose. Andrew... ask somebody who isn't me.
	]);
	g.setFlag('uvulaDone');
}

//the hint about the other editor of the pair, useful at any time; once Vlada has eaten it is just a joke
export async function uvulaOnVlada(g) {
	if (g.flag('vladaDone')) {
		await g.say('uvula', 'uvulaCave.vladaFedYouThenYouve'); //Vlada fed you? Then you've seen him eat. In silence, like a parade. Brr.
		return;
	}

	await g.say('uvula', [
		'uvulaCave.vladaSoldierAndMiserEats', //Vlada? A soldier, and a miser. Eats like a soldier, drinks like an American one.
		'uvulaCave.andHeNoticesEverything' //And he notices everything.
	]);
}

//the ice cube tray with the jewels from the given one on
function paintTray(context, first = 0) {
	rect(context, 206, 152, 20, 6, '#80c0e0');
	rect(context, 206, 152, 20, 1, '#c0e4f4');
	for (const [index, color] of jewels.entries())
		rect(context, 208 + index * 4, 153, 3, 3, index < first ? '#5a94b4' : color);
}

function paintChest(context, open = false) {
	rect(context, 204, 144, 24, 14, '#6a3a1a');
	if (open) {
		rect(context, 204, 134, 24, 7, '#5a2c18');
		rect(context, 206, 135, 20, 6, '#a02040');
		rect(context, 204, 133, 24, 1, '#b08a78');
		rect(context, 204, 141, 24, 3, '#601028');
	}
	else {
		rect(context, 204, 140, 24, 5, '#8a4a2a');
		rect(context, 204, 140, 24, 1, '#b08a78');
	}

	rect(context, 224, open ? 144 : 140, 4, open ? 14 : 18, '#3a2018');
	rect(context, 214, 146, 4, 4, '#e0c040');
}

function paintMoving(context, time) {
	const since = time - movedAt,
		come = 1 - (1 - Math.min(1, since / slideTime)) ** 2,
		step = Math.floor((since - slideTime) / jewelTime),
		part = (since - slideTime) / jewelTime - step,
		open = since > slideTime - 150 && since < shutsAt,
		chestX = stone[0] + 50,
		//the tray makes room for the chest
		[trayX, trayY] = [stone[0] + 40, stone[1] - 2 + 9 * come];

	moved(context, stone[0] - 166 - 50 * (1 - come), stone[1] - 155, () => paintChest(context, open));
	moved(context, trayX - 206, trayY - 152, () => paintTray(context, since < slideTime ? 0 : step + 1));
	if (open && step > 0) {
		for (const [index, color] of jewels.slice(0, step).entries())
			rect(context, chestX - 9 + index * 5, stone[1] - 13, 3, 2, color);
	}

	if (step < 0 || since > shutsAt)
		return;

	//one of his legs carries them, and the diamond comes from under him
	const last = step >= jewels.length,
		from = last ? [stone[0] + 14, stone[1] - 24] : [trayX + 3 + step * 4, trayY + 2],
		to = [last ? chestX : chestX - 8 + step * 5, stone[1] - 13],
		way = last ? Math.min(1, (since - slideTime) / jewelTime - jewels.length) : part,
		x = Math.round(from[0] + (to[0] - from[0]) * way),
		y = Math.round(from[1] + (to[1] - from[1]) * way - Math.sin(way * Math.PI) * 14);

	track(context, [[stone[0] + 10, stone[1] - 27], [(stone[0] + 10 + x) / 2, Math.min(y, stone[1] - 27) - 9], [x, y - 1]], '#5a4a3a', 2);
	if (!last) {
		rect(context, x - 1, y, 3, 3, jewels[step]);
		rect(context, x - 1, y, 1, 1, '#ffffff');
		return;
	}

	polygon(context, [x - 3, y, x, y - 3, x + 4, y, x, y + 4], '#e0f8ff');
	const ray = 3 + Math.floor(since / 90) % 3 * 2;
	rect(context, x - ray, y, ray * 2 + 1, 1, '#ffffff');
	rect(context, x, y - ray, 1, ray * 2 + 1, '#ffffff');
}

const uvulaFace = { coat: '#6a5040', skin: '#d8b090', hair: '#5a4a3a', cut: 'tousled', beard: '#5a4a3a' };

//the leg he counts on, from 0 to 7, is up in the air
function paintUvula(context, time, counted = -1) {
	const step = Math.floor(time / 300) % 2;

	for (let leg = 0; leg < 4; leg++) {
		for (const side of [-1, 1]) {
			const lift = (leg + step + (side > 0 ? 1 : 0)) % 2,
				isUp = counted === (side < 0 ? 3 - leg : 4 + leg);

			track(context, [[160 + side * 10, 130 + leg * 2], [160 + side * (22 + leg * 3), 120 + leg * 4 - lift - (isUp ? 6 : 0)],
				[160 + side * (28 + leg * 4), isUp ? 100 + leg * 5 : 138 + leg * 5 - lift]], isUp ? '#8a7258' : '#5a4a3a', 2);
		}
	}

	ellipse(context, 160, 134, 15, 11, '#6a5040');
	ellipse(context, 160, 137, 11, 7, '#5a4030');
	ellipse(context, 156, 129, 5, 3, '#8a6a50');
	rect(context, 157, 135, 6, 1, '#e0b030');
	rect(context, 159, 133, 2, 5, '#e0b030');
	//his head is that of a man
	paintPerson(context, 160, 187, 80, uvulaFace, { time, low: 126 });
}

//The evening under Vyšehrad: the sun has set behind the rock, and the sky open on the left lights the tops of the stones coldly. The
//one warm light is the candle on the skulls beside the mouth: it lights the rim of the mouth, the wall inside it, the trodden earth in
//front and every edge of rock that is turned to it, up to the boulders by the camera and the rock that hangs over it.
function paintBackground(context, width, height) {
	blend(context, 0, 0, width, 84, ['#1c2050', '#383a6c', '#76587a', '#c87c70', '#eeac7c'], 32);
	glow(context, 0, 74, 120, 40, '#f8b880', 0.5, 12);
	for (const [x, y] of [[24, 4], [96, 9], [140, 3], [58, 22], [8, 30]])
		rect(context, x, y, 1, 1, '#e8e4f0');

	paintFortress(context);
	paintRock(context);
	paintMouth(context);
	paintGround(context, width, height);
	paintCastShadows(context, width, height);
	paintSkulls(context);
	paintSign(context);
	paintStone(context);
	paintOverhang(context);
	boulders.forEach(boulder => paintBoulder(context, boulder));
	finish(context, width, height, { light: '#f8c8a0', shade: '#161428', tone: 0.2, vignette: 0.45, colors: 192 });
}

//paints only what falls into a shape
function within(context, flat, paint) {
	context.save();
	context.beginPath();
	for (let i = 0; i < flat.length; i += 2)
		context.lineTo(flat[i], flat[i + 1]);

	context.clip();
	paint();
	context.restore();
}

//a crack in the rock: dark, with the edge beside it catching the light
function paintCrack(context, points, light) {
	track(context, points, '#16131c', 1);
	track(context, points.map(([x, y]) => [x + 1, y]), light, 1);
}

//Vyšehrad far away on top of its rock: the walls, the trees and the two spires of the basilica against the evening, dark, with the
//afterglow along their edges
function paintFortress(context) {
	polygon(context, [0, 66, 60, 48, 120, 28, 120, 36, 60, 56, 0, 74], '#2c2838');
	track(context, [[0, 66], [60, 48], [120, 28]], fade('#e89a78', 0.6), 1);
	for (let x = 4; x < 118; x += 7)
		rect(context, x, Math.round(64 - x * 0.31), 3, 2, '#2c2838');

	for (const x of [30, 41]) {
		rect(context, x, 34, 5, 26, '#24202e');
		rect(context, x, 34, 1, 26, '#a86a60');
		polygon(context, [x - 1, 35, x + 2.5, 20, x + 6, 35], '#1c1a26');
		track(context, [[x + 2, 21], [x - 1, 34]], '#9a6260', 1);
	}

	rect(context, 27, 46, 22, 12, '#24202e');
	rect(context, 27, 46, 22, 1, '#7a5260');
	for (const [x, y, wide] of [[70, 43, 10], [92, 35, 12], [110, 29, 8]]) {
		ellipse(context, x, y, wide, 6, '#1c2228');
		ellipse(context, x - 1, y - 1, wide - 2, 5, '#242a2e');
		track(context, [[x - wide + 2, y - 3], [x - 2, y - 6]], fade('#d89078', 0.5), 1);
	}
}

//the rock: its layers run away to the left with it and their ledges catch the sky, slabs of it are turned to the light or away from
//it, it pales into the evening far away and darkens towards the camera, and the candle warms it beside the mouth
function paintRock(context) {
	const rock = [...rockTop, 320, 0, ...rockFoot],
		layer = (right, x) => 100 + (right - 100) * (x + 260) / 580 + Math.sin(x / 23 + right) * 2;

	paintShaded(context, rock, ['#7a7088', '#625a72', '#4c465c', '#363244'], 24);
	within(context, rock, () => {
		for (const [flat, color] of [
			[[104, 60, 150, 42, 160, 70, 150, 130, 100, 124, 96, 92], fade('#c0b0c8', 0.12)],
			[[60, 54, 104, 60, 96, 92, 100, 124, 60, 120], fade('#14121c', 0.12)],
			[[150, 28, 262, 22, 268, 40, 160, 44], fade('#14121c', 0.22)],
			[[168, 6, 250, 0, 262, 22, 176, 28], fade('#c0b0c8', 0.08)],
			[[254, 58, 296, 48, 304, 136, 256, 130], fade('#14121c', 0.2)],
			[[0, 80, 58, 66, 62, 120, 0, 118], fade('#c0b0c8', 0.08)]
		])
			polygon(context, flat, color);

		//each layer is lit on its top by the sky and dark under the one above it
		for (const right of [-34, -4, 28, 62, 96, 124]) {
			for (const [offset, color, alpha] of [[-2, '#16141e', 0.12], [-1, '#16141e', 0.25], [0, '#16141e', 0.5], [1, '#b8aec4', 0.34],
				[2, '#b8aec4', 0.18], [3, '#b8aec4', 0.08]]) {
				track(context, Array.from({ length: 17 }, (_, step) => [step * 20, layer(right, step * 20) + offset]), fade(color, alpha), 1);
			}
		}

		for (let x = 0; x < 130; x++)
			rect(context, x, 0, 1, 140, fade('#a07890', 0.3 * (1 - x / 130)));

		for (let x = 226; x < 320; x++)
			rect(context, x, 0, 1, 150, fade('#14121c', 0.4 * (x - 226) / 94));

		speckle(context, 0, 0, 320, 142, fade('#a89eb4', 0.5), 220, 101);
		speckle(context, 0, 0, 320, 142, fade('#1a1822', 0.5), 220, 102);
		speckle(context, 0, 112, 320, 30, '#34482e', 90, 103);
		speckle(context, 0, 112, 320, 30, fade('#6a8248', 0.6), 30, 109);
		glow(context, candle[0] + 10, candle[1], 120, 84, '#f8a850', 0.45, 16);
		glow(context, candle[0], candle[1] + 2, 44, 34, '#f8b860', 0.5, 14);
	});
	for (const points of [[[72, 52], [80, 78], [74, 104]], [[286, 30], [280, 64], [290, 100], [284, 130]], [[124, 40], [132, 66], [128, 84]],
		[[262, 44], [256, 70]], [[96, 92], [104, 60]]])
		paintCrack(context, points, fade('#d0a8a8', 0.3));

	track(context, [[120, 34], [165, 14], [190, 0]], fade('#c8a0b0', 0.5), 1);
}

//the mouth: a rim worn pale, warm where the candle shines on it, teeth of stone, roots, a cobweb in the corner; inside, the floor
//winds away to the left behind the rock, and the candle reaches a little way along the wall on the right before the dark
function paintMouth(context) {
	const rim = mouth.map((value, i) => i % 2 ? 130 + (value - 130) * 1.07 : 201 + (value - 201) * 1.09),
		wall = [253, 130, 252, 106, 248, 82, 238, 62, 222, 50, 213, 59, 223, 74, 230, 94, 232, 112, 231, 123],
		inside = [150, 130, 253, 130, 231, 123, 212, 119, 190, 118, 170, 122];

	paintShaded(context, rim, ['#d09860', '#a8805c', '#787088', '#5c566c', '#4a4658'], 12, true);
	polygon(context, mouth, '#08070c');
	paintShaded(context, wall, ['#0c0a10', '#241a16', '#5a3e28', '#94683c'], 10, true);
	within(context, wall, () => {
		for (const y of [66, 84, 102, 118])
			track(context, [[214, y + 3], [236, y], [254, y - 4]], fade('#0c0a10', 0.4), 1);

		speckle(context, 212, 50, 42, 80, fade('#d8a060', 0.4), 40, 111);
	});
	paintShaded(context, inside, ['#0c0a10', '#2e2220', '#6a5240'], 8);
	polygon(context, [182, 130, 236, 130, 222, 124, 204, 120, 186, 119, 174, 121, 188, 123, 196, 126], fade('#c8a888', 0.25));
	polygon(context, [150, 130, 166, 130, 172, 122, 160, 124], fade('#f8b060', 0.25));
	track(context, [[151, 108], [156, 86], [166, 66]], fade('#f8c080', 0.7), 1);
	for (const [x, y, long, lean] of [[170, 63, 9, 1], [181, 54, 13, -1], [193, 49, 8, 1], [206, 47, 15, 1], [219, 50, 9, -1], [231, 57, 12, 1]]) {
		polygon(context, [x - 4, y - 1, x + 4, y - 1, x + lean, y + long], '#3a3444');
		polygon(context, [x - 4, y - 1, x, y - 1, x + lean, y + long], '#7a6258');
		rect(context, x - 4, y - 1, 8, 1, '#8a8298');
	}

	for (const [x, long] of [[178, 14], [196, 22], [213, 16], [228, 10]]) {
		track(context, [[x, 40 + Math.abs(x - 202) / 4], [x + 2, 46 + long], [x - 1, 52 + long]], '#2e2420', 1);
		track(context, [[x - 1, 40 + Math.abs(x - 202) / 4], [x + 1, 46 + long]], fade('#c89868', 0.5), 1);
	}

	speckle(context, 152, 34, 100, 14, '#2e4a2a', 90, 104);
	speckle(context, 152, 34, 100, 10, fade('#6a8a4a', 0.7), 40, 110);
	speckle(context, 144, 44, 20, 30, '#2e4a2a', 30, 105);
	for (const [x, y] of [[156, 104], [166, 114], [176, 96]])
		track(context, [[154, 80], [x, y + 4]], fade('#e0d0d8', 0.3), 1);

	track(context, [[154, 92], [162, 96], [166, 88]], fade('#e0d0d8', 0.3), 1);
	track(context, [[155, 104], [166, 106], [172, 94]], fade('#e0d0d8', 0.3), 1);
}

//bare earth, cool in the evening and warm by the candle: the path trodden pale climbs between the boulders to the mouth, with weeds
//and pebbles beside it and a coin somebody dropped
function paintGround(context, width, height) {
	const path = [152, 131, 268, 131, 274, 141, 252, 153, 230, 169, 226, height, 70, height, 74, 179, 94, 162, 124, 149, 148, 140];

	paintShaded(context, [...rockFoot, 0, height, width, height], ['#5e4c50', '#4a3c42', '#362c32', '#2a2228'], 16);
	polygon(context, [0, 118, 60, 120, 100, 124, 150, 130, 124, 149, 94, 162, 74, 179, 70, height, 0, height], fade('#22301e', 0.45));
	polygon(context, [268, 131, 290, 136, 320, 142, 320, height, 226, height, 230, 169, 252, 153, 274, 141], fade('#1a1620', 0.4));
	polygon(context, path, fade('#b8a8b0', 0.2));
	polygon(context, [170, 139, 232, 139, 214, 160, 196, height, 110, height, 116, 176, 140, 158], fade('#c8b8b8', 0.12));
	speckle(context, 0, 118, width, height - 118, fade('#9a8a90', 0.3), 300, 107);
	speckle(context, 0, 118, width, height - 118, fade('#1a1418', 0.3), 300, 108);
	glow(context, 136, 136, 110, 26, '#f8a850', 0.5, 16);
	for (const [x, y] of [[20, 132], [50, 128], [88, 136], [62, 150], [286, 144], [306, 150], [244, 160], [84, 170], [300, 168]]) {
		track(context, [[x, y], [x - 3, y - 6]], '#2e4228', 1);
		track(context, [[x, y], [x + 1, y - 8]], '#56703e', 1);
		track(context, [[x, y], [x + 4, y - 5]], '#2e4228', 1);
	}

	for (const [x, y, wide] of [[118, 154, 4], [100, 166, 5], [236, 172, 5], [258, 154, 4], [82, 184, 6], [150, 172, 3], [204, 186, 4],
		[36, 128, 7], [296, 140, 6]]) {
		ellipse(context, x, y, wide, Math.ceil(wide / 2), '#3a3444');
		ellipse(context, x - 1, y - 1, wide - 1, Math.ceil(wide / 2) - 1, '#6e6680');
		rect(context, x - wide + 2, y - Math.ceil(wide / 2), wide, 1, x < 200 ? '#b0a6bc' : '#d09a70');
	}

	ellipse(context, 222, 152, 2, 1, '#e0b030');
	rect(context, 221, 151, 1, 1, '#fff0a0');
}

//the shadows the candle throws away from itself: of the skulls, the flat stone, the sign and the boulders
function paintCastShadows(context, width, height) {
	paintShadows(context, width, height, [
		[150, 124, 158, 130, 150, 132, 142, 128],
		[stone[0] - 30, stone[1] + 1, stone[0] + 36, stone[1] + 1, stone[0] + 46, stone[1] + 6, stone[0] - 26, stone[1] + 6],
		[sign[0] + 19, 135, sign[0] + 22, 133, sign[0] + 44, 138, sign[0] + 42, 141],
		[52, 144, 64, 160, 70, 182, 66, 199, 78, 199, 80, 180, 72, 160],
		[252, 162, 240, 180, 236, 199, 226, 199, 230, 178, 244, 162]
	], '#100e18', 0.35);
}

//the visitors who came without gold: skulls with their jaws, bones, a soldier's helmet, and the candle on the first of them
function paintSkulls(context) {
	const [x0, y0] = [candle[0], candle[1] + 12];
	track(context, [[x0 - 6, y0 + 6], [x0 + 12, y0 + 2]], '#d8c4a0', 2);
	track(context, [[x0 - 4, y0 + 1], [x0 + 10, y0 + 7]], '#c0aa88', 2);
	track(context, [[x0 + 30, y0 + 9], [x0 + 48, y0 + 7]], '#a8947c', 2);
	for (let skull = 0; skull < 4; skull++) {
		const x = x0 + skull * 12,
			y = y0 + skull * 1.5,
			near = 1 - skull / 5;

		ellipse(context, x, y, 5, 5, '#8a6e58');
		ellipse(context, x - 1, y - 1, 4, 4, '#e8c898');
		ellipse(context, x - 2, y - 2, 2, 2, fade('#fff0c8', near));
		rect(context, x - 3, y + 4, 6, 3, '#c8a884');
		rect(context, x + 1, y + 4, 2, 3, '#7a6050');
		rect(context, x - 3, y - 1, 2, 2, '#2a2220');
		rect(context, x + 1, y - 1, 2, 2, '#2a2220');
		rect(context, x - 1, y + 2, 1, 2, '#2a2220');
		for (let tooth = -2; tooth < 3; tooth += 2)
			rect(context, x + tooth, y + 6, 1, 1, '#2a2220');
	}

	ellipse(context, x0 + 24, y0, 7, 4, '#3e4a32');
	ellipse(context, x0 + 22, y0 - 1, 4, 2, '#7a8450');
	rect(context, x0 + 17, y0, 14, 2, '#2e3826');
	rect(context, candle[0] - 1, candle[1] + 2, 3, 6, '#f8f0d8');
	rect(context, candle[0] + 1, candle[1] + 2, 1, 6, '#c8b8a0');
	rect(context, candle[0] - 2, candle[1] + 7, 5, 1, '#f8f0d8');
}

//the sign on its crooked post, lit by the candle from the left
function paintSign(context) {
	const x = sign[0];
	track(context, [[x + 22, 137], [x + 20, 100]], '#2a1e18', 3);
	track(context, [[x + 21, 137], [x + 19, 100]], '#b0784c', 1);
	rect(context, x, 82, 2, 21, '#e8b880');
	paintShaded(context, [x + 2, 82, x + 42, 82, x + 42, 102, x + 2, 102], ['#d8b488', '#b09878', '#8a7c70'], 10, true);
	rect(context, x + 2, 82, 40, 1, '#f0d8b0');
	rect(context, x + 2, 100, 40, 2, '#5a4a48');
	rect(context, x + 2, 88, 40, 1, fade('#5a4a40', 0.5));
	rect(context, x + 2, 95, 40, 1, fade('#5a4a40', 0.5));
	smallLettering(context, 'GIVE GOLD', x + 5, 85, '#7a2418');
	smallLettering(context, 'OR GO', x + 13, 94, '#7a2418');
	rect(context, x + 4, 84, 1, 1, '#2a2a2a');
	rect(context, x + 39, 84, 1, 1, '#2a2a2a');
}

//the flat stone in front of the mouth, worn smooth: its top catches the sky, the end towards the candle is warm
function paintStone(context) {
	const [x, y] = stone;
	paintShaded(context, [x - 28, y - 8, x + 28, y - 8, x + 35, y, x - 35, y], ['#8c84a0', '#a69eb4', '#948ca4'], 6);
	paintShaded(context, [x - 35, y, x + 35, y, x + 34, y + 4, x - 34, y + 4], ['#b88860', '#6a6078', '#4a4458', '#3a3646'], 8, true);
	track(context, [[x - 28, y - 8], [x + 28, y - 8]], '#c8c0d0', 1);
	track(context, [[x - 28, y - 8], [x - 35, y]], '#e0a870', 1);
	track(context, [[x - 18, y - 5], [x - 2, y - 4], [x + 12, y - 6]], '#5c566c', 1);
	speckle(context, x - 32, y - 6, 16, 6, '#3e5a34', 12, 106);
	ellipse(context, x + 14, y - 3, 6, 2, fade('#e0b030', 0.3));
}

//the rock that hangs over the camera, with its teeth and the roots that hang out of it: dark, its faces that look down a little warm
//from the candle, and its edge lit
function paintOverhang(context) {
	const edge = [];
	for (let i = 0; i < overhang.length - 2; i += 2)
		edge.push([overhang[i], overhang[i + 1]]);

	paintShaded(context, overhang, ['#2c2838', '#221e2c', '#1a1722'], 10);
	within(context, overhang, () => {
		//the faces that look down at the candle are warmer towards their lower edges
		for (const flat of [[186, 0, 196, 12, 214, 20, 236, 18, 244, 6, 230, 0], [236, 18, 256, 26, 276, 24, 284, 10, 262, 2, 244, 6],
			[276, 24, 294, 34, 306, 54, 313, 38, 302, 16, 284, 10], [306, 54, 304, 82, 309, 110, 315, 134, 320, 140, 320, 70, 313, 38]])
			paintShaded(context, flat, ['#241f2c', '#32283a', '#4c3a3c', '#6a4c40'], 10);

		for (const y of [8, 30, 56, 86, 114])
			track(context, [[180, y - 6], [250, y], [320, y + 8]], fade('#0e0c14', 0.35), 1);

		speckle(context, 186, 0, 134, 140, fade('#8a7468', 0.5), 120, 112);
		speckle(context, 186, 0, 134, 140, fade('#0e0c14', 0.6), 120, 113);
	});
	for (const points of [[[244, 6], [236, 18]], [[284, 10], [276, 24]], [[313, 38], [306, 54]], [[230, 0], [244, 6], [262, 2]],
		[[302, 16], [313, 38], [320, 70]]])
		paintCrack(context, points, fade('#b08868', 0.35));

	for (const [x, y, long, lean] of [[226, 19, 13, -2], [266, 25, 15, 2], [246, 22, 7, 1]]) {
		polygon(context, [x - 5, y, x + 5, y, x + lean, y + long], '#2a2634');
		polygon(context, [x - 5, y, x - 1, y, x + lean, y + long], '#8a6650');
	}

	track(context, edge, fade('#e8a870', 0.75), 1);
	for (const points of [[[206, 17], [204, 32], [207, 44], [205, 52]], [[240, 19], [242, 34]], [[256, 26], [254, 44], [258, 58], [256, 66]],
		[[284, 30], [285, 48], [282, 56]], [[214, 20], [216, 28]]]) {
		track(context, points, '#2a1e18', 1);
		track(context, points.map(([x, y]) => [x - 1, y]), fade('#c08858', 0.6), 1);
	}
}

//a boulder by the camera: the face that looks up is lit coldly by the sky, the one turned to the candle warmly, the rest is in shade,
//with cracks, moss, and its edges lit
function paintBoulder(context, { outline, top, lit, cracks }) {
	const left = outline[0] < 160,
		points = flat => Array.from({ length: flat.length / 2 }, (_, i) => [flat[i * 2], flat[i * 2 + 1]]),
		xs = outline.filter((_, i) => i % 2 === 0),
		from = Math.min(...xs);

	paintShaded(context, outline, ['#5a546c', '#474258', '#343042', '#262230'], 12);
	paintShaded(context, lit, left ? ['#4a4050', '#62505a', '#86685a'] : ['#86685a', '#62505a', '#4a4050'], 10, true);
	paintShaded(context, top, ['#a69eb8', '#8e86a4', '#7a7290'], 8);
	within(context, outline, () => {
		speckle(context, from, 136, 90, 64, fade('#c0b8cc', 0.2), 60, left ? 114 : 115);
		speckle(context, from, 136, 90, 64, fade('#14121c', 0.3), 60, left ? 116 : 117);
		for (let y = 186; y < 200; y += 3)
			rect(context, from, y, 90, 200 - y, fade('#14121c', 0.12));
	});
	within(context, top, () => {
		speckle(context, from, 136, 90, 30, '#3e5a34', 50, left ? 118 : 119);
		speckle(context, from, 136, 90, 30, fade('#7a9a52', 0.8), 24, left ? 120 : 121);
	});
	cracks.forEach(crack => paintCrack(context, crack, fade('#c8b8c8', 0.4)));
	track(context, points(top).slice(0, 4), '#d0c8dc', 1);
	track(context, points(lit).slice(0, left ? 4 : 3), fade('#f0b078', 0.8), 1);
}

//a bat crosses the evening, a crow nods on the sign, water drips in the mouth, the candle burns,
//and while Uvula stays inside two eyes open in the dark
function paintLife(context, time, g) {
	const flight = time % 11000,
		nod = time % 2900 < 300 ? 1 : 0,
		drop = time % 2700,
		flame = Math.floor(time / 140) % 2;

	if (flight < 5000) {
		const x = Math.round(180 - flight / 26),
			y = Math.round(8 + flight / 160 + Math.sin(flight / 300) * 5),
			flap = Math.floor(flight / 110) % 2 ? -2 : 1;

		rect(context, x, y, 2, 2, '#1a1a20');
		track(context, [[x - 4, y + flap], [x, y], [x + 5, y + flap]], '#1a1a20', 1);
	}

	rect(context, sign[0] + 26, 76 + nod, 7, 4, '#1a1a1a');
	rect(context, sign[0] + 31, 74 + nod * 2, 3, 3, '#1a1a1a');
	rect(context, sign[0] + 34, 75 + nod * 2, 2, 1, '#6a6a6a');
	rect(context, sign[0] + 23, 78, 4, 2, '#1a1a1a');
	rect(context, sign[0] + 29, 80, 1, 2, '#3a3a3a');
	if (drop < 800)
		rect(context, 190, Math.round(56 + (drop / 800) ** 2 * 66), 1, 2, '#8aa8c0');

	rect(context, candle[0], candle[1] - 1 - flame, 1, 3 + flame, '#f8c040');
	glow(context, candle[0], candle[1], 9, 8, '#f8c040', 0.35, 12);
	if (g.flag('goldLeft'))
		rect(context, stone[0] - 20 + Math.floor(time / 500) * 17 % 40, stone[1] - 16 + Math.floor(time / 500) * 5 % 12, 1, 1, '#fff8c0');

	if (!isOut(g) && time % 4100 > 200) {
		rect(context, eyes[0], eyes[1], 3, 2, '#e8d040');
		rect(context, eyes[0] + 13, eyes[1], 3, 2, '#e8d040');
		rect(context, eyes[0] + 1, eyes[1], 1, 2, '#1a1a1a');
		rect(context, eyes[0] + 14, eyes[1], 1, 2, '#1a1a1a');
	}
}
