import { playSpectrum, playViolin } from '../rooms/fuk-inside.js';

//Fuk will not talk on Olda's orders, but he will play, and he keeps score of the praise
export default {
	id: 'fuk',
	nodes: {
		root: {
			options: [
				{
					id: 'olda',
					text: 'fuk.whereDoesMrOldaLive', //Where does Mr. Olda live?
					run: g => g.say('fuk', 'fuk.oldasOrdersIDontTalk') //Olda's orders. I don't talk. Impress me, and we'll see.
				},
				{
					id: 'what',
					text: 'fuk.whatDoYouDoHere', //What do you do here, then?
					once: true,
					run: g => g.say('fuk', 'fuk.filmsMusicForSpectrumRobots') //Films. Music for the Spectrum. Robots. And the violin, when the neighbours are out.
				},
				{
					id: 'spectrum',
					text: 'fuk.wouldYouPlayMeSomething', //Would you play me something on the Spectrum?
					when: g => !g.flag('fukMusic'),
					run: playSpectrum
				},
				{
					id: 'violin',
					text: 'fuk.wouldYouPlayViolin', //Would you play the violin for me?
					when: g => !g.flag('fukViolin'),
					run: playViolin
				},
				{
					id: 'bye',
					text: 'fuk.goodbye', //Goodbye.
					end: true,
					run: g => g.say('fuk', 'fuk.closeDoorLightRuinsPicture') //Close the door. The light ruins the picture.
				}
			]
		}
	}
};
