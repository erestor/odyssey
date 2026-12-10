import { playSpectrum, playViolin } from '../rooms/fuk-inside.js';

//Fuk will not talk on Olda's orders, but he will play, and he keeps score of the praise
export default {
	id: 'fuk',
	nodes: {
		root: {
			options: [
				{
					id: 'olda',
					text: 'Where does Mr. Olda live?',
					run: g => g.say('fuk', 'Olda\'s orders. I don\'t talk. Impress me, and we\'ll see.')
				},
				{
					id: 'what',
					text: 'What do you do here, then?',
					once: true,
					run: g => g.say('fuk', 'Films. Music for the Spectrum. Robots. And the violin, when the neighbours are out.')
				},
				{
					id: 'spectrum',
					text: 'Would you play me something on the Spectrum?',
					when: g => !g.flag('fukMusic'),
					run: playSpectrum
				},
				{
					id: 'violin',
					text: 'Would you play the violin for me?',
					when: g => !g.flag('fukViolin'),
					run: playViolin
				},
				{
					id: 'bye',
					text: 'Goodbye.',
					end: true,
					run: g => g.say('fuk', 'Close the door. The light ruins the picture.')
				}
			]
		}
	}
};
