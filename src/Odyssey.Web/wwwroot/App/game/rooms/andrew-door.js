import { blend, ellipse, fade, finish, glow, rect, seeded, speckle, track } from '../../engine/paint.js';
import { paintPerson } from '../people.js';
import { paintShaded, paintShadows, smallLettering } from '../view.js';
import { andrewOut } from './andrew-street.js';

const electricianStanding = g => g.flag('electricianCalled') && !g.flag('electricianDown'),
	electricianLying = g => g.flag('electricianDown') && !g.flag('andrewDone'),
	//the water reaches the electrician, he conducts it, and he falls, at the times of the sound
	wetAt = 420,
	shockAt = 600,
	fallAt = 1700,
	downAt = 2150,
	smokeTime = 5000;

//when Marinel threw the water; only the picture depends on it, so it is not saved
let thrownAt = -Infinity;

//Andrew's door on the third floor, a close-up: the bell, the peephole, the doormat with the spare key under it, and later the electrician
export default {
	name: 'rooms.andrewDoor',
	music: 'prague',
	map: true,
	background: paintBackground,
	objects: [
		{
			id: 'life',
			baseline: 2,
			draw: paintLife
		},
		{
			id: 'stairs',
			name: 'andrewDoor.stairs',
			polygon: [0, 176, 320, 176, 320, 200, 0, 200],
			look: g => g.say('andrewDoor.stairsDownToStreet'), //The stairs down to the street.
			exit: { room: 'andrewStreet', entry: 'door' }
		},
		{
			id: 'door',
			name: 'andrewDoor.door',
			x: 110,
			y: 20,
			width: 100,
			height: 150,
			draw: (context, time, g) => {
				if (g.flag('flatOpen'))
					rect(context, 114, 24, 92, 146, '#141018');
			},
			look: g => g.say(g.flag('flatOpen') ? 'andrewDoor.andrewsDoorUnlockedAndOpen' : 'andrewDoor.andrewsDoorSticker'), //Andrew's door, unlocked and open. | Andrew's door. A sticker on it: "Do not disturb. Ever."
			interact: openDoor,
			useItem: {
				key: useKey
			}
		},
		{
			id: 'bell',
			name: 'andrewDoor.bell',
			x: 222,
			y: 84,
			width: 10,
			height: 10,
			look: g => g.say('andrewDoor.bellAndrewDoesntHear'), //A bell. Andrew doesn't hear it, Ice says. Not with the computer on.
			interact: ring
		},
		{
			id: 'peephole',
			name: 'andrewDoor.peephole',
			x: 154,
			y: 60,
			width: 12,
			height: 10,
			look: g => g.say('andrewDoor.peepholeFromThisSide'), //A peephole. From this side it shows nothing, which is how it should be.
			interact: g => g.say('andrewDoor.allICanSee') //All I can see is my own eye, backwards.
		},
		{
			id: 'doormat',
			name: 'andrewDoor.doormat',
			x: 104,
			y: 166,
			width: 112,
			height: 10,
			look: g => g.say('andrewDoor.doormatThatSaysGameOver'), //A doormat that says "GAME OVER". Something under one corner makes a bump.
			interact: async g => {
				if (g.has('key')) {
					await g.say('andrewDoor.keyIsInMyPocket'); //The key is in my pocket. It goes back when the door is locked.
					return;
				}

				g.give('key');
				await g.say('andrewDoor.keyUnderDoormatRustyHe'); //A key under the doormat. Rusty: he never needed it. He never goes out.
			}
		},
		{
			id: 'electrician',
			name: 'andrewDoor.electrician',
			x: 236,
			y: 70,
			width: 40,
			height: 106,
			visible: g => electricianStanding(g) || electricianLying(g),
			draw: paintElectrician,
			look: g => g.say(electricianLying(g) ? 'andrewDoor.electricianOutColdAndSmiling' : 'andrewDoor.electricianInBlueOveralls'), //The electrician. Out cold, and smiling. | An electrician in blue overalls, with a toolbox. He is reading the sticker on the door.
			interact: async g => {
				if (electricianLying(g)) {
					await g.say('andrewDoor.letHimSleepHesEarned'); //Let him sleep. He's earned it.
					return;
				}

				await g.say('electrician', ['andrewDoor.andrewThirdFloorTheySaid', 'andrewDoor.soImNotDisturbingIm']); //Andrew, third floor, they said. But the sticker says "Do not disturb. Ever." | So I'm not disturbing. I'm paid by the hour.
			},
			useItem: {
				waterBottle: douse,
				bottle: g => g.say('andrewDoor.emptyBottleHedOnlyLaugh') //An empty bottle? He'd only laugh. Water first.
			}
		}
	]
};

//Andrew is home unless he is out; the door opens with the spare key only while he is away
async function openDoor(g) {
	if (g.flag('flatOpen')) {
		g.setFlag('wasInside');
		await g.goTo('andrewFlat', 'door');
		return;
	}

	g.sound('locked');
	if (g.flag('andrewDone') || !andrewOut(g))
		g.sound('muffledGame');

	if (g.flag('andrewDone'))
		await g.say('andrewDoor.lockedBehindItExplosionsLevel'); //Locked. Behind it, explosions. Level nine.
	else if (andrewOut(g))
		await g.say('andrewDoor.lockedAndrewIsOut'); //Locked. Andrew is out, and the spare key is where spare keys always are, I bet.
	else
		await g.say('andrewDoor.lockedBehindItExplosions'); //Locked. Behind it, explosions and someone saying "yes!".
}

//the key opens the door while Andrew is out, and locks it again; locked, it goes back under the doormat
async function useKey(g) {
	if (g.flag('flatOpen')) {
		g.setFlag('flatOpen', false);
		g.sound('keyTurn');
		g.take('key');
		await g.say('andrewDoor.lockedAndKeyBackUnder'); //Locked, and the key back under the mat. As if I'd never been here.
		return;
	}

	if (!andrewOut(g)) {
		await g.say('andrewDoor.notWhileHesAtHome'); //Not while he's at home. Even Andrew would notice a man in his hall. Eventually.
		return;
	}

	g.setFlag('flatOpen');
	g.setFlag('wasInside');
	g.sound('keyTurn');
	await g.narrate('andrewDoor.keyTurnsDoorOpens'); //The key turns. The door opens on darkness and the hum of a computer.
	await g.goTo('andrewFlat', 'door');
}

//water and an electrician: he conducts it nicely
async function douse(g) {
	g.take('waterBottle');
	await g.cutscene(async () => {
		g.sound('zap');
		thrownAt = g.time;
		const caption = g.narrate('andrewDoor.marinelThrowsWaterElectricianConducts'); //Marinel throws the water. The electrician conducts it nicely, and lies down for a rest.
		await g.wait(downAt);
		g.setFlag('electricianDown');
		await g.wait(700);
		await caption;
	});
	await g.say('andrewDoor.sorryAndrewNeedsInterviewMore'); //Sorry. Andrew needs an interview more than he needs light.
}

//the bell: nobody answers while the computer is on; in the dark, only the electrician is let in
async function ring(g) {
	if (electricianStanding(g)) {
		await g.say('electrician', 'andrewDoor.heyQueueUp'); //Hey, queue up. I was here first.
		return;
	}

	g.sound('buzzer');
	if (!electricianLying(g)) {
		await g.say(andrewOut(g) ? 'andrewDoor.nobodyHomeHesOutBuying' : 'andrewDoor.nobodyAnswersIceWasRight'); //Nobody home. He's out buying a game. | Nobody answers. Ice was right: not with the computer on.
		return;
	}

	await g.narrate('andrewDoor.marinelRings'); //Marinel rings.
	await g.say('andrew', 'andrewDoor.whoIsIt'); //Who is it?
	const answers = ['andrewDoor.macrospore', 'andrewDoor.electrician2', 'andrewDoor.scoreReader', 'andrewDoor.yourNewGame'], //Macrospore. | The electrician. | A Score reader. | Your new game.
		replies = ['andrewDoor.goAwayIHaveNo', '', 'andrewDoor.readersWriteLettersGoAway', 'andrewDoor.iveGotMyNewGame'], //Go away. I have no power and no patience. | Readers write letters. Go away. | I've got my new game. I can't play it. Thanks for reminding me.
		choice = await g.choose(answers, { shuffle: true });

	await g.say(answers[choice]);
	if (choice !== 1) {
		await g.say('andrew', replies[choice]);
		return;
	}

	await g.say('andrew', 'andrewDoor.finallyComeInItsDark'); //Finally! Come in, it's dark as a dungeon in here.
	await g.narrate('andrewDoor.doorOpensMarinelStepsPast'); //The door opens. Marinel steps past the electrician.
	await g.goTo('andrewFlat', 'interview');
}

//in his overalls and a hard hat
const electrician = {
	coat: '#4a6aaa',
	pants: '#3a5a9a',
	skin: '#e0b890',
	build: 'large',
	moustache: true,
	poses: {
		conducts: { frames: 2, fps: 16, hands: index => index ? [[-3, 6], [19, 8]] : [[-4, 9], [20, 5]] }
	},
	wear: context => {
		context.shape([[4.8, 16.4], [11.2, 16.4], [11.6, 22], [12.2, 32], [3.8, 32], [4.4, 22]], '#3a5a9a');
		for (const strap of [4.8, 9.8])
			rect(context, strap, 13.6, 1.4, 3.4, '#2a4a7a');

		context.shape([[3, 2.4], [3.6, -1], [6, -2.8], [10, -2.8], [12.4, -1], [13, 2.4]], '#e0d040');
		context.shape([[2, 2], [14, 2], [13, 3.6], [3, 3.6]], '#c0b030');
	}
};

function paintElectrician(context, time, g) {
	const since = time - thrownAt;
	if (since >= 0 && since < smokeTime && !g.flag('electricianDown')) {
		paintShock(context, since);
		return;
	}

	if (electricianLying(g)) {
		if (since < smokeTime)
			paintSmoke(context, since);

		ellipse(context, 254, 173, 26, 3, fade('#1a1a1a', 0.4));
		paintPerson(context, 226, 173, 62, electrician, { lying: 'E' });
		rect(context, 246, 156, 16, 8, '#c03020');
		rect(context, 251, 154, 6, 2, '#8a8a8a');
		return;
	}

	ellipse(context, 256, 175, 16, 2, fade('#1a1a1a', 0.4));
	paintPerson(context, 256, 176, 104, electrician, { time });
	rect(context, 266, 140, 16, 12, '#c03020');
	rect(context, 266, 140, 16, 2, '#e05040');
	rect(context, 271, 136, 6, 4, '#8a8a8a');
}

//the water flies at him from the stairs, the current runs through him, and he tips over stiff as a board
function paintShock(context, since) {
	const shaking = since >= shockAt && since < fallAt,
		falling = Math.min(1, Math.max(0, since - fallAt) / (downAt - fallAt)),
		fallen = falling * falling,
		lit = shaking && Math.floor(since / 170) % 2; //no faster, so that the flashes hurt nobody's eyes

	if (lit)
		glow(context, 256, 120, 110, 100, '#c8e4ff', 0.5, 12);

	ellipse(context, 256, 175, 16, 2, fade('#1a1a1a', 0.4));
	if (falling)
		paintPerson(context, 256 - 30 * fallen, 176 - 3 * fallen, 104 - 42 * fallen, electrician, { lying: 'E', fallen });
	else {
		paintPerson(context, 256 + (shaking ? Math.round(Math.sin(since / 17) * 2) : 0), 176, 104, electrician,
			{ time: since, pose: shaking ? 'conducts' : null, tint: lit ? '#d8f0ff' : null });
	}

	rect(context, 266 - 20 * fallen, 140 + 16 * fallen, 16, 12 - 4 * fallen, '#c03020');
	rect(context, 266 - 20 * fallen, 140 + 16 * fallen, 16, 2, '#e05040');
	if (since < shockAt + 200)
		paintWater(context, since);

	if (shaking)
		paintSparks(context, Math.floor(since / 60));
}

function paintWater(context, since) {
	for (let drop = 0; drop < 46; drop++) {
		const part = (since - drop % 12 * 14) / wetAt,
			aside = drop * 7 % 25 - 12;

		if (part < 0)
			continue;

		if (part < 1) {
			const size = Math.round(5 - part * 2 - drop % 3);
			rect(context, Math.round(110 + (254 + aside * 0.7 - 110) * part), Math.round(206 - 90 * part - Math.sin(part * Math.PI) * 34 + aside * 1.3 * part), size + 2, size,
				['#a8d4f0', '#e4f4ff', '#6ca8d8'][drop % 3]);
		}
		else {
			//and runs down him
			rect(context, 254 + aside * 1.3, Math.round(104 + drop * 11 % 50 + (part - 1) * 60), 2, 3, drop % 2 ? '#a8d4f0' : '#e4f4ff');
		}
	}
}

//bolts that jump round him, in a new place every moment
function paintSparks(context, moment) {
	const random = seeded(moment + 1);
	for (let bolt = 0; bolt < 6; bolt++) {
		const side = bolt % 2 ? 1 : -1,
			points = [[256 + side * 12, 82 + random() * 80]];

		for (let turn = 0; turn < 4; turn++) {
			const [x, y] = points[points.length - 1];
			points.push([x + side * (3 + random() * 9), y + (random() - 0.5) * 20]);
		}

		track(context, points, '#80b8ff', 2);
		track(context, points, '#f4fcff', 1);
	}
}

function paintSmoke(context, since) {
	for (let puff = 0; puff < 5; puff++) {
		const age = (since - puff * 500) % 2500 / 2500;
		if (since > puff * 500)
			ellipse(context, Math.round(284 + puff % 3 * 3 + Math.sin(age * 7 + puff) * 4), Math.round(158 - age * 60), 2 + age * 6, 2 + age * 5,
				fade('#c8c8c8', 0.55 * (1 - age) * Math.min(1, (smokeTime - since) / 1200)));
	}
}

//a stairwell with no window: one bare bulb at the upper left lights the landing, brightest round itself and on the floor under it,
//and lays the shadows of the door frame, the bell and the meter to the right
function paintBackground(context, width, height) {
	paintLanding(context, width, height);
	paintDoor(context);
	paintThings(context);
	finish(context, width, height, { light: '#f8e0a8', shade: '#141420', tone: 0.18, vignette: 0.45, colors: 192 });
}

//the landing: cream over a green dado in oil paint, cracked and peeling, pipes up the corner, and worn tiles
function paintLanding(context, width, height) {
	paintShaded(context, [0, 0, width, 0, width, 70, 0, 70], ['#c8ba8a', '#a89e7c', '#847e6a', '#626052', '#4a4a42'], 24, true);
	glow(context, 60, 22, 150, 100, '#ffe8b0', 0.4, 16);
	glow(context, 60, 21, 40, 30, '#fff4c8', 0.6, 16);
	speckle(context, 0, 0, width, 70, fade('#6a6450', 0.3), 200, 151);
	paintShaded(context, [0, 73, width, 73, width, 146, 0, 146], ['#7c8c62', '#64744f', '#4c5840', '#3a4434', '#2e362c'], 20, true);
	for (let step = 0; step < 5; step++)
		rect(context, 0, 120 + step * 6, width, 26 - step * 6, fade('#1a1c1c', 0.06));

	rect(context, 0, 70, width, 3, '#3a4a30');
	rect(context, 0, 70, width, 1, '#6a7a52');
	rect(context, 0, 73, width, 1, fade('#1a1c1c', 0.3));
	track(context, [[20, 0], [28, 24], [22, 40], [34, 62]], '#7a705a', 1);
	track(context, [[28, 24], [44, 30]], '#7a705a', 1);
	track(context, [[21, 0], [29, 24], [23, 40], [35, 62]], fade('#f8f0d0', 0.3), 1);
	for (const [x, y, wide, tall] of [[70, 84, 14, 10], [16, 120, 10, 14], [286, 98, 16, 12], [240, 30, 12, 8]]) {
		const plaster = x < 150 ? '#c8c0a0' : '#9a9682';
		rect(context, x, y, wide, tall, plaster);
		rect(context, x + 2, y + tall, wide - 5, 2, plaster);
		rect(context, x, y + tall, wide, 1, fade('#1a1c1c', 0.35));
		rect(context, x + wide, y + 1, 1, tall, fade('#1a1c1c', 0.35));
	}

	rect(context, 300, 0, 4, 150, '#6a6a60');
	rect(context, 308, 0, 3, 150, '#6e5844');
	rect(context, 300, 0, 1, 150, '#9a9a88');
	rect(context, 308, 0, 1, 150, '#9a7a5a');
	rect(context, 304, 0, 3, 150, fade('#14141c', 0.35));
	rect(context, 311, 0, 3, 150, fade('#14141c', 0.35));
	for (const y of [40, 110]) {
		rect(context, 298, y, 15, 3, '#4a4a40');
		rect(context, 298, y, 15, 1, '#7a7a68');
	}

	paintShaded(context, [0, 150, width, 150, width, 176, 0, 176], ['#7a6c5e', '#665a50', '#504842', '#3e3a38'], 16, true);
	rect(context, 0, 146, width, 4, '#3a3028');
	rect(context, 0, 146, width, 1, '#5a4c3c');
	for (let row = 0; row < 4; row++) {
		for (let column = 0; column < 12; column++) {
			if ((row + column) % 2)
				rect(context, column * 28 - row * 6, 150 + row * 13, 28, 13, fade('#c0a888', 0.16));
		}
	}

	glow(context, 60, 160, 110, 22, '#f8e0a8', 0.22, 14);
	speckle(context, 0, 150, width, 50, fade('#2a2420', 0.5), 160, 152);
	blend(context, 0, 178, width, height - 178, ['#3a322e', '#221e1e', '#141418'], 12);
	rect(context, 0, 176, width, 2, '#2a2420');
	rect(context, 0, 176, width, 1, '#6a5a4a');
	paintShadows(context, width, height, [
		[214, 16, 222, 22, 222, 176, 214, 174],
		[234, 84, 238, 88, 238, 100, 234, 96],
		[244, 100, 247, 104, 247, 108, 244, 106],
		[280, 28, 284, 32, 284, 66, 280, 62],
		[267, 64, 270, 68, 270, 74, 267, 72],
		[86, 92, 88, 94, 88, 106, 86, 104],
		[206, 174, 216, 174, 232, 182, 210, 180],
		[74, 172, 78, 174, 100, 180, 76, 176],
		[99, 158, 104, 162, 112, 178, 99, 174]
	], '#141018', 0.4);
}

//the door: panels and grain, brass at the lock and the letter slot, the sticker, the peephole, the bell with its card, and the mat
function paintDoor(context) {
	paintShaded(context, [106, 16, 214, 16, 214, 174, 106, 174], ['#5a3a26', '#4a3020', '#3a2418'], 8, true);
	rect(context, 106, 16, 108, 2, '#8a6444');
	rect(context, 106, 16, 2, 158, '#7a5838');
	paintShaded(context, [114, 24, 206, 24, 206, 170, 114, 170], ['#946238', '#7e5232', '#6a4428', '#56361e'], 12, true);
	rect(context, 114, 24, 92, 6, fade('#f8e0a8', 0.12));
	rect(context, 114, 140, 92, 30, fade('#1a1010', 0.15));
	for (let x = 118; x < 204; x += 7)
		rect(context, x, 24, 1, 146, fade('#3a2414', 0.3));

	for (const y of [34, 104]) {
		rect(context, 124, y, 72, 56, '#6a4428');
		rect(context, 124, y, 72, 2, '#4a3020');
		rect(context, 124, y, 2, 56, '#4a3020');
		rect(context, 126, y + 54, 70, 2, '#8a6038');
		rect(context, 194, y + 2, 2, 54, '#8a6038');
	}

	for (const y of [40, 150]) {
		rect(context, 112, y, 4, 10, '#8a8a8a');
		rect(context, 112, y + 4, 4, 1, '#3a3a3a');
	}

	ellipse(context, 160, 65, 5, 5, '#c8a848');
	ellipse(context, 160, 65, 4, 4, '#1a1a1a');
	ellipse(context, 160, 65, 2, 2, '#c8c8d0');
	rect(context, 159, 63, 1, 1, '#ffffff');
	rect(context, 130, 90, 60, 15, '#f0f0e0');
	rect(context, 130, 90, 60, 1, '#ffffff');
	smallLettering(context, 'DO NOT DISTURB', 132, 92, '#c02020');
	smallLettering(context, 'EVER', 152, 98, '#c02020');
	rect(context, 132, 40, 12, 10, '#1a1a1a');
	rect(context, 134, 46, 8, 2, '#40e040');
	rect(context, 137, 42, 2, 4, '#40e040');
	rect(context, 136, 41, 4, 2, '#f04040');
	rect(context, 176, 42, 10, 10, '#2a4a9a');
	rect(context, 180, 44, 2, 6, '#e0c040');
	rect(context, 178, 46, 6, 2, '#e0c040');
	rect(context, 188, 96, 10, 16, '#c8a848');
	rect(context, 188, 96, 10, 1, '#e8d080');
	rect(context, 192, 104, 2, 4, '#1a1a1a');
	rect(context, 180, 99, 9, 3, '#c8a848');
	for (const [x, y] of [[186, 110], [199, 102], [196, 112]])
		rect(context, x, y, 2, 1, '#5a3a20');

	rect(context, 140, 126, 40, 6, '#c8a848');
	rect(context, 142, 128, 36, 2, '#3a2a10');
	rect(context, 220, 82, 14, 14, '#2a2a2a');
	rect(context, 222, 84, 10, 10, '#c8c8b8');
	rect(context, 222, 84, 10, 2, '#e8e4d0');
	ellipse(context, 227, 89, 3, 3, '#8a8a8a');
	ellipse(context, 227, 89, 2, 2, '#c02020');
	rect(context, 216, 98, 28, 8, '#f0f0e0');
	smallLettering(context, 'ANDREW', 218, 99, '#2a2a6a');
	track(context, [[227, 82], [227, 20], [214, 16]], '#3a3a3a', 1);
	paintShaded(context, [104, 166, 216, 166, 216, 176, 104, 176], ['#4a4a36', '#3a3a2a', '#2e2e22'], 8, true);
	rect(context, 104, 166, 112, 1, '#6a6a50');
	for (let x = 104; x < 216; x += 3)
		rect(context, x, 175, 1, 2, '#5a5a44');

	smallLettering(context, 'GAME OVER', 142, 169, '#c8c890');
	ellipse(context, 204, 168, 6, 2, '#4a4a36');
}

//what collects outside a door that is never opened: pizza boxes, bottles, newspapers; the light with its switch, and the meter
function paintThings(context) {
	for (let box = 0; box < 5; box++) {
		rect(context, 34 - box % 2 * 2, 166 - box * 6, 40, 6, '#e8e0d0');
		rect(context, 34 - box % 2 * 2, 166 - box * 6, 40, 1, '#c02020');
		rect(context, 68 - box % 2 * 2, 167 - box * 6, 6, 5, '#c8c0b0');
		ellipse(context, 50 - box % 2 * 2, 169 - box * 6, 3, 2, '#2a7a2a');
		rect(context, 34 - box % 2 * 2, 171 - box * 6, 40, 1, fade('#2a2020', 0.4));
	}

	rect(context, 32, 146, 42, 26, fade('#1a1418', 0.12));

	for (const x of [80, 87, 94]) {
		rect(context, x, 160, 5, 14, fade('#d8f0f8', 0.8));
		rect(context, x + 1, 155, 3, 5, fade('#d8f0f8', 0.8));
		rect(context, x + 1, 154, 3, 2, x === 87 ? '#c02020' : '#c8c8d0');
		rect(context, x, 170, 5, 4, x === 94 ? fade('#d8f0f8', 0.8) : '#f0f0f0');
		rect(context, x + 3, 156, 2, 18, fade('#1a2030', 0.35));
		rect(context, x, 157, 1, 12, fade('#fff8e0', 0.7));
	}

	rect(context, 6, 166, 24, 8, '#e0d4bc');
	for (let y = 167; y < 174; y += 2)
		rect(context, 6, y, 24, 1, '#a8a090');

	rect(context, 60, 0, 1, 14, '#1a1a1a');
	rect(context, 58, 14, 5, 4, '#3a3a3a');
	ellipse(context, 60, 21, 4, 5, '#f8f0c0');
	ellipse(context, 59, 20, 2, 3, '#fffcf0');
	rect(context, 76, 90, 10, 14, '#e8e0d0');
	rect(context, 79, 94, 4, 6, '#c8c0b0');
	rect(context, 250, 26, 30, 36, '#3a3a40');
	rect(context, 250, 26, 30, 1, '#6a6a70');
	rect(context, 250, 26, 1, 36, '#5a5a60');
	rect(context, 252, 28, 26, 16, '#c8c8c0');
	ellipse(context, 265, 36, 6, 6, '#f0f0e0');
	rect(context, 254, 48, 22, 6, '#1a1a1a');
	for (let digit = 0; digit < 5; digit++)
		rect(context, 256 + digit * 4, 49, 3, 4, '#f0f0e0');

	rect(context, 264, 62, 3, 10, '#5a5a5a');
}

//the bulb dips now and then with a moth round it, the meter's wheel turns, a spider hangs on its thread,
//and while the power is on the colours of the game leak out under the door
function paintLife(context, time, g) {
	const dip = time % 6100 < 100 || time % 8300 < 60,
		hang = 20 + Math.round(Math.sin(time / 2600) * 8),
		wheel = time / 700;

	if (dip)
		glow(context, 60, 30, 140, 100, '#14141c', 0.4, 12);

	rect(context, Math.round(60 + Math.cos(time / 230) * 12), Math.round(24 + Math.sin(time / 170) * 8), 2, 1, '#d8d0b8');
	rect(context, 300, 0, 1, hang, fade('#e8e8e8', 0.5));
	rect(context, 299, hang, 3, 3, '#1a1a1a');
	track(context, [[265, 36], [265 + Math.cos(wheel) * 5, 36 + Math.sin(wheel) * 5]], '#c02020', 1);
	if (!g.flag('fusesOut') && !g.flag('flatOpen'))
		rect(context, 114, 170, 92, 1, fade(['#40a0f0', '#f04060', '#40e080', '#f0e060'][Math.floor(time / 260) * 3 % 4], 0.7));
}
