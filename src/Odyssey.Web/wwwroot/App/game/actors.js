import { deliverLetter, endDream, watchingSea } from './elba.js';
import { claimPrize } from './rooms/invex-escom.js';
import { buyDisks } from './rooms/invex-vr.js';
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
	},
	//Ted, Silver and Dolphine
	ted: {
		name: 'Ted Johnson',
		talkColor: '#a0e0ff',
		room: 'ruska',
		x: 140,
		y: 176,
		dir: 'W',
		costume: {
			colors: { shirt: '#c8a030', shirtShade: '#a08020', pants: '#3a4a6a', hair: '#e0c080' }
		},
		look: g => g.say('Ted Johnson, bored and suspicious. He walks around Ruská all day.'),
		interact: async g => {
			faceMarinel(g, 'ted');
			if (g.flag('knowsDolphine'))
				await g.say('ted', 'Sierra. In Silver\'s flat. I still can\'t believe it.');
			else
				await g.dialog('ted');
		}
	},
	silver: {
		name: 'Silver',
		talkColor: '#d0d0e8',
		room: 'silverFlat',
		x: 180,
		y: 170,
		dir: 'W',
		costume: {
			colors: { shirt: '#5a5a5a', shirtShade: '#404040', pants: '#2a2a3a', hair: '#b8b8c0' }
		},
		look: g => g.say('Silver. He has no new games and knows nothing, he says.'),
		interact: async g => {
			faceMarinel(g, 'silver');
			if (g.flag('knowsDolphine'))
				await g.say('silver', 'Ted is gone? Good. Now I can play in peace.');
			else
				await g.dialog('quarrel');
		}
	},
	dolphine: {
		name: 'Dolphine',
		talkColor: '#ffc0e0',
		room: 'dolphineDoor',
		x: 160,
		y: 76,
		visible: false
	},

	//Invex
	keeper: {
		name: 'Stand keeper',
		talkColor: '#ffd080',
		room: 'invexScore',
		x: 240,
		y: 164,
		dir: 'W',
		costume: {
			colors: { shirt: '#c02020', shirtShade: '#901818', pants: '#2a2a3a', hair: '#3a2a1a' }
		},
		look: g => g.say('The keeper of the Score stand. He knows everybody, and everybody knows him.'),
		interact: async g => {
			faceMarinel(g, 'keeper');
			await g.say('keeper', 'Score, the magazine for real players! The new issue is out. Subscribers only, sorry.');
		}
	},
	guide: {
		name: 'Guide',
		talkColor: '#c0c0ff',
		room: 'invexHistory',
		x: 40,
		y: 166,
		dir: 'E',
		costume: {
			colors: { shirt: '#4a4a6a', shirtShade: '#34344a', pants: '#2a2a2a', hair: '#8a8a8a' }
		},
		look: g => g.say('A bored guide. He recites dates.'),
		interact: async g => {
			faceMarinel(g, 'guide');
			await g.say('guide', g.random(['Nineteen seventy-one.', 'Nineteen eighty-two.', 'Please do not touch the glass.']));
		}
	},
	diskSeller: {
		name: 'Disk seller',
		talkColor: '#c0ffa0',
		room: 'invexVr',
		x: 280,
		y: 168,
		dir: 'W',
		costume: {
			colors: { shirt: '#3a8a3a', shirtShade: '#2a6a2a', pants: '#3a3a3a', hair: '#1a1a1a' }
		},
		look: g => g.say('A man selling floppy disks. Business is good.'),
		interact: buyDisks
	},
	saleswoman: {
		name: 'Saleswoman',
		talkColor: '#ffb0b0',
		room: 'invexSgi',
		x: 250,
		y: 168,
		dir: 'W',
		costume: {
			colors: { shirt: '#6a3a8a', shirtShade: '#4a2a6a', pants: '#2a2a3a', hair: '#e0c070' }
		},
		look: g => g.say('A saleswoman. She has never sold one of these, by the look of her.'),
		interact: async g => {
			faceMarinel(g, 'saleswoman');
			await g.say('saleswoman', g.flag('copiedRender') ? 'Sir! About the forms...' : 'Can I help you, sir?');
		}
	},
	host: {
		name: 'Host',
		talkColor: '#ffe080',
		room: 'invexEscom',
		x: 230,
		y: 140,
		dir: 'S',
		costume: {
			colors: { shirt: '#e8e8e8', shirtShade: '#c0c0c0', pants: '#2a2a2a', hair: '#3a2a1a' }
		},
		look: g => g.say('The host of the ESCOM prize draw, with a microphone and a lot of patience.'),
		interact: async g => {
			if (g.flag('wonComputer'))
				await g.say('host', 'Congratulations again, Mr. Vávra!');
			else if (g.flag('drawStarted'))
				await g.say('host', 'Mr. Vávra? The first prize is still waiting!');
			else
				await g.say('host', ['Nine hundred and ninety-nine tickets.', 'The draw starts at the thousandth. Rules are rules.']);
		},
		useItem: {
			idCard: g => g.flag('drawStarted') ? claimPrize(g) : g.say('host', 'The draw has not even started.')
		}
	}
};
