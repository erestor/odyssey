import { blend, ellipse, fade, finish, glow, polygon, ramp, rect, seeded, speckle, track } from '../../engine/paint.js';
import { sideExit, streetFloor, streetRoom } from '../brno.js';
import { paintDuskCloud, paintShaded, paintShadows, smallLettering } from '../view.js';

//the basketball court by Invalidovna: five players at streetball and a nerd guarding the ice box of Pepsi
export default {
	name: 'Basketball court',
	music: 'prague',
	...streetRoom,
	background: paintBackground,
	entries: {
		map: { x: 30, y: 182, dir: 'E' }
	},
	objects: [
		sideExit('map', 'Prague', 'left', 'pragueMap'),
		{
			id: 'life',
			baseline: 2,
			draw: paintLife
		},
		{
			id: 'players',
			name: 'Players',
			x: 70,
			y: 96,
			width: 150,
			height: 60,
			draw: paintPlayers,
			walkTo: { x: 140, y: 170, dir: 'N' },
			look: g => g.say('Five players, streetball. Nobody passes, everybody shouts.'),
			interact: playBall
		},
		{
			id: 'hoop',
			name: 'Hoop',
			x: 120,
			y: 30,
			width: 30,
			height: 30,
			look: g => g.say('A hoop without a net. The net was stolen, or scored through.')
		},
		{
			id: 'icebox',
			name: 'Ice box',
			x: 268,
			y: 132,
			width: 34,
			height: 24,
			baseline: 157,
			draw: context => {
				ellipse(context, 292, 157, 20, 2, fade('#2a2448', 0.4));
				rect(context, 268, 134, 34, 22, '#e0e0f0');
				rect(context, 296, 134, 6, 22, '#b8b8d0');
				rect(context, 268, 132, 34, 4, '#2050c0');
				rect(context, 268, 132, 34, 1, '#5080e0');
				rect(context, 278, 140, 14, 4, '#c02020');
				rect(context, 278, 144, 14, 3, '#2050c0');
				rect(context, 266, 138, 2, 6, '#8a8a90');
				rect(context, 302, 138, 2, 6, '#8a8a90');
				for (const can of [271, 276, 293])
					rect(context, can, 129, 3, 4, can % 2 ? '#2050c0' : '#c8d8f0');
			},
			walkTo: { x: 260, y: 170, dir: 'E' },
			look: g => g.say(g.flag('tookPepsi') ? 'The ice box, with the nerd sitting in it.' : 'An ice box full of cold Pepsi. Guarded.'),
			interact: takePepsi
		}
	]
};

async function playBall(g) {
	if (g.flag('playedBall')) {
		await g.say('Once was enough. My knees agree.');
		return;
	}

	await g.cutscene(async () => {
		g.sound('basketball');
		await g.narrate('Marinel joins the game. He scores once, by accident, and sweats for both teams.');
		await g.say('Now I\'ve earned a drink.');
	});
	g.setFlag('playedBall');
}

//the drinks are for the players, and even a player gets nothing until the nerd is given a little shove
export async function takePepsi(g) {
	if (g.flag('tookPepsi')) {
		await g.say('nerd', 'My trousers are frozen to the cans. Happy?');
		return;
	}

	if (!g.flag('playedBall')) {
		await g.say('nerd', 'Drinks are for players, mister.');
		return;
	}

	if (!g.flag('nerdRefused')) {
		await g.say('I played. Just one Pepsi?');
		await g.say('nerd', 'Forget it, pal.');
		g.setFlag('nerdRefused');
		return;
	}

	await g.cutscene(async () => {
		g.sound('iceBox');
		await g.narrate('Marinel gives the nerd a little shove. He sits down in the ice box, among the cans.');
		await g.say('nerd', 'Hey! That\'s... cold.');
		await g.say('Sorry. Thirsty.');
	});
	g.setFlag('tookPepsi');
	g.give('pepsi');
}

function paintPlayers(context, time) {
	const step = Math.floor(time / 200),
		ball = Math.floor(time / 15) % 120;

	for (let i = 0; i < 5; i++) {
		const x = 76 + i * 30 + (step + i * 3) % 6,
			jump = (step + i) % 4 === 0 ? 3 : 0,
			skin = i % 3 ? '#d8b090' : '#8a6040',
			shirt = i % 2 ? '#e0e0e0' : '#c02020';

		ellipse(context, x + 10, 155, 8, 1, fade('#2a2448', 0.4));
		rect(context, x, 120 - jump, 8, 14, shirt);
		rect(context, x + 6, 120 - jump, 2, 14, i % 2 ? '#b8b8b8' : '#981818');
		rect(context, x + 3, 124 - jump, 2, 5, i % 2 ? '#2a2a3a' : '#f0f0f0');
		rect(context, x, 134 - jump, 8, 7, '#2a2a3a');
		rect(context, x + 1, 112 - jump, 6, 7, skin);
		rect(context, x + 1, 111 - jump, 6, 2, i % 2 ? '#2a2018' : '#101010');
		rect(context, x + 1, 141 - jump, 2, 11, skin);
		rect(context, x + 5, 141 - jump, 2, 11, skin);
		rect(context, x, 152 - jump, 3, 2, '#f0f0f0');
		rect(context, x + 5, 152 - jump, 3, 2, '#f0f0f0');
		rect(context, x - 2, jump ? 108 : 122, 2, 10, skin);
		rect(context, x + 8, (step + i) % 3 ? 122 : 110 - jump, 2, 10, skin);
	}

	ellipse(context, 96 + ball, 154, 3, 1, fade('#2a2448', 0.3));
	ellipse(context, 90 + ball, 104 - Math.abs(60 - ball) % 30, 3, 3, '#e07020');
	rect(context, 88 + ball, 104 - Math.abs(60 - ball) % 30, 5, 1, '#8a3a10');
}

function paintBackground(context, width, height) {
	//seen from above the near sideline, so the lines of the court show, running away to the hoop at the far end
	blend(context, 0, 0, width, 76, ['#4a5c8c', '#6c82b4', '#a8b0c8', '#e0c8a8', '#f4d8b0'], 40);
	glow(context, 0, 70, 130, 46, '#f8dcb0', 0.55, 12);
	paintBeyond(context, width);
	blend(context, 0, 74, width, streetFloor - 74, ['#b49482', '#9a7a68', '#86644f', '#745240'], 24);
	glow(context, 10, 128, 150, 40, '#f8d8a8', 0.25, 14);
	blend(context, 0, streetFloor, width, height - streetFloor, ['#82503c', '#6a3e2e', '#4e2c24'], 16);
	glow(context, 10, 182, 140, 26, '#f8d0a0', 0.22, 14);
	paintCourt(context, width, height);
	paintCastShadows(context, width, height);
	paintHoop(context);
	paintSideline(context);
	finish(context, width, height, { light: '#f8d8a8', shade: '#221e3a', tone: 0.18, vignette: 0.32, colors: 192 });
}

//Behind the wire: the long hotel of Invalidovna, its front warm in the low sun from the left, the trees turning in the autumn,
//and a banner tied to the fence.
function paintBeyond(context, width) {
	const random = seeded(23),
		glass = ramp(['#a8b0c8', '#7a86a4', '#5e6884'], 7);

	for (const [x, y, wide] of [[70, 10, 30], [230, 18, 44]])
		paintDuskCloud(context, x - wide, y, wide * 2, -60);

	paintShaded(context, [20, 20, 210, 20, 210, 76, 20, 76], ['#ecd6b8', '#dcc8b0', '#c4b8b0'], 16, true);
	rect(context, 207, 20, 3, 56, '#a8a2b4');
	rect(context, 20, 20, 190, 1, '#f8e4c4');
	rect(context, 20, 21, 190, 2, '#b4a8a4');
	rect(context, 20, 20, 1, 56, '#f8e4c4');
	for (let y = 26; y < 74; y += 7) {
		for (let x = 22; x < 206; x += 8) {
			rect(context, x, y, 6, 4, random() < 0.1 ? '#f8e0a8' : glass[(y - 26) / 7]);
			rect(context, x, y, 1, 4, fade('#3a3450', 0.3));
		}

		rect(context, 22, y + 4, 184, 1, fade('#6a6080', 0.3));
	}

	for (const [x, wide] of [[236, 20], [272, 26], [308, 18], [6, 14]]) {
		rect(context, x - 1, 56, 3, 20, '#4a3a2a');
		rect(context, x - 1, 56, 1, 20, '#9a7a58');
		ellipse(context, x, 48, wide, 16, '#34502c');
		ellipse(context, x - 3, 46, wide - 4, 13, '#5a7038');
		ellipse(context, x - 6, 42, wide / 2, 8, '#8a9444');
		speckle(context, x - wide, 34, wide * 2, 28, fade('#d8a040', 0.6), wide * 2, x);
		speckle(context, x - wide / 2, 46, wide * 2, 16, fade('#1e3020', 0.5), wide, x + 1);
	}

	for (let x = 0; x < width; x += 4)
		rect(context, x, 44, 1, 32, fade('#3a3844', 0.55));

	for (let y = 48; y < 76; y += 4)
		rect(context, 0, y, width, 1, fade('#3a3844', 0.4));

	for (let x = 0; x < width; x += 40) {
		rect(context, x, 40, 3, 36, '#5e5c66');
		rect(context, x, 40, 1, 36, '#d8c8b0');
		rect(context, x + 2, 40, 1, 36, '#3a3844');
	}

	rect(context, 0, 44, width, 2, '#5e5c66');
	rect(context, 0, 44, width, 1, '#c8b8a4');
	rect(context, 204, 52, 62, 12, '#f8e448');
	rect(context, 204, 52, 62, 1, '#fff4a0');
	rect(context, 204, 63, 62, 1, '#c8a830');
	rect(context, 256, 52, 10, 12, fade('#a87830', 0.3));
	smallLettering(context, 'STREETBALL', 211, 55, '#c02020');
	rect(context, 286, 58, 10, 14, fade('#b8c8d8', 0.9));
}

//the court: cracked asphalt with its lines worn thin, the key, the arc, a puddle, and weeds in the cracks
function paintCourt(context, width, height) {
	const line = fade('#f4ece0', 0.85);
	speckle(context, 0, 76, width, 124, fade('#c8a890', 0.35), 260, 121);
	speckle(context, 0, 76, width, 124, fade('#3a2420', 0.35), 260, 122);
	rect(context, 60, 82, 200, 1, line);
	polygon(context, [60, 82, 62, 82, 2, streetFloor, 0, streetFloor], line);
	polygon(context, [258, 82, 260, 82, 320, streetFloor, 318, streetFloor], line);
	polygon(context, [116, 82, 118, 82, 106, 116, 104, 116], line);
	polygon(context, [152, 82, 154, 82, 166, 116, 164, 116], line);
	rect(context, 104, 116, 62, 1, line);
	for (let angle = 0; angle < Math.PI; angle += 0.12)
		rect(context, Math.round(135 + Math.cos(angle) * 31), Math.round(116 + Math.sin(angle) * 10), 2, 1, line);

	for (let angle = 0.1; angle < Math.PI - 0.1; angle += 0.05)
		rect(context, Math.round(135 + Math.cos(angle) * 96), Math.round(84 + Math.sin(angle) * 62), 2, 1, fade('#f4ece0', 0.7));

	rect(context, 0, streetFloor, width, 1, fade('#2a1a1a', 0.4));
	rect(context, 0, 176, width, 1, line);
	polygon(context, [159, streetFloor, 161, streetFloor, 163, height, 159, height], line);
	for (const points of [[[20, 110], [44, 118], [50, 136], [80, 144]], [[200, 96], [214, 110], [240, 114]], [[90, 184], [120, 178], [130, 190], [170, 196]],
		[[230, 164], [250, 172], [246, 190]]])
		track(context, points, fade('#2a1614', 0.6), 1);

	ellipse(context, 222, 130, 18, 5, '#8a8aa4');
	ellipse(context, 222, 130, 16, 4, '#a8b0c8');
	ellipse(context, 218, 128, 9, 2, '#d8d0d0');
	rect(context, 206, 129, 10, 1, '#f8dcb0');
	for (const [x, y] of [[44, 118], [214, 110], [120, 178], [250, 172]]) {
		track(context, [[x, y], [x - 2, y - 4]], '#4a7a34', 1);
		track(context, [[x, y], [x + 2, y - 5]], '#8a9a40', 1);
	}

	for (const [x, y] of [[70, 168], [190, 188], [296, 180]])
		rect(context, x, y, 2, 1, '#d8ccc0');
}

//the shadows the low sun lays to the right: the hoop's pole, the scoreboard's legs, the bench, the bottles and the bicycle
function paintCastShadows(context, width, height) {
	const pole = (x, y, length, wide = 2) => [x, y, x + wide, y, x + wide + length, y - length / 5, x + length, y - length / 5];
	paintShadows(context, width, height, [
		pole(133, 84, 40, 4),
		pole(180, 82, 12),
		pole(192, 82, 12),
		[16, 80, 58, 80, 68, 78, 26, 78],
		pole(62, 80, 8),
		pole(67, 80, 8),
		[270, 79, 306, 79, 314, 77, 278, 77]
	], '#2a2448', 0.35);
}

//the hoop without its net: a padded pole, a scribbled backboard and a bent rim, lit from the left
function paintHoop(context) {
	rect(context, 133, 40, 4, 44, '#5a5a62');
	rect(context, 133, 40, 1, 44, '#c8b8a4');
	rect(context, 136, 40, 1, 44, '#34343c');
	rect(context, 132, 64, 6, 20, '#2050a0');
	rect(context, 132, 64, 1, 20, '#6a98e0');
	rect(context, 136, 64, 2, 20, '#183a78');
	rect(context, 118, 28, 34, 26, '#8a8a90');
	rect(context, 118, 28, 34, 1, '#e8dcc8');
	rect(context, 118, 28, 1, 26, '#e8dcc8');
	paintShaded(context, [120, 30, 150, 30, 150, 52, 120, 52], ['#fcf6ea', '#f0ece4', '#d4d4dc'], 8, true);
	rect(context, 129, 38, 12, 10, '#c02020');
	rect(context, 130, 39, 10, 8, '#f4f0e8');
	track(context, [[122, 46], [126, 42], [124, 49]], '#2a4a9a', 1);
	track(context, [[143, 33], [147, 36], [144, 38]], '#1a1a1a', 1);
	rect(context, 128, 50, 14, 2, '#e05020');
	rect(context, 128, 50, 14, 1, '#f89048');
	rect(context, 128, 52, 1, 2, '#e05020');
	rect(context, 141, 52, 1, 3, '#a03010');
	rect(context, 134, 52, 2, 4, '#4a4a4a');
}

//the far sideline: a bench with bags and a cassette player, bottles, a bicycle against the wire, and the score chalked on a board
function paintSideline(context) {
	rect(context, 14, 70, 44, 3, '#6a4a2a');
	rect(context, 14, 70, 44, 1, '#b08a58');
	rect(context, 16, 73, 2, 7, '#4a4a4a');
	rect(context, 54, 73, 2, 7, '#4a4a4a');
	rect(context, 18, 63, 12, 7, '#2a4a9a');
	rect(context, 18, 63, 1, 7, '#5a7ac8');
	rect(context, 26, 63, 4, 7, '#1a3070');
	rect(context, 20, 61, 8, 2, '#1a3a7a');
	rect(context, 34, 64, 16, 6, '#3a3a3a');
	rect(context, 34, 64, 16, 1, '#7a7470');
	ellipse(context, 38, 67, 2, 2, '#8a8a8a');
	ellipse(context, 46, 67, 2, 2, '#8a8a8a');
	rect(context, 40, 62, 1, 2, '#c8c8c8');
	rect(context, 62, 74, 2, 6, '#a8d0e8');
	rect(context, 67, 75, 2, 5, '#a8d0e8');
	rect(context, 62, 74, 1, 3, '#f8f4e0');
	rect(context, 67, 75, 1, 3, '#f8f4e0');
	rect(context, 24, 76, 10, 3, '#f0ece4');
	for (const x of [276, 298]) {
		ellipse(context, x, 72, 7, 7, '#2a2a2a');
		ellipse(context, x, 72, 5, 5, '#c0c4d0');
		rect(context, x - 6, 69, 1, 4, '#c8b8a0');
	}

	track(context, [[276, 72], [284, 60], [296, 60], [298, 72]], '#c02020', 1);
	track(context, [[284, 60], [290, 72], [276, 72]], '#c02020', 1);
	track(context, [[284, 59], [296, 59]], '#f06048', 1);
	rect(context, 282, 57, 6, 2, '#1a1a1a');
	rect(context, 294, 56, 5, 1, '#1a1a1a');
	rect(context, 176, 60, 22, 16, '#2a3a2a');
	rect(context, 175, 59, 24, 1, '#b08a58');
	rect(context, 196, 60, 2, 16, '#1a241c');
	smallLettering(context, '12', 178, 62, '#f0f0f0');
	smallLettering(context, '14', 188, 62, '#f0f0f0');
	rect(context, 186, 61, 1, 13, '#f0f0f0');
	rect(context, 180, 76, 2, 6, '#5a3a1a');
	rect(context, 192, 76, 2, 6, '#5a3a1a');
}

//the cassette player beats out notes, pigeons shuffle on the wire, a leaf blows across the court and a cloud slides over the puddle
function paintLife(context, time) {
	const beat = Math.floor(time / 300),
		leaf = time % 9000;

	if (beat % 2)
		rect(context, 37, 66, 2, 2, '#f03030');

	for (let note = 0; note < 2; note++) {
		const age = (time / 1800 + note / 2) % 1,
			x = Math.round(44 + age * 10 + Math.sin(age * 9) * 2),
			y = Math.round(60 - age * 18);

		rect(context, x, y, 1, 4, fade('#1a1a1a', 1 - age));
		rect(context, x - 1, y + 3, 2, 2, fade('#1a1a1a', 1 - age));
	}

	for (const [x, offset] of [[84, 0], [92, 5], [240, 2]]) {
		const shuffle = (beat + offset) % 11 === 0 ? 1 : 0;
		rect(context, x + shuffle, 40, 5, 3, '#6a6a78');
		rect(context, x + 4 + shuffle, 38, 2, 2, '#5a5a68');
	}

	if (leaf < 5000)
		rect(context, Math.round(leaf / 15), Math.round(170 + Math.sin(leaf / 260) * 5), 2, 1 + Math.floor(leaf / 180) % 2, '#c89030');

	ellipse(context, 214 + Math.round(Math.sin(time / 4000) * 6), 130, 5, 1, fade('#ffffff', 0.4));
}
