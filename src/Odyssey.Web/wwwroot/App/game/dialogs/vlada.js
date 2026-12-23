import { vladaOnUvula, vladaReports } from '../rooms/vlada-hall.js';

//Cpt. Vlada, fed and at ease, answers in clipped orders
export default {
	id: 'vlada',
	nodes: {
		root: {
			options: [
				{
					id: 'olda',
					text: 'vlada.whereDoesMrOldaLive', //Where does Mr. Olda live?
					when: g => !g.flag('vladaDone'),
					run: vladaReports
				},
				{
					id: 'uvula',
					text: 'vlada.whatAboutUvula', //What about Uvula?
					run: vladaOnUvula
				},
				{
					id: 'bye',
					text: 'vlada.goodbye', //Goodbye.
					end: true,
					run: g => g.say('vlada', 'vlada.dismissed') //Dismissed.
				}
			]
		}
	}
};
