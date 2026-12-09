import { deliverLetter, endDream, watchingSea } from './elba.js';
import { talkToNapoleon } from './rooms/napoleon-house.js';

const faceMarinel = (g, id) => g.actor(id).face(g.player);

export default {
	//Marinel, the Macrospore agent
	hero: {
		talkColor: '#ffffff',
		costume: {
			colors: { shirt: '#3a4a6a', shirtShade: '#2a3450', pants: '#2a2a34', hair: '#6a4020' }
		}
	},

	//prologue
	boss: {
		name: 'The boss',
		talkColor: '#ffb060',
		room: 'boardroom',
		x: 250,
		y: 170,
		dir: 'W',
		costume: {
			colors: { shirt: '#5a5a62', shirtShade: '#40404a', pants: '#3a3a42', hair: '#c8c8c8' }
		}
	},
	executive: {
		name: 'Executive',
		talkColor: '#a0d0ff',
		room: 'boardroom',
		x: 200,
		y: 176,
		dir: 'W',
		costume: {
			colors: { shirt: '#20283a', shirtShade: '#141a28', pants: '#20283a', hair: '#2a1a10' }
		}
	},
	colleague: {
		name: 'Colleague',
		talkColor: '#ffa0c8',
		room: 'boardroom',
		x: 140,
		y: 168,
		dir: 'E',
		costume: {
			colors: { shirt: '#8a2a3a', shirtShade: '#6a1a2a', pants: '#3a2a30', hair: '#e0c070' }
		}
	},
	stewardess: {
		name: 'Stewardess',
		talkColor: '#a0ffc0',
		room: 'jumbo',
		x: 200,
		y: 172,
		dir: 'S',
		costume: {
			colors: { shirt: '#2a4a8a', shirtShade: '#1a3470', pants: '#2a4a8a', hair: '#3a2010' }
		}
	},

	//Brno
	napoleon: {
		name: 'Napoleon',
		talkColor: '#c0e0a0',
		room: 'napoleonHouse',
		x: 184,
		y: 158,
		dir: 'S',
		visible: false,
		costume: {
			colors: { shirt: '#6a6a50', shirtShade: '#50503a', pants: '#3a3a30', hair: '#2a2a2a' }
		},
		look: g => g.say('A very tall man in a dressing gown, peering through the crack of the door.'),
		interact: async g => {
			faceMarinel(g, 'napoleon');
			await talkToNapoleon(g);
		}
	},

	//the Elba dream
	emperor: {
		name: 'The Emperor',
		talkColor: '#ffe0a0',
		room: 'elbaStudy',
		x: 220,
		y: 160,
		dir: 'W',
		costume: {
			colors: { shirt: '#2a3a7a', shirtShade: '#1a2a5a', pants: '#e8e8e0', hair: '#2a1a10' }
		},
		look: g => g.say('The Emperor himself. Shorter than the other one.'),
		interact: async g => {
			faceMarinel(g, 'emperor');
			if (g.flag('campbellGone'))
				await g.cutscene(endDream);
			else {
				await g.say('emperor', 'Lovely weather on Elba! And the iron mines, sir, the iron mines are thriving!');
				await g.say('emperor', '(whispering) The colonel. Get rid of him.');
				await g.say('emperor', 'Thriving, I tell you!');
			}
		}
	},
	campbell: {
		name: 'Colonel Campbell',
		talkColor: '#ff9080',
		room: 'elbaTerrace',
		x: 210,
		y: 168,
		dir: 'W',
		costume: {
			colors: { shirt: '#b02020', shirtShade: '#801818', pants: '#e8e8e0', hair: '#c08040' }
		},
		look: g => watchingSea(g) ?
			g.say('Colonel Campbell, looking at the sea through his spyglass.') :
			g.say('Colonel Campbell, the British watchdog. He keeps an eye on the door of the study.'),
		interact: async g => {
			faceMarinel(g, 'campbell');
			await g.dialog('campbell');
		},
		useItem: {
			paper: g => g.say('A blank sheet would not interest him much.'),
			forgedLetter: g => g.say('campbell', 'An open letter? She would never send an open letter. Somebody has been reading it, surely.'),
			sealedLetter: deliverLetter,
			default: g => g.say('campbell', 'Kind of you, sir, but no.')
		}
	}
};
