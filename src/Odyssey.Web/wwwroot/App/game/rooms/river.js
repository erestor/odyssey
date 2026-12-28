import { createCanvas } from '../../engine/canvas.js';
import { blend, ellipse, fade, finish, glow, polygon, ramp, rect, seeded, track } from '../../engine/paint.js';
import { groundRoom, jungleExit, paintEarth, paintForest, paintLeaf, paintPalm, paintTufts } from '../brazil.js';
import { paintShaded, paintShadows, smallLettering } from '../view.js';
import { ink, paintMountains } from './village.js';

//the river: a terrorist on his day off fishes with a rod and a submachine gun. With the coin "for a beer" he leaves the rod
//and Marinel follows him to the camp. The rod catches a small fish, then a magazine with a piranha attached.
const gone = g => g.flag('fishermanGone'),
	//the river crosses the screen at a slant: the rows of its far shore and of the edge of the high bank on this side of it
	shore = x => Math.round(78 - x * 0.08),
	edge = x => Math.round(152 - x * 0.112 + Math.sin(x * 0.21) * 1.5 + Math.sin(x * 0.07 + 1) * 2),
	//the row of the water at part of the way from the far shore to the near one
	onWater = (x, part) => Math.round(shore(x) + (edge(x) - shore(x)) * part),
	floatAt = [136, 116],
	//Marinel's own fishing: where he casts from and to, how long the float flies, and how long a catch does
	caster = [160, 164],
	castTo = [131, 109],
	castTime = 600,
	catchTime = 550,
	splashTime = 1100;

//what is happening on the water and since when: how far Marinel's fishing is, and the last splash; only the picture depends on them, so
//they are not saved
let fishing = { stage: null, at: 0, what: null, state: null },
	splash = { at: -Infinity, x: 0, y: 0, size: 0 };

export default {
	name: 'rooms.river',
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
		{
			id: 'life',
			baseline: 1,
			draw: paintLife
		},
		{
			id: 'leaves',
			baseline: 200,
			draw: paintNearLeaves
		},
		{
			id: 'footprints',
			baseline: 2,
			visible: gone,
			draw: paintBootPrints
		},
		{
			id: 'fishing',
			baseline: 3,
			visible: g => !gone(g),
			draw: paintRod
		},
		{
			id: 'splash',
			baseline: 4,
			draw: paintSplash
		},
		{
			id: 'cast',
			baseline: caster[1] + 1,
			visible: g => !!fishing.stage && fishing.state === g.state, //another game may be loaded meanwhile
			draw: paintCast
		},
		jungleExit('map', 'river.jungle', 'left'),
		{
			id: 'follow',
			name: 'river.follow',
			polygon: [306, 156, 320, 156, 320, 199, 306, 199],
			visible: g => gone(g),
			walkTo: { x: 310, y: 182, dir: 'E' },
			look: g => g.say('river.fishermanWentThisWay'), //The fisherman went this way.
			interact: follow
		},
		{
			id: 'water',
			name: 'river.water',
			polygon: [0, 78, 320, 52, 320, 116, 0, 152],
			walkTo: { x: 160, y: 164, dir: 'N' },
			look: g => g.say('river.brownRiverThingsMove'), //A brown river. Things move in it.
			interact: g => g.say('river.imNotGoingInSomething'), //I'm not going in. Something down there has teeth.
			useItem: {
				rod: fish
			}
		},
		{
			id: 'bank',
			name: 'river.bank',
			polygon: [0, 98, 44, 100, 74, 112, 76, 140, 320, 112, 320, 124, 0, 160],
			look: g => g.say('river.steepBankOneStepToo') //A steep bank. One step too many and I would be fishing from the inside.
		},
		{
			id: 'rod',
			name: 'river.rod',
			polygon: [146, 98, 152, 94, 212, 132, 210, 142, 184, 134],
			item: 'rod',
			baseline: 3,
			visible: gone,
			draw: paintRod,
			walkTo: { x: 216, y: 164, dir: 'W' },
			look: g => g.say('river.fishermansRodHeWontNeed') //The fisherman's rod. He won't need it. There are no fish here anyway.
		}
	]
};

//the coin "for a beer" sends the fisherman away, once he doubts there are fish here at all
export async function leaveForBeer(g) {
	const fisherman = g.actor('fisherman');
	g.sound('coins');
	g.take('coin');
	await g.say('fisherman', 'river.beerYesKeepRodThere'); //A beer. Yes. Keep the rod, there are no fish here anyway.
	await g.walk(330, 176, 'fisherman');
	fisherman.visible = false;
	g.setFlag('fishermanGone');
	await g.say('river.hesHeadingIntoJungleGun'); //He's heading into the jungle, gun and all. I should follow him.
}

//Marinel asks about his work in spite of the warning: the fisherman shoots, Marinel ends in the river, and the fish bite at last
export async function fishermanShoots(g) {
	await g.cutscene(async () => {
		g.actor('fisherman').face(g.player);
		await g.say('fisherman', 'river.dundySo'); //Dundy. So. And it was such a nice day off.
		await g.say('river.iMeantLovelyWeather'); //I meant... lovely weather for the time of year.
		g.sound('shots');
		g.pose('shoots', 'fisherman');
		const caption = g.narrate('river.shortBurstLongSplash'); //A short burst. A long splash.
		await g.wait(120);
		await flyIntoRiver(g);
		await g.wait(splashTime);
		await caption;
		g.face('N', 'fisherman');
		g.sound('piranha');
		await g.say('fisherman', 'river.ohNowTheyBite'); //Oh. Now they bite.
		await g.gameOver('river.marinelSmithWasBestBait'); //Marinel Smith was the best bait of the season. There are fish in the river after all.
	});
}

//the burst throws him off the bank in a long arc
async function flyIntoRiver(g) {
	const { x, y } = g.player,
		[toX, toY] = [270, onWater(270, 0.78)],
		start = g.time,
		flight = 950;

	g.pose('falling');
	for (let part = 0; part < 1; part = (g.time - start) / flight) {
		if (part > 0.5)
			g.pose(null, 'fisherman');

		g.player.x = x + (toX - x) * part;
		g.player.y = y + (toY - y) * part - Math.sin(part * Math.PI) * 34;
		await g.wait(30);
	}

	g.player.visible = false;
	g.pose(null);
	splash = { at: g.time, x: toX, y: toY, size: 1.5 };
}

async function follow(g) {
	if (!g.flag('knowsCamp')) {
		await g.cutscene(() => g.narrate('river.marinelFollowsFishermanThroughJungle')); //Marinel follows the fisherman through the jungle. He goes straight to the terrorists.
		g.setFlag('knowsCamp');
	}

	await g.goTo('camp', 'map');
}

async function fish(g) {
	if (!g.flag('caughtFish')) {
		await g.cutscene(async () => {
			const caption = g.narrate('river.marinelCastsSomethingBites'); //Marinel casts. Something bites at once.
			await castRod(g);
			await g.wait(500);
			await pullOut(g, 'fish');
			await caption;
			await g.say('river.smallFishNoFishHere'); //A small fish. No fish here, he said.
			putAway(g);
		});
		g.give('fish');
		g.setFlag('caughtFish');
		return;
	}

	if (g.flag('caughtMagazine')) {
		await g.say('river.theresNothingElseDownThere'); //There's nothing else down there that I want.
		return;
	}

	await g.cutscene(async () => {
		const heavy = g.narrate('river.marinelCastsAgainSomethingHeavy'); //Marinel casts again. Something heavy...
		await castRod(g);
		await g.wait(500);
		g.pose('reels');
		setStage(g, 'pulls');
		await g.wait(1300);
		await heavy;
		await pullOut(g, 'magazine');
		await g.say('river.ammunitionMagazineSomebodysDayOff'); //An ammunition magazine! Somebody's day off went badly.
		g.sound('piranha');
		const surfaces = g.narrate('river.piranhaSurfacesWithMagazine'); //A piranha surfaces with the magazine and snaps at his hand. Marinel bites it first.
		splash = { at: g.time, x: castTo[0], y: castTo[1], size: 1 };
		setStage(g, 'leaps');
		await g.wait(1000);
		g.pose('bites');
		setStage(g, 'bitten');
		await g.wait(500);
		setStage(g, 'falls');
		await g.wait(catchTime);
		splash = { at: g.time, x: castTo[0], y: castTo[1], size: 0.7 };
		setStage(g, 'floats');
		await surfaces;
		g.pose(null);
		await g.narrate('river.piranhaGoesBellyUp'); //The piranha goes belly up from the shock.
		await g.say('river.neverStartWhatYouCant'); //Never start what you can't finish.
	});
	g.give('magazine');
	g.setFlag('caughtMagazine');
	putAway(g);
}

function setStage(g, stage, what = fishing.what) {
	fishing = { stage, what, at: g.time, state: g.state };
}

//swings the rod back, throws the float out and lets it lie on the water
async function castRod(g) {
	g.face('W');
	g.sound('castRod');
	g.pose('castsBack');
	setStage(g, 'back', null);
	await g.wait(300);
	g.pose('castsOut');
	setStage(g, 'out');
	await g.wait(castTime);
	splash = { at: g.time, x: castTo[0], y: castTo[1], size: 0.3 };
	setStage(g, 'waits');
}

//what has bitten flies out of the water and hangs on the line
async function pullOut(g, what) {
	g.pose('reels');
	splash = { at: g.time, x: castTo[0], y: castTo[1], size: 0.6 };
	setStage(g, 'catches', what);
	await g.wait(catchTime);
	g.pose('castsOut');
	setStage(g, 'hangs');
}

function putAway(g) {
	g.pose(null);
	setStage(g, null, null);
}

//seen from the high bank: the river comes down from the waterfall and crosses the screen at a slant, the path leaves to the right;
//in the hot late afternoon the sun, low on the left and out of the picture, lights everything from that side in gold, the hills far
//off are lost in the haze, and what stands on the bank throws a long shadow to the right
function paintBackground(context, width, height) {
	const random = seeded(43);
	paintAfternoonSky(context, width, 78);
	paintMountains(context);
	for (let y = 40; y < 78; y++)
		rect(context, 0, y, width, 1, fade('#f4e4bc', (y - 40) / 38 * 0.4));
	paintFarBank(context, width);
	glow(context, -20, 50, 180, 40, '#f8d890', 0.5, 14);
	paintWaterfall(context);
	paintEarth(context, width, height, 112, random, []);
	glow(context, -40, 180, 260, 60, '#f8d8a0', 0.3, 14);
	paintWater(context, random, width);
	paintSpur(context);
	paintEdge(context, random, width);
	paintPath(context, random);
	paintCastShadows(context, width, height);
	paintGear(context);
	paintWarnings(context);
	finish(context, width, height, { light: '#f8dca0', shade: '#16303a', tone: 0.18, vignette: 0.3, colors: 192 });
}

//the sky over the river, bluer than paintHazySky, with its clouds lit from the low sun on the left and its two ridges
//of hills paler at their feet, where the haze lies
function paintAfternoonSky(context, width, far) {
	blend(context, 0, 0, width, far, ['#4890d8', '#70b0e0', '#a8d0e0', '#dce8cc', '#fce4ac'], 40);
	glow(context, -10, far - 6, 170, 70, '#fce4a8', 0.8, 16);
	for (const [x, y, size] of [[64, 34, 13], [176, 26, 16], [288, 38, 10]]) {
		for (const [dx, dy, part, color] of [[0, 2, 1.1, '#b4c0d0'], [-0.9, 4, 0.8, '#e8dccc'], [1, 4, 0.9, '#a4b4c8'], [-0.4, -4, 0.9, '#f8ecd8'],
			[0.5, -7, 0.8, '#d8dce4'], [0.1, -13, 0.6, '#fff8ec'], [-0.9, 0, 0.6, '#fcf0d8']])
			ellipse(context, Math.round(x + dx * size), y + dy, Math.round(size * part), Math.round(size * part * 0.7), color);
		rect(context, x - size * 2, y + size * 0.7, size * 4, 3, '#a8c4d060');
	}

	paintShaded(context, [0, 56, 34, 44, 66, 54, 104, 38, 140, 52, 178, 46, 214, 34, 250, 50, 290, 42, width, 52, width, far, 0, far],
		['#7c9cb4', '#a4bcc4'], 10);
	paintShaded(context, [0, 62, 46, 54, 92, 60, 150, 52, 200, 58, 262, 50, width, 60, width, far, 0, far], ['#5c8890', '#8caca4'], 8);
}

//the forest is painted level and then set down column by column along the slanting shore
function paintFarBank(context, width) {
	const forest = createCanvas(width, 80),
		trees = forest.getContext('2d');

	paintForest(trees, width, 78, 61);
	for (let x = 0; x < width; x++)
		context.drawImage(forest, x, 0, 1, 80, x, shore(x) - 78, 1, 80);

	for (const [x, tall, lean] of [[30, 38, -14], [74, 30, 12], [128, 42, -13], [188, 34, 15], [226, 28, -11]])
		paintPalm(context, x, shore(x) + 1, tall, lean, '#7c6848', '#2c6c34', '#5ca048');
}

function paintWaterfall(context) {
	paintShaded(context, [238, 60, 244, 34, 254, 24, 268, 19, 284, 18, 296, 24, 304, 40, 312, 56],
		['#8c8c78', '#5c6460', '#3c4448'], 12, true);

	paintShaded(context, [242, 58, 247, 35, 256, 26, 268, 22, 266, 58], ['#b4ac90', '#7c847c'], 10, true);
	polygon(context, [284, 21, 293, 26, 300, 42, 306, 54, 284, 56], fade('#2c3438', 0.35));
	for (const [x, y, long] of [[248, 38, 12], [252, 46, 13], [246, 52, 9], [287, 30, 8], [288, 40, 11], [291, 48, 10]]) {
		rect(context, x, y, long, 1, '#3c4440');
		rect(context, x + 1, y - 1, long - 3, 1, '#98a49c');
	}

	rect(context, 268, 18, 16, 39, '#a8ccd8');
	blend(context, 270, 18, 12, 39, ['#c4dce4', '#e4f0ec', '#f8f8ec'], 8);
	rect(context, 270, 18, 1, 39, fade('#fcecc4', 0.5));
	rect(context, 268, 17, 16, 2, '#78a4b4');
	glow(context, 276, 58, 28, 8, '#f4fcf8', 0.7, 12);
	for (const [x, y, size] of [[246, 29, 7], [256, 21, 7], [294, 20, 7], [303, 32, 8], [264, 18, 4], [287, 16, 4],
		[238, 44, 9], [243, 54, 6], [311, 46, 9], [309, 54, 6]]) {
		ellipse(context, x, y, size, Math.round(size * 0.7), '#1c4c30');
		ellipse(context, x - 1, y - 2, size - 2, Math.round(size * 0.45), '#3c7c3c');
		rect(context, x - 3, y - 4, 3, 1, '#74a850');
	}
}

//brown water, dark and green where the trees stand over it
function paintWater(context, random, width) {
	const shades = ramp(['#24301e', '#463e26', '#5e4a2b', '#74582f', '#86663a', '#6c502c'], 24),
		scatter = seeded(7);

	for (let x = 0; x < width; x++) {
		const top = shore(x),
			tall = edge(x) - top;

		for (let y = 0; y < tall; y++) {
			const shade = Math.round(y / tall * (shades.length - 1) + (scatter() - 0.5) * 0.8);
			rect(context, x, top + y, 1, 1, shades[Math.max(0, Math.min(shades.length - 1, shade))]);
		}
	}

	//the trees upside down, broken up by the current
	for (let tree = 0; tree < 46; tree++) {
		const x = Math.round(random() * width);
		for (let line = 0; line < 5; line++)
			rect(context, x + Math.round(random() * 4) - 2, shore(x) + 3 + line * 3, 3 + random() * 6, 1, line % 2 ? '#3c5430' : '#54683c');
	}

	for (let current = 0; current < 70; current++) {
		const x = random() * width,
			part = 0.2 + random() * 0.76,
			long = 5 + random() * 18 * part;

		track(context, [[x, onWater(x, part)], [x + long, onWater(x + long, part)]], current % 3 ? '#9c7c48' : '#5c4426', 1);
	}

	//the low sun on the left gilds the water on that side, and glitters on the ripples
	context.save();
	context.beginPath();
	for (let x = 0; x <= width; x += 4)
		context.lineTo(x, shore(x));
	for (let x = width; x >= 0; x -= 4)
		context.lineTo(x, edge(x));
	context.clip();
	glow(context, 30, onWater(30, 0.5), 160, 40, '#f8c878', 0.8, 14);
	context.restore();
	for (let glint = 0; glint < 40; glint++) {
		const part = 0.15 + scatter() * 0.8,
			x = Math.round(scatter() * 150 * (1 - scatter() * 0.5));

		rect(context, x, onWater(x, part), Math.round(1 + part * 5 * (1 - x / 170)), 1, fade('#fff0c0', 0.6 + part * 0.4));
	}

	//the fall still shows in the water below it
	for (let line = 0; line < 6; line++)
		rect(context, 266 + line % 2 * 3, 59 + line * 2, 16 - line * 2, 1, '#c4d4c8a0');

	//the roots of the far bank, and what hangs down to the water
	for (let x = 2; x < 240; x += 5 + random() * 9) {
		const y = shore(x);
		track(context, [[x, y - 5], [x + 3, y - 3], [x + 5, y + 2]], '#8c7c58', 1);
		track(context, [[x, y - 5], [x - 2, y - 2], [x - 3, y + 2]], '#5c5038', 1);
		if (random() < 0.4)
			track(context, [[x + 4, y - 20], [x + 5, y - 8], [x + 4, y]], '#6c9c48', 1);
	}

	for (const [x, part, size] of [[176, 0.28, 6], [238, 0.7, 10], [106, 0.42, 7], [298, 0.5, 8], [40, 0.2, 5]])
		paintRock(context, x, onWater(x, part), size);
}

function paintRock(context, x, y, size) {
	ellipse(context, x - 1, y + 1, size + 3, Math.round(size * 0.4), '#d8ccac');
	ellipse(context, x, y - 1, size, Math.round(size * 0.55), '#40403c');
	ellipse(context, x - 1, y - 2, size - 2, Math.round(size * 0.35), '#8c8470');
	rect(context, x - size + 3, y - Math.round(size * 0.4) - 1, size, 1, '#d4c494');
	rect(context, x - size - 7, y + 2, 8, 1, '#d8ccac');
	rect(context, x - size - 12, y + 4, 9, 1, '#a88c5c');
}

//a spur of the same bank, which shows how high it is: red earth in layers, with roots and stones sticking out of it
function paintSpur(context) {
	const layers = ['#b4643c', '#9c4c30', '#c48050', '#8c4028', '#a85838', '#6c3424'];
	for (let x = 0; x < 76; x++) {
		const top = 107 + Math.round(x * 0.07),
			tall = Math.round(36 - x * 0.13 - Math.max(0, x - 66) * 1.6);

		for (let y = 0; y < tall; y++) {
			const layer = Math.floor((y + Math.sin(x * 0.16) * 1.4 + (x * 7 + y * 3) % 5 * 0.2) / 6);
			rect(context, x, top + y, 1, 1, layers[Math.max(0, Math.min(5, layer))]);
		}
		rect(context, x, top + tall, 1, 2, x % 5 < 3 ? '#d8ccac' : '#4c3018');

		//in the shade of the grass that hangs over it at the top, and turning away from the sun towards its end
		for (let y = 0; y < 5; y++)
			rect(context, x, top + y, 1, 1, fade('#2c1010', 0.45 - y * 0.08));
		rect(context, x, top, 1, tall, fade('#3c1c28', x / 76 * 0.25));
	}

	polygon(context, [66, 111, 76, 112, 75, 130, 68, 136], '#4c201850');
	paintShaded(context, [0, 97, 30, 98, 54, 103, 78, 111, 70, 114, 0, 109], ['#6c9c40', '#4c7c34', '#3c6830'], 8);
	polygon(context, [0, 97, 30, 98, 54, 103, 42, 104, 0, 101], '#9cc058');
	for (const [x, y] of [[8, 109], [21, 110], [33, 111], [47, 112], [60, 113], [70, 113]])
		track(context, [[x, y], [x + 1, y + 3], [x - 1, y + 6]], '#3c6c30', 1);

	for (const points of [[[14, 112], [17, 119], [13, 126], [16, 131]], [[17, 119], [23, 123], [24, 128]],
		[[52, 113], [50, 121], [55, 126], [54, 130]], [[50, 121], [44, 125]]]) {
		track(context, points.map(([x, y]) => [x + 1, y]), '#4c2418', 1);
		track(context, points, '#d0a878', 1);
	}

	for (const [x, y, size] of [[32, 122, 4], [40, 133, 3], [63, 124, 3], [5, 132, 4], [25, 137, 2]]) {
		ellipse(context, x, y + 1, size, size - 1, '#4c2418');
		ellipse(context, x, y, size, size - 1, '#a09888');
		rect(context, x - 1, y - 1, 2, 1, '#d0c8b4');
	}
}

//the edge on this side, which crumbles away into nothing
function paintEdge(context, random, width) {
	for (let x = 0; x < width; x++) {
		const y = edge(x);
		rect(context, x, y - 2, 1, 2, '#2c1c10');
		rect(context, x, y, 1, 1, '#e4bc80');
		rect(context, x, y + 1, 1, 2, '#d0a468');
		rect(context, x, y + 3, 1, 2 + x * 7 % 3, '#c0905c');
	}

	for (const [x, long] of [[126, 16], [158, 13], [232, 18], [262, 12]]) {
		const y = edge(x) + 4;
		track(context, [[x, y], [x + long * 0.4, y + 2], [x + long * 0.7, y], [x + long, edge(x + long) + 3]], '#5c3820', 1);
		track(context, [[x + long * 0.4, y + 2], [x + long * 0.5, y + 6]], '#5c3820', 1);
	}

	for (const [x, up] of [[122, 5], [154, 4], [249, 6], [253, 3]]) {
		rect(context, x, edge(x) - up, 3, 3, '#7c5030');
		rect(context, x, edge(x) - up, 2, 1, '#c0905c');
	}

	paintTufts(context, random, width, 70, x => edge(x) + 2, { farTall: 4, light: '#84ac4c' });
}

//trodden into the jungle between leaves as big as a man
function paintPath(context, random) {
	polygon(context, [196, 176, 246, 168, 320, 162, 320, 188, 262, 188, 212, 186], '#d0a46c70');
	polygon(context, [226, 177, 270, 171, 320, 168, 320, 183, 268, 184], '#dcb47c80');
	polygon(context, [284, 160, 290, 128, 302, 106, 320, 96, 320, 164, 300, 166], '#183c28');
	polygon(context, [306, 164, 308, 142, 314, 132, 320, 130, 320, 166], '#0c1c14');
	for (let leaf = 0; leaf < 16; leaf++) {
		const up = leaf / 15;
		paintLeaf(context, 318 - random() * 6, 162 - up * 56, 22 + random() * 10, -2.9 + up * 0.8 + random() * 0.5,
			leaf % 3 ? ['#24582f', '#3c8440', '#74b054'] : ['#1c4c30', '#2c6c38', '#5c9c48']);
	}

	//and some that reach out of the green
	for (const [x, y, long, angle] of [[300, 160, 32, -2.8], [302, 146, 36, -2.5], [306, 130, 36, -2.3], [310, 118, 32, -1.9], [296, 164, 24, -3.1]])
		paintLeaf(context, x, y, long, angle, ['#2c6434', '#4c9444', '#94c460']);
}

function paintNearLeaves(context) {
	for (const [x, y, long, angle] of [[322, 204, 34, -2.5], [324, 198, 26, -2.1], [312, 206, 26, -1.9], [-2, 206, 30, -0.6], [-4, 200, 22, -1.1]])
		paintLeaf(context, x, y, long, angle, ['#10301c', '#1c4c2c', '#34743c']);
}

//the long shadows to the right of the sign, the stool, the cool box with its radio, the bucket and the tin of worms
function paintCastShadows(context, width, height) {
	const long = 1.1,
		cast = (left, right, foot, low, high) => [left + low * long, foot - low * long * 0.22, right + low * long, foot - low * long * 0.22,
			right + high * long, foot - high * long * 0.22, left + high * long, foot - high * long * 0.22];

	paintShadows(context, width, height, [cast(100, 104, 163, 0, 26), cast(84, 121, 163, 26, 52), cast(221, 239, 159, 0, 14),
		cast(252, 276, 157, 0, 14), cast(256, 271, 157, 14, 23), cast(161, 175, 164, 0, 13), cast(182, 190, 167, 0, 7)], '#3c2838', 0.45);
}

//a day off: a stool, a cool box with a radio on it, worms, and a bucket for the fish
function paintGear(context) {
	//the fork that holds the rod
	track(context, [[188, 139], [188, 128]], '#5c4020', 2);
	track(context, [[188, 129], [185, 124]], '#80602c', 1);
	track(context, [[189, 129], [192, 124]], '#80602c', 1);

	track(context, [[223, 159], [236, 147]], '#80602c', 1);
	track(context, [[236, 159], [223, 147]], '#5c4020', 1);
	rect(context, 221, 145, 18, 3, ink);
	rect(context, 221, 145, 18, 2, '#6c8040');
	rect(context, 225, 145, 4, 2, '#c8b88c');

	rect(context, 252, 143, 24, 14, ink);
	rect(context, 253, 147, 22, 9, '#3c70a0');
	rect(context, 253, 144, 22, 3, '#f0f0e8');
	rect(context, 253, 154, 22, 2, '#2c5078');
	rect(context, 261, 149, 6, 3, '#f0f0e8');
	rect(context, 256, 134, 15, 9, ink);
	rect(context, 257, 135, 13, 7, '#a03c34');
	ellipse(context, 260, 138, 2, 2, '#2c2420');
	rect(context, 264, 136, 5, 2, '#f0d890');
	rect(context, 264, 140, 2, 1, '#e8e0d0');
	rect(context, 267, 140, 2, 1, '#e8e0d0');
	track(context, [[269, 133], [275, 122]], '#c8ccd0', 1);
	rect(context, 268, 144, 7, 12, fade('#1c2c48', 0.3));
	rect(context, 266, 135, 4, 7, fade('#1c2c48', 0.3));
	rect(context, 253, 144, 1, 12, fade('#fce8b0', 0.5));

	polygon(context, [160, 151, 176, 151, 174, 164, 162, 164], ink);
	polygon(context, [161, 152, 175, 152, 173, 163, 163, 163], '#98a4a8');
	polygon(context, [169, 152, 175, 152, 173, 163, 168, 163], '#6c787c');
	ellipse(context, 168, 152, 8, 2, '#c8d0d0');
	ellipse(context, 168, 152, 6, 1, '#1c2020');
	track(context, [[160, 152], [163, 156], [168, 158], [173, 156], [176, 152]], '#d8dcd8', 1);

	rect(context, 182, 160, 8, 7, ink);
	rect(context, 183, 161, 6, 5, '#b4bcbc');
	rect(context, 183, 163, 6, 1, '#c83c28');
	track(context, [[184, 160], [183, 157], [186, 158]], '#e08c7c', 1);
	track(context, [[188, 160], [190, 158]], '#c86c5c', 1);
}

//for those who can read, for those who cannot, and for those who do not believe it
function paintWarnings(context) {
	rect(context, 100, 136, 4, 27, '#5c4020');
	rect(context, 100, 136, 2, 27, '#8c6c3c');
	polygon(context, [83, 112, 121, 110, 122, 137, 84, 138], ink);
	polygon(context, [84, 113, 120, 111, 121, 136, 85, 137], '#e0c048');
	smallLettering(context, 'PERIGO', 91, 115, ink);
	ellipse(context, 101, 128, 9, 6, '#b03428');
	polygon(context, [109, 128, 116, 122, 115, 128, 116, 134], '#b03428');
	polygon(context, [98, 123, 104, 119, 107, 123], '#b03428');
	polygon(context, [91, 128, 98, 127, 98, 132, 93, 133], ink);
	for (const x of [93, 95, 97]) {
		rect(context, x, 128, 1, 2, '#ffffff');
		rect(context, x - 1, 131, 1, 1, '#ffffff');
	}

	rect(context, 96, 123, 3, 3, '#ffffff');
	rect(context, 96, 124, 1, 1, ink);

	//half a paddle
	track(context, [[126, 190], [156, 183]], '#5c4020', 3);
	track(context, [[126, 189], [156, 182]], '#b08850', 1);
	polygon(context, [154, 179, 168, 173, 171, 176, 169, 179, 173, 180, 170, 184, 158, 187], ink);
	polygon(context, [156, 180, 167, 175, 169, 176, 166, 179, 170, 181, 168, 183, 159, 185], '#c49858');
	rect(context, 158, 181, 7, 1, '#e0bc80');

	//all that is left of the last fish
	track(context, [[52, 187], [72, 184]], '#f0ecdc', 1);
	for (const [x, long] of [[57, 3], [60, 4], [63, 4], [66, 3]]) {
		const y = 187 - Math.round((x - 52) * 0.15);
		track(context, [[x, y - long], [x + 1, y], [x, y + long]], '#e0d8c0', 1);
	}
	ellipse(context, 50, 187, 4, 3, '#f0ecdc');
	rect(context, 48, 186, 2, 2, ink);
	track(context, [[76, 180], [72, 184], [77, 188]], '#f0ecdc', 1);
}

//the prints of army boots, in a straight line for a beer
function paintBootPrints(context) {
	for (let step = 0; step < 12; step++) {
		const x = 216 + step * 8,
			y = 170 + Math.round(step * 0.5) + step % 2 * 4;

		rect(context, x, y, 4, 2, '#7c5430');
		rect(context, x + 5, y, 2, 2, '#7c5430');
	}
}

//the rod lies in its fork, with or without him, and nothing bites
function paintRod(context, time) {
	const [x, y] = floatAt,
		bob = Math.round(Math.sin(time / 700)),
		ring = time / 260 % 9;

	for (const size of [ring, (ring + 4.5) % 9]) {
		const near = y + 3 + size / 4;
		track(context, [[x - 2 - size * 1.4, y + 2], [x - size * 0.7, near], [x + size * 0.7, near], [x + 2 + size * 1.4, y + 2]],
			size > 6 ? '#947444' : '#c8b07c', 1);
	}

	track(context, [[150, 97], [147, 106], [x, y - 3 + bob]], '#e8e4d470', 1);
	rect(context, x - 1, y - 2 + bob, 3, 2, '#e03c2c');
	rect(context, x - 1, y + bob, 3, 2, '#f4f0e4');
	track(context, [[209, 139], [188, 126], [166, 109]], '#3c2814', 2);
	track(context, [[209, 138], [188, 125], [166, 108], [150, 97]], '#c49048', 1);
	ellipse(context, 200, 136, 3, 3, ink);
	rect(context, 199, 135, 2, 2, '#a8b0b4');
}

//drops thrown up in a ring, and the waves that run away from it
function paintSplash(context, time) {
	const { at, x, y, size } = splash,
		since = time - at;

	if (since < 0 || since > splashTime)
		return;

	const way = since / splashTime,
		wide = (4 + way * 20) * size;

	for (const [part, color] of [[1, '#a88c5c'], [0.6, '#d8ccac']])
		paintRing(context, x, y + 1, wide * part, fade(color, 1 - way));

	const column = Math.sin(Math.min(1, since / 450) * Math.PI) * 26 * size;
	if (since < 450)
		polygon(context, [x - 5 * size, y + 1, x - 2 * size, y - column, x + 2 * size, y - column * 0.8, x + 5 * size, y + 1], '#e8e0c8');

	for (let drop = 0; drop < 16; drop++) {
		const aside = Math.cos(drop * 2.4) * (8 + drop % 5 * 4) * size,
			up = (22 + drop * 7 % 20) * size,
			fall = Math.min(1, since / (500 + drop % 4 * 90));

		if (fall < 1)
			rect(context, Math.round(x + aside * fall), Math.round(y - Math.sin(fall * Math.PI) * up), 2, drop % 3 ? 2 : 3, drop % 2 ? '#f4ecd4' : '#c8b07c');
	}
}

//a wave that runs away from something in the water, seen from the bank
function paintRing(context, x, y, wide, color) {
	const points = Array.from({ length: 17 }, (_, corner) => [x + Math.cos(corner * Math.PI / 8) * wide, y + Math.sin(corner * Math.PI / 8) * wide * 0.3]);
	track(context, points, color, 1);
}

//the rod in Marinel's hands, the line, and whatever is on it. He faces the left; the places are in the picture, for where he casts from
function paintCast(context, time, g) {
	const { stage, at, what } = fishing,
		since = time - at,
		[x, y] = caster,
		size = g.player.scale,
		inHand = [x - 11 * size, y - 38 * size],
		[toX, toY] = castTo,
		strain = stage === 'pulls' ? Math.round(Math.sin(time / 45) * 2) : 0,
		tip = stage === 'back' ? [x + 30, y - 78] : ['pulls', 'catches'].includes(stage) ? [x - 22, y - 66 + strain] : [x - 28, y - 68],
		grip = stage === 'back' ? [x + 1, y - 46 * size] : inHand,
		under = [tip[0], tip[1] + 24];

	if (['back', 'out', 'waits', 'pulls', 'catches', 'hangs'].includes(stage))
		paintHeldRod(context, grip, tip, stage === 'pulls' || stage === 'catches');

	if (stage === 'back')
		paintFloat(context, tip[0] + 3, tip[1] + 12, tip);
	else if (stage === 'out') {
		const part = Math.min(1, since / castTime);
		paintFloat(context, tip[0] + (toX - tip[0]) * part, tip[1] + (toY - tip[1]) * part - Math.sin(part * Math.PI) * 16, tip);
	}
	else if (stage === 'waits')
		paintFloat(context, toX, toY + Math.round(Math.sin(time / 200)), tip);
	else if (stage === 'pulls') {
		paintFloat(context, toX + strain, toY + 3, tip);
		const wide = 5 + time / 60 % 8;
		paintRing(context, toX, toY + 3, wide, '#d8ccac');
	}
	else if (stage === 'catches') {
		const part = Math.min(1, since / catchTime);
		paintCatch(context, what, toX + (under[0] - toX) * part, toY + (under[1] - toY) * part - Math.sin(part * Math.PI) * 14, tip, time);
	}
	else if (stage === 'hangs')
		paintCatch(context, what, under[0] + Math.sin(time / 260) * 2, under[1], tip, time);
	else if (stage === 'leaps') {
		const part = Math.min(1, since / 520),
			snap = since > 520 ? Math.sin(since / 57) * 3 : 0;

		paintPiranha(context, toX + (inHand[0] - 5 - toX) * part + snap, toY + (inHand[1] - toY) * part - Math.sin(part * Math.PI) * 20,
			{ open: since % 180 < 100, magazine: part < 1 });
		if (part === 1)
			paintMagazine(context, inHand[0] + 2, inHand[1] + 3);
	}
	else if (stage === 'bitten')
		paintPiranha(context, x - 14 * size, y - 44 * size + since / 50 % 2, { open: true, scared: true });
	else {
		const part = stage === 'falls' ? Math.min(1, since / catchTime) : 1,
			drift = stage === 'floats' ? since / 400 : 0;

		paintPiranha(context, x - 14 * size + (toX - x + 14 * size) * part - 6 * part - drift,
			y - 44 * size + (toY - y + 44 * size) * part - Math.sin(part * Math.PI) * 18 + (stage === 'floats' ? Math.round(Math.sin(time / 300)) : 0),
			{ belly: part > 0.4, scared: true });
		if (g.player.pose)
			paintMagazine(context, inHand[0], inHand[1] - 6);
	}
}

function paintHeldRod(context, [x, y], [tipX, tipY], bent) {
	const line = [[x + (x - tipX) * 0.2, y + (y - tipY) * 0.2], [x, y], [(x + tipX) / 2, (y + tipY) / 2 - (bent ? 7 : 0)], [tipX, tipY]];
	track(context, line.map(([right, down]) => [right, down + 1]), '#3c2814', 2);
	track(context, line, '#c49048', 1);
}

function paintFloat(context, x, y, tip) {
	track(context, [tip, [x, y - 2]], '#e8e4d490', 1);
	rect(context, Math.round(x) - 1, Math.round(y) - 2, 3, 2, '#e03c2c');
	rect(context, Math.round(x) - 1, Math.round(y), 3, 2, '#f4f0e4');
}

function paintCatch(context, what, x, y, tip, time) {
	track(context, [tip, [x, y - 4]], '#e8e4d490', 1);
	if (what === 'magazine')
		paintMagazine(context, x, y);
	else {
		const flap = Math.round(Math.sin(time / 50) * 2);
		track(context, [[x, y - 4], [x + 1, y], [x + flap, y + 4]], '#8c9ca4', 4);
		track(context, [[x - 1, y - 4], [x, y + 2]], '#e4ecec', 1);
		track(context, [[x + flap - 2, y + 7], [x + flap + 2, y + 7]], '#b04c3c', 2);
		rect(context, Math.round(x), Math.round(y) - 4, 1, 1, ink);
	}

	for (let drop = 0; drop < 3; drop++)
		rect(context, Math.round(x + drop * 2 - 2), Math.round(y + 7 + (time / 14 + drop * 9) % 26), 1, 2, '#e8e0c8');
}

function paintMagazine(context, x, y) {
	polygon(context, [x - 3, y - 5, x + 2, y - 5, x + 3, y + 1, x + 5, y + 6, x, y + 7, x - 2, y + 2], '#3a3e44');
	track(context, [[x - 2, y - 4], [x - 1, y + 2], [x + 1, y + 6]], '#7c848c', 1);
	rect(context, Math.round(x) - 2, Math.round(y) - 7, 4, 2, '#d8a848');
}

//all jaw, with its head to the right; belly turns it over
function paintPiranha(context, x, y, { open = false, belly = false, scared = false, magazine = false }) {
	context.save();
	context.translate(Math.round(x), Math.round(y));
	if (belly)
		context.scale(1, -1);

	polygon(context, [-7, 0, -12, -5, -11, 0, -12, 5], '#7c3428');
	polygon(context, [-3, -5, 1, -9, 4, -5], '#4c5c58');
	ellipse(context, 0, 0, 8, 6, '#64787a');
	ellipse(context, 0, 2, 7, 4, '#c84c30');
	rect(context, -5, -4, 7, 1, '#a4b8b4');
	if (open) {
		polygon(context, [3, 0, 10, -4, 10, 5], '#5c1418');
		for (const tooth of [5, 7, 9]) {
			rect(context, tooth, -2 - (tooth - 5) / 2, 1, 2, '#f8f4e8');
			rect(context, tooth, 1 + (tooth - 5) / 2, 1, 2, '#f8f4e8');
		}
	}
	else {
		for (const tooth of [4, 6])
			rect(context, tooth, 0, 1, 2, '#f8f4e8');
	}

	rect(context, 2, -4, scared ? 3 : 2, scared ? 3 : 2, '#f8f0c0');
	rect(context, 3, -3, 1, 1, ink);
	context.restore();
	if (magazine)
		paintMagazine(context, x + 10, y);
}

function paintLife(context, time, g) {
	paintFallingWater(context, time);

	//a log on its way down the river, and one that only looks like a log
	const drift = 340 - time / 160 % 380,
		logY = onWater(drift, 0.34);

	track(context, [[drift - 9, logY + 2], [drift + 9, logY]], '#3c2814', 4);
	track(context, [[drift - 9, logY + 1], [drift + 9, logY - 1]], '#80603c', 1);
	rect(context, Math.round(drift) + 2, logY - 4, 1, 3, '#5c4020');
	paintCaiman(context, time);

	for (const [centre, part, half, speed] of [[104, 0.66, 20, 2300], [128, 0.8, 13, -1700], [60, 0.4, 16, 2900]]) {
		const angle = time / speed,
			x = Math.round(centre + Math.cos(angle) * half),
			y = onWater(centre, part) + Math.round(Math.sin(angle) * half * 0.22),
			ahead = Math.sin(angle) * speed > 0 ? -1 : 1;

		polygon(context, [x - ahead * 3, y, x - ahead * 2, y - 5, x + ahead * 3, y], '#7c3428');
		rect(context, x - 4, y, 9, 1, '#d8ccac');
		rect(context, x - ahead * 8 - 2, y + 1, 5, 1, '#a88c5c');
	}

	//the only fish that shows itself does so behind his back
	if (gone(g) || g.actor('fisherman').dir === 'W')
		paintJump(context, time % 6400 / 1100);

	paintHeron(context, time);
	for (const [index, color] of ['#3cb4d8', '#e05c3c'].entries()) {
		const stop = Math.floor(time / 1600 + index * 0.5),
			way = Math.min(1, (time / 1600 + index * 0.5) % 1 * 3),
			at = number => index || number % 3 ? [146 + number * 37 % 50, 84 + number * 23 % 22] : [150, 96],
			[[fromX, fromY], [toX, toY]] = [at(stop), at(stop + 1)],
			x = Math.round(fromX + (toX - fromX) * way),
			y = Math.round(fromY + (toY - fromY) * way);

		rect(context, x, y, 5, 1, color);
		rect(context, x + 1, y - 1 - Math.floor(time / 70) % 2, 1, 1, '#f0fcfc');
		rect(context, x + 2, y - 1 - Math.floor(time / 70) % 2, 1, 1, '#f0fcfc');
	}
}

function paintFallingWater(context, time) {
	for (let drop = 0; drop < 14; drop++) {
		const y = (time / 26 + drop * 17) % 39;
		rect(context, 269 + drop * 5 % 14, 18 + Math.round(y), 1, Math.min(6, 39 - Math.round(y)), drop % 3 ? '#ffffff' : '#88b4c4');
	}

	for (const [x, size, speed] of [[268, 9, 1300], [278, 11, 1700], [288, 8, 1100]])
		ellipse(context, x, 56 - Math.round(Math.sin(time / speed) * 2), size, 4, '#f0f8f858');
}

function paintCaiman(context, time) {
	const x = 190,
		y = onWater(x, 0.5) + Math.round(Math.sin(time / 1300) * 0.6);

	ellipse(context, x, y + 1, 18, 2, '#40301c');
	rect(context, x - 14, y - 2, 27, 3, '#4c4828');
	for (let scale = 0; scale < 6; scale++)
		rect(context, x - 4 + scale * 3, y - 3, 2, 1, '#6c6838');
	rect(context, x - 19, y - 1, 7, 2, '#4c4828');
	rect(context, x - 18, y - 2, 1, 1, '#6c6838');
	rect(context, x - 11, y - 4, 4, 2, '#4c4828');
	if (time % 4700 > 1500 && time % 4700 % 1700 > 180)
		rect(context, x - 10, y - 4, 2, 2, '#f0d040');

	rect(context, x - 23, y + 2, 12, 1, '#a88c5c');
}

//part 0 to 1 is the jump, up to 2 the rings it leaves
function paintJump(context, part) {
	const x = 258 + Math.round(Math.min(part, 1) * 20),
		y = onWater(268, 0.62);

	if (part < 1) {
		const up = Math.round(Math.sin(part * Math.PI) * 17),
			tilt = Math.round((0.5 - part) * 6);

		track(context, [[x - 4, y - up + tilt], [x, y - up - 1], [x + 4, y - up - tilt]], '#8c9ca4', 4);
		track(context, [[x - 4, y - up + tilt - 1], [x + 3, y - up - tilt - 2]], '#e4ecec', 1);
		rect(context, x + 3, y - up - tilt - 1, 1, 1, ink);
		track(context, [[x - 5, y - up + tilt], [x - 8, y - up + tilt + 3]], '#b04c3c', 2);
	}
	else if (part < 2) {
		const wide = Math.round((part - 1) * 11) + 3;
		rect(context, x - wide, y + 1, wide * 2, 1, '#d8ccac');
		rect(context, x - wide + 3, y - 1, wide * 2 - 6, 1, '#a88c5c');
	}
}

//on its rock, with one leg up; now and then it looks into the water
function paintHeron(context, time) {
	const x = 240,
		y = onWater(238, 0.7) - 6,
		fishing = time % 8300 > 6900;

	rect(context, x, y - 9, 1, 9, '#c8a040');
	track(context, [[x + 3, y - 9], [x + 4, y - 6], [x + 1, y - 5]], '#c8a040', 1);
	polygon(context, [x - 4, y - 14, x + 2, y - 17, x + 9, y - 11, x + 4, y - 8, x - 2, y - 9], '#7c94ac');
	polygon(context, [x + 1, y - 14, x + 11, y - 9, x + 4, y - 9], '#4c6078');
	if (fishing) {
		track(context, [[x - 3, y - 13], [x - 8, y - 14], [x - 10, y - 8]], '#e8ecec', 2);
		rect(context, x - 12, y - 8, 4, 3, '#e8ecec');
		track(context, [[x - 11, y - 5], [x - 12, y - 1]], '#e8b040', 1);
		return;
	}

	track(context, [[x - 3, y - 13], [x - 5, y - 18], [x - 2, y - 22]], '#e8ecec', 2);
	rect(context, x - 5, y - 25, 5, 3, '#e8ecec');
	rect(context, x - 3, y - 26, 6, 1, ink);
	rect(context, x - 4, y - 24, 1, 1, ink);
	rect(context, x - 10, y - 24, 5, 1, '#e8b040');
}
