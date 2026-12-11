import { dither, ellipse, gradient, rect } from '../../engine/paint.js';

//the chemistry lab in the cellar of the safe house. In Act 1 Marinel takes one of the four salts for the village fire in Brazil, one at a time.
export const salts = ['lithiumSulphate', 'copperSulphate', 'tableSalt', 'potassiumChloride'];

export default {
	name: 'Chemistry lab',
	background: paintBackground,
	walkArea: [10, 150, 310, 150, 316, 199, 4, 199],
	scaling: { top: 150, topScale: 0.9, bottom: 199, bottomScale: 1.05 },
	entries: {
		house: { x: 40, y: 176, dir: 'E' }
	},
	objects: [
		{
			id: 'door',
			name: 'Stairs up',
			x: 14,
			y: 90,
			width: 26,
			height: 62,
			walkTo: { x: 32, y: 160, dir: 'W' },
			look: g => g.say('The stairs up to the house.'),
			exit: { room: 'house', entry: 'lab' }
		},
		salt('lithiumSulphate', 'Tube of lithium sulphate', 96, 'A test tube labelled "lithium sulphate".', context => {
			rect(context, 97, 112, 4, 14, '#e0e8f0');
			rect(context, 97, 120, 4, 6, '#f0f0f0');
		}),
		salt('copperSulphate', 'Glass of copper sulphate', 126, 'A glass of blue crystals. Copper sulphate.', context => {
			rect(context, 124, 116, 10, 10, '#c8d8e0');
			rect(context, 125, 120, 8, 6, '#3a7ac8');
		}),
		salt('tableSalt', 'Salt cellar', 156, 'A salt cellar. Table salt, says the label. For once a label I trust.', context => {
			rect(context, 156, 114, 6, 12, '#e8e8e8');
			rect(context, 156, 112, 6, 2, '#a0a0a0');
		}),
		salt('potassiumChloride', 'Salt cellar of potassium chloride', 176, 'Another salt cellar. Potassium chloride. Not for the soup.', context => {
			rect(context, 176, 114, 6, 12, '#e8e0f0');
			rect(context, 176, 112, 6, 2, '#8a7aa0');
		}),
		{
			id: 'kiln',
			name: 'Kiln',
			x: 50,
			y: 104,
			width: 36,
			height: 46,
			draw: paintKiln,
			walkTo: { x: 68, y: 160, dir: 'N' },
			look: g => g.say('A ceramic kiln. The previous agent fired pots. Or tried to.'),
			interact: g => g.say('It gets hotter than anything in Prague. I\'d need something to put in.'),
			useItem: {
				pencils: bakePencils
			}
		},
		{
			id: 'flasks',
			name: 'Flasks',
			x: 210,
			y: 100,
			width: 50,
			height: 26,
			walkTo: { x: 234, y: 160, dir: 'N' },
			look: g => g.say('Flasks of ammonium chloride and sulphuric acid, and glasses of manganese dioxide, zinc and a carbon rod. Somebody liked batteries.'),
			interact: g => g.say('I don\'t need any of that. Not yet, anyway.')
		},
		{
			id: 'burner',
			name: 'Burner',
			x: 270,
			y: 110,
			width: 30,
			height: 30,
			walkTo: { x: 280, y: 160, dir: 'N' },
			look: g => g.say('A burner on a tripod, with a metal dish on an asbestos gauze. Something is still boiling in a flask beside it.'),
			interact: g => g.say('I\'d rather not find out what is boiling.')
		}
	]
};

//three pencils and a very bad day in the kiln make a diamond, once Uvula wants something that sparkles
async function bakePencils(g) {
	if (g.flag('bakedPencils')) {
		await g.say('One pencil is all I have left. I need something to write with.');
		return;
	}

	if (!g.flag('uvulaWantsGem')) {
		await g.say('Bake pencils? Why would anybody bake pencils?');
		return;
	}

	await g.cutscene(async () => {
		await g.narrate('Marinel puts three pencils into the kiln and turns it up all the way. Then further.');
		await g.narrate('A very bad day in a very hot place later...');
	});
	g.setFlag('bakedPencils');
	g.give('diamond');
	await g.say('A diamond! A small one. Professor Houšková was right.');
}

//a jar Marinel can take; he carries only one salt and puts the previous one back
function salt(item, name, x, look, draw) {
	return {
		id: item,
		name,
		x,
		y: 110,
		width: 12,
		height: 18,
		draw,
		walkTo: { x: x + 4, y: 160, dir: 'N' },
		look: g => g.say(look),
		interact: g => takeSalt(g, item),
		useItem: {
			[item]: async g => {
				g.take(item);
				await g.say('Back on the shelf.');
			}
		}
	};
}

async function takeSalt(g, item) {
	if (g.flag('dundyFree')) {
		await g.say('Dundy is home. No more fires to colour.');
		return;
	}

	if (g.has(item)) {
		await g.say('I have some already.');
		return;
	}

	const carried = salts.find(other => g.has(other));
	g.give(item);
	if (carried) {
		g.take(carried);
		await g.say('I put the other one back. One jar is suspicious enough at customs.');
	}
	else
		await g.say('I take a little. One jar is suspicious enough at customs.');
}

function paintKiln(context) {
	rect(context, 50, 104, 36, 46, '#8a5a3a');
	rect(context, 56, 114, 24, 18, '#2a1a10');
	rect(context, 58, 128, 20, 3, '#e06020');
	rect(context, 64, 96, 8, 8, '#6a4a3a');
}

function paintBackground(context, width, height) {
	dither(context, 0, 0, width, 150, '#c8c8b8', '#b8b8a8', 0.35);
	rect(context, 0, 146, width, 4, '#5a5a5a');
	gradient(context, 0, 150, width, height - 150, ['#8a8a80', '#7a7a70', '#6a6a60']);

	//stone joints and a bare bulb, as it is a cellar
	for (let y = 20; y < 146; y += 18) {
		rect(context, 0, y, width, 1, '#a8a898');
	}

	rect(context, 159, 0, 2, 14, '#3a3a3a');
	ellipse(context, 160, 18, 4, 5, '#f0e8a0');

	//stairs up to the house, the shelf with the salts, the bench with the flasks and the burner
	for (let step = 0; step < 6; step++) {
		rect(context, 12, 140 - step * 10, 30 - step * 3, 10, step % 2 ? '#6a4a2a' : '#5a3a20');
	}

	rect(context, 86, 126, 106, 4, '#6a4a2a');
	rect(context, 200, 126, 110, 4, '#6a4a2a');
	rect(context, 204, 130, 4, 20, '#4a3a2a');
	rect(context, 302, 130, 4, 20, '#4a3a2a');
	ellipse(context, 220, 118, 7, 8, '#d0e0d0');
	ellipse(context, 240, 118, 7, 8, '#e0d0a0');
	rect(context, 252, 110, 6, 16, '#c0c0c8');
	rect(context, 278, 116, 14, 2, '#3a3a3a');
	rect(context, 280, 118, 2, 8, '#3a3a3a');
	rect(context, 288, 118, 2, 8, '#3a3a3a');
	ellipse(context, 285, 112, 8, 3, '#a0a0a8');
	ellipse(context, 296, 108, 5, 6, '#c8e0c0');
	rect(context, 283, 124, 4, 2, '#3070f0');
}
