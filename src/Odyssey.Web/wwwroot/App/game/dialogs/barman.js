import { drinks, drunk, payBill, serveDrink } from '../rooms/bar.js';

//the barman of Peter Lee's bar: he pours down the shelf on Marinel's tab, and wants his bill paid
const count = g => g.flag('drinks') || 0;

export default {
	id: 'barman',
	nodes: {
		root: {
			options: [
				{
					id: 'beer',
					text: 'A beer for the gentleman, please.',
					when: g => !count(g),
					end: true,
					run: serveDrink
				},
				{
					id: 'another',
					text: 'Another one for him. Whatever comes next on the shelf.',
					when: g => count(g) > 0 && count(g) < drinks.length,
					end: true,
					run: serveDrink
				},
				{
					id: 'more',
					text: 'One more for him?',
					when: drunk,
					run: g => g.say('barman', 'That was the last bottle. Nobody has ever got to the end of the shelf before.')
				},
				{
					id: 'him',
					text: 'Is that Peter Lee?',
					once: true,
					run: g => g.say('barman', 'Every day. He drinks for the magazine, he says. He never talks to anybody he doesn\'t drink with.')
				},
				{
					id: 'bill',
					text: 'About the bill...',
					when: g => g.flag('billDue'),
					run: async g => {
						if (g.has('cheque')) {
							await g.say('Here. A cheque.');
							await payBill(g);
							return;
						}

						await g.say('barman', 'Cash or cheque. Not a promise.');
					}
				},
				{
					id: 'bye',
					text: 'Nothing, thanks.',
					end: true
				}
			]
		}
	}
};
