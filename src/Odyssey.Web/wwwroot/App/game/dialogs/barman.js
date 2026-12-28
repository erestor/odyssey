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
					text: 'barman.whatIsHeDrinking', //What is he drinking?
					when: g => !count(g),
					run: g => g.say('barman', 'barman.waterUnlessSomebodyElse') //Water. Unless somebody else is paying.
				},
				{
					id: 'beer',
					text: 'barman.thenPourHimBeer', //Then pour him a beer.
					when: g => !count(g) && g.state.dialogs.barman.chosen.includes('drinking'),
					end: true,
					run: serveDrink
				},
				{
					id: 'another',
					text: 'barman.anotherOneForHimWhatever', //Another one for him. Whatever comes next on the shelf.
					when: g => count(g) > 0 && count(g) < drinks.length,
					end: true,
					run: serveDrink
				},
				{
					id: 'more',
					text: 'barman.oneMoreForHim', //One more for him?
					once: true,
					when: drunk,
					run: g => g.say('barman', 'barman.thatWasLastBottleNobody') //That was the last bottle. Nobody has ever got to the end of the shelf before.
				},
				{
					id: 'him',
					text: 'barman.isThatPeterLee', //Is that Peter Lee?
					once: true,
					run: async g => {
						await g.say('barman', 'barman.iDontRememberNames'); //I don't remember names. I remember drinks.
						await g.say('barman', 'barman.thatGentlemanDrinksTapWater'); //That gentleman drinks tap water. Every day, same stool.
						await g.say('barman', 'barman.heSaysMasterNeedsNothing'); //He says a master needs nothing. He looks at my shelf a lot, for a man who needs nothing.
					}
				},
				{
					id: 'bill',
					text: 'barman.aboutBill', //About the bill...
					when: g => g.flag('billDue'),
					run: async g => {
						if (g.has('cheque')) {
							await g.say('barman.hereCheque'); //Here. A cheque.
							await payBill(g);
							return;
						}

						await g.say('barman', 'barman.cashOrChequeNotPromise'); //Cash or cheque. Not a promise.
					}
				},
				{
					id: 'bye',
					text: 'barman.nothingThanks', //Nothing, thanks.
					end: true
				}
			]
		}
	}
};
