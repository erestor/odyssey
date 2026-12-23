import { thinkHard } from '../rooms/kennedy-hall.js';

//Kennedy is touched that Marinel came through a jail to see him, and talks
export default {
	id: 'kennedy',
	nodes: {
		root: {
			options: [
				{
					id: 'olda',
					text: 'kennedy.whereDoesMrOldaLive', //Where does Mr. Olda live?
					end: true,
					run: thinkHard
				},
				{
					id: 'rich',
					text: 'kennedy.howDidYouGet', //How did you get so rich?
					once: true,
					run: async g => {
						await g.say('kennedy', 'kennedy.nobodyKnowsNotEvenMe'); //Nobody knows. Not even me. I fax an article to Prague, and money comes back. More every month.
						await g.say('kennedy.fromScore'); //From Score?
						await g.say('kennedy', 'kennedy.fromSomewhereINeverAsked'); //From somewhere. I never asked. You don't ask a fax.
					}
				},
				{
					id: 'bye',
					text: 'kennedy.goodbye', //Goodbye.
					end: true,
					run: g => g.say('kennedy', 'kennedy.mindStatuesOnWayOut') //Mind the statues on the way out. They're insured, but they sulk.
				}
			]
		}
	}
};
