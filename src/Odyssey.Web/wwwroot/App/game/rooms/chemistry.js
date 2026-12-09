import { classroom } from './classroom.js';

//chemistry: Professor Jarošová teaches flame tests, the hint for the fire in Brazil
export default classroom({
	name: 'Chemistry',
	blackboard: 'Flame colours: lithium carmine red, copper green, sodium yellow, potassium violet.',
	students: 'Students, pretending to take notes. One is drawing flames in the margin.'
});

export async function flameTests(g) {
	await g.say('jarosova', 'Flame tests! Every element burns in its own colour.');
	await g.say('jarosova', ['Lithium: carmine red.', 'Copper: green.', 'Table salt, sodium: yellow.', 'Potassium: violet.']);
	await g.say('jarosova', 'Write that down. It will be in the test. And in life.');
}
