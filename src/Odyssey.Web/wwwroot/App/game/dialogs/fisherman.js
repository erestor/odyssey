import { fishermanShoots } from '../rooms/river.js';

//the fisherman at the river, a terrorist on his day off: once he doubts there are any fish, a coin "for a beer" sends him away.
//he says himself that he is not to be asked about his work, and whoever does it anyway is dead
const doubts = g => g.flag('fishermanDoubts'),
	asked = (g, id) => g.state.dialogs.fisherman.chosen.includes(id);

export default {
	id: 'fisherman',
	nodes: {
		root: {
			options: [
				{
					id: 'catch',
					text: 'Catching anything?',
					run: g => g.say('fisherman', doubts(g) ? 'Nothing. You were right.' : 'Not yet. I have been here since dawn.')
				},
				{
					id: 'bait',
					text: 'What do you fish for?',
					run: g => g.say('fisherman', 'Piranhas. They bite at anything. Even at me, once.')
				},
				{
					id: 'gun',
					text: 'You fish with a submachine gun?',
					once: true,
					run: g => g.say('fisherman', [
						'It is my day off. I never leave it at home.',
						'People ask me about my work. I do not like it when people ask.'
					])
				},
				{
					id: 'terrorist',
					text: 'You\'re one of the terrorists! What have you done with Dundy?',
					when: g => asked(g, 'gun'),
					run: fishermanShoots
				},
				{
					id: 'noFish',
					text: 'Since dawn, and not one bite? From fish that bite at anything?',
					when: g => !doubts(g) && asked(g, 'catch') && asked(g, 'bait'),
					run: async g => {
						await g.say('fisherman', '...');
						await g.say('fisherman', 'Hm. You are right. There is nothing in this river.');
						await g.say('fisherman', 'My day off, and I spend it at an empty river. Somewhere out there is a cold beer with my name on it.');
						await g.say('fisherman', 'Not that I brought any money. Who brings money fishing?');
						g.setFlag('fishermanDoubts');
					}
				},
				{
					id: 'bye',
					text: 'Good luck.',
					end: true,
					run: g => g.say('fisherman', 'Luck. Yes.')
				}
			]
		}
	}
};
