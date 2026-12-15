import { dither, ellipse, gradient, rect } from '../../engine/paint.js';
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
		place(g, 'boss', 'creditsBoardroom', 250, 170, 'W');
		place(g, 'executive', 'creditsBoardroom', 200, 176, 'W');
		place(g, 'pirate', 'creditsBoardroom', 120, 172, 'E');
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

function place(g, id, room, x, y, dir) {
	const actor = g.actor(id);
	Object.assign(actor, { room, x, y, visible: true });
	actor.face(dir);
}

function paintFuneral(context, width, height) {
	gradient(context, 0, 0, width, 120, ['#8a90a0', '#a0a4b0']);
	dither(context, 0, 120, width, height - 120, '#4a5a3a', '#3a4a2a', 0.3);

	//gravestones, a wooden cross, and the open coffin
	for (const x of [30, 80, 250, 290]) {
		rect(context, x, 100, 16, 24, '#8a8a8a');
		ellipse(context, x + 8, 100, 8, 6, '#8a8a8a');
	}

	rect(context, 186, 40, 6, 84, '#3a2a1a');
	rect(context, 170, 56, 40, 3, '#3a2a1a');
	rect(context, 110, 168, 80, 14, '#4a2a1a');
	rect(context, 112, 164, 76, 4, '#6a3a20');
}

function paintEnd(context, width, height) {
	rect(context, 0, 0, width, height, '#000000');
}
