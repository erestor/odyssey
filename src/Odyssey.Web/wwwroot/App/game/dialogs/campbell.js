import { showSea } from '../elba.js';

//Colonel Campbell on the terrace of Elba: polite, bored, and fond of Marinel.
export default {
	id: 'campbell',
	nodes: {
		root: {
			options: [
				{
					id: 'door',
					text: 'campbell.whyDoYouKeepWatching', //Why do you keep watching that door?
					run: g => g.say('campbell', 'campbell.ordersSirEmperorMightLeave') //Orders, sir. The Emperor might leave without saying goodbye. Most impolite.
				},
				{
					id: 'lady',
					text: 'campbell.youSeemFarAwayColonel', //You seem far away, Colonel.
					run: async g => {
						await g.say('campbell', 'campbell.thereIsLadyInLivorno'); //There is a lady in Livorno, sir. She wrote to me once.
						await g.say('campbell', 'campbell.iHaveRead'); //I have read it so often the ink is getting tired.
						await g.say('campbell', 'campbell.sheNeverWritesFirst'); //She never writes first.
					}
				},
				{
					id: 'sea',
					text: 'campbell.lovelyViewOfSea', //Lovely view of the sea.
					end: true,
					run: async g => {
						await g.say('campbell', 'campbell.isntItItalyIsJust'); //Isn't it? Italy is just over there, sir.
						await g.say('campbell', 'campbell.notThatILookMuch'); //Not that I look. Much.
						showSea(g);
					}
				},
				{
					id: 'bye',
					text: 'campbell.goodDayColonel', //Good day, Colonel.
					end: true,
					run: g => g.say('campbell', 'campbell.goodDaySirDoCome') //Good day, sir. Do come again. It is terribly dull here.
				}
			]
		}
	}
};
