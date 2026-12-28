import { buyMask } from '../rooms/shop.js';

//the assistant in the shop on the Street, who sells the dolphin mask for cash and approves of nothing
export default {
	id: 'shopAssistant',
	nodes: {
		root: {
			options: [
				{
					id: 'queue',
					text: 'shopAssistant.thereIsNobodyElseHere', //There's nobody else here.
					once: true,
					run: g => g.say('shopAssistant', 'shopAssistant.thatIsNoReasonFor') //That is no reason for disorder, sir.
				},
				{
					id: 'basket',
					text: 'shopAssistant.doIReallyNeedBasket', //Do I really need a basket?
					once: true,
					run: async g => {
						await g.say('shopAssistant', 'shopAssistant.entryOnlyWithBasketIt'); //Entry only with a basket. It says so on the wall.
						await g.say('shopAssistant.andWhatDoIPut'); //And what do I put in it?
						await g.say('shopAssistant', 'shopAssistant.thatIsYourBusinessSir'); //That is your business, sir. The basket is mine.
					}
				},
				{
					id: 'price',
					text: 'shopAssistant.howMuchIsDolphinMask', //How much is the dolphin mask?
					when: g => !g.has('mask') && !g.has('cash') && !g.flag('calledPirate'),
					run: async g => {
						await g.say('shopAssistant', 'shopAssistant.cashOnlySirNoCheques'); //Cash only, sir. No cheques, no cards, no credit.
						await g.say('shopAssistant.thenDolphinHasToWait'); //Then the dolphin has to wait.
					}
				},
				{
					id: 'buy',
					text: 'shop.dolphinMaskPlease', //The dolphin mask, please.
					say: false,
					when: g => !g.has('mask') && g.has('cash'),
					end: true,
					run: buyMask
				},
				{
					id: 'suits',
					text: 'shopAssistant.doesDolphinSuitMe', //Does the dolphin suit me?
					once: true,
					when: g => g.has('mask'),
					run: g => g.say('shopAssistant', 'shopAssistant.betterThanWhatIsUnder') //Better than what is under it, sir.
				},
				{
					id: 'bye',
					text: 'shopAssistant.nothingThanks', //Nothing, thanks.
					end: true,
					run: g => g.say('shopAssistant', 'shopAssistant.next') //Next!
				}
			]
		}
	}
};
