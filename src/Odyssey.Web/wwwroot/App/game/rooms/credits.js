import { dither, ellipse, fade, finish, glow, gradient, polygon, rect, speckle, track } from '../../engine/paint.js';
import { smallLettering } from '../view.js';
import boardroom from './boardroom.js';
import brazilAirfield from './brazil-airfield.js';
import dolphineDoor from './dolphine-door.js';
import irenaRoom from './irena-room.js';
import prisonCell from './prison-cell.js';
import shadowHall from './shadow-hall.js';

//the credits: short gags on what happened to everyone, mostly on screens the story has already shown, then THE END, the dedication
//and the title menu.
//they are scenes without the player, where actors are placed for the gag
const gags = [
	['creditsIrena', async g => {
		place(g, 'irena', 'creditsIrena', 200, 174, 'S');
		await g.narrate('Score, November 1994. Irena writes the walkthrough of a certain agent\'s adventure.');
		await g.say('irena', [
			'Step one: get mugged on Cejl. Trust me.',
			'Step two: fly to Brazil to colour a fire.',
			'Last step: hand the publisher a price list. Puzzles: ten out of ten. Common sense: none.'
		]);
	}],
	['creditsFuneral', async g => {
		place(g, 'ludwig', 'creditsFuneral', 210, 176, 'W');
		await g.narrate('Brno. The funeral of Jan Kleinert.');
		await g.say('ludwig', 'Jan, a new game came in this morning. Nobody has reviewed it yet.');
		g.sound('creak');
		await g.narrate('The lid of the coffin creaks.');
		place(g, 'kleinert', 'creditsFuneral', 150, 172, 'E');
		await g.say('kleinert', 'Give it here.');
	}],
	['creditsDundy', async g => {
		place(g, 'dundy', 'creditsDundy', 228, 156, 'S');
		await g.narrate('Brazil. Dundy, travel writer, on the steps of the plane.');
		await g.say('dundy', 'Chapter one: Brazil. Come for the jungle. Stay, because the terrorists won\'t let you leave.');
	}],
	['creditsDolphine', async g => {
		await g.narrate('Dolphine\'s door has a new name plate: "Dolphine. Author."');
		await g.say('dolphine', 'My name in the credits at last. Wait. These credits?');
	}],
	['creditsShadow', async g => {
		place(g, 'shadow', 'creditsShadow', 200, 176, 'S');
		await g.narrate('Shadow of the Beast has gone into feathers.');
		await g.say('shadow', 'Pillows, quills and boas, straight from the Beast. Moulted fresh daily.');
	}],
	['creditsCell', async g => {
		place(g, 'pirate', 'creditsCell', 120, 176, 'S');
		await g.narrate('The Pirate, in his cell, reads the new prices in the paper.');
		await g.say('pirate', [
			'Dark Force, 299 Kč?!',
			'I went to prison so people could have it for the price of a blank disk. And now they can just buy it?',
			'That is deeply offensive.'
		]);
	}],
	['creditsBoardroom', async g => {
		place(g, 'boss', 'creditsBoardroom', 160, 97, 'S', true);
		place(g, 'executive', 'creditsBoardroom', 209, 136, 'W', true);
		place(g, 'pirate', 'creditsBoardroom', 92, 172, 'E', true);
		await g.narrate('New York, some time later. Macrospore\'s boardroom.');
		await g.say('boss', 'Gentlemen, our new cracker-in-chief.');
		await g.say('pirate', 'Do I get the games for free?');
		await g.say('boss', 'At these prices? You pay like everyone else.');
	}]
];

export default {
	creditsIrena: scene(irenaRoom),
	creditsFuneral: {
		name: 'Cemetery',
		music: 'credits',
		map: true,
		background: paintFuneral,
		objects: [{ id: 'life', baseline: 2, draw: paintFuneralLife }]
	},
	creditsDundy: scene(brazilAirfield),
	creditsDolphine: scene(dolphineDoor),
	creditsShadow: scene(shadowHall),
	creditsCell: scene(prisonCell),
	creditsBoardroom: scene(boardroom),
	theEnd: { name: 'The end', music: 'credits', map: true, background: paintEnd }
};

export async function rollCredits(g) {
	await g.cutscene(async () => {
		for (const [room, gag] of gags) {
			await g.goTo(room);
			await gag(g);
		}

		await g.goTo('theEnd');
		await g.wait(1000);
		await g.narrate('THE END');
		await g.wait(1000);
		await g.narrate('Dedicated to all the readers of Score and Excalibur.');
		await g.wait(1000);
	});
	g.quitToTitle();
}

//a screen of the story again, without the player and without its objects
function scene(room) {
	return { name: room.name, music: 'credits', map: true, background: room.background, scaling: room.scaling };
}

function place(g, id, room, x, y, dir, sitting = false) {
	const actor = g.actor(id);
	Object.assign(actor, { room, x, y, visible: true, sitting });
	actor.face(dir);
}

function paintFuneral(context, width, height) {
	//seen from above, so the rows of graves run away up the slope behind the open coffin
	gradient(context, 0, 0, width, 56, ['#8a90a0', '#a0a4b0']);
	paintBeyond(context, width);
	dither(context, 0, 58, width, height - 58, '#4a5a3a', '#3a4a2a', 0.3);
	polygon(context, [146, 58, 162, 58, 240, 200, 60, 200], '#8a8474', '#7a7464', 0.3);
	for (let row = 0; row < 4; row++) {
		const y = 66 + row * row * 9 + row * 6,
			size = 5 + row * 3;

		for (let x = 14 + row * 9; x < width; x += 24 + row * 16) {
			if (row === 3 && x > 90 && x < 230)
				continue;

			rect(context, x, y, size, size * 1.5 | 0, '#8a8a8a');
			ellipse(context, x + size / 2, y, size / 2, size / 3, '#8a8a8a');
			rect(context, x - 1, y + (size * 1.5 | 0), size + 2, size, '#3a4a2a');
		}
	}

	paintGraves(context);
	paintGrave(context);
	finish(context, width, height, { light: '#e0e4f0', shade: '#141820', tone: 0.18, vignette: 0.5, colors: 192 });
}

//behind the rows: the cemetery wall with its gate and chapel, bare trees, and over it the hill with the two spires of Petrov
function paintBeyond(context, width) {
	for (const [x, y, wide] of [[60, 14, 60], [200, 8, 80], [290, 26, 50], [120, 32, 70]])
		ellipse(context, x, y, wide, 6, fade('#70768a', 0.5));

	polygon(context, [150, 56, 190, 34, 250, 30, 300, 44, 320, 42, 320, 56], '#6a7080');
	for (const x of [226, 236]) {
		rect(context, x, 14, 5, 20, '#5a6070');
		polygon(context, [x - 1, 14, x + 2.5, 0, x + 6, 14], '#4a5060');
	}

	rect(context, 222, 26, 24, 10, '#5a6070');
	rect(context, 0, 46, width, 12, '#8a8478');
	rect(context, 0, 46, width, 2, '#6a4a3a');
	for (let x = 0; x < width; x += 22)
		rect(context, x, 48, 1, 10, '#7a7468');

	rect(context, 30, 28, 30, 30, '#c8c0b0');
	polygon(context, [28, 28, 45, 14, 62, 28], '#6a4a3a');
	rect(context, 44, 6, 2, 9, '#3a3a3a');
	rect(context, 41, 9, 8, 2, '#3a3a3a');
	rect(context, 40, 40, 10, 18, '#3a2a1a');
	rect(context, 126, 40, 3, 18, '#5a5a5a');
	rect(context, 150, 40, 3, 18, '#5a5a5a');
	for (let bar = 130; bar < 150; bar += 4)
		rect(context, bar, 42, 1, 16, '#2a2a2a');

	for (const [x, tall] of [[88, 40], [284, 46], [176, 30]]) {
		rect(context, x, 56 - tall, 3, tall, '#3a3028');
		for (let branch = 0; branch < 5; branch++) {
			const y = 56 - tall + branch * 5;
			track(context, [[x + 1, y + 8], [x - 8 + branch, y - 2]], '#3a3028', 1);
			track(context, [[x + 1, y + 6], [x + 10 - branch, y - 4]], '#3a3028', 1);
		}
	}
}

//what stands among the stones: crosses and lanterns on some, flowers on others, a gravel path, fallen leaves and a watering can
function paintGraves(context) {
	for (let row = 0; row < 4; row++) {
		const y = 66 + row * row * 9 + row * 6,
			size = 5 + row * 3;

		for (let x = 14 + row * 9; x < 320; x += 24 + row * 16) {
			if (row === 3 && x > 90 && x < 230)
				continue;

			rect(context, x, y, 1, size * 1.5 | 0, '#b0b0b0');
			rect(context, x + size - 1, y, 1, size * 1.5 | 0, '#6a6a6a');
			rect(context, x + 1, y + (size / 2 | 0), size - 2, 1, '#5a5a5a');
			if ((x + row) % 3 === 0) {
				rect(context, x + (size / 2 | 0), y - size, 1, size, '#8a8a8a');
				rect(context, x + (size / 4 | 0), y - (size * 0.7 | 0), (size / 2 | 0) + 1, 1, '#8a8a8a');
			}
			else if ((x + row) % 3 === 1) {
				rect(context, x + 1, y + (size * 1.5 | 0) - 1, 2, 2, '#c02040');
				rect(context, x + size - 3, y + (size * 1.5 | 0), 2, 2, '#e0c040');
			}
			else
				rect(context, x + size + 1, y + (size * 1.5 | 0) - 3, 2, 3, '#c02020');
		}
	}

	speckle(context, 0, 60, 320, 140, '#8a5a2a', 70, 221);
	speckle(context, 0, 60, 320, 140, '#2a3a1e', 200, 222);
	rect(context, 288, 174, 12, 9, '#4a7a5a');
	track(context, [[300, 176], [308, 171]], '#4a7a5a', 2);
	track(context, [[288, 174], [284, 178], [288, 182]], '#3a6a4a', 1);
}

//Kleinert's grave: the wooden cross with his name, the open hole with its heap of earth and a spade, the coffin with its lid off,
//and the wreaths of the two magazines, with candles in red glasses
function paintGrave(context) {
	rect(context, 186, 70, 6, 70, '#3a2a1a');
	rect(context, 186, 70, 2, 70, '#5a4028');
	rect(context, 172, 84, 34, 3, '#3a2a1a');
	rect(context, 172, 84, 34, 1, '#5a4028');
	rect(context, 166, 96, 46, 9, '#e8e0c8');
	smallLettering(context, 'J KLEINERT', 169, 98, '#2a2a2a');
	polygon(context, [222, 150, 300, 150, 310, 166, 216, 166], '#1a140e');
	polygon(context, [222, 150, 300, 150, 301, 153, 221, 153], '#3a2a1a');
	ellipse(context, 262, 176, 40, 10, '#5a4030', '#4a3424', 0.3);
	ellipse(context, 254, 172, 26, 7, '#6a4c38', '#5a4030', 0.3);
	speckle(context, 226, 166, 74, 18, '#3a281c', 40, 223);
	track(context, [[296, 140], [286, 172]], '#8a6a3a', 2);
	polygon(context, [282, 170, 291, 172, 288, 182, 280, 179], '#8a8a90');
	polygon(context, [108, 162, 192, 162, 198, 186, 102, 186], '#4a2a1a');
	polygon(context, [112, 165, 188, 165, 192, 182, 108, 182], '#6a3a20');
	polygon(context, [116, 167, 184, 167, 187, 180, 113, 180], '#e8e0e8', '#d0c8d8', 0.3);
	rect(context, 118, 168, 14, 6, '#f8f8f8');
	rect(context, 102, 186, 96, 4, '#3a2014');
	for (const x of [118, 148, 178])
		rect(context, x, 187, 6, 2, '#c8a848');

	polygon(context, [40, 170, 96, 162, 100, 172, 44, 182], '#5a3220');
	polygon(context, [44, 182, 100, 172, 100, 176, 44, 186], '#3a2014');
	rect(context, 66, 168, 10, 2, '#c8a848');
	rect(context, 70, 165, 2, 8, '#c8a848');
	for (const [x, y, name, ribbon] of [[90, 140, 'SCORE', '#c02020'], [236, 134, 'EXCALIBUR', '#2a4a9a']]) {
		ellipse(context, x, y, 12, 12, '#2a5a2a');
		ellipse(context, x, y, 10, 10, '#3a7a3a');
		ellipse(context, x, y, 6, 6, '#4a5a3a');
		for (let flower = 0; flower < 6; flower++)
			rect(context, Math.round(x + Math.cos(flower) * 9), Math.round(y + Math.sin(flower) * 9), 2, 2, flower % 2 ? '#f0f0f0' : '#e04060');

		rect(context, x - name.length * 2 - 2, y + 10, name.length * 4 + 4, 7, ribbon);
		smallLettering(context, name, x - name.length * 2, y + 11, '#f0f0f0');
		rect(context, x - 1, y + 12 + 5, 1, 10, '#5a4028');
	}

	for (const x of [150, 160, 208])
		rect(context, x, 152, 4, 6, '#a01818');
}

//drizzle falls, the candles burn in their glasses, crows sit on the cross and the wall and one moves, and a leaf comes down
function paintFuneralLife(context, time) {
	const hop = Math.floor(time / 2100) % 3,
		leaf = time / 7000 % 1;

	for (let drop = 0; drop < 40; drop++) {
		const x = (drop * 53 + Math.floor(time / 40) * 3) % 320,
			y = (drop * 97 + Math.floor(time / 40) * 7) % 200;

		rect(context, x, y, 1, 3, fade('#d0d8e8', 0.35));
	}

	for (const x of [150, 160, 208]) {
		rect(context, x + 1, 150 - (Math.floor(time / 150 + x) % 2), 2, 2, '#f8d040');
		glow(context, x + 2, 152, 8, 7, '#f8c060', 0.3);
	}

	for (const [x, y] of [[174 + hop * 2, 81], [102, 43], [262, 43]]) {
		rect(context, x, y, 6, 3, '#14141a');
		rect(context, x + 5, y - 1 + (x > 170 && x < 190 && hop === 1 ? 1 : 0), 3, 2, '#14141a');
		rect(context, x - 2, y + 1, 2, 1, '#14141a');
	}

	rect(context, Math.round(90 + leaf * 30 + Math.sin(leaf * 20) * 5), Math.round(20 + leaf * 150), 3, 2, '#a86a2a');
}

function paintEnd(context, width, height) {
	rect(context, 0, 0, width, height, '#000000');
}
