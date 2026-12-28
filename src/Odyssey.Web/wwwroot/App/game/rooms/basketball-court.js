import { blend, ellipse, fade, finish, glow, polygon, ramp, rect, seeded, speckle, track } from '../../engine/paint.js';
import { sideExit } from '../brno.js';
import { paintPerson, strolled } from '../people.js';
import {
	boxFaces, camera, oval, paintBox, paintDuskCloud, paintInFront, paintShaded, paintShadows, smallLettering
} from '../view.js';

//The court is seen from above the gate in the wire at its near end: its lines, the key and the shadows run away to one point over
//the far wire, to the right of the hoop. A place is given as for camera in view.js, and what stands about as boxes.
const view = camera([168, 50], 104, 200),
	middle = -80, //how far to the right of the camera the middle of the court is
	sides = [middle - 150, middle + 150],
	wireZ = 400, //how far away the wire behind the hoop is
	wireTall = 123,
	endLine = 345,
	nearLine = 165,
	ground = Math.round(view.spot(0, 0, wireZ)[1]),
	place = (right, away, up = 0) => view.spot(right, up, away).map(Math.round),
	face = (context, from, to, low, high, away, color) => polygon(context, view.facing(from, to, low, high, away), color),
	lay = (context, left, right, up, far, near, color) => polygon(context, view.flat(left, right, up, far, near), color),
	faces = box => Object.values(boxFaces(view, box)).filter(Boolean),
	//the players: how far to the right and how far away each of them stands
	players = [[-150, 325], [-95, 262], [-70, 292], [-20, 250], [40, 285]],
	iceBox = { left: 74, right: 100, high: 17, far: 186, near: 170 },
	iceBoxFoot = place(iceBox.left, iceBox.near)[1],
	//the cans that jump out of the box when the nerd falls in: how far each flies to the side, where on the ground it comes down, how high
	//it flies, and whether it is a dark one
	flight = 750,
	cans = [[-32, 183, 26, true], [-20, 176, 40, false], [-8, 188, 48, true], [6, 180, 36, false], [16, 190, 44, true], [-42, 175, 34, false]],
	//by the far wire: a bench with a bag and a cassette player, and the score chalked on a board
	farBench = { left: -290, right: -210, low: 12, high: 15, far: 392, near: 380 },
	farBag = { left: -280, right: -256, low: 15, high: 27, far: 390, near: 383 },
	player = { left: -246, right: -218, low: 15, high: 25, far: 389, near: 384 },
	board = { left: -20, right: 24, low: 22, high: 60, far: 376, near: 372 },
	//nearest to the camera: a bench with a bag, a ball, a bottle and a towel on it, and the post of the gate with its wire
	bench = { left: -104, right: -22, low: 12, high: 15, far: 148, near: 133 },
	benchLegs = [-98, -32].map(left => ({ left, right: left + 4, high: 12, far: 146, near: 135 })),
	bag = { left: -96, right: -64, low: 15, high: 29, far: 146, near: 137 },
	bottle = { left: -44, right: -40, low: 15, high: 28, far: 145, near: 141 },
	towel = [-33, -24, 3], //from where to where along the bench it lies, and how low it hangs
	ball = [...place(-58, 140, 20), 6],
	post = { left: 74, right: 77.4, high: wireTall, far: 115.4, near: 112 },
	mesh = view.facing(post.right, 90, 0, wireTall, post.near);

//when the nerd fell into the ice box; only the flight of the cans depends on it, so it is not saved
let fellAt = -Infinity;

//Marinel in the game: he runs in, the ball bounces off his head into the basket at the times of the sound, he cheers and runs back
const runTime = 900,
	from = [-32, 200], //where he runs in from and where he plays, as the places of the players
	plays = [-45, 238],
	thrown = runTime + 1480,
	header = runTime + 1680,
	scores = runTime + 1900,
	lands = runTime + 2500,
	leaves = runTime + 3500,
	gameTime = leaves + runTime;

//when he joined, the same
let joinedAt = -Infinity;

const joined = time => time >= joinedAt && time < joinedAt + gameTime;

//the basketball court by Invalidovna: five players at streetball and a nerd guarding the ice box of Pepsi
export default {
	name: 'rooms.basketballCourt',
	music: 'prague',
	background: paintBackground,
	beforeEnter: g => {
		if (g.flag('tookPepsi'))
			sitInBox(g);
	},
	walkArea: [0, 150, 240, 150, 240, 177, 284, 177, 284, 199, 150, 199, 146, 187, 0, 187],
	scaling: view.scaling(150, 199),
	entries: {
		map: { x: 30, y: 180, dir: 'E' }
	},
	objects: [
		sideExit('map', 'basketballCourt.prague', 'left', 'pragueMap'),
		{
			id: 'life',
			baseline: 2,
			draw: paintLife
		},
		{
			id: 'players',
			name: 'basketballCourt.players',
			x: 44,
			y: 76,
			width: 166,
			height: 60,
			baseline: 148,
			draw: paintPlayers,
			walkTo: { x: 136, y: 154, dir: 'N' },
			look: g => g.say('basketballCourt.fivePlayersStreetballNobodyPasses'), //Five players, streetball. Nobody passes, everybody shouts.
			interact: playBall
		},
		{
			id: 'hoop',
			name: 'basketballCourt.hoop',
			x: 102,
			y: 37,
			width: 38,
			height: 26,
			look: g => g.say('basketballCourt.hoopWithoutNetNet') //A hoop without a net. The net was stolen, or scored through.
		},
		{
			//behind the nerd once he sits in it
			id: 'openBox',
			baseline: 150,
			visible: inBox,
			draw: paintOpenBox
		},
		{
			id: 'cans',
			baseline: iceBoxFoot + 1,
			visible: inBox,
			draw: paintCans
		},
		{
			id: 'icebox',
			name: 'basketballCourt.icebox',
			x: 246,
			y: 132,
			width: 42,
			height: 40,
			baseline: iceBoxFoot,
			draw: (context, time, g) => inBox(g) ? paintBoxFront(context, g.actor('nerd').x) : paintIceBox(context),
			walkTo: { x: 236, y: 178, dir: 'E' },
			look: g => g.say(g.flag('tookPepsi') ? 'basketballCourt.iceBoxWithNerdSitting' : 'basketballCourt.iceBoxFullOfCold'), //The ice box, with the nerd sitting in it. | An ice box full of cold Pepsi. Guarded.
			interact: takePepsi
		},
		{
			//the bench and the post of the gate stand in front of whoever walks behind them
			id: 'near',
			x: 0,
			y: 0,
			width: 320,
			height: 200,
			baseline: 1000,
			picture: (context, width, height) => paintInFront(context, width, height, nearShapes(), paintBackground)
		}
	]
};

async function playBall(g) {
	if (g.flag('playedBall')) {
		await g.say('basketballCourt.onceWasEnoughMyKnees'); //Once was enough. My knees agree.
		return;
	}

	await g.cutscene(async () => {
		await g.walk(136, 154);
		const caption = g.narrate('basketballCourt.marinelJoinsGameHeScores'); //Marinel joins the game. He scores once, by accident, and sweats for both teams.
		joinedAt = g.time;
		g.player.visible = false;
		await g.wait(runTime);
		g.sound('basketball');
		await g.wait(gameTime - runTime);
		g.player.visible = true;
		g.face('S');
		await caption;
		await g.say('basketballCourt.nowIveEarnedDrink'); //Now I've earned a drink.
	});
	g.setFlag('playedBall');
}

//the drinks are for the players, and even a player gets nothing until the nerd is given a little shove
export async function takePepsi(g) {
	if (g.flag('tookPepsi')) {
		await g.say('nerd', 'basketballCourt.myTrousersAreFrozen'); //My trousers are frozen to the cans. Happy?
		return;
	}

	if (!g.flag('playedBall')) {
		await g.say('nerd', 'basketballCourt.drinksAreForPlayersMister'); //Drinks are for players, mister.
		return;
	}

	if (!g.flag('nerdRefused')) {
		await g.say('basketballCourt.iPlayedJustOnePepsi'); //I played. Just one Pepsi?
		await g.say('nerd', 'basketballCourt.forgetItPal'); //Forget it, pal.
		g.setFlag('nerdRefused');
		return;
	}

	await g.cutscene(async () => {
		const nerd = g.actor('nerd');
		await g.walk(239, 171);
		g.face('E');
		nerd.face('W');
		const caption = g.narrate('basketballCourt.marinelGivesNerdLittleShove'); //Marinel gives the nerd a little shove. He sits down in the ice box, among the cans.
		g.pose('shoves');
		await g.wait(160);
		g.pose('topples', 'nerd');
		for (const [x, y] of [[263, 159], [266, 157], [268, 159]]) {
			await g.wait(90);
			Object.assign(nerd, { x, y });
		}

		await g.wait(90);
		g.sound('iceBox');
		sitInBox(g);
		fellAt = g.time;
		await g.wait(300);
		g.pose(null);
		await g.wait(flight);
		await caption;
		await g.say('nerd', 'basketballCourt.heyThatsCold'); //Hey! That's... cold.
		await g.say('basketballCourt.sorryThirsty'); //Sorry. Thirsty.
	});
	g.setFlag('tookPepsi');
	g.give('pepsi');
}

//he stays in the box for the rest of the game
function sitInBox(g) {
	Object.assign(g.actor('nerd'), { x: 268, y: 165, dir: 'S', sitting: true, pose: 'stuck' });
}

function inBox(g) {
	return g.actor('nerd').sitting;
}

const jumps = { hands: [[4, -3], [13, -4]] },
	looks = [
		{ coat: '#c02020', skin: '#8a6040', hair: '#101010' },
		{ coat: '#e0e0e0', skin: '#d8b090', hair: '#2a2018', trim: '#2a2a3a' },
		{ coat: '#c02020', skin: '#d8b090', hair: '#a07038', cut: 'tousled', trim: '#f0f0f0' },
		{ coat: '#e0e0e0', skin: '#8a6040', hair: '#181414', cut: 'bald' },
		{ coat: '#c02020', skin: '#c08c68', hair: '#2a2018', trim: '#f0f0f0' }
	].map(look => ({ ...look, top: 'tee', shorts: true, pants: '#2a2a3a', shoes: '#f0f0f0', poses: { jumps } }));

//the players shuffle and jump where they stand, smaller the farther away, and the ball flies over their heads
function paintPlayers(context, time, g) {
	const step = Math.floor(time / 200),
		flight = Math.floor(time / 15) % 120,
		ballX = 70 + flight,
		ballY = 84 - Math.abs(60 - flight) % 30 * 0.7;

	players.forEach(([right, away], i) => {
		const size = view.scale(away) * 1.16,
			[x, feet] = place(right + (step + i * 3) % 6, away),
			jumps = (step + i) % 4 === 0;

		ellipse(context, x, feet + 1, Math.round(9 * size), 1, fade('#2a2448', 0.4));
		paintPerson(context, x, feet - (jumps ? Math.round(3 * size) : 0), 52 * size, looks[i], {
			dir: ['E', 'S', 'W', 'N', 'W'][i],
			walk: jumps ? null : strolled(time + i * 700, 0.7),
			pose: jumps ? 'jumps' : null
		});
	});
	if (joined(time)) {
		paintMarinel(context, time - joinedAt, g.player.definition.costume);
		return;
	}

	ellipse(context, ballX + 6, 127, 3, 1, fade('#2a2448', 0.3));
	ellipse(context, ballX, Math.round(ballY), 2, 2, '#e07020');
	rect(context, ballX - 2, Math.round(ballY), 4, 1, '#8a3a10');
}

//he runs up and down with his back to the ball, which hits him on the head and goes in
function paintMarinel(context, since, costume) {
	const way = Math.min(1, since / runTime, (gameTime - since) / runTime),
		cheers = since > scores + 150 && since < leaves,
		chases = since > runTime && since < header,
		away = from[1] + (plays[1] - from[1]) * way,
		[x, feet] = place(from[0] + (plays[0] - from[0]) * way + (chases ? Math.sin((since - runTime) / 250) * 14 : 0), away),
		size = view.scale(away) * 1.16,
		head = feet - 52 * size,
		up = cheers ? Math.round(Math.abs(Math.sin((since - scores) / 130)) * 5) : 0;

	ellipse(context, x, feet + 1, Math.round(9 * size), 1, fade('#2a2448', 0.4));
	paintPerson(context, x, feet - up, 54 * size, costume, {
		dir: since < runTime ? 'N' : chases ? Math.cos((since - runTime) / 250) > 0 ? 'E' : 'W' : 'S',
		walk: way < 1 || chases ? strolled(since, 1.5) : null,
		pose: cheers ? 'falling' : null
	});

	//he sweats for both teams
	if (since > header) {
		for (let drop = 0; drop < 4; drop++) {
			const age = (since / 500 + drop / 4) % 1;
			rect(context, Math.round(x + (drop % 2 ? 1 : -1) * (5 + age * 7)), Math.round(head - up + 3 - Math.sin(age * Math.PI) * 5 + age * 4), 1, 2, '#c8e8ff');
		}
	}

	const [ballX, ballY] = ballAt(since, [x, head]);
	ellipse(context, ballX, Math.round(ballY), 2, 2, '#e07020');
	rect(context, ballX - 2, Math.round(ballY), 4, 1, '#8a3a10');
}

//the ball: bounced by the player on the right, thrown at Marinel, off his head, through the hoop, and back to that player
function ballAt(since, head) {
	const hands = [190, 100],
		hoop = [121, 56],
		arc = ([fromX, fromY], [toX, toY], start, end, high) => {
			const part = Math.min(1, (since - start) / (end - start));
			return [Math.round(fromX + (toX - fromX) * part), fromY + (toY - fromY) * part - Math.sin(part * Math.PI) * high];
		};

	if (since < thrown)
		return [hands[0], hands[1] + 22 * Math.abs(Math.cos((since - runTime) / 320 * Math.PI))];

	if (since < header)
		return arc(hands, head, thrown, header, 6);

	if (since < scores)
		return arc(head, hoop, header, scores, 22);

	if (since < lands)
		return [hoop[0], Math.min(112, hoop[1] + ((since - scores) / 70) ** 2)];

	return arc([hoop[0], 112], hands, lands, lands + 900, 26);
}

//the ice box with a few cans on its lid, lit from the left, and its shadow
function paintIceBox(context) {
	const { left, right, high, far, near } = iceBox;
	paintChest(context);
	paintBox(context, view, { left: left - 1, right: right + 1, low: high, high: high + 3, far: far + 1, near: near - 1 },
		{ top: '#5080e0', side: '#6a98f0', front: '#2050c0' });

	paintSign(context);
	for (const [can, away] of [[77, 181], [83, 176], [93, 182]]) {
		paintBox(context, view, { left: can, right: can + 3, low: high + 3, high: high + 8, far: away + 3, near: away },
			{ top: '#e8e8f0', side: can % 2 ? '#6a98f0' : '#f0f4ff', front: can % 2 ? '#2050c0' : '#c8d8f0' });
	}
}

//the box under its lid
function paintChest(context) {
	const { left, right, high, far, near } = iceBox;
	lay(context, left + 4, right + 22, 0, far + 3, near, fade('#2a2448', 0.35));
	paintBox(context, view, iceBox, { side: '#f4f0e8', front: '#d4d4e4' });
	face(context, right - 5, right, 0, high, near, '#b8b8d0');
}

function paintSign(context) {
	const { left, right, near } = iceBox;
	face(context, left + 7, right - 7, 9, 13, near, '#c02020');
	face(context, left + 7, right - 7, 6, 9, near, '#2050c0');
	face(context, right + 1, right + 2.6, 9, 14, near, '#8a8a90');
}

//the box with its lid up, and the ice and the cans in it
function paintOpenBox(context) {
	const { left, right, high, far, near } = iceBox;
	paintChest(context);
	face(context, left - 1, right + 1, high, high + 15, far + 1, '#2050c0');
	face(context, left + 1, right - 1, high, high + 13, far + 1, '#6a98f0');
	lay(context, left, right, high, far, near, '#f4f0e8');
	lay(context, left + 1.4, right - 1.4, high, far - 1, near + 1.4, '#7890b8');
	for (let lump = 0; lump < 16; lump++) {
		const [x, y] = place(left + 2 + lump * 7 % 22, near + 3 + lump * 5 % 11, high);
		rect(context, x, y, 3, 2, lump % 4 ? lump % 2 ? '#e8f4ff' : '#b8d0f0' : '#2050c0');
	}
}

//what of the box is in front of him, and his legs over its edge
function paintBoxFront(context, x) {
	const { left, right, high, near } = iceBox,
		[, edge] = place(left, near, high);

	face(context, left, right, 0, high, near, '#d4d4e4');
	face(context, right - 5, right, 0, high, near, '#b8b8d0');
	face(context, left, right, high - 1.4, high, near, '#f4f0e8');
	paintSign(context);
	for (const [knee, foot, trousers] of [[x - 7, x - 9, '#6a5846'], [x + 2, x + 4, '#5a4a3a']]) {
		polygon(context, [knee, edge - 4, knee + 5, edge - 4, knee + 6, edge - 1, foot + 5, edge + 12, foot + 1, edge + 12, knee - 1, edge - 1], trousers);
		rect(context, knee, edge - 4, 5, 1, '#7c6854');
		rect(context, foot, edge + 12, 6, 3, '#2a2420');
		rect(context, foot, edge + 14, 6, 1, '#141010');
	}
}

//the cans turn over in the air and then lie where they came down
function paintCans(context, time) {
	const since = time - fellAt,
		way = since < 0 || since > flight ? 1 : since / flight;

	for (const [aside, ground, high, dark] of cans) {
		const x = Math.round(266 + aside * way),
			y = Math.round(150 + (ground - 150) * way - Math.sin(way * Math.PI) * high),
			[color, light] = dark ? ['#2050c0', '#6a98f0'] : ['#c8d8f0', '#f0f4ff'],
			upright = way < 1 && Math.floor(way * 9 + aside) % 2;

		if (way === 1)
			rect(context, x, y + 1, 7, 2, fade('#2a2448', 0.35));

		rect(context, x, y - (upright ? 3 : 0), upright ? 3 : 5, upright ? 5 : 3, color);
		rect(context, x, y - (upright ? 3 : 0), upright ? 1 : 5, upright ? 5 : 1, light);
	}
}

//The light: a clear autumn late afternoon with the sun low on the left. It lights the left sides and the tops, throws the shadows
//to the right, and leaves the near end of the court darker and cooler than the far one.
function paintBackground(context, width, height) {
	blend(context, 0, 0, width, 80, ['#4a5c8c', '#6c82b4', '#a8b0c8', '#e0c8a8', '#f4d8b0'], 40);
	glow(context, 0, 72, 130, 46, '#f8dcb0', 0.55, 12);
	paintBeyond(context, width);
	blend(context, 0, ground, width, height - ground, ['#b89884', '#a07e6a', '#86644f', '#6e4c3a', '#58382c'], 24);
	glow(context, 10, 150, 170, 46, '#f8d8a8', 0.22, 14);
	paintCourt(context, width, height);
	paintCastShadows(context, width, height);
	paintWire(context, width);
	paintSideline(context);
	paintHoop(context);
	paintNear(context);
	finish(context, width, height, { light: '#f8d8a8', shade: '#221e3a', tone: 0.18, vignette: 0.32, colors: 192 });
}

//Behind the wire: the long hotel of Invalidovna, its front warm in the low sun from the left, the trees turning in the autumn
//on the lawn in front of it, and a path.
function paintBeyond(context, width) {
	const random = seeded(23),
		glass = ramp(['#a8b0c8', '#7a86a4', '#5e6884'], 8);

	for (const [x, y, wide] of [[70, 10, 30], [230, 16, 44]])
		paintDuskCloud(context, x - wide, y, wide * 2, -60);

	paintShaded(context, [20, 18, 210, 18, 210, 78, 20, 78], ['#ecd6b8', '#dcc8b0', '#c4b8b0'], 16, true);
	rect(context, 20, 18, 190, 1, '#f8e4c4');
	rect(context, 20, 19, 190, 2, '#b4a8a4');
	rect(context, 20, 18, 1, 60, '#f8e4c4');
	for (let y = 24; y < 76; y += 7) {
		for (let x = 22; x < 206; x += 8) {
			rect(context, x, y, 6, 4, random() < 0.1 ? '#f8e0a8' : glass[(y - 24) / 7]);
			rect(context, x, y, 1, 4, fade('#3a3450', 0.3));
		}

		rect(context, 22, y + 4, 184, 1, fade('#6a6080', 0.3));
	}

	blend(context, 0, 76, width, ground - 76, ['#7c8048', '#8a8850', '#787440'], 8);
	rect(context, 0, 88, width, 3, '#c0b094');
	rect(context, 0, 91, width, 1, fade('#3a3028', 0.4));
	speckle(context, 0, 77, width, ground - 77, fade('#c89038', 0.7), 70, 31);
	for (const [x, wide] of [[236, 20], [272, 26], [308, 18], [6, 14]]) {
		ellipse(context, x + 16, 83, wide, 2, fade('#2a2448', 0.3));
		rect(context, x - 1, 56, 3, 27, '#4a3a2a');
		rect(context, x - 1, 56, 1, 27, '#9a7a58');
		ellipse(context, x, 48, wide, 16, '#34502c');
		ellipse(context, x - 3, 46, wide - 4, 13, '#5a7038');
		ellipse(context, x - 6, 42, wide / 2, 8, '#8a9444');
		speckle(context, x - wide, 34, wide * 2, 28, fade('#d8a040', 0.6), wide * 2, x);
		speckle(context, x - wide / 2, 46, wide * 2, 16, fade('#1e3020', 0.5), wide, x + 1);
	}
}

//the wire behind the hoop on its posts, a banner tied to it, and a towel somebody left hanging
function paintWire(context, width) {
	const top = place(0, wireZ, wireTall)[1];
	for (let y = top + 2; y < ground; y++) {
		for (let x = y % 4; x < width; x += 4)
			rect(context, x, y, 1, 1, fade('#3a3844', 0.4));

		for (let x = 3 - y % 4; x < width; x += 4)
			rect(context, x, y, 1, 1, fade('#3a3844', 0.4));
	}

	for (let right = -320; right < 320; right += 80) {
		const [x] = place(right, wireZ);
		rect(context, x, top, 3, ground - top, '#5e5c66');
		rect(context, x, top, 1, ground - top, '#d8c8b0');
		rect(context, x + 2, top, 1, ground - top, '#3a3844');
	}

	rect(context, 0, top, width, 2, '#5e5c66');
	rect(context, 0, top, width, 1, '#c8b8a4');
	rect(context, 0, ground - 2, width, 1, fade('#3a3844', 0.7));
	rect(context, 218, 56, 62, 12, '#f8e448');
	rect(context, 218, 56, 62, 1, '#fff4a0');
	rect(context, 218, 67, 62, 1, '#c8a830');
	rect(context, 270, 56, 10, 12, fade('#a87830', 0.3));
	smallLettering(context, 'STREETBALL', 225, 59, '#c02020');
	rect(context, 30, 62, 10, 14, fade('#b8c8d8', 0.9));
	rect(context, 30, 62, 10, 1, '#e8f0f8');
}

//the court: cracked asphalt with its lines worn thin, the key, the arc, a puddle, and weeds in the cracks
function paintCourt(context, width, height) {
	const line = fade('#f4ece0', 0.85),
		[left, right] = sides,
		mark = (places, color = line, size = 1) => track(context, places.map(([across, away]) => place(across, away)), color, size),
		crack = (across, away) => place(across, away);

	speckle(context, 0, ground, width, height - ground, fade('#c8a890', 0.35), 260, 121);
	speckle(context, 0, ground, width, height - ground, fade('#3a2420', 0.35), 260, 122);
	lay(context, middle - 50, middle + 50, 0, endLine, 235, fade('#a8402c', 0.3));
	mark([[left, endLine], [right, endLine]]);
	lay(context, left, left + 4, 0, endLine, nearLine, line);
	lay(context, right - 4, right, 0, endLine, nearLine, line);
	lay(context, middle - 50, middle - 47, 0, endLine, 235, line);
	lay(context, middle + 47, middle + 50, 0, endLine, 235, line);
	mark([[middle - 50, 235], [middle + 50, 235]]);
	mark([[left, nearLine], [right, nearLine]], line, 2);
	for (let angle = 0; angle < Math.PI * 2; angle += 0.07) {
		if (angle < Math.PI || Math.floor(angle / 0.07) % 3)
			rect(context, ...place(middle + Math.cos(angle) * 50, 235 - Math.sin(angle) * 50), 2, 1, line);
	}

	for (let angle = 0.04; angle < Math.PI - 0.04; angle += 0.018)
		rect(context, ...place(middle + Math.cos(angle) * 146, 338 - Math.sin(angle) * 146), 2, 1, fade('#f4ece0', 0.7));

	for (const places of [[[-225, 335], [-205, 300], [-190, 262], [-150, 240]], [[60, 330], [80, 300], [130, 290]],
		[[-60, 160], [-20, 172], [-10, 150], [30, 142]], [[120, 200], [150, 180], [140, 150]], [[10, 215], [40, 222], [52, 200]]])
		track(context, places.map(([across, away]) => crack(across, away)), fade('#2a1614', 0.6), 1);

	ellipse(context, ...place(60, 262), 16, 4, '#8a8aa4');
	ellipse(context, ...place(60, 262), 14, 3, '#a8b0c8');
	ellipse(context, place(60, 262)[0] - 4, place(60, 262)[1] - 1, 8, 2, '#d8d0d0');
	for (const [across, away] of [[-205, 300], [80, 300], [-20, 172], [150, 180], [40, 222]]) {
		const [x, y] = place(across, away);
		track(context, [[x, y], [x - 2, y - 4]], '#4a7a34', 1);
		track(context, [[x, y], [x + 2, y - 5]], '#8a9a40', 1);
	}

	for (const [x, y] of [[70, 168], [200, 190], [226, 160]])
		rect(context, x, y, 2, 1, '#d8ccc0');
}

//the shadows the low sun lays to the right: of the hoop, the board, the benches, the bottles and the bicycle
function paintCastShadows(context, width, height) {
	const cast = ({ left, right, far, near }, length) =>
		[...view.spot(left, 0, near), ...view.spot(right + length, 0, near + length / 8), ...view.spot(right + length, 0, far + length / 8),
			...view.spot(left, 0, far)];

	paintShadows(context, width, height, [
		cast({ left: middle - 4, right: middle + 4, far: 399, near: 390 }, 100),
		cast({ left: middle - 28 + 88, right: middle + 28 + 88, far: 350, near: 342 }, 34),
		cast(board, 50),
		cast(farBench, 15),
		cast({ left: -198, right: -188, far: 380, near: 376 }, 10),
		cast({ left: 150, right: 200, far: 396, near: 391 }, 20),
		cast({ ...bench, left: bench.right - 6 }, 15)
	], '#2a2448', 0.35);
}

//the hoop without its net: a pole behind the end line with padding round its foot, an arm that carries the scribbled backboard
//out over the court, and a bent rim
function paintHoop(context) {
	const pole = { left: middle - 3, right: middle + 3, high: 112, far: 399, near: 393 },
		padding = { left: middle - 5, right: middle + 5, high: 46, far: 400, near: 390 },
		backboard = { left: middle - 28, right: middle + 28, low: 88, high: 122, far: 341, near: 338 },
		[rimX, rimY] = place(middle, 330, 94);

	paintBox(context, view, pole, { side: '#34343c', front: '#5a5a62' });
	face(context, pole.left, pole.left + 2, 0, pole.high, pole.near, '#c8b8a4');
	face(context, pole.right - 2, pole.right, 0, pole.high, pole.near, '#34343c');
	paintBox(context, view, padding, { top: '#6a98e0', side: '#183a78', front: '#2050a0' });
	face(context, padding.left, padding.left + 2, 0, padding.high, padding.near, '#6a98e0');
	face(context, padding.right - 3, padding.right, 0, padding.high, padding.near, '#183a78');
	//the arm and its stay, seen from below the board
	track(context, [view.spot(middle + 2, 72, 396), view.spot(middle + 2, 90, 342)], '#34343c', 2);
	track(context, [view.spot(middle - 2, 72, 396), view.spot(middle - 2, 90, 342)], '#8a8a90', 1);
	paintBox(context, view, backboard, { side: '#5a5a62', front: '#8a8a90' });
	face(context, backboard.left, backboard.right, backboard.high - 2, backboard.high, backboard.near, '#e8dcc8');
	face(context, backboard.left, backboard.left + 2, backboard.low, backboard.high, backboard.near, '#e8dcc8');
	paintShaded(context, view.facing(backboard.left + 3, backboard.right - 3, backboard.low + 3, backboard.high - 3, backboard.near),
		['#fcf6ea', '#f0ece4', '#d4d4dc'], 8, true);

	face(context, middle - 10, middle + 10, 94, 110, backboard.near, '#c02020');
	face(context, middle - 8, middle + 8, 96, 108, backboard.near, '#f4f0e8');
	track(context, [place(middle - 22, 338, 100), place(middle - 16, 338, 108), place(middle - 19, 338, 96)], '#2a4a9a', 1);
	track(context, [place(middle + 16, 338, 116), place(middle + 23, 338, 111), place(middle + 18, 338, 108)], '#1a1a1a', 1);
	rect(context, rimX - 6, rimY - 1, 12, 2, '#e05020');
	rect(context, rimX - 6, rimY - 1, 12, 1, '#f89048');
	rect(context, rimX - 6, rimY + 1, 1, 2, '#e05020');
	rect(context, rimX + 5, rimY + 1, 1, 3, '#a03010');
	rect(context, rimX - 1, rimY - 3, 2, 3, '#4a4a4a');
}

//by the far wire: a bench with a bag and a cassette player, bottles, the score chalked on a board, and a bicycle against the wire
function paintSideline(context) {
	const { left, right, far, near } = farBench,
		[boardX, boardY] = place(board.left, board.near, board.high),
		wheels = [place(152, 394, 11), place(196, 394, 11)],
		[[backX, backY], [frontX, frontY]] = wheels;

	for (const leg of [left + 4, right - 7])
		paintBox(context, view, { left: leg, right: leg + 3, high: 12, far: far - 2, near: near + 2 }, { side: '#34343c', front: '#4a4a52' });

	paintBox(context, view, farBench, { top: '#c89a62', side: '#5a3c20', front: '#7a5430' });
	paintBox(context, view, farBag, { top: '#5a7ac8', side: '#1a3070', front: '#2a4a9a' });
	face(context, farBag.left + 4, farBag.right - 4, farBag.high, farBag.high + 3, farBag.near, '#1a3a7a');
	paintBox(context, view, player, { top: '#7a7470', side: '#1a1a1a', front: '#3a3a3a' });
	for (const speaker of [player.left + 7, player.right - 7])
		ellipse(context, ...place(speaker, player.near, 20), 2, 2, '#8a8a8a');

	rect(context, ...place(player.left + 14, player.near, 29), 1, 2, '#c8c8c8');
	for (const [across, tall] of [[-198, 11], [-190, 9]]) {
		paintBox(context, view, { left: across, right: across + 3, high: tall, far: 380, near: 377 }, { side: '#7aa8c8', front: '#a8d0e8' });
		face(context, across, across + 1.4, tall / 2, tall, 377, '#f8f4e0');
	}

	lay(context, -276, -256, 0.2, 376, 368, '#f0ece4');
	for (const leg of [board.left + 4, board.right - 7]) {
		paintBox(context, view, { left: leg, right: leg + 3, high: board.low, far: board.far, near: board.near },
			{ side: '#3a2210', front: '#5a3a1a' });
	}

	paintBox(context, view, board, { side: '#1a241c', front: '#2a3a2a' });
	face(context, board.left, board.right, board.high - 1.6, board.high, board.near, '#b08a58');
	smallLettering(context, '12', boardX + 3, boardY + 4, '#f0f0f0');
	smallLettering(context, '14', boardX + 14, boardY + 4, '#f0f0f0');
	rect(context, boardX + 11, boardY + 3, 1, 14, '#f0f0f0');
	for (const [x, y] of wheels) {
		ellipse(context, x, y, 6, 6, '#2a2a2a');
		ellipse(context, x, y, 4, 4, '#b8b8c0');
		rect(context, x - 5, y - 3, 1, 4, '#c8b8a0');
	}

	track(context, [[backX, backY], [backX + 7, backY - 11], [frontX - 2, backY - 11], [frontX, frontY]], '#c02020', 1);
	track(context, [[backX + 7, backY - 11], [backX + 12, backY], [backX, backY]], '#c02020', 1);
	track(context, [[backX + 7, backY - 12], [frontX - 2, backY - 12]], '#f06048', 1);
	rect(context, backX + 5, backY - 14, 6, 2, '#1a1a1a');
	rect(context, frontX - 4, backY - 15, 5, 1, '#1a1a1a');
}

//nearest to the camera, lit from the left: a bench of planks on steel legs with a sports bag, a ball, a bottle of water and
//a towel over its end, and at the right edge the post of the gate with its wire
function paintNear(context) {
	const { left, right, high, far, near } = bench,
		[ballX, ballY, size] = ball,
		[postX, postTop] = place(post.left, post.near, wireTall),
		[meshX] = place(post.right, post.near);

	for (const leg of benchLegs) {
		paintBox(context, view, leg, { side: '#34343c', front: '#5a5a62' });
		face(context, leg.left, leg.left + 1, 0, leg.high, leg.near, '#c8b8a4');
	}

	paintBox(context, view, bench, { top: '#d0a068', side: '#5a3c20', front: '#8a5c34' });
	for (const away of [far - 5, near + 5])
		lay(context, left, right, high + 0.1, away + 0.5, away - 0.5, fade('#3a2414', 0.5));

	lay(context, left, right, high + 0.1, far, far - 1.4, fade('#fff0c8', 0.4));
	face(context, left, right, bench.low, bench.low + 0.8, near, fade('#2a1810', 0.5));

	//the bag: its shadow on the planks, the body with a white stripe, a pocket at the end, the zip and the handles
	lay(context, bag.right, bag.right + 12, high + 0.2, bag.far, bag.near - 2, fade('#2a2448', 0.4));
	paintBox(context, view, bag, { top: '#4a72c8', side: '#1a3070', front: '#2a4a9a' });
	face(context, bag.left, bag.left + 3, bag.low, bag.high, bag.near, '#5a84dc');
	face(context, bag.right - 4, bag.right, bag.low, bag.high, bag.near, '#1e3880');
	face(context, bag.left, bag.right, bag.low + 5, bag.low + 8, bag.near, '#f0f0f0');
	face(context, bag.left + 12, bag.right - 12, bag.low + 1.5, bag.low + 4, bag.near, '#1e3880');
	lay(context, bag.left + 3, bag.right - 3, bag.high + 0.1, 142, 141, '#c8d0e0');
	track(context, [place(bag.left + 8, bag.near, bag.high - 1), place(bag.left + 11, bag.near, bag.high + 6),
		place(bag.right - 11, bag.near, bag.high + 6), place(bag.right - 8, bag.near, bag.high - 1)], '#101c40', 2);

	//the ball, the bottle and the towel
	polygon(context, oval(ballX + 7, ballY + 6, 8, 2), fade('#2a2448', 0.4));
	ellipse(context, ballX, ballY, size, size, '#a84a14');
	ellipse(context, ballX - 1, ballY - 1, size - 1, size - 1, '#e07020');
	ellipse(context, ballX - 2, ballY - 2, 3, 3, '#f89848');
	rect(context, ballX, ballY - size, 1, size * 2, '#5a2408');
	rect(context, ballX - size, ballY, size * 2, 1, '#5a2408');
	track(context, [[ballX - 4, ballY - 4], [ballX - 3, ballY], [ballX - 4, ballY + 4]], '#5a2408', 1);
	track(context, [[ballX + 4, ballY - 4], [ballX + 3, ballY], [ballX + 4, ballY + 4]], '#5a2408', 1);
	paintBox(context, view, bottle, { top: '#f8f8ff', side: '#7aa8c8', front: '#a8d0e8' });
	face(context, bottle.left, bottle.left + 1.2, bottle.low, bottle.high, bottle.near, '#f0f8ff');
	face(context, bottle.left, bottle.right, bottle.high - 2.4, bottle.high, bottle.near, '#2050c0');
	face(context, bottle.left, bottle.right, bottle.low + 4, bottle.low + 8, bottle.near, '#f0f0f0');
	lay(context, towel[0], towel[1], high + 0.2, far, near, '#fcf8f0');
	face(context, towel[0], towel[1], towel[2], high + 0.2, near, '#e4dcd4');
	face(context, towel[0], towel[1], towel[2] + 2, towel[2] + 4, near, '#c02020');
	face(context, towel[1] - 2, towel[1], towel[2], high + 0.2, near, fade('#2a2448', 0.25));

	//the post with its clamps, lit on the side that faces the sun, the top rail and the wire
	for (let y = postTop + 3; y < 200; y++) {
		for (let x = meshX + (y % 6); x < 320; x += 6)
			rect(context, x, y, 1, 1, '#4a4852');

		for (let x = meshX + 5 - y % 6; x < 320; x += 6)
			rect(context, x, y, 1, 1, '#6e6c78');
	}

	face(context, post.right, 90, wireTall - 2, wireTall, post.near, '#5e5c66');
	face(context, post.right, 90, wireTall - 0.6, wireTall, post.near, '#c8b8a4');
	paintBox(context, view, post, { side: '#d8c8b0', front: '#6a6872' });
	face(context, post.left, post.left + 0.8, 0, wireTall, post.near, '#9a94a0');
	face(context, post.right - 1, post.right, 0, wireTall, post.near, '#3a3844');
	for (const up of [100, 62, 24]) {
		paintBox(context, view, { ...post, low: up, high: up + 2 }, { side: '#8a8478', front: '#3a3844' });
		rect(context, postX + 6, place(post.right, post.near, up + 2)[1], 3, 2, '#3a3844');
	}
}

//what stands in front of the figures: the bench with what lies on it, and the post with its wire
function nearShapes() {
	const [ballX, ballY, size] = ball;
	return [...faces(bench), ...benchLegs.flatMap(faces), ...faces(bag),
		view.facing(bag.left + 6, bag.right - 6, bag.high - 2, bag.high + 8, bag.near), oval(ballX, ballY, size + 0.5, size + 0.5),
		...faces(bottle), view.flat(towel[0], towel[1], bench.high, bench.far, bench.near),
		view.facing(towel[0], towel[1], towel[2], bench.high + 0.2, bench.near), ...faces(post), mesh];
}

//the cassette player beats out notes, pigeons shuffle on the wire, a leaf blows across the court and a cloud slides over the puddle
function paintLife(context, time) {
	const beat = Math.floor(time / 300),
		leaf = time % 9000,
		[noteX, noteY] = place(player.left + 14, player.near, 27),
		[puddleX, puddleY] = place(60, 262),
		rail = place(0, wireZ, wireTall)[1];

	if (beat % 2)
		rect(context, ...place(player.left + 13, player.near, 23), 2, 1, '#f03030');

	for (let note = 0; note < 2; note++) {
		const age = (time / 1800 + note / 2) % 1,
			x = Math.round(noteX + age * 10 + Math.sin(age * 9) * 2),
			y = Math.round(noteY - age * 18);

		rect(context, x, y, 1, 4, fade('#1a1a1a', 1 - age));
		rect(context, x - 1, y + 3, 2, 2, fade('#1a1a1a', 1 - age));
	}

	for (const [x, offset] of [[84, 0], [92, 5], [240, 2]]) {
		const shuffle = (beat + offset) % 11 === 0 ? 1 : 0;
		rect(context, x + shuffle, rail - 3, 5, 3, '#6a6a78');
		rect(context, x + 4 + shuffle, rail - 5, 2, 2, '#5a5a68');
	}

	if (leaf < 5000)
		rect(context, Math.round(leaf / 15), Math.round(164 + Math.sin(leaf / 260) * 5), 2, 1 + Math.floor(leaf / 180) % 2, '#c89030');

	ellipse(context, puddleX - 6 + Math.round(Math.sin(time / 4000) * 6), puddleY, 5, 1, fade('#ffffff', 0.4));
}
