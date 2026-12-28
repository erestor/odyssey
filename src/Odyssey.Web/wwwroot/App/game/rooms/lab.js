import { blend, ellipse, fade, finish, glow, polygon, ramp, rect, seeded, track } from '../../engine/paint.js';
import { paintShaded, paintShadows, smallLettering } from '../view.js';

//the chemistry lab in the cellar of the safe house. In Act 1 Marinel takes one of the four salts for the village fire in Brazil, one at a time.
export const salts = ['lithiumSulphate', 'copperSulphate', 'tableSalt', 'potassiumChloride'];

//the battery for Andrew's receiver, in the order Professor Jarošová teaches in Act 2
const recipe = ['zinc', 'sulphuricAcid', 'ammoniumChloride', 'carbonRod', 'manganeseDioxide', 'copperWire'],
	dishLines = [
		'lab.cupOfZincInDish', //A cup of zinc in the dish. The minus pole.
		'lab.dropOfSulphuricAcid', //A drop of sulphuric acid, and the zinc shines.
		'lab.ammoniumChlorideStirredIntoPaste', //Ammonium chloride, stirred into a paste.
		'lab.carbonRodUprightInMiddle', //The carbon rod, upright in the middle. The plus pole.
		'lab.manganeseDioxidePackedRoundRod' //Manganese dioxide, packed round the rod.
	],
	dishContents = [
		'lab.metalDishOnBurner', //The metal dish on the burner, with a cup of zinc in it.
		'lab.metalDishOnBurnerWithCup', //The metal dish on the burner, with a cup of shiny zinc in it.
		'lab.metalDishOnBurnerWithZinc', //The metal dish on the burner, with a zinc cup of paste in it.
		'lab.zincCupOfPaste', //A zinc cup of paste in the dish, with the carbon rod in the middle.
		'lab.zincPasteRodAndManganese' //Zinc, paste, the rod and the manganese dioxide in the dish. Only the wire is missing.
	],
	glass = '#c8dce0',
	iron = '#34383c',
	brass = '#d0a848',
	//the colours of the steps: face, tread, panel, lit edge, side, nosing and riser, each step darker the further it is from the lamp
	stairShades = ['#a06c3c', '#c48c54', '#8c5c34', '#d0a064', '#3c2010', '#6c4424', '#54321c'].map(color => ramp([color, '#1c1210'], 12));

const cloudTime = 4200; //how long the green cloud over a ruined dish takes to thin out

//when the dish was last ruined; only the picture depends on it, so it is not saved
let ruinedAt = -Infinity;

export default {
	name: 'rooms.lab',
	music: 'school',
	background: paintBackground,
	//the floor without the stairs and the table with the burner
	walkArea: [36, 126, 270, 126, 262, 178, 316, 186, 316, 199, 64, 199, 64, 178, 28, 146],
	scaling: { top: 126, topScale: 0.75, bottom: 199, bottomScale: 1.1 },
	entries: {
		house: { x: 72, y: 190, dir: 'E', sound: 'door' }
	},
	objects: [
		{
			id: 'life',
			baseline: 1,
			draw: paintLife
		},
		{
			id: 'door',
			name: 'lab.door',
			x: 0,
			y: 146,
			width: 62,
			height: 54,
			baseline: 181,
			draw: paintStairs,
			walkTo: { x: 66, y: 190, dir: 'W' },
			look: g => g.say('lab.stairsUpToHouse'), //The stairs up to the house.
			exit: { room: 'house', entry: 'lab' }
		},
		salt('lithiumSulphate', 'lab.tubeOfLithiumSulphate', 94, 'lab.testTubeLabelledLithiumSulphate', paintTube), //A test tube labelled "lithium sulphate".
		salt('copperSulphate', 'lab.glassOfCopperSulphate', 115, 'lab.glassOfBlueCrystalsCopper', (context, x) => { //A glass of blue crystals. Copper sulphate.
			paintGlass(context, x, '#2c68c8', ['#68a8f0', '#1c489c', '#4888e0']);
			paintCard(context, x, 'CU');
		}),
		salt('tableSalt', 'lab.saltCellar', 136, 'lab.saltCellarTableSaltSays', (context, x) => { //A salt cellar. Table salt, says the label. For once a label I trust.
			paintCellar(context, x, '#b0b8bc', '#707880');
			paintCard(context, x, 'NA');
		}),
		salt('potassiumChloride', 'lab.saltCellarOfPotassiumChloride', 157, 'lab.anotherSaltCellarPotassiumChloride', (context, x) => { //Another salt cellar. Potassium chloride. Not for the soup.
			paintCellar(context, x, '#a080c8', '#604888');
			paintCard(context, x + 2, 'K');
		}),
		{
			id: 'kiln',
			name: 'lab.kiln',
			x: 44,
			y: 60,
			width: 38,
			height: 60,
			draw: paintKiln,
			walkTo: { x: 64, y: 130, dir: 'N' },
			look: g => g.say('lab.ceramicKilnPreviousAgentFired'), //A ceramic kiln. The previous agent fired pots. Or tried to.
			interact: g => g.say('lab.itGetsHotterThanAnything'), //It gets hotter than anything in Prague. I'd need something to put in.
			useItem: {
				pencils: bakePencils
			}
		},
		chemical('zinc', 'lab.glassOfZinc', 182, 'lab.glassOfZincShavings', (context, x) => { //A glass of zinc shavings.
			paintGlass(context, x, '#8c949c', ['#d8e0e8', '#5c646c', '#b0b8c0']);
			paintCard(context, x, 'ZN');
		}),
		chemical('ammoniumChloride', 'lab.flaskOfAmmoniumChloride', 202,
			'lab.flaskOfAmmoniumChlorideSal', paintAmmonium), //A flask of ammonium chloride. Sal ammoniac, the label says, for the old-fashioned.
		chemical('sulphuricAcid', 'lab.flaskOfSulphuricAcid', 222,
			'lab.flaskOfSulphuricAcidLabel', paintAcid), //A flask of sulphuric acid. The label has a skull on it, and the skull looks worried.
		chemical('carbonRod', 'lab.glassWithCarbonRod', 243, 'lab.glassWithCarbonRodInIt', (context, x) => { //A glass with a carbon rod in it. Pencil lead for giants.
			polygon(context, [x + 5, 97, x + 8, 97, x + 12, 76, x + 9, 76], '#202024');
			rect(context, x + 9, 76, 3, 1, '#686870');
			paintGlass(context, x);
			paintCard(context, x + 2, 'C');
		}),
		chemical('manganeseDioxide', 'lab.glassOfManganeseDioxide', 264, 'lab.glassOfManganeseDioxideBlack', (context, x) => { //A glass of manganese dioxide. Black powder. Not that black powder.
			paintGlass(context, x, '#28242a', ['#4c444c', '#141216', '#383038']);
			paintCard(context, x, 'MN');
		}),
		{
			id: 'burner',
			name: 'lab.burner',
			x: 272,
			y: 122,
			width: 48,
			height: 44,
			draw: paintBurner,
			walkTo: { x: 258, y: 170, dir: 'E' },
			look: lookAtDish,
			interact: g => g.say('lab.idRatherNotFindOut'), //I'd rather not find out what is boiling.
			useItem: Object.fromEntries(recipe.map(item => [item, g => addToDish(g, item)]))
		},
		{
			id: 'cloud',
			baseline: 1000,
			draw: paintCloud
		}
	]
};

//three pencils and a very bad day in the kiln make a diamond, once Uvula wants something that sparkles
async function bakePencils(g) {
	if (g.flag('bakedPencils')) {
		await g.say('lab.onePencilIsAll'); //One pencil is all I have left. I need something to write with.
		return;
	}

	if (!g.flag('uvulaWantsGem')) {
		await g.say('lab.bakePencilsWhyWouldAnybody'); //Bake pencils? Why would anybody bake pencils?
		return;
	}

	await g.cutscene(async () => {
		g.sound('furnace');
		await g.narrate('lab.marinelPutsThreePencilsInto'); //Marinel puts three pencils into the kiln and turns it up all the way. Then further.
		await g.narrate('lab.veryBadDayInVery'); //A very bad day in a very hot place later...
	});
	g.setFlag('bakedPencils');
	g.sound('sparkle');
	g.give('diamond');
	await g.say('lab.diamondSmallOneProfessorHouskova'); //A diamond! A small one. Professor Houšková was right.
}

//the dry cell, as Professor Jarošová teaches it: zinc cup, acid, paste, rod, manganese dioxide round it and the wire last.
//any other order ruins the dish, and the chemicals are taken again from the bench
async function addToDish(g, item) {
	const step = g.flag('batteryStep') || 0;
	if (item === 'copperWire' && step < recipe.length - 1) {
		await g.say('lab.wireGoesOnPolesLast'); //The wire goes on the poles last. There are no poles yet.
		return;
	}

	g.take(item);
	if (item !== recipe[step]) {
		await g.cutscene(async () => {
			g.setFlag('batteryStep', 0);
			g.sound('fssst');
			ruinedAt = g.time;
			const caption = g.narrate('lab.fssstGreenCloudSmell'); //Fssst. A green cloud, a smell of rotten eggs, and a dish of grey sludge.
			await g.wait(350);
			g.pose('chokes');
			await g.wait(2600);
			await caption;
			g.pose(null);
		});
		await g.say(g.flag('heardCell') ?
			'lab.notOrderProfessorJarosovaGave' : //Not the order Professor Jarošová gave. From the beginning.
			'lab.wrongOrderIShouldHave'); //Wrong order. I should have listened in chemistry.
		return;
	}

	if (item === 'copperWire') {
		g.setFlag('batteryStep', 0);
		g.setFlag('madeBattery');
		g.sound('click');
		g.give('battery');
		await g.say('lab.batteryThirtyYearsOut'); //A battery. Thirty years out of date, and brand new.
		return;
	}

	g.sound('glass');
	g.setFlag('batteryStep', step + 1);
	await g.say(dishLines[step]);
}

function lookAtDish(g) {
	const step = g.flag('batteryStep') || 0;
	return g.say(step ? dishContents[step - 1] :
		'lab.burnerOnTripodWithMetal'); //A burner on a tripod, with a metal dish on an asbestos gauze. Something is still boiling in a flask beside it.
}

//a chemical for the battery; Marinel takes it only once Fuk has asked for the battery, and as often as the dish is ruined
function chemical(item, name, x, look, draw) {
	return {
		id: item,
		name,
		x,
		y: 76,
		width: 16,
		height: 30,
		draw: context => draw(context, x),
		walkTo: { x: x + 6, y: 130, dir: 'N' },
		look: g => g.say(look),
		interact: g => takeChemical(g, item)
	};
}

async function takeChemical(g, item) {
	if (!g.flag('fukRebuilt')) {
		await g.say('lab.iDontNeedAny'); //I don't need any of that. Not yet, anyway.
		return;
	}

	if (g.flag('madeBattery')) {
		await g.say('lab.batteryIsMadeEnoughChemistry'); //The battery is made. Enough chemistry for one life.
		return;
	}

	if (g.has(item)) {
		await g.say('lab.iHaveSomeAlready'); //I have some already.
		return;
	}

	g.sound('glass');
	g.give(item);
	if (g.flag('heardCell') || g.flag('wonderedOrder')) {
		await g.say('lab.iTakeLittle'); //I take a little.
		return;
	}

	g.setFlag('wonderedOrder');
	await g.say('lab.zincAcidSaltsCarbon'); //Zinc, acid, salts, carbon. In which order, though? That's school chemistry. Which I slept through.
}

//a jar Marinel can take; he carries only one salt and puts the previous one back
function salt(item, name, x, look, draw) {
	return {
		id: item,
		name,
		x,
		y: 76,
		width: 16,
		height: 30,
		draw: context => draw(context, x),
		walkTo: { x: x + 4, y: 130, dir: 'N' },
		look: g => g.say(look),
		interact: g => takeSalt(g, item),
		useItem: {
			[item]: async g => {
				g.take(item);
				g.sound('glass');
				await g.say('lab.backOnShelf'); //Back on the shelf.
			}
		}
	};
}

async function takeSalt(g, item) {
	if (g.flag('dundyFree')) {
		await g.say('lab.dundyIsHomeNoMore'); //Dundy is home. No more fires to colour.
		return;
	}

	if (g.has(item)) {
		await g.say('lab.iHaveSomeAlready'); //I have some already.
		return;
	}

	const carried = salts.find(other => g.has(other));
	g.sound('glass');
	g.give(item);
	if (carried) {
		g.take(carried);
		await g.say('lab.iPutOtherOneBack'); //I put the other one back. One jar is suspicious enough at customs.
	}
	else
		await g.say('lab.iTakeLittleOneJar'); //I take a little. One jar is suspicious enough at customs.
}

//a paper card with the symbol in front of a jar
function paintCard(context, x, text) {
	const wide = text.length * 4 + 3;
	rect(context, x + 2, 99, wide, 7, '#5c3c20');
	rect(context, x + 1, 98, wide, 7, '#f4ecd4');
	smallLettering(context, text, x + 3, 99, '#782820');
}

//a glass open at the top, with a powder or crystals in it
function paintGlass(context, x, color, grains) {
	const random = seeded(x);
	rect(context, x + 2, 83, 10, 15, glass + '70');
	if (color) {
		rect(context, x + 3, 88, 8, 9, color);
		for (let grain = 0; grain < 22; grain++)
			rect(context, x + 3 + Math.floor(random() * 8), 87 + Math.floor(random() * 10), 1, 1, grains[grain % 3]);
	}

	rect(context, x + 2, 83, 1, 15, '#e8f4f4');
	rect(context, x + 11, 83, 1, 15, '#90a8b0');
	rect(context, x + 2, 82, 10, 1, '#f4ffff');
	rect(context, x + 2, 97, 10, 1, '#90a8b0');
}

function paintTube(context, x) {
	rect(context, x + 5, 78, 4, 18, glass + 'a0');
	rect(context, x + 5, 87, 4, 9, '#f8f8f0');
	rect(context, x + 6, 89, 1, 1, '#c8c8c0');
	rect(context, x + 7, 92, 1, 1, '#c8c8c0');
	rect(context, x + 5, 78, 1, 18, '#f4ffff');
	rect(context, x + 5, 76, 4, 3, '#a87444');
	rect(context, x + 2, 84, 10, 2, '#b07c48');
	rect(context, x + 2, 95, 10, 3, '#8c5c34');
	for (const post of [2, 11])
		rect(context, x + post, 84, 1, 13, '#8c5c34');
	paintCard(context, x, 'LI');
}

function paintCellar(context, x, cap, dark) {
	polygon(context, [x + 4, 85, x + 10, 85, x + 12, 98, x + 2, 98], glass);
	polygon(context, [x + 4, 88, x + 10, 88, x + 11, 97, x + 3, 97], '#fcfcf8');
	rect(context, x + 4, 86, 1, 10, '#ffffff');
	rect(context, x + 10, 89, 1, 8, '#a0b4bc');
	ellipse(context, x + 7, 83, 4, 4, cap);
	rect(context, x + 3, 83, 8, 3, cap);
	rect(context, x + 3, 85, 8, 1, dark);
	for (const [dx, y] of [[5, 81], [7, 80], [8, 82], [6, 83]])
		rect(context, x + dx, y, 1, 1, dark);
}

function paintAmmonium(context, x) {
	polygon(context, [x + 5, 80, x + 9, 80, x + 9, 85, x + 14, 98, x, 98, x + 5, 85], glass);
	polygon(context, [x + 4, 89, x + 10, 89, x + 13, 97, x + 1, 97], '#b8e0b0');
	rect(context, x + 4, 89, 6, 1, '#e0f8d8');
	rect(context, x + 4, 77, 6, 4, '#a87444');
	rect(context, x + 5, 81, 1, 5, '#f4ffff');
	paintCard(context, x, 'NH');
}

//the skull on the label has its brows up
function paintAcid(context, x) {
	rect(context, x + 5, 78, 4, 8, glass);
	ellipse(context, x + 7, 91, 8, 8, '#a8b8a0');
	ellipse(context, x + 7, 91, 7, 7, '#e0c048');
	rect(context, x + 2, 86, 2, 3, '#fcf0a8');
	rect(context, x + 4, 76, 6, 3, '#50606c');
	rect(context, x + 3, 87, 9, 10, '#f8f4e8');
	rect(context, x + 5, 89, 5, 4, '#202020');
	rect(context, x + 6, 93, 3, 2, '#202020');
	rect(context, x + 6, 90, 1, 2, '#f8f4e8');
	rect(context, x + 8, 90, 1, 2, '#f8f4e8');
	rect(context, x + 5, 88, 1, 1, '#202020');
	rect(context, x + 9, 88, 1, 1, '#202020');
	rect(context, x + 7, 94, 1, 1, '#f8f4e8');
}

//bricks with an iron door, the dial and the flue. The fire behind the peephole never goes out.
function paintKiln(context, time) {
	const random = seeded(8),
		glow = Math.floor(time / 170) * 7 % 5;

	rect(context, 58, 18, 9, 48, '#40464c');
	rect(context, 63, 18, 2, 48, '#6c747c');
	rect(context, 58, 18, 2, 48, '#2c3034');
	for (const y of [30, 48])
		rect(context, 57, y, 11, 2, '#2c3236');
	polygon(context, [48, 60, 78, 60, 83, 70, 43, 70], '#b87850');
	polygon(context, [48, 60, 54, 60, 50, 70, 43, 70], fade('#1c1210', 0.3));
	rect(context, 43, 70, 40, 50, '#5c3424');
	for (let row = 0; row < 10; row++) {
		for (let x = 43 - row % 2 * 4; x < 83; x += 8) {
			const left = Math.max(43, x);
			rect(context, left, 70 + row * 5, Math.min(83, x + 7) - left, 4, ['#a05c3c', '#8c4c34', '#b06c48', '#944834'][Math.floor(random() * 4)]);
		}
	}

	//the side away from the lamp in shadow, the corner towards it lit
	rect(context, 43, 70, 14, 50, fade('#1c1210', 0.3));
	rect(context, 43, 70, 6, 50, fade('#1c1210', 0.2));
	rect(context, 82, 70, 1, 50, fade('#f8d8a0', 0.35));

	rect(context, 48, 78, 26, 31, iron);
	rect(context, 49, 79, 24, 29, '#585e64');
	rect(context, 49, 79, 24, 1, '#8c949c');
	for (const y of [83, 101]) {
		rect(context, 46, y, 22, 3, iron);
		rect(context, 46, y, 2, 3, '#8c949c');
	}

	ellipse(context, 61, 93, 5, 5, iron);
	ellipse(context, 61, 93, 3, 3, ['#f07020', '#f89030', '#e86018', '#ffa840', '#f48028'][glow]);
	rect(context, 60, 92, 2, 2, '#fff0a0');
	ellipse(context, 61, 95, 13, 12, '#ff802020');
	rect(context, 70, 90, 2, 8, brass);
	rect(context, 48, 112, 26, 4, '#2c1810');
	for (let coal = 0; coal < 8; coal++)
		rect(context, 49 + coal * 3, 113 + coal % 2, 2, 2, (coal * 3 + glow) % 4 ? '#c84818' : '#f8a040');

	//turned up into the red, where he left it
	ellipse(context, 79, 77, 3, 3, '#f0ecd8');
	track(context, [[79, 77], [81, 75]], '#c82828', 1);
}

//the burner under the tripod, the dish with as much of the battery as there is, and the flask that boils through its coil
function paintBurner(context, time, g) {
	const step = g.flag('batteryStep') || 0,
		flicker = Math.floor(time / 110) % 3;

	track(context, [[288, 161], [280, 163], [276, 157], [272, 160]], '#b85838', 2);
	rect(context, 284, 160, 9, 2, iron);
	rect(context, 287, 153, 3, 7, '#b0945c');
	polygon(context, [286, 153, 288, 146 - flicker % 2, 291, 153], '#3878f0');
	rect(context, 288, 149, 1, 3, '#b8e0ff');

	for (const [top, foot] of [[281, 278], [295, 298], [288, 293]])
		track(context, [[top, 145], [foot, 161]], iron, 1);
	polygon(context, [280, 142, 297, 142, 299, 146, 278, 146], '#d0ccb8', '#a8a490', 0.4);
	ellipse(context, 288, 143, 4, 1, '#f4f0e0');
	ellipse(context, 288, 141, 10, 4, '#6c747c');
	ellipse(context, 288, 140, 10, 4, '#b4bcc4');
	ellipse(context, 288, 140, 8, 3, '#7c848c');

	if (step) {
		rect(context, 283, 132, 11, 9, step > 1 ? '#c8d4dc' : '#8c949c');
		rect(context, 283, 132, 1, 9, step > 1 ? '#ffffff' : '#b0b8c0');
		rect(context, 293, 132, 1, 9, '#646c74');
		ellipse(context, 288, 132, 5, 2, step > 4 ? '#242024' : step > 2 ? '#ece8d4' : '#545c64');
		if (step > 3) {
			rect(context, 287, 124, 3, 9, '#28282c');
			rect(context, 287, 124, 1, 9, '#58585c');
		}
	}

	//what boils in there, only the previous agent knew
	rect(context, 305, 130, 3, 10, glass);
	ellipse(context, 306, 147, 7, 8, '#a0b8b8');
	ellipse(context, 306, 147, 6, 7, '#c8dcd8');
	ellipse(context, 306, 149, 6, 5, '#68c070');
	rect(context, 302, 143, 2, 3, '#f4ffff');
	rect(context, 301, 155, 11, 2, iron);
	for (let bubble = 0; bubble < 5; bubble++) {
		const rise = (time / 130 + bubble * 3) % 9;
		rect(context, 302 + bubble * 7 % 9, Math.round(153 - rise), 1 + bubble % 2, 1, '#d8ffd0');
	}

	track(context, [[306, 130], [310, 127], [315, 129]], glass, 1);
	for (let turn = 0; turn < 5; turn++)
		track(context, [[313, 131 + turn * 4], [318, 133 + turn * 4], [313, 135 + turn * 4]], glass, 1);
	const drop = Math.floor(time / 140) % 10;
	rect(context, drop % 2 ? 317 : 314, 131 + drop * 2, 2, 2, '#58c868');
	rect(context, 312, 154, 7, 8, '#d8e8e8');
	rect(context, 313, 158, 5, 3, '#58b860');
}

//the dish boils over, and a green cloud rolls out of it, up and over Marinel
function paintCloud(context, time) {
	const since = time - ruinedAt;
	if (since < 0 || since > cloudTime)
		return;

	if (since < 700) {
		const high = Math.sin(since / 700 * Math.PI) * 22;
		polygon(context, [283, 138, 286, 138 - high, 291, 138 - high * 0.8, 294, 138], '#a8e070');
		for (let drop = 0; drop < 8; drop++)
			rect(context, Math.round(288 + (drop * 5 % 9 - 4) * since / 120), Math.round(136 - Math.sin(since / 700 * Math.PI) * (12 + drop * 5 % 16)), 2, 2, '#c8f088');
	}

	for (let puff = 0; puff < 22; puff++) {
		const age = (since - puff * 60) / (cloudTime - 22 * 60);
		if (age < 0 || age >= 1)
			continue;

		const spread = 1 - (1 - age) ** 3,
			aside = puff * 13 % 23 - 15,
			size = 3 + spread * (9 + puff % 4 * 3);

		ellipse(context, Math.round(288 + aside * spread * 2.6), Math.round(136 - spread * (12 + puff * 7 % 34) - age * 12), size + 2, size,
			fade(puff % 3 ? '#88c848' : '#b8e070', 0.42 * (1 - age)));
	}
}

//solid steps down along the left wall, with a rail
function paintStairs(context) {
	polygon(context, [0, 160, 58, 196, 58, 200, 0, 200], '#2e1c12');
	for (let step = 4; step >= 0; step--) {
		const x = 47 - step * 12,
			y = 177 - step * 8,
			[face, tread, panel, lit, side, nosing, riser] = stepColors(step);

		rect(context, x, y, 12, 24, face);
		rect(context, x, y, 12, 1, tread);
		rect(context, x + 3, y + 8, 7, 8, panel);
		rect(context, x + 1, y + 6, 9, 1, panel);
		rect(context, x + 10, y, 2, 24, lit);
		rect(context, x + 12, y + 2, 2, 24, side);
		rect(context, x, y + 24, 14, 2, nosing);
		rect(context, x, y + 26, 12, 200 - y - 26, riser);
	}

	//the posts and the rail lit on the side of the lamp
	for (const [x, y] of [[56, 178], [32, 162], [8, 146]]) {
		rect(context, x, y - 24, 3, 25, '#5c3820');
		rect(context, x + 2, y - 24, 1, 25, '#a07044');
	}

	track(context, [[58, 154], [-2, 114]], '#5c3c24', 3);
	track(context, [[58, 153], [-2, 113]], '#a87844', 1);
}

//the colours of one step, in the order of stairShades
function stepColors(step) {
	return stairShades.map(shades => shades[step + 2]);
}

//the cellar from the top of its stairs: the back wall under the vault, the side walls and a lot of floor. The lamp hanging in the
//middle lights it, warm, and leaves the corners in the dark; the window up by the pavement lets in a little cool daylight, and the
//kiln glows on the floor in front of it
function paintBackground(context, width, height) {
	const random = seeded(12);
	paintVault(context, width);
	paintWalls(context, width, random);
	paintFloor(context, height);
	paintWindow(context);
	paintCastShadows(context, width, height);
	paintShelf(context);
	paintLeftovers(context);
	paintSink(context);
	paintBench(context, random);

	//the table for the burner
	paintShaded(context, [274, 138, width, 138, width, 166, 267, 166], ['#b48850', '#9c7040', '#8c6238'], 10, true);
	ellipse(context, 300, 163, 9, 2, '#6c4828');
	rect(context, 267, 166, 53, 3, '#c09460');
	rect(context, 267, 169, 53, 8, '#6c4424');
	rect(context, 270, 177, 5, 8, '#54321c');
	rect(context, 315, 177, 5, 8, '#54321c');
	rect(context, 275, 177, 40, 4, '#1c181880');
	rect(context, 269, 158, 5, 3, brass);

	paintShade(context, width, height);
	paintLight(context);
	finish(context, width, height, { light: '#f8d8a0', shade: '#16101c', tone: 0.2, vignette: 0.4, colors: 192 });
}

//courses of bricks that follow the arch down to the side walls, the vault darker towards the camera
function paintVault(context, width) {
	const arch = x => ((x - 160) / 130) ** 2 * 22 + 8,
		wall = [30, 90];

	blend(context, 0, 0, width, 90, ['#341e14', '#563628', '#74503c'], 16);
	for (let x = 0; x < width; x += 5) {
		for (let course = 0; course < 5; course++)
			rect(context, x, Math.round(arch(x) - 8 - course * 5), 4, 4, fade('#c88c68', (x / 5 * 3 + course * 2) % 7 < 3 ? 0.32 : 0.22));
	}

	//the back wall in whitewash, lighter where the lamp is level with it
	for (let x = 30; x <= 290; x += 2)
		wall.push(x, arch(x) - 1);

	wall.push(290, 90);
	paintShaded(context, wall, ['#c4ae84', '#dcc89c', '#ccb68c', '#a89068'], 14);

	//the ring of the arch is a lighter one, lit from below, and shades the wall under it a little
	for (let x = 30; x < 290; x++) {
		const y = Math.round(arch(x));
		rect(context, x, y - 5, 1, 5, x % 6 ? '#a06c50' : '#5c3c30');
		if (x % 6)
			rect(context, x, y - 1, 1, 1, '#c08460');
		rect(context, x, y, 1, 1, fade('#3c2c20', 0.5));
		rect(context, x, y + 1, 1, 2, fade('#3c2c20', 0.18));
	}
}

//whitewash that comes off the damp stone
function paintWalls(context, width, random) {
	const whitewash = fade('#f4ecd8', 0.4),
		damp = fade('#5c5040', 0.18);

	for (let spot = 0; spot < 420; spot++)
		rect(context, 31 + Math.floor(random() * 256), 32 + Math.floor(random() * 54), 2, 1, random() > 0.5 ? whitewash : damp);

	//the side walls, darker towards the camera
	paintShaded(context, [0, 0, 30, 24, 30, 86, 0, 150], ['#6c6452', '#8c846c', '#a49a80'], 12, true);
	paintShaded(context, [width, 0, 290, 24, 290, 86, width, 150], ['#a49a80', '#8c846c', '#6c6452'], 12, true);
	for (const [x, y, columns, rows] of [[88, 60, 5, 3], [186, 22, 3, 4], [262, 72, 4, 2],
		[34, 34, 3, 3], [128, 14, 3, 2], [0, 70, 2, 5], [306, 44, 2, 4]]) {
		for (let row = 0; row < rows; row++) {
			const inset = Math.floor(random() * 5);
			rect(context, x + inset - 1, y + row * 6 - 1, columns * 8 - inset * 2 + 2, 7, '#8c8878');
			for (let stone = x + inset; stone < x + columns * 8 - inset; stone += 8)
				rect(context, stone, y + row * 6, 7, 5, ['#948470', '#a08c74', '#887c6c'][Math.floor(random() * 3)]);
		}
	}

	for (let x = 30; x < 290; x += 2) {
		const damp = 5 + Math.sin(x / 9) * 3 + random() * 4;
		rect(context, x, 86 - damp, 2, damp, '#60706060');
	}

	for (const x of [0, 290])
		polygon(context, x ? [290, 80, 320, 138, 320, 150, 290, 86] : [0, 138, 30, 80, 30, 86, 0, 150], '#60706080');
}

//old tiles, some of them cracked or replaced, and the drain
function paintFloor(context, height) {
	const random = seeded(31),
		rows = [86, 93, 101, 110, 120, 131, 143, 156, 170, 185, 200],
		across = (column, y) => [160 + column * 13 * (1 + (y - 86) * 0.0037), y];

	polygon(context, [30, 86, 290, 86, 320, 150, 320, height, 0, height, 0, 150], '#54443c');
	for (let row = 0; row < rows.length - 1; row++) {
		for (let column = -10; column < 10; column++) {
			const y = rows[row],
				foot = rows[row + 1] - 1,
				worn = Math.abs(column) < 4 && row > 2,
				color = random() < 0.06 ? '#788078' :
					(worn ? ['#987058', '#8e6650', '#a0785e'] : ['#866048', '#7e5844', '#8e6650'])[Math.floor(random() * 3)],
				[left] = across(column, y),
				[right] = across(column + 1, y),
				[footRight] = across(column + 1, foot),
				[footLeft] = across(column, foot);

			polygon(context, [left + 1, y, right, y, footRight, foot, footLeft + 1, foot], color);
			if (random() < 0.07)
				track(context, [[left + 3, y + 1], [left + 7, (y + foot) / 2], [right - 3, foot - 1]], '#54443c', 1);
		}
	}

	//the side walls cut the tiles off
	paintShaded(context, [0, 86, 30, 86, 0, 150], ['#6c6452', '#8c846c', '#a49a80'], 12, true);
	paintShaded(context, [320, 86, 290, 86, 320, 150], ['#a49a80', '#8c846c', '#6c6452'], 12, true);
	polygon(context, [0, 141, 30, 79, 30, 86, 0, 150], '#6c7468');
	polygon(context, [320, 141, 290, 79, 290, 86, 320, 150], '#6c7468');

	ellipse(context, 196, 164, 13, 6, '#4c3c34');
	ellipse(context, 196, 164, 10, 4, '#2c3034');
	for (let x = 189; x < 204; x += 3)
		rect(context, x, 161, 1, 6, '#8c9498');
}

//the window is as high as the pavement outside; its light comes in from above
function paintWindow(context) {
	rect(context, 211, 18, 38, 18, '#6c6450');
	rect(context, 211, 18, 38, 1, '#4c4638');
	blend(context, 213, 20, 34, 11, ['#e8eef0', '#c4d4e0', '#a4b8c8'], 8);
	blend(context, 213, 31, 34, 3, ['#a8a49c', '#7c7872'], 3);
	rect(context, 209, 36, 42, 2, '#e8e4d0');
	rect(context, 209, 37, 42, 1, '#b8b4a0');
}

//the lamp is in front of everything at the back, so the shelf, the kiln, the coat and the bucket throw their shadows back and out
//onto the walls
function paintCastShadows(context, width, height) {
	paintShadows(context, width, height, [
		[94, 54, 184, 54, 186, 61, 88, 61],
		[43, 64, 43, 120, 30, 121, 30, 104, 26, 60],
		[283, 38, 288, 41, 290, 74, 285, 74],
		[300, 114, 306, 113, 311, 126, 299, 126]
	], '#1c1410', 0.3);
}

//bars in front of whoever walks by
function paintBars(context) {
	for (let x = 218; x < 247; x += 6)
		rect(context, x, 19, 1, 16, '#2c3034');
	rect(context, 212, 26, 36, 1, '#2c3034');
}

//glass that is not for taking
function paintShelf(context) {
	rect(context, 94, 50, 90, 3, '#a0703c');
	rect(context, 94, 50, 90, 1, '#c89058');
	rect(context, 94, 53, 90, 1, '#5c3c20');
	for (const x of [100, 176])
		polygon(context, [x, 54, x + 3, 54, x, 60], '#6c4828');

	for (const [x, color] of [[99, '#d88848'], [142, '#70b0c8']]) {
		polygon(context, [x + 3, 36, x + 6, 36, x + 6, 41, x + 10, 50, x - 1, 50, x + 3, 41], glass);
		polygon(context, [x + 2, 45, x + 7, 45, x + 9, 49, x, 49], color);
	}

	for (const [x, size, color] of [[118, 5, '#b8789c'], [165, 6, '#c8c070']]) {
		rect(context, x - 1, 34, 3, 50 - 34 - size, glass);
		ellipse(context, x, 49 - size, size, size, glass);
		rect(context, x - size + 2, 48 - size, size * 2 - 4, size - 1, color);
	}

	for (const [x, tall, color] of [[128, 13, '#7c4c20'], [133, 11, '#30583c'], [157, 10, '#7c4c20'], [174, 14, '#304c78'], [179, 9, '#7c4c20']]) {
		rect(context, x, 50 - tall, 4, tall, color);
		rect(context, x + 1, 48 - tall, 2, 2, '#d8d0b8');
		rect(context, x, 50 - tall + 4, 4, 3, '#ece4cc');
		rect(context, x < 160 ? x + 3 : x, 50 - tall, 1, tall, fade('#fff0d0', 0.3));
	}

	//a retort looks down over the edge
	ellipse(context, 154, 46, 4, 4, '#a8c0c4');
	track(context, [[153, 42], [148, 43], [146, 48]], '#a8c0c4', 1);
}

//what the previous agent left: a blackboard, the coat with the goggles, a gas mask, and pots that did not survive the kiln
function paintLeftovers(context) {
	rect(context, 204, 43, 48, 27, '#7c5030');
	rect(context, 206, 45, 44, 23, '#2c443c');
	smallLettering(context, 'NACL', 208, 47, '#c0d0c4');
	track(context, [[226, 50], [232, 50], [230, 48]], '#c0d0c4', 1);
	smallLettering(context, 'CU', 236, 47, '#c0d0c4');
	ellipse(context, 222, 57, 13, 4, '#58706480');
	ellipse(context, 236, 60, 10, 4, '#58706480');
	smallLettering(context, 'ZN', 209, 60, '#90a498');
	smallLettering(context, 'BUM', 235, 60, '#e8c8a0');
	rect(context, 204, 70, 48, 2, '#a07048');
	rect(context, 212, 69, 5, 1, '#f4f4ec');

	for (const x of [262, 277])
		rect(context, x, 32, 2, 3, brass);
	polygon(context, [273, 37, 283, 37, 286, 48, 285, 74, 271, 74, 270, 48], '#e8e8dc');
	polygon(context, [281, 39, 283, 37, 286, 48, 285, 74, 280, 74], fade('#3c3448', 0.3));
	polygon(context, [276, 37, 280, 37, 278, 46], '#b8b8a8');
	rect(context, 278, 46, 1, 28, '#b0b0a0');
	rect(context, 273, 46, 1, 22, '#c4c4b4');
	rect(context, 283, 46, 1, 22, '#c4c4b4');
	rect(context, 280, 60, 4, 5, '#c4c4b4');
	for (const [x, y] of [[272, 66], [275, 70], [281, 52]])
		ellipse(context, x, y, 2, 2, '#6c5030');
	for (const x of [275, 280]) {
		ellipse(context, x, 39, 3, 3, '#304038');
		ellipse(context, x, 39, 2, 2, '#90c0a8');
	}

	ellipse(context, 262, 41, 5, 7, '#4c5840');
	ellipse(context, 260, 39, 2, 2, '#a8c0b8');
	ellipse(context, 265, 39, 2, 2, '#a8c0b8');
	ellipse(context, 262, 48, 3, 3, '#282c28');
	rect(context, 260, 48, 5, 1, '#808880');

	polygon(context, [30, 104, 40, 103, 42, 108, 40, 119, 32, 120, 28, 110], '#b07048');
	polygon(context, [31, 104, 39, 103, 37, 107, 33, 106], '#502c1c');
	track(context, [[36, 107], [34, 112], [37, 115]], '#502c1c', 1);
	polygon(context, [20, 122, 30, 118, 33, 126, 24, 130], '#88a0a8');
	polygon(context, [20, 122, 24, 121, 26, 128, 24, 130], '#405058');
	rect(context, 34, 122, 5, 2, '#b07048');
}

//a tap on the right wall over a small basin, and the bucket for fires under it
function paintSink(context) {
	track(context, [[303, 50], [303, 88], [299, 89], [299, 92]], '#8c9498', 2);
	rect(context, 301, 84, 5, 2, '#c03828');
	polygon(context, [292, 99, 306, 102, 308, 112, 293, 106], '#e0e4dc');
	polygon(context, [293, 100, 305, 103, 305, 106, 294, 103], '#8c9894');
	track(context, [[303, 110], [304, 120]], '#6c7478', 2);

	polygon(context, [289, 114, 301, 114, 299, 126, 291, 126], '#c83028');
	polygon(context, [297, 114, 301, 114, 299, 126, 296, 126], '#8c2018');
	ellipse(context, 295, 114, 6, 2, '#d8b878');
	track(context, [[289, 115], [292, 120], [298, 120], [301, 115]], '#a0a4a8', 1);
}

//the bench along the back wall, burnt and stained by years of failures
function paintBench(context, random) {
	paintShaded(context, [88, 88, 284, 88, 288, 106, 84, 106], ['#8c6236', '#a07444', '#ac804c'], 8);
	for (let y = 92; y < 106; y += 5)
		rect(context, 87, y, 199, 1, fade('#5c3c20', 0.4));
	for (const [x, y, wide, tall, color] of [[112, 103, 6, 2, '#3c2818'], [177, 102, 4, 2, '#4c3420'], [217, 103, 5, 2, '#70803c'],
		[154, 91, 5, 2, '#50688c'], [240, 91, 6, 2, '#3c2818'], [260, 102, 4, 2, '#4c3420']])
		ellipse(context, x, y, wide, tall, color);
	for (let mark = 0; mark < 40; mark++)
		rect(context, 90 + Math.floor(random() * 190), 89 + Math.floor(random() * 16), 2, 1, '#6c4828');

	rect(context, 84, 106, 204, 2, '#c8945a');
	blend(context, 84, 108, 204, 14, ['#6c4626', '#5a361c', '#482a16'], 6);
	for (let x = 88; x < 284; x += 28) {
		rect(context, x, 110, 25, 9, '#402412');
		rect(context, x + 1, 111, 24, 8, '#7c5030');
		rect(context, x + 10, 114, 6, 2, brass);
	}

	rect(context, 102, 119, 3, 4, '#e8e4d8'); //a sheet of paper caught in a drawer
	rect(context, 84, 122, 204, 3, '#2c201c90');
}

//the further from the bulb, the darker, in steps that scatter into each other only where they meet
function paintShade(context, width, height) {
	const random = seeded(5),
		shades = Array.from({ length: 13 }, (_, level) => fade('#100c18', level * 0.04));

	for (let y = 0; y < height; y++) {
		for (let x = 0; x < width; x++) {
			const far = Math.hypot((x - 160) / 190, (y - 96) / 125) - 0.4,
				level = Math.min(12, Math.round(far * 22 + random() - 0.5));

			if (level > 0)
				rect(context, x, y, 1, 1, shades[level]);
		}
	}
}

//the lamp on the vault, the back wall and the floor under it, the daylight that falls in through the window, and the kiln's coals
function paintLight(context) {
	glow(context, 160, 26, 124, 62, '#f8d8a0', 0.4, 14);
	glow(context, 160, 150, 112, 32, '#f8d8a0', 0.3, 14);
	glow(context, 230, 28, 38, 24, '#d8e8f0', 0.45, 12);
	polygon(context, [213, 38, 247, 38, 270, 130, 212, 130], fade('#d8e8f0', 0.06));
	glow(context, 240, 130, 28, 5, '#d8e8f0', 0.35, 12);
	glow(context, 62, 123, 26, 7, '#f88830', 0.6, 12);
	glow(context, 288, 152, 12, 8, '#88a8f0', 0.35, 10);
}

//feet on the pavement outside, the lamp that sways in the draught, and the tap
function paintLife(context, time) {
	const walk = time % 9000,
		walker = Math.floor(time / 9000) % 3;

	if (walk < 1400) {
		const x = walker % 2 ? 250 - walk / 1400 * 50 : 200 + walk / 1400 * 50,
			stride = Math.sin(walk / 70) * 4;

		for (const foot of [x + stride, x - stride]) {
			const left = Math.max(213, Math.round(foot)),
				right = Math.min(247, Math.round(foot) + 4),
				shoe = Math.min(247, right + 2);

			if (right > left) {
				rect(context, left, 20, right - left, 11, ['#38405c', '#e0b090', '#5c4c38'][walker]);
				rect(context, left, 30, shoe - left, 2, ['#181818', '#b82838', '#3c2414'][walker]);
			}
		}
	}

	paintBars(context);

	const sway = Math.sin(time / 900) * 3,
		x = Math.round(160 + sway);

	for (const [rx, ry] of [[100, 37], [82, 31], [64, 24], [46, 17]])
		ellipse(context, Math.round(160 + sway * (rx > 70 ? 5 : 4)), 148, rx, ry, '#ffe09c0c');
	ellipse(context, x, 26, 22, 18, '#ffe8a028');
	track(context, [[160, 0], [x, 16]], '#202020', 1);
	polygon(context, [x - 2, 15, x + 3, 15, x + 12, 23, x - 11, 23], '#3c6c58');
	rect(context, x - 11, 23, 23, 1, '#e8ece0');
	ellipse(context, x, 25, 4, 4, '#fff4b8');
	rect(context, x - 1, 24, 3, 3, '#ffffff');

	const drip = time % 2300;
	if (drip < 260)
		rect(context, 299, Math.round(93 + drip / 26), 1, 2, '#c8e8f8');
}
