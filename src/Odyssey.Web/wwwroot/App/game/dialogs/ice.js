import { goBackUp, iceReports } from '../rooms/ice-block.js';

//Ice, down at the door with his signed photo, gives in only to THE interview: the cover interview he refused his own magazine
export default {
	id: 'ice',
	nodes: {
		root: {
			options: [
				{
					id: 'olda',
					text: 'Where does Mr. Olda live?',
					when: g => !g.flag('iceGaveIn'),
					run: g => g.say('ice', 'I don\'t discuss my publisher with strangers. I barely discuss him with my publisher.')
				},
				{
					id: 'macrospore',
					text: 'I\'m from Macrospore.',
					once: true,
					when: g => !g.flag('iceGaveIn'),
					run: g => g.say('ice', 'Then you are not a fan. How disappointing. For you.')
				},
				{
					id: 'block',
					text: 'Why do you live here?',
					once: true,
					run: g => g.say('ice', ['Look at it. The ugliest block in Jižní Město.', 'Nobody would ever look for me here.'])
				},
				{
					id: 'ask',
					text: 'Would you give Score an interview?',
					when: g => !g.flag('iceGaveIn'),
					run: g => g.say('ice', [
						'An interview? For Score? I have refused my own magazine for years.',
						'Out of modesty, of course. The cover always went to somebody lesser.'
					])
				},
				{
					id: 'interview',
					text: 'Then let it be THE interview. On the cover, at last.',
					when: g => !g.flag('iceGaveIn') && g.state.dialogs.ice.chosen.includes('ask'),
					run: async g => {
						await g.say('ice', [
							'THE interview. On the cover.',
							'...One must not be selfish with one\'s readers. Ask.'
						]);
						g.setFlag('iceGaveIn');
					}
				},
				{
					id: 'address',
					text: 'Where does Mr. Olda live?',
					when: g => g.flag('iceGaveIn'),
					end: true,
					run: iceReports
				},
				{
					id: 'bye',
					text: 'Goodbye.',
					end: true,
					run: async g => {
						await g.say('ice', 'Goodbye. Tell nobody where I live.');
						await goBackUp(g);
					}
				}
			]
		}
	}
};
