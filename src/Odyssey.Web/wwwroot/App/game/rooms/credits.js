import { dither, ellipse, gradient, polygon, rect } from '../../engine/paint.js';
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
		place(g, 'irena', 'creditsIrena', 200, 170, 'S');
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
		place(g, 'dundy', 'creditsDundy', 150, 176, 'S');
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
	creditsFuneral: { name: 'Cemetery', music: 'credits', map: true, background: paintFuneral },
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
	dither(context, 0, 56, width, height - 56, '#4a5a3a', '#3a4a2a', 0.3);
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

	//a wooden cross, the heap of earth and the open coffin
	rect(context, 186, 70, 6, 70, '#3a2a1a');
	rect(context, 172, 84, 34, 3, '#3a2a1a');
	ellipse(context, 250, 168, 34, 10, '#5a4030', '#4a3424', 0.3);
	polygon(context, [108, 162, 192, 162, 198, 186, 102, 186], '#4a2a1a');
	polygon(context, [112, 165, 188, 165, 192, 182, 108, 182], '#6a3a20');
}

function paintEnd(context, width, height) {
	rect(context, 0, 0, width, height, '#000000');
}
