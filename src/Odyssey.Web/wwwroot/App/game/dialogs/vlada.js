import { vladaOnUvula, vladaReports } from '../rooms/vlada-hall.js';

//Cpt. Vlada, fed and at ease, answers in clipped orders
export default {
	id: 'vlada',
	nodes: {
		root: {
			options: [
				{
					id: 'olda',
					text: 'Where does Mr. Olda live?',
					when: g => !g.flag('vladaDone'),
					run: vladaReports
				},
				{
					id: 'uvula',
					text: 'What about Uvula?',
					run: vladaOnUvula
				},
				{
					id: 'bye',
					text: 'Goodbye.',
					end: true,
					run: g => g.say('vlada', 'Dismissed.')
				}
			]
		}
	}
};
