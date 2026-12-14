import { drinks, drunk, payBill, serveDrink } from '../rooms/bar.js';

//the barman of Peter Lee's bar: he pours down the shelf on Marinel's tab, and wants his bill paid
const count = g => g.flag('drinks') || 0;

export default {
	id: 'barman',
	nodes: {
		root: {
			options: [
				{
					id: 'drinking',
					text: 'What is he drinking?',
					when: g => !count(g),
					run: g => g.say('barman', 'Water. Unless somebody else is paying.')
				},
				{
					id: 'beer',
					text: 'Then pour him a beer.',
					when: g => !count(g) && g.state.dialogs.barman.chosen.includes('drinking'),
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
					run: async g => {
						await g.say('barman', 'I don\'t remember names. I remember drinks.');
						await g.say('barman', 'That gentleman drinks tap water. Every day, same stool.');
						await g.say('barman', 'He says a master needs nothing. He looks at my shelf a lot, for a man who needs nothing.');
					}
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
