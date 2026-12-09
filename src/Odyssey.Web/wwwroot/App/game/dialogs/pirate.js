import { endAct } from '../pirate.js';

//the Pirate's confession in his lair: no wrong answers, and every ending closes Act 1
//the lines are drafts from docs/ACT1.md, to be rewritten in the dialog pass
const heard = g => g.flag('pirateWhy') && g.flag('pirateExcalibur'),
	answer = (id, text, reply) => ({
		id,
		text,
		when: heard,
		end: true,
		run: async g => {
			await g.say(text);
			await g.say('pirate', reply);
			await endAct(g);
		}
	});

export default {
	id: 'pirate',
	nodes: {
		root: {
			options: [
				{
					id: 'why',
					text: 'Why did you do it?',
					once: true,
					run: async g => {
						await g.say('pirate', 'I was a student. One game cost a month\'s grant.');
						await g.say('pirate', 'I copied one for myself. Then for a friend. Then the friend had friends.');
						g.setFlag('pirateWhy');
					}
				},
				{
					id: 'excalibur',
					text: 'And Excalibur?',
					once: true,
					run: async g => {
						await g.say('pirate', 'A magazine needs games to review, and I had all of them first.');
						await g.say('pirate', 'Give them gifts they cannot refuse, and they can never speak against you.');
						await g.say('Where have I heard that before?');
						g.setFlag('pirateExcalibur');
					}
				},
				answer('understand', 'I understand. Games cost a fortune.', 'See? Somebody finally gets it.'),
				answer('bought', 'You bought a whole magazine with stolen games.', 'Bought? They begged.'),
				answer('sale', 'You could have just waited for a sale.', 'Sales? From Macrospore? Ha.')
			]
		}
	}
};
