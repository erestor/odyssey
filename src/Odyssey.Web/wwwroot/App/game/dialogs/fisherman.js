import { leaveForBeer } from '../rooms/river.js';

//the fisherman at the river, a terrorist on his day off: once he doubts there are any fish, a coin "for a beer" sends him away
//the lines are drafts from docs/ACT1.md, to be rewritten in the dialog pass
const doubts = g => g.flag('fishermanDoubts');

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
					id: 'gun',
					text: 'You fish with a submachine gun?',
					once: true,
					run: g => g.say('fisherman', 'It is my day off. I never leave it at home.')
				},
				{
					id: 'noFish',
					text: 'There are no fish here anyway.',
					when: g => !doubts(g),
					run: async g => {
						await g.say('fisherman', 'No fish? Who says?');
						await g.say('Since dawn, and not one bite. Everybody knows this river is empty.');
						await g.say('fisherman', 'Everybody? Hm. Then why am I standing here?');
						g.setFlag('fishermanDoubts');
					}
				},
				{
					id: 'beer',
					text: 'Here, a coin. Go and have a beer.',
					when: g => doubts(g) && g.has('coin'),
					end: true,
					run: leaveForBeer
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
