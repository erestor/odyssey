import { dither, ellipse, polygon, rect } from '../../engine/paint.js';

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
	walkArea: [36, 126, 270, 126, 262, 178, 316, 182, 316, 199, 4, 199], //the floor without the table with the burner
	scaling: { top: 126, topScale: 0.75, bottom: 199, bottomScale: 1.1 },
	entries: {
		house: { x: 64, y: 190, dir: 'E', sound: 'door' }
	},
	objects: [
		{
			id: 'door',
			name: 'Stairs up',
			x: 0,
			y: 166,
			width: 66,
			height: 34,
			walkTo: { x: 60, y: 192, dir: 'W' },
			look: g => g.say('The stairs up to the house.'),
			exit: { room: 'house', entry: 'lab' }
		},
		salt('lithiumSulphate', 'Tube of lithium sulphate', 96, 'A test tube labelled "lithium sulphate".', context => {
			rect(context, 97, 84, 4, 14, '#e0e8f0');
			rect(context, 97, 92, 4, 6, '#f0f0f0');
		}),
		salt('copperSulphate', 'Glass of copper sulphate', 126, 'A glass of blue crystals. Copper sulphate.', context => {
			rect(context, 124, 88, 10, 10, '#c8d8e0');
			rect(context, 125, 92, 8, 6, '#3a7ac8');
		}),
		salt('tableSalt', 'Salt cellar', 156, 'A salt cellar. Table salt, says the label. For once a label I trust.', context => {
			rect(context, 156, 86, 6, 12, '#e8e8e8');
			rect(context, 156, 84, 6, 2, '#a0a0a0');
		}),
		salt('potassiumChloride', 'Salt cellar of potassium chloride', 176, 'Another salt cellar. Potassium chloride. Not for the soup.', context => {
			rect(context, 176, 86, 6, 12, '#e8e0f0');
			rect(context, 176, 84, 6, 2, '#8a7aa0');
		}),
		{
			id: 'kiln',
			name: 'Kiln',
			x: 44,
			y: 60,
			width: 38,
			height: 60,
			draw: paintKiln,
			walkTo: { x: 64, y: 130, dir: 'N' },
			look: g => g.say('A ceramic kiln. The previous agent fired pots. Or tried to.'),
			interact: g => g.say('It gets hotter than anything in Prague. I\'d need something to put in.'),
			useItem: {
				pencils: bakePencils
			}
		},
		chemical('zinc', 'Glass of zinc', 202, 'A glass of zinc shavings.', context => {
			rect(context, 202, 88, 8, 10, '#c8d8e0');
			rect(context, 203, 92, 6, 6, '#8a8a90');
		}),
		chemical('ammoniumChloride', 'Flask of ammonium chloride', 213, 'A flask of ammonium chloride. Sal ammoniac, the label says, for the old-fashioned.'),
		chemical('sulphuricAcid', 'Flask of sulphuric acid', 233, 'A flask of sulphuric acid. The label has a skull on it, and the skull looks worried.'),
		chemical('carbonRod', 'Glass with a carbon rod', 251, 'A glass with a carbon rod in it. Pencil lead for giants.', context => {
			rect(context, 254, 76, 2, 16, '#2a2a2a');
		}),
		chemical('manganeseDioxide', 'Glass of manganese dioxide', 262, 'A glass of manganese dioxide. Black powder. Not that black powder.', context => {
			rect(context, 262, 88, 8, 10, '#c8d8e0');
			rect(context, 263, 92, 6, 6, '#2a2a2a');
		}),
		{
			id: 'burner',
			name: 'Burner',
			x: 272,
			y: 124,
			width: 48,
			height: 42,
			draw: paintBoiling,
			walkTo: { x: 258, y: 170, dir: 'E' },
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
		y: 76,
		width: 14,
		height: 22,
		draw,
		walkTo: { x: x + 6, y: 130, dir: 'N' },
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
		y: 82,
		width: 12,
		height: 18,
		draw,
		walkTo: { x: x + 4, y: 130, dir: 'N' },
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
	rect(context, 44, 66, 38, 8, '#a87048');
	rect(context, 44, 74, 38, 46, '#8a5a3a');
	rect(context, 50, 84, 26, 18, '#2a1a10');
	rect(context, 52, 98, 22, 3, '#e06020');
	rect(context, 59, 58, 8, 10, '#6a4a3a');
}

//the flame under the dish flickers and the flask beside it boils
function paintBoiling(context, time) {
	rect(context, 284 + Math.floor(time / 150) % 2, 155, 4, 3, '#3070f0');
	for (let bubble = 0; bubble < 3; bubble++) {
		const rise = Math.floor(time / 120 + bubble * 4) % 12;
		rect(context, 304 + bubble * 2, 150 - rise, 1, 1, '#f0fff0');
	}

	if (Math.floor(time / 400) % 2)
		rect(context, 305, 134, 3, 2, '#e8e8e0');
}

function paintBackground(context, width, height) {
	//the cellar from the top of its stairs: the back wall with its stone joints, the side walls and a lot of floor
	dither(context, 0, 0, width, 86, '#c8c8b8', '#b8b8a8', 0.35);
	for (let y = 14; y < 86; y += 18)
		rect(context, 0, y, width, 1, '#a8a898');

	polygon(context, [0, 0, 30, 0, 30, 86, 0, 150], '#b0b0a0', '#a0a090', 0.35);
	polygon(context, [width, 0, 290, 0, 290, 86, width, 150], '#b0b0a0', '#a0a090', 0.35);
	polygon(context, [30, 86, 290, 86, width, 150, width, height, 0, height, 0, 150], '#8a8a80', '#7a7a70', 0.4);

	//a bare bulb
	rect(context, 159, 0, 2, 14, '#3a3a3a');
	ellipse(context, 160, 18, 4, 5, '#f0e8a0');

	//the bench along the back wall, with the flasks that are not for taking
	rect(context, 84, 94, 204, 12, '#8a6a42');
	rect(context, 84, 106, 204, 14, '#5a3a20');
	rect(context, 84, 120, 204, 2, '#6a6a60');
	ellipse(context, 220, 90, 7, 8, '#d0e0d0');
	ellipse(context, 240, 90, 7, 8, '#e0d0a0');
	rect(context, 252, 82, 6, 16, '#c0c0c8');

	//the table with the burner: a dish on a tripod over the flame, and a flask beside it
	polygon(context, [274, 140, width, 140, width, 166, 268, 166], '#8a6a42');
	rect(context, 268, 166, 52, 12, '#5a3a20');
	ellipse(context, 286, 148, 8, 3, '#a0a0a8');
	rect(context, 279, 150, 2, 8, '#3a3a3a');
	rect(context, 291, 150, 2, 8, '#3a3a3a');
	ellipse(context, 306, 148, 5, 6, '#c8e0c0');

	//the stairs down from the house, under the camera
	for (let step = 0; step < 5; step++)
		rect(context, step * 9, 170 + step * 6, 30, 6, step % 2 ? '#6a4a2a' : '#5a3a20');
}
