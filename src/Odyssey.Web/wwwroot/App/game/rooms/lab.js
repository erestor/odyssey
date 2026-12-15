import { dither, ellipse, gradient, rect } from '../../engine/paint.js';

//the chemistry lab in the cellar of the safe house. In Act 1 Marinel takes one of the four salts for the village fire in Brazil, one at a time.
export const salts = ['lithiumSulphate', 'copperSulphate', 'tableSalt', 'potassiumChloride'];

//the battery for Andrew's receiver, in the order Professor Jarošová teaches in Act 2
const recipe = ['zinc', 'sulphuricAcid', 'ammoniumChloride', 'carbonRod', 'manganeseDioxide', 'copperWire'],
	dishLines = [
		'A cup of zinc in the dish. The minus pole.',
		'A drop of sulphuric acid, and the zinc shines.',
		'Ammonium chloride, stirred into a paste.',
		'The carbon rod, upright in the middle. The plus pole.',
		'Manganese dioxide, packed round the rod.'
	],
	dishContents = [
		'The metal dish on the burner, with a cup of zinc in it.',
		'The metal dish on the burner, with a cup of shiny zinc in it.',
		'The metal dish on the burner, with a zinc cup of paste in it.',
		'A zinc cup of paste in the dish, with the carbon rod in the middle.',
		'Zinc, paste, the rod and the manganese dioxide in the dish. Only the wire is missing.'
	];

export default {
	name: 'Chemistry lab',
	music: 'school',
	background: paintBackground,
	walkArea: [10, 150, 310, 150, 316, 199, 4, 199],
	scaling: { top: 150, topScale: 0.9, bottom: 199, bottomScale: 1.05 },
	entries: {
		house: { x: 40, y: 176, dir: 'E', sound: 'door' }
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
		chemical('zinc', 'Glass of zinc', 202, 'A glass of zinc shavings.', context => {
			rect(context, 202, 116, 8, 10, '#c8d8e0');
			rect(context, 203, 120, 6, 6, '#8a8a90');
		}),
		chemical('ammoniumChloride', 'Flask of ammonium chloride', 213, 'A flask of ammonium chloride. Sal ammoniac, the label says, for the old-fashioned.'),
		chemical('sulphuricAcid', 'Flask of sulphuric acid', 233, 'A flask of sulphuric acid. The label has a skull on it, and the skull looks worried.'),
		chemical('carbonRod', 'Glass with a carbon rod', 251, 'A glass with a carbon rod in it. Pencil lead for giants.', context => {
			rect(context, 254, 104, 2, 16, '#2a2a2a');
		}),
		chemical('manganeseDioxide', 'Glass of manganese dioxide', 262, 'A glass of manganese dioxide. Black powder. Not that black powder.', context => {
			rect(context, 262, 116, 8, 10, '#c8d8e0');
			rect(context, 263, 120, 6, 6, '#2a2a2a');
		}),
		{
			id: 'burner',
			name: 'Burner',
			x: 276,
			y: 104,
			width: 26,
			height: 36,
			walkTo: { x: 280, y: 160, dir: 'N' },
			look: lookAtDish,
			interact: g => g.say('I\'d rather not find out what is boiling.'),
			useItem: Object.fromEntries(recipe.map(item => [item, g => addToDish(g, item)]))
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
		g.sound('furnace');
		await g.narrate('Marinel puts three pencils into the kiln and turns it up all the way. Then further.');
		await g.narrate('A very bad day in a very hot place later...');
	});
	g.setFlag('bakedPencils');
	g.sound('sparkle');
	g.give('diamond');
	await g.say('A diamond! A small one. Professor Houšková was right.');
}

//the dry cell, as Professor Jarošová teaches it: zinc cup, acid, paste, rod, manganese dioxide round it and the wire last.
//any other order ruins the dish, and the chemicals are taken again from the bench
async function addToDish(g, item) {
	const step = g.flag('batteryStep') || 0;
	if (item === 'copperWire' && step < recipe.length - 1) {
		await g.say('The wire goes on the poles last. There are no poles yet.');
		return;
	}

	g.take(item);
	if (item !== recipe[step]) {
		g.setFlag('batteryStep', 0);
		g.sound('fssst');
		await g.narrate('Fssst. A green cloud, a smell of rotten eggs, and a dish of grey sludge.');
		await g.say(g.flag('heardCell') ?
			'Not the order Professor Jarošová gave. From the beginning.' :
			'Wrong order. I should have listened in chemistry.');
		return;
	}

	if (item === 'copperWire') {
		g.setFlag('batteryStep', 0);
		g.setFlag('madeBattery');
		g.sound('click');
		g.give('battery');
		await g.say('A battery. Thirty years out of date, and brand new.');
		return;
	}

	g.sound('glass');
	g.setFlag('batteryStep', step + 1);
	await g.say(dishLines[step]);
}

function lookAtDish(g) {
	const step = g.flag('batteryStep') || 0;
	return g.say(step ? dishContents[step - 1] :
		'A burner on a tripod, with a metal dish on an asbestos gauze. Something is still boiling in a flask beside it.');
}

//a chemical for the battery; Marinel takes it only once Fuk has asked for the battery, and as often as the dish is ruined
function chemical(item, name, x, look, draw) {
	return {
		id: item,
		name,
		x,
		y: 104,
		width: 14,
		height: 22,
		draw,
		walkTo: { x: x + 6, y: 160, dir: 'N' },
		look: g => g.say(look),
		interact: g => takeChemical(g, item)
	};
}

async function takeChemical(g, item) {
	if (!g.flag('fukRebuilt')) {
		await g.say('I don\'t need any of that. Not yet, anyway.');
		return;
	}

	if (g.flag('madeBattery')) {
		await g.say('The battery is made. Enough chemistry for one life.');
		return;
	}

	if (g.has(item)) {
		await g.say('I have some already.');
		return;
	}

	g.sound('glass');
	g.give(item);
	if (g.flag('heardCell') || g.flag('wonderedOrder')) {
		await g.say('I take a little.');
		return;
	}

	g.setFlag('wonderedOrder');
	await g.say('Zinc, acid, salts, carbon. In which order, though? That\'s school chemistry. Which I slept through.');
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
				g.sound('glass');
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
	g.sound('glass');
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
