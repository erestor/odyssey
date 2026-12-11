import { uvulaOnVlada, uvulaThinks } from '../rooms/uvula-cave.js';

//Uvula, delirious on his gold, answers everything, but holds on to his treasury until something sparkles
export default {
	id: 'uvula',
	nodes: {
		root: {
			options: [
				{
					id: 'olda',
					text: 'Where does Mr. Olda live?',
					when: g => !g.flag('uvulaDone'),
					run: uvulaThinks
				},
				{
					id: 'vlada',
					text: 'What about Cpt. Vlada?',
					run: uvulaOnVlada
				},
				{
					id: 'tray',
					text: 'Could I have that ice cube tray?',
					when: g => !g.flag('gaveDiamond'),
					run: g => g.say('uvula', 'My treasury? Never. Not for all the... well. For something that sparkles, maybe.')
				},
				{
					id: 'bye',
					text: 'Goodbye.',
					end: true,
					run: g => g.say('uvula', 'Go. The gold stays.')
				}
			]
		}
	}
};
