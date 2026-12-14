import { endAct } from '../pirate.js';

//the Pirate's confession in his lair: no wrong answers, and every ending closes Act 1
const heard = g => g.flag('pirateWhy') && g.flag('pirateExcalibur'),
	answer = (id, text, reply) => ({
		id,
		text,
		when: heard,
		end: true,
		run: async g => {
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
						await g.say('pirate', 'A magazine lives on games. Mine got every one before the shops did.');
						await g.say('pirate', 'Nobody writes a bad word about the man who brings the presents.');
						g.setFlag('pirateExcalibur');
					}
				},
				answer('understand', 'I was a student once too.', 'Then you know what a grant buys. Half a game.'),
				answer('bought', 'Presents, paid for with other people\'s work.', 'Their work, my generosity. Everybody was happy.'),
				answer('sale', 'You could have just waited for a sale.', 'Sales? From Macrospore? Ha.')
			]
		}
	}
};
