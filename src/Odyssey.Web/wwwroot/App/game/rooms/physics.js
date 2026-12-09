import { classroom } from './classroom.js';

//physics: Professor Houšková. Her hint for Uvula's diamond comes in Act 2; until then she lectures about something else.
export default classroom({
	name: 'Physics',
	blackboard: 'F = ma. Underneath, somebody has drawn a pendulum. Or a very sad apple.',
	students: 'Students, chattering. Nobody is listening to Newton.'
});

export async function lecture(g) {
	await g.say('houskova', 'Quiet, please! A pendulum swings the same time, however far it swings. Galileo saw it in a cathedral.');
	await g.say('houskova', 'Galileo, Novák! Not your neighbour\'s homework!');
}
