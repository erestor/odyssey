import { classroom } from './classroom.js';

//chemistry: Professor Jarošová teaches flame tests, the hint for the fire in Brazil, and in Act 2 the dry cell, the hint for the battery
export default classroom({
	name: 'Chemistry',
	blackboard: g => g.flag('act2') ?
		'A drawing of a battery: a zinc cup, minus. Paste. A carbon rod in the middle, plus, in black powder. "Leclanché, 1866."' :
		'Flame colours: lithium carmine red, copper green, sodium yellow, potassium violet.',
	students: 'Students, pretending to take notes. One is drawing flames in the margin.'
});

export async function flameTests(g) {
	if (g.flag('act2'))
		return dryCell(g);

	await g.say('jarosova', 'Flame tests! Every element burns in its own colour.');
	await g.say('jarosova', ['Lithium: carmine red.', 'Copper: green.', 'Table salt, sodium: yellow.', 'Potassium: violet.']);
	await g.say('jarosova', 'Write that down. It will be in the test. And in life.');
}

//the order of the battery in the lab
async function dryCell(g) {
	await g.say('jarosova', [
		'The dry cell! Monsieur Leclanché, 1866.',
		'First a cup of zinc: the minus pole. Clean it with a drop of sulphuric acid.',
		'Fill it with a paste of ammonium chloride.',
		'Stand a carbon rod in the middle: the plus pole. Pack manganese dioxide round it.',
		'Wire the poles last. Any other order, and you get a green cloud and a detention.'
	]);
	g.setFlag('heardCell');
}
