import { createCanvas } from '../../engine/canvas.js';
import { blend, clipped, ellipse, fade, finish, glow, polygon, rect, seeded, track } from '../../engine/paint.js';
import { jungleExit, paintEarth, paintForest, paintLeaf, paintTufts } from '../brazil.js';
import { guardGear } from '../hats.js';
import { moment } from '../moments.js';
import { paintPerson } from '../people.js';
import { paintShaded } from '../view.js';
import { ink, paintFlames, paintSmoke, reed } from './village.js';

//the terrorist camp: bullets thrown from a hiding place into the bush at the back send the guard all the way there to look, and he falls
//into his own jaguar trap. Until then Marinel does not leave the big leaves in the corner.
//Dundy sits tied up and unguarded in the lit hut, reading by a lamp, and the bayonet of the launcher cuts him free.
const guarded = g => !g.flag('guardInPit'),
	//the far edge of the clearing
	far = 96,
	fire = [86, 166],
	//the bush at the back of the camp, and the trap in front of it
	bushAt = [188, 110],
	trapAt = [186, 127],
	//behind the big leaves in the corner, where the guard cannot see him
	hiding = [42, 198],
	//the left and the right side of the open door of the lit hut
	litDoor = [228, 268],
	night = ['#10241c', '#1c3c28', '#34603c'],
	bush = {
		name: 'camp.bush',
		x: 170,
		y: 96,
		width: 36,
		height: 23,
		baseline: 2,
		draw: paintBush,
		look: g => g.say('camp.thickBushInJungleSomething') //A thick bush. In the jungle, something is always rustling.
	},
	//milliseconds between two bullets, their flight, and how long the bush shakes after them
	bullets = 3,
	bulletPause = 260,
	flight = 620,
	shaking = 700,
	//the fall, from the last step: the branches give way, he hangs in the air, drops, and reaches the bottom
	gives = 400,
	drops = 900,
	bottom = 1650,
	fallen = 2250;

//when the first bullet left the launcher and when the guard stepped on the trap; they only place what is painted, so they are not kept
//in the saved game
let shotAt = -Infinity,
	fallAt = Infinity;

const cut = moment(); //when Marinel cut the ropes

export default {
	name: 'rooms.camp',
	music: 'tension',
	//between the huts the ground is open as far as the trap at the back
	walkArea: [0, 156, 168, 156, 176, 137, 204, 137, 212, 156, 320, 156, 320, 199, 0, 199],
	scaling: { top: 137, topScale: 0.8, bottom: 199, bottomScale: 1.05 },
	background: paintBackground,
	entries: {
		map: { x: hiding[0], y: hiding[1], dir: 'E' }
	},
	stay: g => guarded(g) ? stayHidden : null,
	onEnter: g => {
		shotAt = -Infinity;
		fallAt = Infinity;
		g.actor('guard').visible = guarded(g);
	},
	objects: [
		{
			id: 'life',
			baseline: 1,
			draw: paintLife
		},
		{
			id: 'trap',
			baseline: 3,
			visible: guarded,
			draw: paintTrap
		},
		{
			id: 'fall',
			baseline: 4,
			visible: guarded,
			draw: paintFall
		},
		{
			id: 'bullets',
			baseline: 201,
			draw: paintBullets
		},
		{
			id: 'ropes',
			baseline: 157,
			draw: (context, time, g) => g.flag('dundyFree') ? paintCutRopes(context, cut.since(g)) : paintRopes(context)
		},
		{
			id: 'campfire',
			baseline: 166,
			draw: paintCampfire
		},
		{
			id: 'leaves',
			baseline: 200,
			draw: paintNearLeaves
		},
		jungleExit('map', 'camp.jungle', 'left'),
		{
			id: 'huts',
			name: 'camp.huts',
			x: 20,
			y: 86,
			width: 132,
			height: 66,
			look: g => g.say('camp.twoHutsFullOfSnoring'), //Two huts full of snoring. The terrorists sleep.
			interact: g => g.say('camp.letSleepingTerroristsLie') //Let sleeping terrorists lie.
		},
		{
			id: 'litHut',
			name: 'camp.litHut',
			x: 212,
			y: 82,
			width: 78,
			height: 74,
			walkTo: { x: 230, y: 170, dir: 'E' },
			look: g => g.say('camp.thirdHutWithLampBurning'), //The third hut, with a lamp burning. Somebody is reading in there.
			interact: g => talkToDundy(g)
		},
		{
			...bush,
			id: 'bush',
			visible: guarded,
			interact: stayHidden,
			useItem: {
				loadedLauncher: throwBullets,
				launcher: g => g.say('camp.launcherIsEmpty') //The launcher is empty.
			}
		},
		{
			...bush,
			id: 'unguardedBush',
			visible: g => !guarded(g),
			walkTo: { x: 202, y: 138, dir: 'N' },
			interact: g => g.say('camp.thornsNoThankYou') //Thorns. No, thank you.
		},
		{
			id: 'pit',
			name: 'camp.pit',
			x: 168,
			y: 119,
			width: 36,
			height: 16,
			baseline: 3,
			visible: g => !guarded(g),
			draw: paintPit,
			walkTo: { x: 202, y: 138, dir: 'W' },
			look: g => g.say('camp.jaguarTrapGuardForgotAbout'), //A jaguar trap. The guard forgot about it. Now he remembers.
			interact: g => g.say('guard', 'camp.getMeOutOfHere') //Get me out of here!
		}
	]
};

export async function stayHidden(g) {
	await g.say('camp.itsRightOutInOpen'); //It's right out in the open. The guard would see me.
}

export async function talkToDundy(g) {
	if (guarded(g)) {
		await stayHidden(g);
		return;
	}

	await g.say('dundy', 'camp.ohHelloHaveYouCome'); //Oh, hello. Have you come to rescue me? Splendid. One moment, I'll finish the chapter.
	await g.say('camp.youreTiedUp'); //You're tied up.
	await g.say('dundy', 'camp.yesItMakesTurningPages'); //Yes, it makes turning the pages a nuisance.
}

//the launcher comes apart for the bayonet
export async function takeApart(g) {
	if (guarded(g)) {
		await stayHidden(g);
		return;
	}

	if (g.has('bayonet')) {
		await g.say('camp.bayonetIsOffAlreadyNow'); //The bayonet is off already. Now the ropes.
		return;
	}

	await g.say('camp.ropesWantBladeLauncherHas'); //The ropes want a blade. The launcher has one built in.
	g.sound('bayonet');
	await g.narrate('camp.marinelTakesLauncherApartBayonet'); //Marinel takes the launcher apart. The bayonet comes off.
	g.give('bayonet');
}

//the sharp blade of the bayonet cuts the ropes
export async function cutFree(g) {
	await g.cutscene(async () => {
		await g.walk(231, 166);
		g.face(g.actor('dundy'));
		g.pose('cuts');
		g.sound('ropes');
		await g.wait(1300);
		cut.start(g);
		g.setFlag('dundyFree');
		g.pose(null);
		await g.wait(500);
		g.pose('cheers', 'dundy');
		await g.say('dundy', 'camp.freeHaquelSentYou'); //Free! Haquel sent you? Of course he did. Did I ever tell you about the time in Lima...
		g.pose(null, 'dundy');
	});
	g.setFlag('knowsShadow');
	await g.goTo('flightMap');
}

async function throwBullets(g) {
	const guard = g.actor('guard');
	await g.cutscene(async () => {
		await g.walk(...hiding);
		g.face('E');
		await g.say('camp.behindTheseLeavesHeCant'); //Behind these leaves he can't see me.
		g.pose('aiming');
		await g.wait(700);
		shotAt = g.time;
		for (let bullet = 0; bullet < bullets; bullet++) {
			g.sound('launcher');
			g.pose('launching');
			await g.wait(100);
			g.pose('aiming');
			await g.wait(bulletPause - 100);
		}
		g.sound('rustle');
		await g.wait(flight + shaking - bulletPause);
		g.pose(null);
		await g.say('guard', 'camp.whosThereJaguar'); //Who's there? A jaguar?
		await g.walk(204, 160, 'guard');
		await g.walk(188, 137, 'guard');
		guard.visible = false;
		fallAt = g.time;
		await g.wait(gives);
		g.sound('pitFall');
		await g.wait(fallen - gives);
		g.setFlag('guardInPit');
		await g.narrate('camp.guardFallsIntoPit'); //The guard falls into the pit. His own jaguar trap.
		await g.say('guard', 'camp.whoDugThis'); //Who dug this?!
	});
	g.take('loadedLauncher');
	g.give('launcher');
}

//seen from the edge of the jungle at dusk: a hiding place in front, the two dark huts and the lit one, and between them the way back
//to the trap and the bush; the sun has just set on the left, behind the jungle, and its afterglow outlines the treetops, while down in
//the clearing the evening is blue, and the only lights are the fire between the two dark huts and the lamp in the third
function paintBackground(context, width, height) {
	blend(context, 0, 0, width, far, ['#141838', '#2c2658', '#6c3868', '#c4585c', '#ec8c4c', '#f8c068', '#fcd078'], 48);
	glow(context, 30, far - 12, 190, 60, '#fcc070', 0.7, 16);
	for (const [x, y, half] of [[214, 23, 52], [60, 31, 44], [270, 42, 36], [120, 46, 40]])
		paintEveningCloud(context, x, y, half);
	for (const [x, y] of [[96, 8], [170, 12], [236, 6], [132, 20], [282, 14]])
		rect(context, x, y, 1, 1, '#f4ecf8');

	//by daylight first, and then the evening over all of it
	const day = createCanvas(width, height),
		scene = day.getContext('2d'),
		random = seeded(44);

	paintForest(scene, width, far, 97);
	paintEarth(scene, width, height, far, random, []);
	paintTufts(scene, random, width, 80, () => far + 1 + random() * 12);
	paintHut(scene, 52, 148, 27, 1);
	paintHut(scene, 118, 148, 27, -1);
	paintHut(scene, 250, 154, 38, -1);
	paintBelongings(scene);
	scene.globalCompositeOperation = 'source-atop';
	rect(scene, 0, 0, width, height, '#1c144878');
	rect(scene, 0, far - 50, width, 50, '#140c3048');
	//what is left of the sunset still catches the treetops on the left
	glow(scene, 20, far - 40, 190, 30, '#f8a060', 0.45, 14);
	context.drawImage(day, 0, 0);

	paintFirelight(context);
	paintLitHut(context);
	paintFrame(context, random);
	finish(context, width, height, { light: '#f8c488', shade: '#141434', tone: 0.2, vignette: 0.4, colors: 192 });
}

//a thin cloud of the evening, dark above and lit from below by the sun that has set on the left
function paintEveningCloud(context, x, y, half) {
	const near = x < 140,
		body = y < 30 ? '#3c2c5c' : '#5c3464';

	ellipse(context, x, y, half, 3, body);
	ellipse(context, x + Math.round(half * 0.25), y - 2, Math.round(half * 0.45), 3, body);
	ellipse(context, x - Math.round(half * 0.1), y + 2, Math.round(half * 0.8), 2, near ? '#e8785c' : '#a44c68');
	ellipse(context, x - Math.round(half * 0.3), y + 2, Math.round(half * 0.45), 1, near ? '#fcc078' : '#d4685c');
}

//the fire lights the ground round it and the sides of the two huts that face it
function paintFirelight(context) {
	const [x, y] = fire;
	glow(context, x, y - 6, 96, 46, '#f8904c', 0.6, 14);
	glow(context, x, y, 40, 14, '#f8b060', 0.5, 12);
	for (const edge of [78, 91])
		rect(context, edge, 116, 1, 32, fade('#f8b060', 0.55));
}

//walls of cane, a thatched roof, and a camouflage net thrown over it, so that nobody sees the huts from the air; toward is the side
//of the light, 1 for the right and -1 for the left
function paintHut(context, x, foot, half, toward) {
	const eaves = foot - 40,
		random = seeded(x);

	ellipse(context, x - toward * 5, foot, half + 8, 4, '#3c241860');
	for (let cane = -half; cane < half; cane += 3) {
		const color = reed[1 + Math.floor(random() * 3)];
		rect(context, x + cane, eaves, 3, foot - eaves - Math.round(random() * 2), color);
		rect(context, x + cane + 2, eaves, 1, foot - eaves - 1, reed[0]);
		rect(context, x + cane, eaves + 8 + Math.round(random() * 24), 2, 1, reed[0]);
	}
	for (const y of [eaves + 12, eaves + 30])
		rect(context, x - half, y, half * 2, 1, '#4c3820');

	rect(context, x - 8, eaves + 9, 16, foot - eaves - 9, '#4c3820');
	rect(context, x - 6, eaves + 11, 12, foot - eaves - 11, '#0c0c10');

	const top = eaves - 25,
		roof = [x - half - 7, eaves + 4, x - half * 0.5, top + 8, x, top, x + half * 0.5, top + 8, x + half + 7, eaves + 4];
	polygon(context, roof, '#8c7040');
	for (let straw = -half - 6; straw < half + 6; straw += 2) {
		const from = [x + straw * 0.45, top + 2 + Math.abs(straw) * 0.28];
		track(context, [from, [x + straw, eaves + 3 + random() * 4]], ['#6c5430', '#a88c50', '#c0a464'][Math.floor(random() * 3)], 1);
	}

	for (let mesh = -half; mesh < half + 16; mesh += 8) {
		for (const lean of [-12, 12]) {
			const high = Math.max(top + 3, top + Math.abs(mesh) * 0.75);
			track(context, [[x + mesh * 0.75, high], [x + mesh * 0.75 + lean, eaves + 5]], '#3c4828', 1);
		}
	}

	for (let patch = 0; patch < 26; patch++) {
		const up = random(),
			px = x + (random() * 2 - 1) * (half + 4) * (1 - up * 0.75),
			py = eaves + 4 - up * 24;

		polygon(context, [px - 4, py, px - 1, py - 3, px + 4, py - 1, px + 2, py + 3, px - 2, py + 2], ['#4c6030', '#6c7c40', '#34482c'][patch % 3]);
	}

	//the side turned away from the light, and the walls under the eaves, sink into the dark
	context.save();
	context.beginPath();
	context.rect(x - half, eaves, half * 2, foot - eaves);
	context.moveTo(x - half - 12, eaves + 9);
	for (const [along, y] of [[-0.5, top + 4], [0, top - 4], [0.5, top + 4]])
		context.lineTo(x + half * along, y);
	context.lineTo(x + half + 12, eaves + 9);
	context.closePath();
	context.clip();
	for (let column = -half - 12; column < half + 12; column++)
		rect(context, x + column, top - 4, 1, foot - top + 4, fade('#0c0a20', 0.08 + (1 - column * toward / (half + 12)) * 0.24));
	for (let y = 0; y < 8; y++)
		rect(context, x - half, eaves + 5 + y, half * 2, 1, fade('#0c0a20', 0.4 - y * 0.05));
	context.restore();
}

//the fire has burnt a ring, the washing dries badly, and the beer has not lasted
function paintBelongings(context) {
	//feet in the doors, and the boots beside them, in pairs and in line
	for (const [x, sole] of [[52, '#c89068'], [118, '#b88058']]) {
		for (const foot of [x - 5, x + 1]) {
			rect(context, foot, 141, 4, 7, ink);
			rect(context, foot, 142, 4, 6, sole);
			rect(context, foot, 141, 1, 1, sole);
			rect(context, foot + 1, 146, 2, 1, '#8c5c40');
		}
	}
	for (const x of [66, 72, 131, 139]) {
		for (const boot of [x, x + 3]) {
			rect(context, boot, 144, 3, 7, ink);
			rect(context, boot, 144, 2, 1, '#6c5c50');
			rect(context, boot - 1, 150, 4, 2, '#2c2420');
		}
	}

	//a balaclava, a vest and one sock
	track(context, [[318, 140], [318, 104]], '#5c4020', 2);
	track(context, [[290, 110], [300, 112], [310, 111], [318, 106]], '#d8d0b8', 1);
	rect(context, 292, 112, 8, 11, '#2c3034');
	rect(context, 293, 115, 2, 2, '#b88c58');
	rect(context, 297, 115, 2, 2, '#b88c58');
	rect(context, 295, 120, 2, 1, '#b88c58');
	rect(context, 302, 112, 9, 12, '#d8d4c4');
	rect(context, 305, 112, 3, 4, '#a87c4c');
	rect(context, 314, 109, 3, 8, '#b84c3c');
	rect(context, 311, 115, 4, 3, '#b84c3c');

	for (const [x, y, wide] of [[288, 146, 30], [292, 134, 24]]) {
		rect(context, x, y, wide, 13, ink);
		rect(context, x + 1, y + 1, wide - 2, 11, '#6c7444');
		rect(context, x + 1, y + 1, wide - 2, 1, '#98a064');
		rect(context, x + 1, y + 6, wide - 2, 1, '#4c5430');
		for (let round = 0; round < 4; round++) {
			rect(context, x + 6 + round * 4, y + 3, 2, 6, '#d8b048');
			rect(context, x + 6 + round * 4, y + 3, 2, 1, '#c87c3c');
		}
	}

	ellipse(context, fire[0], fire[1], 19, 5, '#4c342470');
	for (const [x, y, lying] of [[110, 160], [114, 164], [107, 166], [118, 170, true], [122, 162]]) {
		if (lying) {
			rect(context, x, y, 8, 3, '#34683c');
			rect(context, x + 8, y + 1, 3, 1, '#34683c');
			rect(context, x + 2, y, 3, 3, '#f0e4c0');
		}
		else {
			rect(context, x, y - 8, 3, 8, '#34683c');
			rect(context, x + 1, y - 11, 1, 3, '#34683c');
			rect(context, x, y - 5, 3, 2, '#f0e4c0');
			rect(context, x, y - 8, 1, 3, '#7cb07c');
		}
	}
}

//the door of the third hut stands wide open: a lamp, a chair and the books Dundy never travels without
function paintLitHut(context) {
	const [left, right] = litDoor;

	//the room behind the door: the back wall, the two side walls and the floor
	rect(context, left, 115, right - left, 40, '#5c3418');
	blend(context, left + 4, 115, right - left - 8, 31, ['#6c3c20', '#8c5428', '#7c4824'], 12);
	for (let x = left + 7; x < right - 4; x += 4)
		rect(context, x, 115, 1, 31, fade('#4c2810', 0.4));
	paintShaded(context, [left, 155, left + 4, 146, right - 4, 146, right, 155], ['#a06c38', '#d49c58'], 6);
	clipped(context, [[left, 115, right - left, 40]], () => {
		glow(context, 234, 126, 54, 38, '#f8b450', 1, 16);
		glow(context, 234, 126, 18, 15, '#fff0b0', 0.8, 12);
	});

	//the lamp
	rect(context, 234, 113, 1, 7, ink);
	polygon(context, [230, 122, 232, 119, 237, 119, 239, 122], ink);
	rect(context, 231, 122, 7, 7, '#fff4b0');
	rect(context, 233, 124, 3, 4, '#ffffff');
	rect(context, 230, 129, 9, 1, ink);

	//guides to all the countries he has been rescued from
	for (const y of [125, 137]) {
		for (const [index, color] of ['#b03c34', '#3c6c94', '#e0c060'].entries()) {
			const tall = 6 + index * 5 % 4;
			rect(context, 262 + index * 2, y - tall, 2, tall, color);
		}
		rect(context, 261, y, right - 261, 2, '#5c3c1c');
	}

	//the chair he is tied to
	rect(context, 241, 121, 2, 33, '#5c3c1c');
	rect(context, 257, 121, 2, 33, '#5c3c1c');
	for (const y of [122, 128, 134])
		rect(context, 241, y, 18, 2, '#7c5428');
	rect(context, 240, 144, 20, 3, '#7c5428');

	paintOpenDoor(context);

	//its light falls out of the door, and catches the crates beside it
	context.save();
	context.beginPath();
	for (const [x, y] of [[left, 155], [right, 155], [right + 24, 186], [left - 24, 186]])
		context.lineTo(x, y);
	context.clip();
	glow(context, 250, 153, 66, 36, '#f8b450', 0.75, 16);
	context.restore();
	for (const [x, y, tall] of [[288, 146, 13], [292, 134, 12]])
		rect(context, x + 1, y + 1, 1, tall - 2, fade('#f8b450', 0.35));
}

//the frame of the door, the light that gets out between the canes beside it, and the door itself, swung out to the left
function paintOpenDoor(context) {
	const [left, right] = litDoor;
	for (const x of [212, 215, 218, 221, 224, 272, 275, 278, 281, 284]) {
		const near = 1 - Math.max(left - x, x - right) / 24;
		rect(context, x, 119, 2, 34, fade('#c88848', near * 0.4));
		rect(context, x + 2, 121, 1, 31, fade('#f8b450', near * near * 0.6));
	}

	for (const [x, lit] of [[left - 2, 1], [right, 0]]) {
		rect(context, x, 113, 2, 42, '#4c3018');
		rect(context, x + lit, 116, 1, 39, '#c08440');
	}
	rect(context, left - 2, 113, right - left + 4, 3, '#4c3018');
	rect(context, left, 115, right - left, 1, '#a06c34');

	const hinge = left - 2,
		wide = 8;

	for (let column = 0; column < wide; column++) {
		const x = hinge - 1 - column,
			top = 116 + Math.round(column * 0.1),
			foot = 154 + Math.round(column * 0.5);

		rect(context, x, top, 1, foot - top, column % 3 === 2 ? '#4c3018' : ['#a87440', '#94643c', '#805434'][Math.floor(column / 3)]);
		for (const part of [0.15, 0.8])
			rect(context, x, Math.round(top + (foot - top) * part), 1, 2, '#5c3c1c');
	}
	rect(context, hinge - wide - 1, 117, 1, 42, ink);
}

//what hides whoever looks on: leaves and lianas close by, already black against the sky
function paintFrame(context, random) {
	for (const [x, y, long, angle] of [[-4, 0, 60, 0.5], [-2, 14, 54, 0.8], [14, -6, 56, 0.35], [-6, 34, 44, 0.7], [-4, 56, 36, 0.9],
		[40, -8, 40, 0.5], [324, 0, 62, 2.6], [322, 16, 54, 2.3], [306, -6, 54, 2.8], [326, 38, 42, 2.4], [324, 60, 32, 2.2], [278, -8, 38, 2.6]])
		paintLeaf(context, x, y, long, angle, night);

	for (const [x, long] of [[70, 34], [78, 22], [118, 14], [252, 18], [262, 38], [284, 60], [30, 72]]) {
		track(context, [[x, 0], [x + 2, long * 0.5], [x, long]], '#1c3424', 1);
		for (let y = 6; y < long; y += 7 + random() * 5) {
			rect(context, x - 2, y, 3, 2, '#1c3c28');
			rect(context, x + 2, y + 3, 3, 2, '#34603c');
		}
	}
}

function paintNearLeaves(context) {
	for (const [x, y, long, angle] of [[324, 206, 46, -2.6], [326, 196, 40, -2.2], [306, 208, 34, -2], [270, 210, 28, -1.8]])
		paintLeaf(context, x, y, long, angle, night);

	//thick enough to hide behind, up to the eyes
	ellipse(context, 42, 196, 36, 28, night[0]);
	for (const [x, y, long, angle] of [[30, 198, 60, -2.3], [56, 198, 58, -0.85], [36, 197, 62, -1.9], [50, 197, 62, -1.25], [43, 199, 60, -1.57],
		[24, 206, 44, -2.6], [62, 206, 46, -0.5], [36, 208, 50, -2.1], [52, 208, 50, -1.05], [44, 210, 48, -1.57]])
		paintLeaf(context, x, y, long, angle, ['#14301e', '#285038', '#4c7c50']);
}

//a patch of fresh branches where nothing grows, and a sign that warns whoever comes from the other side
function paintTrap(context, time) {
	if (time - fallAt >= gives) {
		paintOpenPit(context);
		return;
	}

	const [x, y] = trapAt;
	paintTrapSign(context);
	ellipse(context, x, y, 17, 6, '#4c3424');
	ellipse(context, x, y - 1, 15, 5, '#6c4c34');
	paintBranches(context, [[-14, -2, 12, 3], [-12, 3, 15, -3], [-6, -5, 3, 5], [6, -5, -3, 5], [-15, 0, 15, 0]]);
	for (const [dx, dy, angle] of [[-9, 0, 0.3], [-2, -2, 2.6], [5, 2, 0.1], [9, -2, 2.9], [-4, 4, -0.2], [3, -1, 1]])
		paintLeaf(context, x + dx, y + dy, 8, angle, ['#203c30', '#34583c', '#54784c']);
}

function paintBranches(context, branches) {
	const [x, y] = trapAt;
	for (const [fromX, fromY, toX, toY] of branches) {
		track(context, [[x + fromX, y + fromY + 1], [x + toX, y + toY + 1]], '#34241c', 1);
		track(context, [[x + fromX, y + fromY], [x + toX, y + toY]], '#8c6c4c', 1);
	}
}

function paintTrapSign(context) {
	track(context, [[165, 128], [167, 108]], ink, 3);
	track(context, [[165, 128], [167, 109]], '#6c5038', 1);
	polygon(context, [155, 100, 177, 104, 175, 116, 153, 112], ink);
	polygon(context, [156, 102, 175, 105, 174, 114, 154, 111], '#947450');

	//a jaguar, and an arrow that points anywhere but down
	ellipse(context, 161, 107, 3, 3, '#c88c40');
	rect(context, 158, 103, 2, 2, '#c88c40');
	rect(context, 162, 103, 2, 2, '#c88c40');
	rect(context, 159, 106, 1, 1, ink);
	rect(context, 162, 106, 1, 1, ink);
	rect(context, 160, 108, 2, 1, ink);
	track(context, [[167, 111], [171, 107]], '#a02c24', 1);
	track(context, [[168, 107], [171, 107], [171, 110]], '#a02c24', 1);
}

function paintOpenPit(context) {
	const [x, y] = trapAt;
	paintTrapSign(context);
	ellipse(context, x, y, 18, 7, '#7c5c40');
	ellipse(context, x, y, 16, 6, '#2c1c14');
	ellipse(context, x, y + 1, 14, 4, '#08060a');
	paintBranches(context, [[-17, -4, -9, 2], [17, -3, 8, 3], [-12, -5, -4, -1], [12, -6, 6, -2]]);
	paintLeaf(context, x - 15, y + 3, 8, -0.8, ['#203c30', '#34583c', '#54784c']);
}

const trapped = {
	coat: '#4c5830',
	wear: guardGear,
	poses: { waves: { frames: 2, fps: 3.8, hands: index => [null, [12 + index * 3, -8]] } }
};

//the guard in it waves now and then, in case somebody has forgotten him too
function paintPit(context, time) {
	const [x, y] = trapAt;
	paintOpenPit(context);
	if (time % 5200 < 2400) {
		paintPerson(context, x, y + 38, 36, trapped, { pose: 'waves', time, low: y + 4 });
	}
	else
		paintPerson(context, x, y + 33, 36, trapped, { time, low: y + 4 });
}

//the guard steps on the branches, they give way, and for a moment he stays up there to take it in
function paintFall(context, time, g) {
	const passed = time - fallAt,
		[x, y] = trapAt;

	if (passed < 0 || passed >= fallen)
		return;

	if (passed < bottom) {
		const step = Math.min(1, passed / gives),
			drop = Math.max(0, passed - drops) ** 2 / 1400,
			hanging = passed >= gives,
			frame = g.actor('guard').costume.frame(hanging ? 'falling-idle' : 'walk', hanging ? 'S' : 'N', passed, 0.8),
			high = Math.round(frame.anchorY * 0.8);

		//the near edge of the pit hides what is below it
		context.save();
		context.beginPath();
		context.rect(0, 0, 320, y + 1);
		for (let row = 1; row < 5; row++) {
			const half = Math.round(14 * Math.sqrt(1 - (row / 5) ** 2));
			context.rect(x - half, y + row, half * 2, 1);
		}
		if (hanging)
			context.clip();

		context.drawImage(frame.source, frame.sx, frame.sy, frame.sw, frame.sh, Math.round(x + 2 - step * 2 - frame.anchorX * 0.8),
			Math.round(y + 10 - step * 9 - high + drop), Math.round(frame.width * 0.8), Math.round(frame.height * 0.8));
		context.restore();
	}

	//what is left of the cover flies up, and dust follows when he lands
	const since = passed - gives,
		random = seeded(9);

	for (let piece = 0; piece < 14 && since >= 0; piece++) {
		const side = random() * 2 - 1,
			up = 50 + random() * 60,
			seconds = since / 1000,
			high = up * seconds - 130 * seconds * seconds;

		if (high > -4)
			rect(context, Math.round(x + side * 12 + side * 30 * seconds), Math.round(y - high), piece % 3 ? 3 : 2, 1,
				['#8c6c4c', '#5c9450', '#3c7040'][piece % 3]);
	}
	if (passed >= bottom) {
		const part = (passed - bottom) / (fallen - bottom);
		for (const [dx, rise, size] of [[-9, 8, 4], [-2, 14, 5], [6, 11, 4], [11, 6, 3]])
			ellipse(context, Math.round(x + dx * (1 + part * 0.5)), Math.round(y - rise * part), Math.round(size * (1 - part * 0.6)),
				Math.round((size - 1) * (1 - part * 0.6)), '#b89c7ca0');
	}
}

//they are thrown rather than fired, so they go up and over the camp in a high arc
function paintBullets(context, time) {
	for (let bullet = 0; bullet < bullets; bullet++) {
		const passed = time - shotAt - bullet * bulletPause;
		if (passed < 0 || passed > flight)
			continue;

		if (passed < 90) {
			ellipse(context, 64, 150, 3, 2, '#e8e4d0a0');
			rect(context, 66, 147, 2, 1, '#f4f0e4');
		}
		for (const [behind, color] of [[60, '#e8c05850'], [30, '#e8c058a0'], [0, '#fce498']]) {
			const part = Math.max(0, passed - behind) / flight,
				high = 4 * part * (1 - part) * 62,
				x = 62 + (bushAt[0] - 68 + bullet * 6) * part,
				y = 150 + (bushAt[1] - 150) * part - high;

			rect(context, Math.round(x), Math.round(y), 2, behind ? 1 : 2, color);
		}
	}
}

//it is still until the bullets hit it
function paintBush(context, time) {
	const hit = time - shotAt - flight,
		shaken = hit >= 0 && hit < (bullets - 1) * bulletPause + shaking,
		rustle = shaken ? Math.floor(time / 50) % 3 - 1 : 0,
		random = seeded(12),
		[x, y] = [bushAt[0] + rustle, bushAt[1]];

	ellipse(context, bushAt[0], y + 8, 19, 3, '#1c141860');
	ellipse(context, x, y + 4, 17, 6, '#14301c');
	for (const [dx, dy, size] of [[-10, 3, 8], [11, 3, 8], [-5, -4, 8], [6, -5, 8], [0, 1, 10]]) {
		ellipse(context, x + dx, y + dy, size, size - 2, '#1c3830');
		ellipse(context, x + dx - 1, y + dy - 2, size - 2, size - 5, '#2c4c3c');
	}

	for (let leaf = 0; leaf < 44; leaf++) {
		const angle = random() * Math.PI * 2,
			out = Math.sqrt(random());

		rect(context, x + Math.round(Math.cos(angle) * out * 17), y + Math.round(Math.sin(angle) * out * 8), 2, 1, leaf % 3 ? '#4c6c50' : '#14301c');
	}
	for (const [dx, dy, lean] of [[-12, -4, -3], [-4, -10, -2], [8, -11, 2], [14, -3, 3], [2, -12, 0]])
		track(context, [[x + dx, y + dy + 4], [x + dx + lean, y + dy]], '#7c845c', 1);

	for (let leaf = 0; leaf < 12 && shaken; leaf++) {
		const part = (hit - leaf % bullets * bulletPause) / shaking,
			side = random() * 2 - 1,
			high = 6 + random() * 14;

		if (part > 0 && part < 1)
			rect(context, Math.round(x + side * (8 + part * 20)), Math.round(y - 4 - 4 * part * (1 - part) * high + part * 12), 2, 1,
				leaf % 2 ? '#7c9460' : '#4c6c50');
	}
}

//over Dundy and the back of his chair; they leave him his fingers
function paintRopes(context) {
	for (const y of [131, 134]) {
		rect(context, 241, y + 1, 18, 1, '#6c4c28');
		rect(context, 241, y, 18, 1, '#e8d09c');
	}
	rect(context, 245, 150, 10, 1, '#e8d09c');
	rect(context, 245, 151, 10, 1, '#6c4c28');
}

//what is left of them slides down over him and stays on the ground
function paintCutRopes(context, since) {
	const fallen = since < 0 ? 1 : Math.min(1, since / 450) ** 2;
	for (const [x, y, wide] of [[238, 131, 11], [250, 134, 13], [243, 150, 9]]) {
		const foot = Math.round(y + (158 - y) * fallen),
			sag = 1 + Math.round((1 - fallen) * 3);

		track(context, [[x, foot + 1], [x + wide / 2, foot + 1 + sag], [x + wide, foot + 1]], '#6c4c28', 1);
		track(context, [[x, foot], [x + wide / 2, foot + sag], [x + wide, foot]], '#e8d09c', 1);
	}
}

function paintCampfire(context, time) {
	const [x, y] = fire;
	for (const [wide, tall] of [[44, 13], [28, 8]])
		ellipse(context, x, y + 1, wide, tall, fade('#f08c30', 0.06 + Math.sin(time / 170) * 0.02));
	paintSmoke(context, time, x, y - 34, 70, '#a898a8');
	for (const [dx, dy, size] of [[-12, 0, 3], [-8, 3, 3], [-2, 4, 4], [6, 4, 3], [11, 1, 3]]) {
		ellipse(context, x + dx, y + dy, size, size - 1, ink);
		ellipse(context, x + dx, y + dy - 1, size - 1, size - 2, '#8c7c74');
	}
	track(context, [[x - 8, y + 1], [x + 7, y - 2]], '#4c2c18', 2);
	track(context, [[x - 7, y - 2], [x + 8, y + 1]], '#6c4020', 2);
	paintFlames(context, time, x, y, '#f08428');

	//the pot hangs from three sticks
	track(context, [[x - 15, y + 3], [x, y - 36], [x + 15, y + 3]], '#5c4020', 1);
	track(context, [[x, y - 36], [x + 3, y - 2]], '#3c2814', 1);
	rect(context, x, y - 35, 1, 10, '#1c1c20');
	polygon(context, [x - 8, y - 25, x + 8, y - 25, x + 6, y - 15, x - 6, y - 15], ink);
	polygon(context, [x - 6, y - 23, x - 1, y - 23, x - 2, y - 17, x - 5, y - 17], '#5c5c68');
	rect(context, x - 9, y - 26, 19, 2, '#3c3c44');
	rect(context, x - 5 + Math.floor(time / 300) % 5 * 2, y - 28, 2, 2, '#d8c090');
}

function paintLife(context, time) {
	//eyes in the dark between the trees, which move on when nobody looks
	const prowl = Math.floor(time / 6100),
		eyesX = [206, 160, 86, 296][prowl % 4];

	if (time % 6100 > 900 && time % 6100 < 5400 && time % 1900 > 160) {
		rect(context, eyesX, 88, 2, 2, '#f0d848');
		rect(context, eyesX + 5, 88, 2, 2, '#f0d848');
		rect(context, eyesX + 1, 88, 1, 2, ink);
		rect(context, eyesX + 5, 88, 1, 2, ink);
	}

	//the snoring of two huts
	for (const [x, delay] of [[58, 0], [124, 1700]]) {
		for (let letter = 0; letter < 3; letter++) {
			const rise = ((time + delay) / 3600 + letter / 3) % 1,
				size = 2 + Math.round(rise * 3),
				left = Math.round(x + rise * 14 + Math.sin(rise * 9) * 2),
				top = Math.round(130 - rise * 40);

			if (rise < 0.9) {
				track(context, [[left, top], [left + size, top], [left, top + size], [left + size, top + size]], '#14102cc0', 2);
				track(context, [[left, top], [left + size, top], [left, top + size], [left + size, top + size]], '#e8e0f8', 1);
			}
		}
	}

	//the lamp flickers, and the moths cannot leave it alone
	for (const [wide, tall] of [[14, 12], [9, 8]])
		ellipse(context, 234, 126, wide + Math.floor(time / 110) % 2, tall, time % 2300 < 90 ? '#fff0a008' : '#fff0a018');
	for (let moth = 0; moth < 3; moth++) {
		const angle = time / (240 + moth * 70) + moth * 2,
			x = Math.round(234 + Math.cos(angle) * (7 + moth * 2)),
			y = Math.round(125 + Math.sin(angle * 1.4) * 7);

		rect(context, x, y, Math.floor(time / 60 + moth) % 2 ? 3 : 1, 1, '#f4e8c8');
	}

	for (let fly = 0; fly < 11; fly++) {
		if ((time / 900 + fly * 0.37) % 1 < 0.55) {
			const x = Math.round((fly * 61 + 20) % 320 + Math.sin(time / 1900 + fly * 2) * 9),
				y = Math.round(104 + fly * 37 % 84 + Math.sin(time / 1300 + fly) * 5);

			rect(context, x - 1, y - 1, 3, 3, '#d8f06040');
			rect(context, x, y, 1, 1, '#f0ff98');
		}
	}
}
