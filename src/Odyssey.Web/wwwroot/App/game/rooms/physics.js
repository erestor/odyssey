import { classroom } from './classroom.js';

//physics: Professor Houšková. Her hint for Uvula's diamond comes in Act 2; until then she lectures about something else.
export default classroom({
	name: 'Physics',
	blackboard: 'F = ma. Underneath, somebody has drawn a pendulum. Or a very sad apple.',
	students: 'Students, chattering. Nobody is listening to Newton.'
});

//in Act 2 she holds up a pencil and a picture of a diamond: the hint for the kiln
export async function lecture(g) {
	if (g.flag('act2')) {
		await g.say('houskova', [
			'Quiet, please! This pencil and this diamond: the same element. Carbon.',
			'The difference is a bad day in a very hot place.'
		]);
		await g.narrate('A student: "And enormous pressure, Professor."');
		await g.say('houskova', 'In this school there\'s plenty of that.');
		return;
	}

	await g.say('houskova', 'Quiet, please! A pendulum swings the same time, however far it swings. Galileo saw it in a cathedral.');
	await g.say('houskova', 'Galileo, Novák! Not your neighbour\'s homework!');
}
