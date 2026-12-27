import { blend, ellipse, fade, finish, glow, polygon, rect, seeded, speckle, track } from '../../engine/paint.js';
import { oval, paintShaded, paintShadows, smallLettering } from '../view.js';
import boardroom from './boardroom.js';
import brazilAirfield from './brazil-airfield.js';
import dolphineHouse from './dolphine-house.js';
import irenaRoom from './irena-room.js';
import prisonCell from './prison-cell.js';
import shadowHall from './shadow-hall.js';

//the credits: short gags on what happened to everyone, mostly on screens the story has already shown, then THE END, the dedication
//and the title menu.
//they are scenes without the player, where actors are placed for the gag
const gags = [
	['creditsIrena', async g => {
		place(g, 'irena', 'creditsIrena', 158, 132, 'S');
		await g.narrate('credits.scoreNovember1994IrenaWrites'); //Score, November 1994. Irena writes the walkthrough of a certain agent's adventure.
		await g.say('irena', [
			'credits.stepOneGetMugged', //Step one: get mugged on Cejl. Trust me.
			'credits.stepTwoFlyToBrazil', //Step two: fly to Brazil to colour a fire.
			'credits.lastStepHandPublisherPrice' //Last step: hand the publisher a price list. Puzzles: ten out of ten. Common sense: none.
		]);
	}],
	['creditsFuneral', async g => {
		place(g, 'ludwig', 'creditsFuneral', 210, 176, 'W');
		await g.narrate('credits.brnoFuneralOfJanKleinert'); //Brno. The funeral of Jan Kleinert.
		await g.say('ludwig', 'credits.janNewGameCame'); //Jan, a new game came in this morning. Nobody has reviewed it yet.
		g.sound('creak');
		await g.narrate('credits.lidOfCoffinCreaks'); //The lid of the coffin creaks.
		place(g, 'kleinert', 'creditsFuneral', 150, 172, 'E');
		await g.say('kleinert', 'credits.giveItHere'); //Give it here.
	}],
	['creditsDundy', async g => {
		place(g, 'dundy', 'creditsDundy', 228, 156, 'S');
		await g.narrate('credits.brazilDundyTravelWriter'); //Brazil. Dundy, travel writer, on the steps of the plane.
		await g.say('dundy', 'credits.chapterOneBrazilCome'); //Chapter one: Brazil. Come for the jungle. Stay, because the terrorists won't let you leave.
	}],
	['creditsDolphine', async g => {
		await g.narrate('credits.dolphinesDoorHasNewName'); //Dolphine's door has a new name plate: "Dolphine. Author."
		await g.say('dolphine', 'credits.myNameInCredits'); //My name in the credits at last. Wait. These credits?
	}],
	['creditsShadow', async g => {
		place(g, 'shadow', 'creditsShadow', 200, 176, 'S');
		await g.narrate('credits.shadowOfBeastHasGone'); //Shadow of the Beast has gone into feathers.
		await g.say('shadow', 'credits.pillowsQuillsAndBoasStraight'); //Pillows, quills and boas, straight from the Beast. Moulted fresh daily.
	}],
	['creditsCell', async g => {
		place(g, 'pirate', 'creditsCell', 186, 162, 'S');
		await g.narrate('credits.pirateInHisCellReads'); //The Pirate, in his cell, reads the new prices in the paper.
		await g.say('pirate', [
			'credits.darkForce299Kc', //Dark Force, 299 Kč?!
			'credits.iWentToPrison', //I went to prison so people could have it for the price of a blank disk. And now they can just buy it?
			'credits.thatIsDeeplyOffensive' //That is deeply offensive.
		]);
	}],
	['creditsBoardroom', async g => {
		place(g, 'boss', 'creditsBoardroom', 160, 104, 'S', true);
		place(g, 'executive', 'creditsBoardroom', 198, 125, 'W', true);
		place(g, 'pirate', 'creditsBoardroom', 105, 176, 'E', true);
		await g.narrate('credits.newYorkSomeTimeLater'); //New York, some time later. Macrospore's boardroom.
		await g.say('boss', 'credits.gentlemenOurNewCracker'); //Gentlemen, our new cracker-in-chief.
		await g.say('pirate', 'credits.doIGetGames'); //Do I get the games for free?
		await g.say('boss', 'credits.atThesePricesYouPay'); //At these prices? You pay like everyone else.
	}]
];

export default {
	creditsIrena: scene(irenaRoom),
	creditsFuneral: {
		name: 'rooms.credits',
		music: 'credits',
		map: true,
		background: paintFuneral,
		objects: [{ id: 'life', baseline: 2, draw: paintFuneralLife }]
	},
	creditsDundy: scene(brazilAirfield),
	creditsDolphine: { ...scene(dolphineHouse), objects: dolphineHouse.objects }, //his eye in the peephole is one of its objects
	creditsShadow: scene(shadowHall),
	creditsCell: scene(prisonCell),
	creditsBoardroom: { ...scene(boardroom), objects: boardroom.objects }, //its table is in front of those who sit at it
	theEnd: { name: 'rooms.end', music: 'credits', map: true, background: paintEnd }
};

export async function rollCredits(g) {
	await g.cutscene(async () => {
		for (const [room, gag] of gags) {
			await g.goTo(room);
			await gag(g);
		}

		await g.goTo('theEnd');
		await g.wait(1000);
		await g.narrate('credits.end'); //THE END
		await g.wait(1000);
		await g.narrate('credits.dedicatedToAllReaders'); //Dedicated to all the readers of Score and Excalibur.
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

//a grey, drizzly autumn day: the light comes soft from the pale sun behind the clouds at the upper left, so the stones are lit on their
//left and throw short soft shadows to the right, and the far rows, the wall and the hill of Petrov fade into the mist
function paintFuneral(context, width, height) {
	//seen from above, so the rows of graves run away up the slope behind the open coffin
	blend(context, 0, 0, width, 58, ['#4e5668', '#727a8c', '#9a9eac', '#b4b4b8'], 32);
	paintBeyond(context, width);
	blend(context, 0, 58, width, height - 58, ['#66725a', '#4e5e3c', '#3c4c2c', '#2a3820'], 24);
	paintShaded(context, [146, 58, 162, 58, 240, 200, 60, 200], ['#a8a49a', '#8a8474', '#625c50'], 16);
	paintGraves(context, width, height);
	for (let band = 0; band < 5; band++)
		rect(context, 0, 0, width, 60 + band * 10, fade('#b4b8c0', 0.05));

	paintGrave(context, width, height);
	finish(context, width, height, { light: '#e0e4f0', shade: '#141820', tone: 0.18, vignette: 0.45, colors: 192 });
}

//the graves in rows that run away up the slope, the far rows first: each with its left x, the y of the top of its stone, its size and row
function eachStone(paint) {
	for (let row = 0; row < 4; row++) {
		const y = 66 + row * row * 9 + row * 6,
			size = 5 + row * 3;

		for (let x = 14 + row * 9; x < 320; x += 24 + row * 16) {
			if (row !== 3 || x <= 90 || x >= 230)
				paint(x, y, size, row);
		}
	}
}

//behind the rows: the cemetery wall with its gate and chapel, bare trees, and over it the hill with the two spires of Petrov, pale in
//the mist; the clouds are dark with a lighter belly, and lighter still where the sun is behind them
function paintBeyond(context, width) {
	glow(context, 60, 12, 100, 28, '#f4f0e8', 0.35, 14);
	for (const [x, y, wide] of [[60, 14, 60], [200, 8, 80], [290, 26, 50], [120, 32, 70]]) {
		ellipse(context, x + 4, y + 2, wide, 5, fade('#c8ccd8', 0.3));
		ellipse(context, x, y, wide, 5, fade('#4e5466', 0.4));
	}

	paintShaded(context, [150, 56, 190, 34, 250, 30, 300, 44, 320, 42, 320, 56], ['#5e647a', '#7e8498'], 8);
	track(context, [[150, 56], [190, 34], [250, 30]], fade('#c8ccd8', 0.35), 1);
	for (const x of [226, 236]) {
		rect(context, x, 14, 5, 20, '#545a6e');
		rect(context, x, 14, 1, 20, '#9aa0b0');
		polygon(context, [x - 1, 14, x + 2.5, 0, x + 6, 14], '#4a5064');
		polygon(context, [x - 1, 14, x + 2.5, 0, x + 2.5, 14], '#6a7084');
	}

	rect(context, 222, 26, 24, 10, '#545a6e');
	rect(context, 222, 26, 24, 1, '#7a8094');
	blend(context, 0, 46, width, 12, ['#8e887c', '#6c675e'], 8);
	rect(context, 0, 46, width, 2, '#6a4a3a');
	rect(context, 0, 46, width, 1, '#9a7866');
	rect(context, 0, 48, width, 1, fade('#1a1410', 0.3));
	for (let x = 0; x < width; x += 22) {
		rect(context, x, 48, 1, 10, fade('#2a2620', 0.35));
		rect(context, x + 1, 48, 1, 10, fade('#d0ccc4', 0.2));
	}

	rect(context, 0, 58, width, 2, fade('#141a10', 0.35));
	paintShaded(context, [60, 28, 64, 31, 64, 58, 60, 58], ['#8a8478', '#6e685e'], 6);
	blend(context, 30, 28, 30, 30, ['#d0c8b8', '#aca496'], 8);
	rect(context, 30, 28, 1, 30, '#e4dccc');
	polygon(context, [28, 28, 45, 14, 62, 28, 64, 31], '#5a3e30');
	polygon(context, [28, 28, 45, 14, 45, 28], '#7a5644');
	rect(context, 30, 29, 30, 2, fade('#2a2018', 0.3));
	rect(context, 44, 6, 2, 9, '#3a3a3a');
	rect(context, 41, 9, 8, 2, '#3a3a3a');
	rect(context, 44, 6, 1, 9, '#7a7a80');
	rect(context, 40, 40, 10, 18, '#2e2216');
	rect(context, 40, 40, 1, 18, '#6a5a48');
	for (const x of [126, 150]) {
		rect(context, x, 40, 3, 18, '#5a5a5a');
		rect(context, x, 40, 1, 18, '#9a9a9c');
	}

	for (let bar = 130; bar < 150; bar += 4)
		rect(context, bar, 42, 1, 16, '#2a2a2a');

	for (const [x, tall] of [[88, 40], [284, 46], [176, 30]]) {
		rect(context, x, 56 - tall, 3, tall, '#3a3434');
		rect(context, x, 56 - tall, 1, tall, '#6a6464');
		for (let branch = 0; branch < 5; branch++) {
			const y = 56 - tall + branch * 5;
			track(context, [[x + 1, y + 8], [x - 8 + branch, y - 2]], '#3a3434', 1);
			track(context, [[x + 1, y + 6], [x + 10 - branch, y - 4]], '#3a3434', 1);
		}
	}
}

//the rows of stones, lit on the left with their shadows to the right; what stands among them: crosses and lanterns on some,
//flowers on others, the wet gravel of the path, fallen leaves and a watering can
function paintGraves(context, width, height) {
	const shadows = [],
		plots = ['#56644a', '#48563a', '#3a4a2c', '#2e3e22'],
		stones = ['#a2a4aa', '#96989e', '#8a8c90', '#7c7e82'],
		random = seeded(224);

	for (let streak = 0; streak < 40; streak++) {
		const y = 60 + Math.floor(random() * 138),
			from = 146 - (y - 58) * 86 / 142,
			to = 162 + (y - 58) * 78 / 142;

		rect(context, Math.round(from + random() * (to - from - 4)), y, 2 + Math.floor(random() * 3), 1, fade('#d0d4e0', 0.25));
	}

	eachStone((x, y, size, row) => {
		const tall = size * 1.5 | 0,
			reach = size / 2 | 0;

		rect(context, x - 1, y + tall, size + 2, size, plots[row]);
		shadows.push([x + 2, y - (size / 4 | 0), x + size + reach + 1, y + 1, x + size + reach + 1, y + tall + 1, x + 2, y + tall + 1]);
	});
	paintShadows(context, width, height, shadows, '#141a10', 0.4);
	eachStone((x, y, size, row) => {
		const tall = size * 1.5 | 0;
		rect(context, x, y, size, tall, stones[row]);
		ellipse(context, x + size / 2, y, size / 2, size / 3, stones[row]);
		rect(context, x, y, 1, tall, fade('#e8ecf4', 0.5));
		rect(context, x + 1, y - (size / 4 | 0), Math.max(1, size / 3 | 0), 1, fade('#e8ecf4', 0.4));
		rect(context, x + size - 1, y, 1, tall, fade('#1a1e24', 0.4));
		rect(context, x, y + (tall * 2 / 3 | 0), size, tall - (tall * 2 / 3 | 0), fade('#1e2a18', 0.25));
		rect(context, x + 1, y + (size / 2 | 0), size - 2, 1, fade('#2a2e34', 0.45));
		if ((x + row) % 3 === 0) {
			rect(context, x + (size / 2 | 0), y - size, 1, size, stones[row]);
			rect(context, x + (size / 4 | 0), y - (size * 0.7 | 0), (size / 2 | 0) + 1, 1, stones[row]);
			rect(context, x + (size / 4 | 0), y - (size * 0.7 | 0), 1, 1, fade('#e8ecf4', 0.5));
		}
		else if ((x + row) % 3 === 1) {
			rect(context, x + 1, y + tall - 1, 2, 2, '#c02040');
			rect(context, x + size - 3, y + tall, 2, 2, '#e0c040');
		}
		else {
			rect(context, x + size + 1, y + tall - 3, 2, 3, '#b01c1c');
			rect(context, x + size + 1, y + tall - 3, 1, 1, '#f08060');
		}
	});

	speckle(context, 0, 60, 320, 140, '#8a5a2a', 70, 221);
	speckle(context, 0, 60, 320, 140, '#2a3a1e', 200, 222);
	rect(context, 288, 174, 12, 9, '#3e6e50');
	rect(context, 288, 174, 2, 9, '#6a9a78');
	track(context, [[300, 176], [308, 171]], '#3e6e50', 2);
	track(context, [[288, 174], [284, 178], [288, 182]], '#2e5a40', 1);
}

//Kleinert's grave: the wooden cross with his name, the open hole with its heap of earth and a spade, the coffin with its lid off,
//and the wreaths of the two magazines, with candles in red glasses; all of them cast their shadows to the right
function paintGrave(context, width, height) {
	paintShadows(context, width, height, [
		[192, 138, 186, 140, 198, 147, 206, 145],
		[198, 162, 205, 166, 205, 192, 104, 192, 102, 190, 198, 190],
		[96, 162, 102, 165, 104, 178, 48, 189, 44, 186, 100, 176],
		oval(268, 179, 40, 9, 12),
		oval(94, 143, 12, 12, 12),
		oval(240, 137, 12, 12, 12)
	], '#10140c', 0.35);

	rect(context, 186, 70, 6, 70, '#3a2a1a');
	rect(context, 186, 70, 2, 70, '#6a4c30');
	rect(context, 191, 70, 1, 70, '#24180e');
	rect(context, 172, 84, 34, 3, '#3a2a1a');
	rect(context, 172, 84, 34, 1, '#6a4c30');
	rect(context, 188, 87, 4, 2, fade('#100c08', 0.4));
	rect(context, 166, 96, 46, 9, '#e8e0c8');
	rect(context, 166, 96, 1, 9, '#fff8e8');
	rect(context, 166, 104, 46, 1, '#a8a090');
	rect(context, 188, 105, 4, 2, fade('#100c08', 0.4));
	smallLettering(context, 'J KLEINERT', 169, 98, '#2a2a2a');
	paintShaded(context, [222, 150, 300, 150, 310, 166, 216, 166], ['#4a3624', '#1a120c', '#0c0806'], 8);
	rect(context, 222, 150, 78, 1, '#6a5038');
	ellipse(context, 262, 176, 40, 10, '#4a3424');
	ellipse(context, 256, 173, 28, 7, '#5e4430');
	ellipse(context, 250, 171, 16, 4, '#76593e');
	speckle(context, 226, 166, 74, 18, '#2e2016', 40, 223);
	track(context, [[296, 140], [286, 172]], '#7a5a30', 2);
	track(context, [[296, 140], [286, 172]], '#a8865a', 1);
	polygon(context, [282, 170, 291, 172, 288, 182, 280, 179], '#7a7a80');
	track(context, [[282, 170], [280, 179]], '#c8ccd4', 1);
	polygon(context, [108, 162, 192, 162, 198, 186, 102, 186], '#4a2a1a');
	rect(context, 108, 162, 84, 1, '#8a5634');
	polygon(context, [112, 165, 188, 165, 192, 182, 108, 182], '#6a3a20');
	paintShaded(context, [116, 167, 184, 167, 187, 180, 113, 180], ['#f8f2f8', '#d8d0e0', '#b4accc'], 8);
	rect(context, 118, 168, 14, 6, '#fcfcfc');
	rect(context, 118, 173, 14, 1, '#c8c0d4');
	rect(context, 102, 186, 96, 4, '#3a2014');
	for (const x of [118, 148, 178]) {
		rect(context, x, 187, 6, 2, '#b09038');
		rect(context, x, 187, 3, 1, '#f0d070');
	}

	polygon(context, [40, 170, 96, 162, 100, 172, 44, 182], '#5a3220');
	track(context, [[40, 170], [96, 162]], '#8a5a38', 1);
	polygon(context, [44, 182, 100, 172, 100, 176, 44, 186], '#3a2014');
	rect(context, 66, 168, 10, 2, '#c8a848');
	rect(context, 70, 165, 2, 8, '#c8a848');
	rect(context, 70, 165, 1, 8, '#f0d878');
	for (const [x, y, name, ribbon] of [[90, 140, 'SCORE', '#c02020'], [236, 134, 'EXCALIBUR', '#2a4a9a']]) {
		ellipse(context, x, y, 12, 12, '#22482a');
		ellipse(context, x, y, 10, 10, '#3a7a3a');
		ellipse(context, x - 3, y - 3, 7, 6, fade('#7ab070', 0.35));
		ellipse(context, x, y, 6, 6, '#3e4e2e');
		for (let flower = 0; flower < 6; flower++)
			rect(context, Math.round(x + Math.cos(flower) * 9), Math.round(y + Math.sin(flower) * 9), 2, 2, flower % 2 ? '#f0f0f0' : '#e04060');

		rect(context, x - name.length * 2 - 2, y + 10, name.length * 4 + 4, 7, ribbon);
		rect(context, x - name.length * 2 - 2, y + 10, name.length * 4 + 4, 1, fade('#ffffff', 0.3));
		smallLettering(context, name, x - name.length * 2, y + 11, '#f0f0f0');
		rect(context, x - 1, y + 12 + 5, 1, 10, '#5a4028');
	}

	for (const x of [150, 160, 208]) {
		glow(context, x + 2, 156, 12, 6, '#f8a050', 0.35, 12);
		rect(context, x, 152, 4, 6, '#a01818');
		rect(context, x, 152, 1, 6, '#e04838');
		rect(context, x, 152, 4, 1, '#f86040');
	}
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
