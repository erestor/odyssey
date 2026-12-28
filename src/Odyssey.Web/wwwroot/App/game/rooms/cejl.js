import { clamp } from '../../engine/canvas.js';
import { ground } from '../../engine/figure.js';
import { blend, ellipse, fade, finish, glow, polygon, rect, seeded, track } from '../../engine/paint.js';
import { briefcaseColor, loseBriefcase, regainBriefcase } from '../briefcase.js';
import { sideExit, streetFloor, streetRoom } from '../brno.js';
import { dressed, paintHeld, paintPerson } from '../people.js';
import { lettering, paintBricks, paintDuskCloud, paintOn, paintShaded, paintShadows, partPainter, plane, shadeOn } from '../view.js';

//the Radost theatre stands on its own across a wide street with a tram line, seen at its corner: the front on the left,
//the side of the same block, and the hall of iron and glass behind it running away to the right
const front = plane(82, 118, 60, 200, 126, 82),
	side = plane(200, 126, 82, 232, 123, 70),
	hall = plane(232, 123, 54, 314, 117, 38),
	houseLeft = plane(0, 119, 92, 18, 121, 98),
	houseRight = plane(18, 121, 98, 72, 114, 64),
	lamp = { x: 222, y: 60 }, //the light of the only lamp that works
	tram = { rail: 133, length: 226, every: 38000, takes: 7000 },
	muggers = ['gang', 'gangSmoker', 'gangTosser', 'sheriff'],
	blows = ['gang', 'sheriff', 'gangTosser', 'gangSmoker', 'gang', 'gangSmoker', 'sheriff', 'gangTosser'], //who hits, one after another
	blowTime = 330, //the pace of the sound of the punches, which has four of them
	fallTime = 420,
	dustTime = 700,
	sprayTime = 1500, //the length of the sound of the spray
	gasTime = 2600, //how long a puff of the gas hangs in the air
	scatter = seeded(7),
	puffs = Array.from({ length: 48 }, () => ({ reach: 14 + scatter() * 62, rise: scatter() * 34 - 20, size: 4 + scatter() * 6 }));

//when and where Marinel was last hit, when he fell, and when and where he sprayed the gas; only the picture depends on them,
//so they are not kept in the saved game
let blow = { at: -Infinity, x: 0, y: 0 },
	fellAt = -Infinity,
	spray = { at: -Infinity, x: 0, y: 0 };

//Cejl, on the way to Ludwig: the gang mugs Marinel the first time, then only eyes him
export default {
	name: 'rooms.cejl',
	music: 'brno',
	...streetRoom,
	background: paintBackground,
	entries: {
		map: { x: 30, y: 182, dir: 'E' },
		ludwig: { x: 290, y: 182, dir: 'W' }
	},
	//the gang, gone with the briefcase, is back at the lamp the next time
	beforeEnter: g => muggers.forEach(id => g.actor(id).reset()),
	onEnter: async g => {
		if (!g.flag('mugged'))
			await g.cutscene(mugging);
	},
	objects: [
		{
			id: 'life',
			baseline: 2,
			draw: paintLife
		},
		{
			id: 'front',
			baseline: 3,
			draw: paintFront
		},
		sideExit('map', 'cejl.brno', 'left'),
		sideExit('ludwig', 'cejl.ludwigsHouse', 'right', 'ludwigHouse', 'cejl'),
		{
			id: 'radost',
			name: 'cejl.radost',
			polygon: [82, 58, 122, 40, 142, 22, 162, 34, 200, 42, 232, 52, 314, 78, 314, 117, 232, 123, 200, 126, 82, 118],
			look: g => g.say('cejl.radostTheatrePuppetsForChildren') //The Radost theatre. Puppets for children by day. Tonight the show is me.
		},
		{
			id: 'pastimes',
			baseline: 170,
			draw: paintPastimes
		},
		//Marinel on the ground, and the briefcase he has dropped until the boss picks it up
		{
			id: 'fallen',
			baseline: 180,
			visible: g => !g.player.visible,
			draw: paintFallen
		},
		{
			id: 'briefcase',
			baseline: 183,
			visible: g => !g.player.visible && !g.flag('gangStash'),
			draw: paintDropped
		},
		{
			id: 'blows',
			baseline: 200,
			draw: paintBlows
		},
		{
			id: 'gas',
			baseline: 200,
			draw: paintGas
		},
		{
			id: 'pistol',
			name: 'cejl.pistol',
			x: 148,
			y: 174,
			width: 14,
			height: 9,
			item: 'waterPistol',
			visible: g => g.flag('mugged'),
			draw: paintPistol,
			look: g => g.say('cejl.waterPistolYoungestOfGang') //A water pistol. The youngest of the gang forgot it in the scuffle.
		}
	]
};

//the tear gas from the pawnshop: the gang cries, and Marinel searches them for his briefcase
export async function gasGang(g) {
	await g.cutscene(async () => {
		await g.walk(144, 178);
		g.face('E');
		await g.say('cejl.smileBoys'); //Smile, boys.
		const gassed = sprayGas(g);
		await g.narrate('cejl.marinelSpraysTearGasGang'); //Marinel sprays the tear gas. The gang weeps like a matinee audience at the Radost.
		await gassed;
		g.take('tearGas');
		await g.walk(161, 179);
		g.face('E');
		g.pose('frisks');
		await g.say('cejl.excuseMeJustLooking'); //Excuse me. Just looking for my things.
		g.sound('item');
		regainBriefcase(g);
		g.setFlag('gassedGang');
		await g.walk(146, 179);
		g.face('E');
		g.pose('hugging');
		await g.say('cejl.myBriefcaseWithEverything'); //My wallet. And the briefcase, with everything in it. Even the price list is still sealed. The Black Sheriffs are off duty, I hope.
		[undefined, 'gang', 'gangSmoker', 'gangTosser'].forEach(id => g.pose(null, id)); //from now on crying is the work of the gang
	});
}

//the gas reaches the boss first and then those behind him, and hangs in the air for a while after the can is empty
async function sprayGas(g) {
	const { player } = g;
	g.pose('sprays');
	await g.wait(250);
	g.sound('spray');
	spray = { at: g.time, x: player.x + 17, y: player.y - 41 };
	const crying = [weep(g, 'gang', 300), weep(g, 'gangSmoker', 700), weep(g, 'gangTosser', 950)];
	await g.wait(sprayTime + 200);
	g.pose(null);
	await Promise.all(crying);
	await g.wait(gasTime / 2);
}

//one of them throws up his hands when the gas gets to him, and then it is too late
async function weep(g, id, after) {
	await g.wait(after);
	g.face('W', id);
	g.pose('reels', id);
	await g.wait(450);
	g.pose('cries', id);
}

async function mugging(g) {
	const sheriff = g.actor('sheriff');
	await g.walk(120, 180);
	await g.say('gang', 'cejl.niceBriefcase'); //Nice briefcase.
	const answers = ['cejl.itsSealed', 'cejl.itsFromMacrospore', 'cejl.imJustPassingThrough'], //It's sealed. | It's from Macrospore. | I'm just passing through.
		replies = ['cejl.weLikeSealed', 'cejl.weLikeMacrospore', 'cejl.soIsYourBriefcase'], //We like sealed. | We like Macrospore. | So is your briefcase.
		answer = await g.choose(answers, { shuffle: true });

	await g.say(answers[answer]);
	await g.say('gang', replies[answer]);
	sheriff.visible = true;
	await g.walk(250, 176, 'sheriff');
	await g.say('cejl.lawOfficersTheseMen'); //The law! Officers, these men...
	await g.say('sheriff', 'cejl.blackSheriffsWeKeepPeace'); //Black Sheriffs. We keep the peace around here.
	const smoker = closeIn(g, 'gangSmoker', 98, 182),
		tosser = closeIn(g, 'gangTosser', 130, 163);

	await g.say('gang', 'cejl.eveningBoys'); //Evening, boys.
	await g.say('sheriff', 'cejl.evening'); //Evening.
	const others = [smoker, tosser, closeIn(g, 'sheriff', 107, 166), closeIn(g, 'gang', 142, 182)];
	g.pose('hugging');
	await g.say('cejl.oh'); //...oh.
	await Promise.all(others);
	await beatUp(g);
	await rob(g);
	await walkAway(g);
	await g.narrate('cejl.someTimeLater'); //Some time later...
	await comeRound(g);
	g.pose('neck');
	await g.say('cejl.myBriefcaseGone'); //My wallet. And the briefcase, with everything in it.
	g.pose('pocket');
	await g.say('cejl.theyLeftMePockets'); //They left me my pockets. Generous.
	g.pose(null);
}

//the side to turn to, also to somebody who stands more behind than beside, as the fight is seen from the side
function sideOf(actor, other) {
	return other.x < actor.x ? 'W' : 'E';
}

//one of them comes up to Marinel, a fist ready
async function closeIn(g, id, x, y) {
	await g.walk(x, y, id);
	g.face(sideOf(g.actor(id), g.player), id);
	g.pose('windsUp', id);
}

//blows from all sides, and one more from the boss, for which the others make room
async function beatUp(g) {
	for (const [index, id] of blows.entries()) {
		if (index % 4 === 0)
			g.sound('punches');

		await hit(g, id);
		g.pose('windsUp', id);
		g.pose('hugging');
		await g.wait(blowTime / 2);
	}

	g.face('E');
	await g.walk(54, 185, 'gangSmoker');
	g.face('E', 'gangSmoker');
	g.sound('doorBang');
	await hit(g, 'gang');
	g.player.visible = false;
	fellAt = g.time;
	await g.wait(fallTime);
	g.sound('thud');
	g.setFlag('mugged');
	await g.wait(dustTime);
}

async function hit(g, id) {
	const { player } = g,
		attacker = g.actor(id);

	g.face(sideOf(player, attacker));
	g.pose('punches', id);
	g.pose('struck');
	blow = { at: g.time, x: player.x + Math.sign(attacker.x - player.x) * 5, y: player.y - 38 };
	await g.wait(blowTime / 2);
}

//the boss picks up the briefcase, while one of his men goes through the pockets
async function rob(g) {
	const boss = g.actor('gang'),
		smoker = g.actor('gangSmoker');

	g.pose(null, 'gangTosser');
	g.pose(null, 'sheriff');
	g.pose(null, 'gang');
	await g.walk(80, 185, 'gangSmoker');
	g.face('E', 'gangSmoker');
	for (const [id, actor] of [['gangSmoker', smoker], ['gang', boss]]) {
		actor.sitting = true;
		g.pose('grabs', id);
		await g.wait(500);
	}

	g.sound('item');
	loseBriefcase(g);
}

//they leave past the side of the screen, the boss with the briefcase
async function walkAway(g) {
	const actors = muggers.map(id => g.actor(id));
	actors.forEach(actor => actor.walk([{ x: 345, y: actor.y }])); //not g.walk, as they go on past the side of the screen
	g.pose('carries', 'gang');
	while (actors.some(actor => actor.walking))
		await g.wait(50);

	actors.forEach(actor => {
		actor.visible = false;
	});
}

//Marinel sits up and gets to his feet
async function comeRound(g) {
	const { player } = g;
	player.visible = true;
	player.sitting = true;
	g.pose('dazed');
	await g.wait(900);
	player.sitting = false;
}

//The light: an autumn dusk, a little later than at Napoleon's. The sun is low on the left behind the camera, about to set: it warms
//the faces turned to the left (the end wall of the corner house, the front of the theatre, the tops of the gable and the cornice)
//and throws long shadows to the right, while the side of the theatre, the long wall of the corner house and the glass hall lie in
//a cool violet shade. The portal, a few windows and the one lamp that works are lit. The factory far behind is hazy, close to the
//colours of the sky, and our pavement, nearest, is the darkest.
function paintBackground(context, width, height) {
	blend(context, 0, 0, width, 120, ['#2a2c5c', '#4a4a80', '#8a7aa4', '#d8968c', '#f4c094'], 40);
	glow(context, 0, 104, 130, 56, '#f8d0a0', 0.6, 12);
	for (const [x, y, wide] of [[20, 22, 60], [96, 14, 50], [226, 36, 70], [180, 20, 34]])
		paintDuskCloud(context, x, y, wide, -40);

	paintFactory(context, width);
	paintCornerHouse(context);
	paintHall(context);
	paintSide(context);
	paintTheatre(context);
	paintStreet(context, width);
	paintGreen(context);
	paintWires(context, width);
	paintOurPavement(context, width, height);

	//the long shadows of the lamps, the bins, the Škoda and the tree, and the light of the lamp on the wall and the pavement under it
	const shadows = [[63, 158, 66, 158, 132, 141, 129, 141], [227, 160, 230, 160, 296, 143, 293, 143], [14, 158, 48, 158, 64, 154, 30, 154],
		[234, 157, 300, 157, 317, 153, 251, 153], [288, 122, 292, 122, 320, 115, 316, 115]];

	paintShadows(context, width, height, shadows, '#2a2448', 0.4);
	glow(context, lamp.x - 2, lamp.y + 2, 26, 20, '#f8d890', 0.4);
	glow(context, lamp.x - 11, 172, 46, 10, '#f8d890', 0.25, 12);

	finish(context, width, height, { light: '#f8d0a0', shade: '#1e1c40', tone: 0.2, vignette: 0.4, colors: 192 });
}

//the grey factory behind the hall, in the haze of the evening, with the sky in its windows and one still lit
function paintFactory(context, width) {
	blend(context, 238, 60, width - 238, 58, ['#8a7c98', '#7a7088', '#6e6880'], 12);
	rect(context, 238, 58, width - 238, 3, '#5a5470');
	rect(context, 238, 58, width - 238, 1, '#b08c98');
	for (let y = 65; y < 100; y += 14) {
		for (let x = 242; x < width; x += 13) {
			rect(context, x, y, 9, 8, '#4a4a68');
			rect(context, x, y, 9, 3, '#6a6488');
			rect(context, x + 4, y, 1, 8, '#7a7088');
			rect(context, x, y, 9, 1, fade('#c8a8b0', 0.4));
		}
	}

	rect(context, 238, 58, width - 238, 60, fade('#c8a0a8', 0.15));
	glow(context, 272, 69, 12, 9, '#f8d090', 0.4);
	rect(context, 268, 65, 9, 8, '#f0c060');
	rect(context, 272, 65, 1, 8, '#b08048');
}

//the yellow house on the corner, four floors under a red roof: its end wall in the last sun, the long wall in the shade
function paintCornerHouse(context) {
	const roof = [...houseLeft(0, 1), ...houseLeft(1, 1), ...houseRight(1, 1), 62, 40, 30, 14, 0, 18];
	paintShaded(context, roof, ['#c86c4c', '#8a4038', '#5a2c3a'], 10);
	track(context, [[0, 18], [30, 14]], '#f0a070', 1);
	shadeOn(context, houseLeft, 0, 1, 0, 1, ['#f8d080', '#ecb468', '#bc8c64'], 10);
	shadeOn(context, houseRight, 0, 1, 0, 1, ['#b08a5c', '#8a7064'], 10, true);
	const sunny = { band: '#fce0a0', frame: '#fbe8c8', glass: ['#c0a8b8', '#5a5478', '#3a3a5c'] },
		shady = { band: '#b89878', frame: '#b0a49c', glass: ['#7a7090', '#3a3e5c', '#2a2e48'] },
		walls = [[houseLeft, [0.15, 0.6], sunny], [houseRight, [0.08, 0.26, 0.44, 0.62, 0.8], shady]];

	for (const [wall, columns, { band, frame, glass }] of walls) {
		paintOn(context, wall, 0, 1, 0.96, 1, band);
		paintOn(context, wall, 0, 1, 0.9, 0.96, fade('#3a2840', 0.25));
		paintOn(context, wall, 0, 1, 0.24, 0.26, band);
		paintOn(context, wall, 0, 1, 0.22, 0.24, fade('#3a2840', 0.2));
		paintOn(context, wall, 0, 1, 0, 0.05, '#5a4440');
		for (const [floor, low] of [0.06, 0.31, 0.53, 0.75].entries()) {
			for (const from of columns) {
				const to = from + (wall === houseLeft ? 0.28 : 0.1),
					lit = floor === 2 && from === 0.44 || floor === 1 && from === 0.08;

				paintOn(context, wall, from - 0.02, to + 0.02, low - 0.01, low + 0.16, frame);
				paintWindowGlass(context, wall, from, to, low, lit, glass);
			}
		}
	}

	for (const x of [14, 36, 52]) {
		rect(context, x, 12 + x / 4, 5, 12, '#5a3034');
		rect(context, x, 12 + x / 4, 2, 12, '#a85a44');
		rect(context, x - 1, 11 + x / 4, 7, 2, '#7a4a48');
		rect(context, x - 1, 11 + x / 4, 7, 1, '#e09870');
	}
}

//the panes of a window of the corner house, with the sky in them or the light of a room, and the shadow of the jamb on the left
function paintWindowGlass(context, wall, from, to, low, lit, glass) {
	if (lit) {
		const [x, y] = wall((from + to) / 2, low + 0.07);
		glow(context, x, y, 12, 10, '#f8d890', 0.4);
		shadeOn(context, wall, from, to, low, low + 0.14, ['#fff0b0', '#f0b858'], 6);
	}
	else
		shadeOn(context, wall, from, to, low, low + 0.14, glass, 6);

	paintOn(context, wall, from, from + (to - from) * 0.2, low, low + 0.14, fade('#1a1428', 0.3));
	paintOn(context, wall, from, to, low + 0.12, low + 0.14, fade('#1a1428', 0.3));
}

//the outline of an opening with a round top on a surface
function arch(surface, from, to, low, spring, rise) {
	const points = [surface(from, low)];
	for (let step = 0; step <= 8; step++) {
		const angle = Math.PI * (1 - step / 8);
		points.push(surface((from + to) / 2 + Math.cos(angle) * (to - from) / 2, spring + Math.sin(angle) * rise));
	}

	return [...points, surface(to, low)].flat();
}

//an opening with a round top on a surface, in one colour or shaded through several from its top down
function paintArch(context, surface, from, to, low, spring, rise, color) {
	if (Array.isArray(color))
		paintShaded(context, arch(surface, from, to, low, spring, rise), color, 8);
	else
		polygon(context, arch(surface, from, to, low, spring, rise), color);
}

//the low hall behind, in the shade: a row of arched windows of iron and glass under a flat roof, the evening sky in the glass
function paintHall(context) {
	polygon(context, [...hall(0, 0.98), ...hall(1, 0.98), ...hall(0.98, 1.16), ...hall(0, 1.2)], '#4a4258');
	track(context, [hall(0, 1.2), hall(0.98, 1.16)].map(point => point.map(Math.round)), '#b88c90', 1);
	shadeOn(context, hall, 0, 1, 0, 1, ['#6e6880', '#8a8298'], 10, true);
	paintOn(context, hall, 0, 1, 0.93, 1, '#4e4860');
	paintOn(context, hall, 0, 1, 0.33, 0.37, '#9a90a4');
	paintOn(context, hall, 0, 1, 0.31, 0.33, fade('#2a2440', 0.25));
	for (let window = 0; window < 8; window++) {
		const from = 0.02 + window * 0.122;
		paintArch(context, hall, from, from + 0.1, 0.38, 0.72, 0.16, '#4a4a5c');
		paintArch(context, hall, from + 0.012, from + 0.088, 0.4, 0.71, 0.14, window % 3 === 1 ? ['#e8b0a0', '#9a8aa8', '#5a6080'] :
			['#d8a8a0', '#8a86a8', '#4e5676']);
		paintOn(context, hall, from + 0.045, from + 0.055, 0.4, 0.84, '#4a4a5c');
		paintOn(context, hall, from + 0.01, from + 0.09, 0.54, 0.56, '#4a4a5c');
		paintOn(context, hall, from + 0.01, from + 0.09, 0.7, 0.715, '#4a4a5c');
	}
}

//the side of the theatre, in the shade, with a poster, fallen plaster and what the neighbourhood wrote on it
function paintSide(context) {
	shadeOn(context, side, 0, 1, 0, 1, ['#8c7c84', '#766c80'], 8, true);
	for (let up = 0.04; up < 0.26; up += 0.07)
		paintOn(context, side, 0, 1, up, up + 0.015, fade('#2a2440', 0.3));
	paintOn(context, side, 0, 1, 0.27, 0.3, '#9a8c94');
	polygon(context, [...side(0, 0.97), ...side(0.2, 0.98), ...side(0.35, 1.05), ...side(0.5, 1.08), ...side(0.65, 1.05), ...side(0.8, 0.98), ...side(1, 0.97),
		...side(1, 0.88), ...side(0, 0.88)], '#958894');
	paintOn(context, side, 0, 1, 0.87, 0.9, '#a89aa4');
	paintOn(context, side, 0, 1, 0.84, 0.87, '#4e4658');

	//a jester, the star of the season
	paintOn(context, side, 0.14, 0.86, 0.44, 0.78, '#5a1c24');
	paintOn(context, side, 0.18, 0.82, 0.46, 0.76, '#e8c860');
	const [x, y] = side(0.5, 0.58).map(Math.round);
	ellipse(context, x, y, 4, 5, '#f0c8a0');
	polygon(context, [x - 5, y - 3, x - 9, y - 9, x - 2, y - 8, x, y - 4], '#c02838');
	polygon(context, [x + 5, y - 3, x + 9, y - 9, x + 2, y - 8, x, y - 4], '#2850a0');
	rect(context, x - 2, y - 1, 1, 2, '#202020');
	rect(context, x + 2, y - 1, 1, 2, '#202020');
	rect(context, x, y + 1, 2, 1, '#e04040');
	rect(context, x - 2, y + 3, 5, 1, '#a02020');
	rect(context, x - 6, y + 7, 13, 2, '#c02838');
	paintOn(context, side, 0.14, 0.86, 0.44, 0.78, fade('#2a2450', 0.3));

	const bricks = [[220, 227], [217, 229], [219, 226]];
	paintBricks(context, 88, bricks, ['#7a4440', '#6a3a3a', '#844c44']);
	for (const [row, [from, to]] of bricks.entries())
		rect(context, from, 88 + row * 4, to - from, 4, fade('#2a2450', 0.3));

	track(context, [[204, 116], [206, 109], [209, 116], [211, 109], [214, 115], [217, 110], [219, 115]], '#b04888', 1);
	track(context, [[221, 110], [226, 112], [222, 117], [228, 118]], '#3a90a0', 1);
}

//a panel of stucco: a vase, and a stem with leaves and three flowers growing out of it, the recess shaded on the left and at the top
function paintOrnament(context, surface, from, to, low, high) {
	paintOn(context, surface, from, to, low, high, '#d4b090');
	paintOn(context, surface, from, from + 0.012, low, high, fade('#3a2838', 0.25));
	paintOn(context, surface, from, to, high - 0.02, high, fade('#3a2838', 0.25));
	const middle = (from + to) / 2;
	track(context, [surface(middle, low + 0.02), surface(middle, high - 0.04)], '#fff0d0', 1);
	for (const [index, part] of [0.3, 0.48, 0.66, 0.84].entries()) {
		const [x, y] = surface(middle, low + (high - low) * part).map(Math.round),
			wide = index % 2 ? 3 : 4;

		track(context, [[x - wide, y - 2], [x - wide + 1, y], [x, y + 1], [x + wide - 1, y], [x + wide, y - 2]], '#fff0d0', 1);
		if (index % 2) {
			rect(context, x - 1, y - 1, 3, 3, '#fff8e4');
			rect(context, x, y, 1, 1, '#c8987c');
		}
	}

	const [x, y] = surface(middle, low + 0.02).map(Math.round);
	polygon(context, [x - 3, y - 5, x + 4, y - 5, x + 2, y, x - 1, y], '#fce8c4');
	polygon(context, [x + 1, y - 5, x + 4, y - 5, x + 2, y, x, y], '#d8b494');
}

//the front, in the last sun: a portal with a round arch under a gable with a round window, tall windows and panels of stucco beside it
function paintTheatre(context) {
	shadeOn(context, front, 0, 1, 0, 1, ['#f8d8a4', '#eac094', '#cca48e'], 12);

	//the base of stone in bands, with an outbuilding on the left
	shadeOn(context, front, 0, 1, 0, 0.28, ['#d8b88c', '#b49a84'], 8);
	for (let up = 0.04; up < 0.28; up += 0.06)
		paintOn(context, front, 0, 1, up, up + 0.014, fade('#4a3438', 0.35));
	paintOn(context, front, 0, 1, 0.28, 0.31, '#fce8c0');
	paintOn(context, front, 0, 1, 0.26, 0.28, fade('#3a2838', 0.2));
	paintOn(context, front, 0.02, 0.14, 0, 0.2, '#3a3038');
	paintOn(context, front, 0.02, 0.035, 0, 0.2, '#5a4448');

	//a cornice that rises in a curve over the outer bays, lit from above, with its shadow under it
	for (const [from, to] of [[0, 0.16], [0.83, 1]]) {
		const middle = (from + to) / 2;
		polygon(context, [...front(from, 0.9), ...front(from, 1), ...front(middle - 0.04, 1.07), ...front(middle + 0.04, 1.07), ...front(to, 1), ...front(to, 0.9)],
			'#fce4b8');
	}

	paintOn(context, front, 0, 1, 0.93, 1.02, '#e4c8a0');
	paintOn(context, front, -0.01, 1.01, 0.88, 0.92, '#fff0cc');
	paintOn(context, front, 0, 1, 0.85, 0.88, fade('#3a2838', 0.35));

	for (const from of [0.04, 0.86])
		paintOrnament(context, front, from, from + 0.1, 0.36, 0.78);
	for (const from of [0.2, 0.68]) {
		paintArch(context, front, from - 0.015, from + 0.125, 0.33, 0.74, 0.07, '#fff0cc');
		paintArch(context, front, from, from + 0.11, 0.35, 0.73, 0.05, ['#b098b4', '#5a5680', '#2e3050']);
		paintOn(context, front, from, from + 0.015, 0.35, 0.73, fade('#1a1428', 0.3));
		paintOn(context, front, from + 0.05, from + 0.06, 0.35, 0.78, '#c8a888');
		for (const up of [0.48, 0.63])
			paintOn(context, front, from, from + 0.11, up, up + 0.015, '#c8a888');
	}

	//the middle bay stands out, with pillars at its sides and the gable over it, and throws its shadow to the right
	shadeOn(context, front, 0.34, 0.65, 0.3, 1.12, ['#fff0c4', '#f0d4a8'], 10);
	paintOn(context, front, 0.65, 0.665, 0.3, 1.08, fade('#3a2838', 0.25));
	for (const from of [0.33, 0.62]) {
		paintOn(context, front, from, from + 0.04, 0, 0.92, '#fff4d4');
		paintOn(context, front, from + 0.028, from + 0.04, 0, 0.92, '#d8b08c');
	}

	polygon(context, [...front(0.36, 1.1), ...front(0.36, 1.18), ...front(0.42, 1.2), ...front(0.45, 1.3), ...front(0.49, 1.35), ...front(0.53, 1.31), ...front(0.56, 1.21),
		...front(0.63, 1.19), ...front(0.63, 1.1)], '#fae4b8');
	const gableEdge = [front(0.36, 1.18), front(0.42, 1.2), front(0.45, 1.3), front(0.49, 1.35)];
	track(context, gableEdge.map(point => point.map(Math.round)), '#fff8e0', 1);
	paintOn(context, front, 0.32, 0.67, 1.08, 1.12, '#fff0cc');
	paintOn(context, front, 0.32, 0.67, 1.06, 1.08, fade('#3a2838', 0.35));
	const [roundX, roundY] = front(0.49, 1.23).map(Math.round);
	ellipse(context, roundX, roundY, 4, 4, '#fff0cc');
	ellipse(context, roundX, roundY, 2, 3, '#3a3458');
	rect(context, roundX, roundY - 2, 1, 1, '#b098b4');

	//the portal, lit from inside, its light on the stone round it
	const [doorX, doorY] = front(0.495, 0.2);
	glow(context, doorX, doorY, 28, 22, '#f8c878', 0.45);
	paintArch(context, front, 0.375, 0.615, 0, 0.5, 0.2, '#fff0cc');
	paintArch(context, front, 0.395, 0.595, 0, 0.49, 0.175, '#4a2c30');
	shadeOn(context, front, 0.41, 0.58, 0, 0.36, ['#fff0a8', '#f8c868', '#e8a048'], 10);
	paintOn(context, front, 0.395, 0.595, 0.36, 0.39, '#5a3a2a');
	for (const from of [0.395, 0.445, 0.49, 0.54, 0.585])
		paintOn(context, front, from, from + 0.012, 0, 0.36, '#5a3a2a');
	paintOn(context, front, 0.37, 0.62, 0, 0.025, '#f0d8b0');

	//the raised letters, each with its shadow
	const [nameX, nameY] = front(0.33, 0.84),
		slope = (front(1, 0.8)[1] - front(0, 0.8)[1]) / 118;

	lettering(context, 'RADOST', Math.round(nameX) + 1, nameY + 1 - nameX * slope, '#8a5a48', slope);
	lettering(context, 'RADOST', Math.round(nameX), nameY - nameX * slope, '#fff8e0', slope);

	//the posters of the season
	for (const [from, color, light] of [[0.235, '#a03040', '#f0d070'], [0.67, '#305898', '#f0f0e0'], [0.76, '#38704a', '#f0a050']]) {
		paintOn(context, front, from - 0.008, from + 0.068, 0.05, 0.26, '#fff0d8');
		paintOn(context, front, from + 0.068, from + 0.078, 0.04, 0.25, fade('#3a2838', 0.25));
		paintOn(context, front, from, from + 0.06, 0.065, 0.245, color);
		const [x, y] = front(from + 0.03, 0.17).map(Math.round);
		ellipse(context, x, y, 1, 2, light);
		rect(context, x - 2, y + 3, 5, 1, light);
	}
}

//the far pavement, the road and two tracks in worn paving, their rails shining with the sky
function paintStreet(context, width) {
	const random = seeded(12);
	const pavement = [0, 118, 72, 114, 82, 118, 200, 126, 232, 123, 314, 117, width, 117, width, 130, 0, 130];
	paintShaded(context, pavement, ['#a89490', '#8a7c84'], 6);
	rect(context, 0, 127, width, 2, '#c0aca4');
	rect(context, 0, 127, width, 1, '#dcc4b0');
	blend(context, 0, 129, width, streetFloor - 129, ['#6a6070', '#4e4a5e'], 12);
	for (const [top, high] of [[130, 6], [141, 7]]) {
		blend(context, 0, top, width, high, ['#706462', '#5a5058'], 4);
		for (let x = 0; x < width; x += 11 + random() * 6)
			rect(context, Math.round(x), top, 1, high, fade('#2a2430', 0.4));
		for (const y of [top, top + high - 2]) {
			rect(context, 0, y + 1, width, 1, '#2a2634');
			rect(context, 0, y, width, 1, '#d8bcac');
		}
	}

	for (let x = 6; x < width; x += 34)
		rect(context, x, 138, 16, 1, '#b8aca8');

	//the light of the portal on the pavement and the tracks before it
	glow(context, front(0.495, 0)[0], 125, 34, 7, '#f8c070', 0.4, 12);
}

//the tree by the pole, its crown in the sun on the left and in the shade on the right, and a low fence
function paintGreen(context) {
	const random = seeded(6),
		sunny = ['#e0a848', '#c88838', '#d89840', '#b07a3a'],
		shady = ['#5a4838', '#6a5438', '#4a4a3c', '#7a5a3a'];

	rect(context, 288, 96, 4, 26, '#3a2c30');
	rect(context, 288, 96, 1, 26, '#8a6448');
	track(context, [[290, 100], [282, 88]], '#3a2c30', 2);
	track(context, [[290, 98], [299, 86]], '#3a2c30', 2);
	for (let leaf = 0; leaf < 70; leaf++) {
		const angle = random() * 6.3,
			away = Math.sqrt(random()),
			across = Math.cos(angle) * away;

		ellipse(context, 290 + across * 18, 80 + Math.sin(angle) * away * 19, 4, 3,
			(across < 0.1 ? sunny : shady)[Math.floor(random() * 4)]);
	}

	rect(context, 262, 112, 58, 1, '#5a7a64');
	rect(context, 262, 119, 58, 1, '#2e4a40');
	for (let x = 262; x < 320; x += 4)
		rect(context, x, 111, 1, 12, '#2e4a40');
}

//the concrete pole, its left edge in the sun, and the web of wires that hangs on it
function paintWires(context, width) {
	polygon(context, [308, 8, 312, 8, 314, 125, 306, 125], '#a89a98');
	polygon(context, [311, 8, 312, 8, 314, 125, 312, 125], '#5a5468');
	polygon(context, [308, 8, 309, 8, 307, 125, 306, 125], '#e8c8a8');
	rect(context, 298, 14, 22, 2, '#2e2c3c');
	for (const x of [299, 305, 315])
		rect(context, x, 11, 2, 3, '#e0c8b0');

	track(context, [[0, 45], [160, 46], [width, 45]], '#24203a', 1);
	track(context, [[0, 25], [160, 27], [width, 25]], '#24203a', 1);
	track(context, [[310, 14], [240, 26], [160, 28], [60, 10], [42, 0]], '#24203a', 1);
	track(context, [[310, 18], [230, 44], [150, 47], [0, 34]], '#24203a', 1);
	track(context, [[0, 14], [70, 0]], '#24203a', 1);
	track(context, [[310, 12], [250, 0]], '#24203a', 1);
	for (const [x, y] of [[230, 27], [150, 27], [226, 45], [146, 46]])
		rect(context, x, y - 1, 3, 3, '#4a3a3c');
}

//cracked slabs, puddles with the sky in them, newspapers and glass
function paintOurPavement(context, width, height) {
	const random = seeded(23);
	rect(context, 0, streetFloor - 3, width, 3, '#b0a0a4');
	rect(context, 0, streetFloor - 3, width, 1, '#d8c0ac');
	rect(context, 0, streetFloor - 1, width, 1, '#3e3a4e');
	blend(context, 0, streetFloor, width, height - streetFloor, ['#807688', '#5e5870', '#45425a'], 12);
	for (const y of [164, 174, 186])
		rect(context, 0, y, width, 1, fade('#2a2638', 0.35));
	for (let x = -60; x < 400; x += 26)
		track(context, [[160 + (x - 160) * 0.92, streetFloor], [160 + (x - 160) * 1.2, height]], fade('#2a2638', 0.35), 1);

	for (const [x, y] of [[40, 168], [112, 188], [262, 178], [296, 166]])
		track(context, [[x, y], [x + 6, y + 4], [x + 9, y + 3], [x + 15, y + 8], [x + 13, y + 12]], fade('#1e1a2c', 0.5), 1);

	for (const [x, y, wide] of [[84, 193, 20], [270, 190, 26]]) {
		ellipse(context, x, y, wide, 4, '#3a3a5a');
		ellipse(context, x - 2, y - 1, wide - 5, 2, '#c08a88');
	}

	for (const [x, y] of [[62, 180], [130, 166], [286, 184]]) {
		polygon(context, [x + 4, y + 1, x + 14, y + 2, x + 12, y + 7, x + 2, y + 6], fade('#1e1a2c', 0.3));
		polygon(context, [x + 2, y, x + 12, y + 1, x + 10, y + 6, x, y + 5], '#e0d4c4');
		for (let line = 0; line < 2; line++)
			rect(context, x + 2, y + 2 + line * 2, 7, 1, '#9a8c88');
	}

	for (let piece = 0; piece < 16; piece++)
		rect(context, 232 + random() * 30, 166 + random() * 9, 1, 1, piece % 3 ? '#78b088' : '#d0f0d8');
}

//what stands on our side of the road: the bins, a dead lamp, a Škoda that will go nowhere, and the lamp of the gang,
//each with its edge to the left in the last sun
function paintFront(context) {
	for (const [x, color, shade, rim] of [[14, '#4a5a54', '#36443e', '#7a8a7c'], [32, '#5a5a60', '#44444a', '#8a8890']]) {
		polygon(context, [x, 134, x + 16, 134, x + 14, 158, x + 2, 158], color);
		polygon(context, [x + 11, 134, x + 16, 134, x + 14, 158, x + 10, 158], shade);
		track(context, [[x + 1, 135], [x + 2, 157]], rim, 1);
		rect(context, x - 1, 133, 18, 2, shade);
		rect(context, x - 1, 133, 12, 1, rim);
		for (const y of [141, 149])
			rect(context, x + 1, y, 14, 1, shade);
	}

	ellipse(context, 20, 130, 6, 5, '#26262c');
	ellipse(context, 28, 131, 4, 4, '#34343c');
	rect(context, 37, 127, 7, 6, '#b09060');
	rect(context, 37, 127, 2, 6, '#e0b878');
	rect(context, 44, 129, 2, 5, '#4a8050');
	ellipse(context, 10, 156, 6, 5, '#26262c');
	rect(context, 49, 155, 6, 3, '#c8c0a8');

	//somebody has hit it with a stone, and then with a car
	track(context, [[64, 158], [66, 100], [70, 62], [78, 56]], '#3a4440', 3);
	track(context, [[63, 158], [65, 100], [69, 62]], '#6a7a70', 1);
	polygon(context, [76, 54, 90, 57, 89, 61, 76, 58], '#2c3430');
	rect(context, 80, 60, 3, 1, '#8a948c');
	rect(context, 61, 154, 7, 5, '#3a4440');

	//no wheels, no bonnet, no hope
	polygon(context, [232, 144, 240, 142, 249, 131, 275, 131, 285, 142, 298, 144, 300, 153, 232, 153], '#a0602c');
	polygon(context, [243, 142, 251, 133, 261, 133, 261, 142], '#2a303c');
	polygon(context, [264, 133, 273, 133, 281, 142, 264, 142], '#2a303c');
	track(context, [[240, 142], [249, 131], [275, 131]], '#e09858', 1);
	track(context, [[252, 135], [256, 139], [254, 142]], '#c0d0d8', 1);
	rect(context, 232, 147, 68, 1, '#d89050');
	rect(context, 232, 149, 68, 4, '#7e4a2a');
	rect(context, 262, 143, 1, 9, '#6a3c18');
	rect(context, 264, 145, 3, 1, '#d0d0d0');
	for (const [x, y, wide] of [[238, 149, 9], [276, 150, 12], [290, 145, 5]])
		rect(context, x, y, wide, 2, '#5a2c14');
	for (const x of [242, 284]) {
		ellipse(context, x, 152, 6, 5, '#16161a');
		rect(context, x - 4, 153, 9, 2, '#a05040');
		rect(context, x - 3, 155, 7, 3, '#8a4436');
	}

	rect(context, 232, 145, 2, 3, '#f0e8c0');
	rect(context, 298, 146, 2, 3, '#802020');

	track(context, [[lamp.x + 6, 160], [lamp.x + 6, 66], [lamp.x + 4, 58], [lamp.x - 2, 56]], '#3a4440', 3);
	track(context, [[lamp.x + 5, 160], [lamp.x + 5, 66]], '#6a7a70', 1);
	rect(context, lamp.x + 3, 152, 7, 9, '#2c3430');
	rect(context, lamp.x + 3, 152, 1, 9, '#5a6a60');
	polygon(context, [lamp.x - 8, 55, lamp.x + 4, 54, lamp.x + 4, 59, lamp.x - 8, 59], '#2c3430');
}

//a fist drawn back and thrown, a squat to take something from the ground, and the walk away with the briefcase
export const brawlPoses = {
	windsUp: { side: true, lean: -0.1, hands: [[2.4, 17.6], [14.4, 17]] },
	punches: { side: true, lean: 0.24, hands: [[20.8, 14.6], [12, 20]] },
	grabs: { side: true, lean: 0.7, hands: [[16.6, 25.6], [15.4, 24.6]] },
	reels: { side: true, lean: -0.3, hands: [[17.4, 7.6], [18.4, 10.4]] },
	cries: cries(0),
	carries: { side: true, hands: [[9.4, 28.6], null], paint: brush => paintHeld(brush, [9.4, 30.4], 'E', { briefcase: briefcaseColor }) }
};

//the Black Sheriff does the same with his truncheon
export const raisesTruncheon = {
	side: true,
	lean: -0.1,
	hands: [[5, 5.4], [14.4, 17]],
	paint: ({ line }) => line([[5.4, 5.6], [2, -3]], '#18181c', 1.6)
};

export const swingsTruncheon = {
	side: true,
	lean: 0.24,
	hands: [[19.6, 14], [12, 20]],
	paint: ({ line }) => line([[20.4, 14.6], [27, 8.6]], '#18181c', 1.6)
};

const friendPoses = {
		...brawlPoses,
		smokes: { side: true, lean: -0.08, hands: [[14.6, 12.4], null], paint: ({ line }) => line([[12.4, 10.2], [16, 9.8]], '#f0f0f0', 0.9) },
		tosses: { side: true, lean: -0.08, hands: [[15, 22], null] }
	};

//the hands go up to the eyes, and tears run down; two who cry side by side sob in turns
function cries(turn) {
	const sob = index => (index + turn) % 2;
	return {
		frames: 2,
		fps: 3.8,
		side: true,
		lean: 0.16,
		hands: index => [[12.6, 7.4 + sob(index) * 0.6], [13, 7 + sob(index) * 0.6]],
		paint: ({ dot }, index) => dot(14, 11 + sob(index) * 3, 1, 1.6, '#a0d8f8')
	};
}

//two more of the gang lean at the lamp; one smokes, the other tosses a coin. After the gas they only cry
export const smokerCostume = dressed({
	coat: '#8a3430', inner: '#d8d0c0', trim: '#e8c860', top: 'open', pants: '#34405a', skin: '#b87c50', hair: '#241a16', poses: friendPoses
});

export const tosserCostume = dressed({
	coat: '#3a5a48', top: 'sweater', pants: '#2c2c34', skin: '#6e4228', hair: '#14100e', cap: '#b02830', poses: { ...friendPoses, cries: cries(1) }
});

//the smoke and the coin, while they lean at the lamp and nothing else is going on
function paintPastimes(context, time, g) {
	const idles = id => {
		const actor = g.actor(id);
		return actor.visible && !actor.walking && !actor.pose && !actor.attending && actor.x === actor.definition.x;
	};

	if (g.flag('gassedGang'))
		return;

	if (idles('gangSmoker')) {
		rect(context, 192, 124, 1, 1, time % 3600 < 900 ? '#ffb040' : '#c04020');
		for (let puff = 0; puff < 3; puff++) {
			const rise = (time / 90 + puff * 12) % 36;
			rect(context, 190 - Math.sin(rise / 6) * 2, 121 - rise, 2 + rise / 12, 2, fade('#d0d0d8', 0.4 * (1 - rise / 36)));
		}
	}

	if (idles('gangTosser'))
		rect(context, 209, 135 - Math.abs(Math.sin(time / 380)) * 9, 2, 2, '#f0f0f8');
}

//how far Marinel has fallen (0-1), faster and faster
function fallenAt(time) {
	return clamp((time - fellAt) / fallTime, 0, 1) ** 2;
}

//Marinel falls on his back and stays there with stars round his head
function paintFallen(context, time, g) {
	const { x, y, scale, definition } = g.player,
		fallen = fallenAt(time);

	paintPerson(context, x, y, ground * scale, definition.costume, { dir: 'E', pose: 'stunned', lying: 'W', fallen });
	if (fallen < 1)
		return;

	for (let star = 0; star < 3; star++) {
		const angle = time / 300 + star * Math.PI * 2 / 3;
		paintStar(context, x - 48 * scale + Math.cos(angle) * 9, y - 15 + Math.sin(angle) * 3);
	}
}

function paintStar(context, x, y) {
	const left = Math.round(x),
		top = Math.round(y);

	rect(context, left - 1, top, 3, 1, '#ffe060');
	rect(context, left, top - 1, 1, 3, '#ffe060');
	rect(context, left, top, 1, 1, '#ffffff');
}

//the briefcase drops from his arms
function paintDropped(context, time) {
	const fallen = fallenAt(time),
		x = 124 + Math.round(fallen * 8),
		y = 156 + Math.round(fallen * 17);

	rect(context, x - 2, y, 5, 1, '#241c18');
	rect(context, x - 2, y, 1, 2, '#241c18');
	rect(context, x + 2, y, 1, 2, '#241c18');
	rect(context, x - 6, y + 2, 13, 8, briefcaseColor);
	rect(context, x - 6, y + 2, 13, 1, '#a07850');
	rect(context, x - 6, y + 9, 13, 1, '#40261a');
	rect(context, x, y + 3, 1, 1, '#d8b050');
}

//a flash where a blow lands, and the dust when Marinel hits the pavement
function paintBlows(context, time) {
	const flash = (time - blow.at) / 130,
		dust = (time - fellAt - fallTime) / dustTime;

	if (flash >= 0 && flash < 1) {
		const size = 4 + Math.round(flash * 3);
		polygon(context, burst(blow.x, blow.y, size), '#f8c840');
		polygon(context, burst(blow.x, blow.y, size * 0.6), '#ffffff');
	}

	if (dust < 0 || dust >= 1)
		return;

	for (const [x, dir, size] of [[66, -1, 5], [78, -1, 4], [94, 1, 3], [112, 1, 4], [120, 1, 5]])
		ellipse(context, Math.round(x + dir * dust * 9), Math.round(181 - dust * size), size + dust * 4, 2 + dust * 2,
			fade('#b8a8a8', 0.5 * (1 - dust)));
}

//the jet out of the can, and the cloud of the gas that spreads over the gang and thins out
function paintGas(context, time) {
	const since = time - spray.at;
	if (since < 0 || since >= sprayTime + gasTime)
		return;

	if (since < sprayTime) {
		const wide = 3 + Math.floor(time / 60) % 2;
		polygon(context, [spray.x, spray.y, spray.x + 16, spray.y - wide, spray.x + 16, spray.y + wide, spray.x, spray.y + 1], fade('#f4f4dc', 0.6));
	}

	for (const [index, { reach, rise, size }] of puffs.entries()) {
		const age = (since - index * sprayTime / puffs.length) / gasTime;
		if (age < 0 || age >= 1)
			continue;

		//fast out of the can and slower and slower
		const spread = 1 - (1 - age) ** 4,
			radius = Math.round(1 + spread * size);

		ellipse(context, Math.round(spray.x + spread * reach), Math.round(spray.y + spread * rise - age * 8), radius + 1, radius,
			fade('#e4e8c8', 0.36 * (1 - age)));
	}
}

//a star with eight points
function burst(x, y, size) {
	return Array.from({ length: 16 }, (_, point) => {
		const angle = point * Math.PI / 8,
			away = point % 2 ? size * 0.45 : size;

		return [x + Math.cos(angle) * away, y + Math.sin(angle) * away];
	}).flat();
}

//what moves here: the puppet, the tram with its sparks, a cat, and the light of the lamp
function paintLife(context, time) {
	paintPuppet(context, time);
	const now = time % tram.every;
	if (now < tram.takes)
		paintTram(context, time, 320 - now / tram.takes * (320 + tram.length));
	if (now > 15000 && now < 24000)
		paintCat(context, time, (now - 15000) / 9000);
	if (now > 30000 && now < 30200)
		paintSpark(context, 150, 46);

	//it flickers, and the light falls on the pavement of the gang
	const tired = time % 5200 > 4500 && Math.floor(time / 80) % 2,
		light = fade('#ffe0a0', tired ? 0.05 : 0.15);

	polygon(context, [lamp.x - 7, lamp.y, lamp.x + 3, lamp.y, lamp.x + 34, 172, lamp.x - 56, 172], light);
	ellipse(context, lamp.x - 11, 172, 48, 11, light);
	rect(context, lamp.x - 7, 59, 10, 2, tired ? '#a08850' : '#fff4c8');
}

//a marionette in the arch of the portal
function paintPuppet(context, time) {
	const [x, top] = front(0.493, 0.64).map(Math.round),
		swing = Math.sin(time / 900) * 3,
		kick = Math.round(Math.sin(time / 450)),
		body = Math.round(x + swing);

	track(context, [[x - 3, top], [body - 4, top + 12]], '#c8c0a8', 1);
	track(context, [[x + 3, top], [body + 4, top + 12]], '#c8c0a8', 1);
	rect(context, x - 5, top - 1, 11, 1, '#8a5c34');
	rect(context, body - 1, top + 5, 4, 4, '#f0c8a0');
	polygon(context, [body - 2, top + 5, body + 4, top + 5, body + 1, top + 1], '#2850a0');
	rect(context, body - 2, top + 9, 6, 6, '#d03040');
	rect(context, body - 5, top + 11 - kick, 3, 2, '#d03040');
	rect(context, body + 4, top + 11 + kick, 3, 2, '#d03040');
	rect(context, body - 2, top + 15, 2, 5 - kick, '#e8c860');
	rect(context, body + 2, top + 15, 2, 5 + kick, '#e8c860');
}

const passengers = [
	{ coat: '#5a5468' },
	{ coat: '#6a4848', hair: '#8a8480', hat: '#4a4040', build: 'large' },
	{ coat: '#4a5a58', hair: '#8a5a30', build: 'woman', cut: 'bob' },
	{ coat: '#5a5048', hair: '#c8b088', build: 'woman', cut: 'bun' }
];

//a red and cream tram with its passengers, on the far track
function paintTram(context, time, x) {
	const left = Math.round(x),
		{ rail, length } = tram,
		random = seeded(Math.floor(time / tram.every) + 2);

	polygon(context, [left + 4, rail - 50, left + length - 4, rail - 50, left + length, rail - 40, left + length, rail - 5, left, rail - 5, left, rail - 36], '#e8dcc0');
	rect(context, left + 4, rail - 52, length - 8, 3, '#b8b0a0');
	rect(context, left, rail - 22, length, 15, '#b82828');
	rect(context, left, rail - 22, length, 1, '#e05048');
	rect(context, left + 2, rail - 7, length - 4, 4, '#3a3438');
	for (let window = left + 8; window < left + length - 20; window += 22) {
		rect(context, window, rail - 43, 18, 18, '#f8dc90');
		if (random() > 0.35) {
			const middle = window + 6 + Math.floor(random() * 7),
				look = passengers[Math.floor(random() * passengers.length)];

			paintPerson(context, middle, rail - 6, 34, look, { dir: 'W', low: rail - 25, tint: '#4a384858' });
		}
	}

	for (const door of [left + 30, left + 106, left + 182]) {
		rect(context, door, rail - 44, 18, 38, '#8a2020');
		rect(context, door + 2, rail - 42, 6, 30, '#f0d488');
		rect(context, door + 10, rail - 42, 6, 30, '#f0d488');
	}

	polygon(context, [left, rail - 42, left + 5, rail - 46, left + 5, rail - 24, left, rail - 24], '#384050');
	rect(context, left, rail - 14, 2, 4, '#fff8c0');
	for (const wheel of [left + 36, left + 54, left + 164, left + 182]) {
		ellipse(context, wheel, rail - 3, 5, 4, '#1c1a20');
		ellipse(context, wheel, rail - 3, 2, 1, '#6a6670');
	}

	//the pantograph, which sparks where it meets the wire
	track(context, [[left + 76, rail - 52], [left + 90, rail - 70], [left + 80, 46]], '#3a383e', 1);
	rect(context, left + 72, 46, 16, 1, '#1c1c26');
	if (Math.floor(time / 110) % 9 === 0)
		paintSpark(context, left + 80, 46);
}

function paintSpark(context, x, y) {
	ellipse(context, x, y, 8, 6, '#a0d0ff66');
	ellipse(context, x, y, 2, 2, '#ffffff');
	for (const [dx, dy] of [[-5, 4], [4, 6], [1, 9]])
		rect(context, x + dx, y + dy, 1, 1, '#fff0a0');
}

//a cat that crosses the tracks from the theatre to the bins, and grows as it comes nearer
function paintCat(context, time, way) {
	const x = Math.round(176 - way * 118),
		y = Math.round(126 + way * 27),
		size = 1 + way,
		step = Math.floor(time / 130) % 2,
		fur = '#17151c',
		part = partPainter(context, x, y, 1, size);

	part(0, 4, 7, 2.4, fur);
	part(-2, 6, 3, 2.6, fur);
	part(-2, 7, 0.8, 1, fur);
	part(0, 7, 0.8, 1, fur);
	part(7, 7 - step, 0.8, 4, fur);
	for (const leg of [0 - step, 1.6 + step, 4.6 - step, 6 + step])
		part(leg, 2, 0.8, 2, fur);
	rect(context, Math.round(x - 1.4 * size), Math.round(y - 5 * size), 1, 1, '#e0f060');
}

//green plastic with an orange muzzle and a tank of water
function paintPistol(context) {
	rect(context, 148, 176, 11, 3, '#48c048');
	rect(context, 148, 176, 11, 1, '#90f080');
	rect(context, 159, 176, 2, 3, '#f08030');
	rect(context, 149, 179, 3, 4, '#389838');
	rect(context, 153, 179, 2, 1, '#389838');
	rect(context, 150, 174, 5, 2, '#80d0f0');
}
