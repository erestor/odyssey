import { showDisk, threatenLudwig } from './dialogs/ludwig.js';
import { deliverLetter, endDream, watchingSea } from './elba.js';
import { board, buyTicket } from './rooms/airport.js';
import { drinks, drunk, payBill } from './rooms/bar.js';
import { giveInvitation } from './rooms/bob-inside.js';
import { cutFree, takeApart, talkToDundy } from './rooms/camp.js';
import { brawlPoses, gasGang, raisesTruncheon, smokerCostume, swingsTruncheon, tosserCostume } from './rooms/cejl.js';
import { giveCassette, giveFilm, rebuildReceiver } from './rooms/fuk-inside.js';
import * as poses from './poses.js';
import {
	anglerGear, bakerGear, chiefHat, copGear, customsGear, emperorHat, featherJacket, grannyGear, guardGear, fukGear, hermitGear,
	metalGear, officeGear, officerHat, shopGear
} from './hats.js';
import { arrest } from './rooms/ny-airport.js';
import { takePepsi } from './rooms/basketball-court.js';
import { serve } from './rooms/vlada-hall.js';
import { advise, openBriefcase } from './rooms/olda-office.js';
import { sendAway } from './rooms/chemistry.js';
import { ambulanceCostume, ambulanceMateCostume, dyingPoses, showReceipt, talkToKleinert } from './rooms/informatics.js';
import { claimPrize } from './rooms/invex-escom.js';
import { buyDisks } from './rooms/invex-vr.js';
import { irenaCostume } from './irena.js';
import { penguinCostume } from './penguin.js';
import { talkToLudwig } from './rooms/ludwig-house.js';
import { talkToNapoleon } from './rooms/napoleon-house.js';
import { showSequel } from './rooms/penguin-inside.js';
import { orderPizza } from './rooms/pizza-window.js';
import { lookAtHouskova, talkToHouskova } from './rooms/physics.js';
import { wearMask } from './rooms/houses.js';
import { bluff, briefOfficer } from './pirate.js';
import { leaveForBeer } from './rooms/river.js';
import { buyMask } from './rooms/shop.js';
import { giveRareWood, showOrdinaryWood } from './rooms/station.js';
import { tradeFish } from './rooms/village.js';

const faceMarinel = (g, id) => g.actor(id).face(g.player);

//what Peter Lee says between the drinks; the last one points at the end of the shelf
const peterLeeLines = [
	'actors.masterDoesNotSpeak', //A master does not speak with strangers.
	'actors.masterDoesNotSpeakWithStrangers', //A master does not speak with strangers. He drinks with them.
	'actors.masterSpeaksLittleWithStudents', //A master speaks... a little. With students.
	'actors.studentPourAndMasterWill', //Student! Pour, and the master will speak.
	'actors.masterIsAlmostAlmostReady', //The master is almost... almost ready to speak.
	'actors.almostOneMoreBottle' //Almost. One more. The bottle at the end of the shelf.
];

const gangFriend = {
	name: 'cejl.friends',
	room: 'cejl',
	dir: 'W',
	walkTo: { x: 156, y: 178, dir: 'E' },
	look: g => g.actor('gang').definition.look(g),
	interact: g => g.actor('gang').definition.interact(g),
	useItem: {
		tearGas: gasGang
	}
};

export default {
	//Marinel, the Macrospore agent
	hero: {
		talkColor: '#ffffff',
		costume: {
			colors: {
				shirt: '#a83a34', shirtShade: '#7e2824', pants: '#3a5a8a', hair: '#4a2c14', shoes: '#e8e8e8', inner: '#e8e4d8', trim: '#e0a020'
			},
			style: { top: 'open', hair: 'tousled' },
			poses
		}
	},

	//prologue
	boss: {
		name: 'actors.boss',
		talkColor: '#ffb060',
		room: 'boardroom',
		x: 160,
		y: 104,
		dir: 'S',
		sitting: true,
		costume: {
			colors: { shirt: '#5a5a62', shirtShade: '#40404a', pants: '#3a3a42', hair: '#c8c8c8', tie: '#8a2020' },
			style: { build: 'large', hair: 'receding', top: 'jacket' }
		}
	},
	executive: {
		name: 'actors.executive',
		talkColor: '#a0d0ff',
		room: 'boardroom',
		x: 198,
		y: 125,
		dir: 'W',
		sitting: true,
		costume: {
			colors: { shirt: '#20283a', shirtShade: '#141a28', pants: '#20283a', hair: '#2a1a10', tie: '#a08030' },
			style: { top: 'jacket' }
		}
	},
	colleague: {
		name: 'actors.colleague',
		talkColor: '#ffa0c8',
		room: 'boardroom',
		x: 122,
		y: 125,
		dir: 'E',
		sitting: true,
		costume: {
			colors: { shirt: '#8a2a3a', shirtShade: '#6a1a2a', pants: '#3a2a30', hair: '#e0c070', inner: '#f0e8e0' },
			style: { build: 'woman', hair: 'bob', top: 'jacket', skirt: true }
		}
	},
	stewardess: {
		name: 'actors.stewardess',
		talkColor: '#a0ffc0',
		room: 'jumbo',
		x: 142,
		y: 114,
		dir: 'S',
		speed: 32, //she takes her time
		costume: {
			colors: { shirt: '#2a4a8a', shirtShade: '#1a3470', pants: '#2a4a8a', hair: '#3a2010', inner: '#f0f0f0', tie: '#c03040' },
			style: { build: 'woman', hair: 'bun', top: 'jacket', skirt: true }
		}
	},

	//Brno
	napoleon: {
		name: 'actors.napoleon',
		talkColor: '#c0e0a0',
		room: 'napoleonHouse',
		x: 140,
		y: 185,
		dir: 'E',
		speed: 48,
		visible: false,
		costume: {
			colors: { shirt: '#6a6a50', shirtShade: '#50503a', pants: '#3a3a30', hair: '#2a2a2a', belt: '#8a3030' },
			style: { top: 'robe' }
		},
		look: g => g.say('napoleon.veryTallManInDressing'), //A very tall man in a dressing gown, out on his own doorstep.
		interact: async g => {
			faceMarinel(g, 'napoleon');
			await talkToNapoleon(g);
		}
	},

	//the Elba dream
	emperor: {
		name: 'actors.emperor',
		talkColor: '#ffe0a0',
		room: 'elbaStudy',
		x: 220,
		y: 160,
		dir: 'W',
		costume: {
			colors: { shirt: '#2a3a7a', shirtShade: '#1a2a5a', pants: '#e8e8e0', hair: '#2a1a10', inner: '#f0f0e8' },
			style: { top: 'jacket' },
			hat: emperorHat
		},
		look: g => g.say('emperor.emperorHimselfShorterThanOther'), //The Emperor himself. Shorter than the other one.
		interact: async g => {
			faceMarinel(g, 'emperor');
			if (g.flag('campbellGone'))
				await g.cutscene(endDream);
			else {
				await g.say('emperor', 'emperor.lovelyWeatherOnElba'); //Lovely weather on Elba! And the iron mines, sir, the iron mines are thriving!
				await g.say('emperor', 'emperor.whisperingColonelGetRid'); //(whispering) The colonel. Get rid of him.
				await g.say('emperor', 'emperor.thrivingITellYou'); //Thriving, I tell you!
			}
		}
	},
	campbell: {
		name: 'actors.campbell',
		talkColor: '#ff9080',
		room: 'elbaTerrace',
		x: 210,
		y: 168,
		dir: 'W',
		costume: {
			colors: { shirt: '#b02020', shirtShade: '#801818', pants: '#e8e8e0', hair: '#c08040', trim: '#e0c060', belt: '#f0f0e8' },
			style: { top: 'uniform', moustache: true },
			hat: officerHat,
			poses: { spyglass: poses.spyglass }
		},
		work: g => watchingSea(g) ? 'spyglass' : null,
		workDir: 'E', //the ship and the sea are behind his back when he watches the door
		look: g => watchingSea(g) ?
			g.say('campbell.colonelCampbellLookingAtSea') : //Colonel Campbell, looking at the sea through his spyglass.
			g.say('campbell.colonelCampbellBritishWatchdogHe'), //Colonel Campbell, the British watchdog. He keeps an eye on the door of the study.
		interact: async g => {
			faceMarinel(g, 'campbell');
			await g.dialog('campbell');
		},
		useItem: {
			paper: g => g.say('campbell.blankSheetWouldNotInterest'), //A blank sheet would not interest him much.
			forgedLetter: g => g.say('campbell', 'campbell.openLetterSheWouldNever'), //An open letter? She would never send an open letter. Somebody has been reading it, surely.
			sealedLetter: deliverLetter,
			default: g => g.say('campbell', 'campbell.kindOfYouSir') //Kind of you, sir, but no.
		}
	},
	//Ted, Silver and Dolphine
	ted: {
		name: 'actors.ted',
		talkColor: '#a0e0ff',
		room: 'ruska', //across the road from where Marinel comes, so that there is a reason to cross it
		x: 243,
		y: 142,
		dir: 'W',
		costume: {
			colors: { shirt: '#c8a030', shirtShade: '#a08020', pants: '#3a4a6a', hair: '#e0c080', trim: '#305080' },
			style: { top: 'tee' }
		},
		look: g => g.say('ted.tedJohnsonBoredAndSuspicious'), //Ted Johnson, bored and suspicious. He walks around Ruská all day.
		interact: async g => {
			faceMarinel(g, 'ted');
			if (g.flag('knowsDolphine'))
				await g.say('ted', 'ted.notOneLucasArtsGame'); //Not one LucasArts game in Silver's flat. I knew it.
			else
				await g.dialog('ted');
		}
	},
	silver: {
		name: 'actors.silver',
		talkColor: '#d0d0e8',
		room: 'silverFlat',
		x: 181,
		y: 127,
		dir: 'S',
		sitting: true,
		costume: {
			colors: { shirt: '#5a5a5a', shirtShade: '#404040', pants: '#2a2a3a', hair: '#b8b8c0' },
			style: { top: 'sweater' }
		},
		look: g => g.say('silver.silverHeHasNoNew'), //Silver. He has no new games and knows nothing, he says.
		interact: async g => {
			faceMarinel(g, 'silver');
			if (g.flag('knowsDolphine'))
				await g.say('silver', 'silver.tedIsGoneGoodNow'); //Ted is gone? Good. Now I can play in peace.
			else
				await g.dialog('quarrel');
		}
	},
	dolphine: {
		name: 'actors.dolphine',
		talkColor: '#ffc0e0',
		room: 'dolphineHouse',
		x: 179,
		y: 158,
		visible: false
	},

	//Invex
	keeper: {
		name: 'actors.keeper',
		talkColor: '#ffd080',
		room: 'invexScore',
		x: 240,
		y: 164,
		dir: 'W',
		costume: {
			colors: { shirt: '#c02020', shirtShade: '#901818', pants: '#2a2a3a', hair: '#3a2a1a', trim: '#f0e060' },
			style: { top: 'tee' }
		},
		look: g => g.say('keeper.keeperOfScoreStandHe'), //The keeper of the Score stand. He knows everybody, and everybody knows him.
		interact: async g => {
			faceMarinel(g, 'keeper');
			await g.say('keeper', 'keeper.scoreMagazineForRealPlayers'); //Score, the magazine for real players! The new issue is out.
			await g.dialog('keeper');
		}
	},
	guide: {
		name: 'actors.guide',
		talkColor: '#c0c0ff',
		room: 'invexHistory',
		x: 40,
		y: 166,
		dir: 'E',
		costume: {
			colors: { shirt: '#4a4a6a', shirtShade: '#34344a', pants: '#2a2a2a', hair: '#8a8a8a', tie: '#6a3a3a' },
			style: { hair: 'receding', top: 'jacket', moustache: true }
		},
		look: g => g.say('guide.boredGuideHeRecitesDates'), //A bored guide. He recites dates.
		interact: async g => {
			faceMarinel(g, 'guide');
			await g.say('guide', g.random(['guide.nineteenSeventyOne', 'guide.nineteenEightyTwo', 'guide.pleaseDoNotTouchGlass'])); //Nineteen seventy-one. | Nineteen eighty-two. | Please do not touch the glass.
		}
	},
	diskSeller: {
		name: 'actors.diskSeller',
		talkColor: '#c0ffa0',
		room: 'invexVr',
		x: 280,
		y: 168,
		dir: 'W',
		costume: {
			colors: { shirt: '#3a8a3a', shirtShade: '#2a6a2a', pants: '#3a3a3a', hair: '#1a1a1a', inner: '#d8d8c8', trim: '#303030' },
			style: { build: 'large', top: 'open' }
		},
		look: g => g.say('diskSeller.manSellingFloppyDisksBusiness'), //A man selling floppy disks. Business is good.
		interact: buyDisks
	},
	saleswoman: {
		name: 'actors.saleswoman',
		talkColor: '#ffb0b0',
		room: 'invexSgi',
		x: 250,
		y: 168,
		dir: 'W',
		costume: {
			colors: { shirt: '#202026', shirtShade: '#101014', pants: '#16161a', hair: '#e0c070', inner: '#f0f0f0' },
			style: { build: 'woman', hair: 'long', top: 'jacket', skirt: true }
		},
		look: g => g.say('saleswoman.saleswomanSheHasNeverSold'), //A saleswoman. She has never sold one of these, by the look of her.
		interact: async g => {
			faceMarinel(g, 'saleswoman');
			if (g.flag('copiedRender')) {
				await g.say('saleswoman', 'saleswoman.sirAboutForms'); //Sir! About the forms...
				return;
			}

			await g.say('saleswoman', 'saleswoman.canIHelpYouSir'); //Can I help you, sir?
			await g.dialog('saleswoman');
		}
	},
	host: {
		name: 'actors.host',
		talkColor: '#ffe080',
		room: 'invexEscom',
		x: 173,
		y: 142,
		dir: 'S',
		costume: {
			colors: { shirt: '#e8e8e8', shirtShade: '#c0c0c0', pants: '#2a2a2a', hair: '#3a2a1a', tie: '#c02040' },
			style: { top: 'shirt' }
		},
		look: g => g.say('host.hostOfEscomPrizeDraw'), //The host of the ESCOM prize draw, with a microphone and a lot of patience.
		interact: async g => {
			if (g.flag('wonComputer'))
				await g.say('host', 'host.congratulationsAgainMrBezos'); //Congratulations again, Mr. Bezoš!
			else if (g.flag('drawStarted'))
				await g.say('host', 'host.mrBezosFirstPrize'); //Mr. Bezoš? The first prize is still waiting!
			else
				await g.say('host', ['host.nineHundredAndNinetyNine', 'host.drawStartsAtThousandthRules']); //Nine hundred and ninety-nine tickets. | The draw starts at the thousandth. Rules are rules.
		},
		useItem: {
			idCard: claimPrize
		}
	},

	//Ludwig, Kleinert and Haquel
	gang: {
		name: 'actors.gang',
		talkColor: '#e0a060',
		room: 'cejl',
		x: 180,
		y: 176,
		dir: 'W',
		work: g => g.flag('gassedGang') ? 'cries' : null,
		costume: {
			colors: { shirt: '#3a3a3a', shirtShade: '#2a2a2a', pants: '#2a2a4a', hair: '#1a1a1a', inner: '#8a2020', trim: '#e0e0e0' },
			style: { build: 'large', top: 'open', hair: 'tousled' },
			poses: brawlPoses
		},
		look: g => g.say(g.flag('gassedGang') ? 'gang.gangStillWeepingNobodyHas' : //The gang, still weeping. Nobody has ever been this sorry.
			'gang.gangTheyJustEyeMe'), //The gang. They just eye me now. Nothing left worth taking.
		interact: g => g.say('gang', g.flag('gassedGang') ? 'gang.sniff' : 'gang.niceNothing'), //Sniff. | Nice... nothing.
		useItem: {
			tearGas: gasGang
		}
	},
	//the rest of the gang, who lean at the lamp and leave the talking to their boss
	gangSmoker: {
		...gangFriend,
		x: 200,
		y: 167,
		work: g => g.flag('gassedGang') ? 'cries' : 'smokes',
		costume: smokerCostume
	},
	gangTosser: {
		...gangFriend,
		x: 216,
		y: 169,
		work: g => g.flag('gassedGang') ? 'cries' : 'tosses',
		costume: tosserCostume
	},
	sheriff: {
		name: 'actors.sheriff',
		talkColor: '#a0a0a0',
		room: 'cejl',
		x: 300,
		y: 176,
		dir: 'W',
		visible: false,
		costume: {
			colors: { shirt: '#101010', shirtShade: '#080808', pants: '#101010', hair: '#3a2a1a', inner: '#383838' },
			style: { top: 'jacket', moustache: true },
			poses: { windsUp: raisesTruncheon, punches: swingsTruncheon }
		}
	},
	ludwig: {
		name: 'actors.ludwig',
		talkColor: '#ffd0a0',
		room: 'ludwigHouse',
		x: 147,
		y: 142,
		dir: 'S',
		visible: false,
		costume: {
			colors: { shirt: '#a03060', shirtShade: '#802048', pants: '#a03060', hair: '#6a6a6a', belt: '#f0d0e0' },
			style: { top: 'robe', hair: 'receding' }
		},
		look: g => g.say('ludwig.martinLudwigPublisherOfExcalibur'), //Martin Ludwig, the publisher of Excalibur, in a bathrobe. He squints at me.
		interact: g => {
			faceMarinel(g, 'ludwig');
			return talkToLudwig(g);
		},
		useItem: {
			waterPistol: async g => {
				if (g.flag('threatenedLudwig')) {
					await g.say('ludwig', 'ludwig.putItAwayITold'); //Put it away! I told you everything!
					return;
				}

				await g.say('ludwig.talkOrElse'); //Talk. Or else.
				await threatenLudwig(g);
			},
			floppy: g => g.flag('threatenedLudwig') ? showDisk(g) : talkToLudwig(g)
		}
	},
	kleinert: {
		name: 'actors.kleinert',
		talkColor: '#c0e0ff',
		room: 'informatics',
		x: 266,
		y: 170,
		dir: 'W',
		costume: {
			colors: { shirt: '#4a6a4a', shirtShade: '#3a5a3a', pants: '#3a3a3a', hair: '#5a3a1a' },
			style: { top: 'sweater' },
			poses: { ...dyingPoses, stunned: poses.stunned }
		},
		look: g => g.say(g.flag('knowsKleinert') ? 'kleinert.janKleinertHeKnowsEveryones' : 'kleinert.manTalkingToTeacherTalking'), //Jan Kleinert. He knows everyone's secrets, says Ludwig. | A man talking to the teacher. Talking and talking.
		interact: talkToKleinert,
		useItem: {
			receipt: showReceipt
		}
	},
	urbanek: {
		name: 'actors.urbanek',
		talkColor: '#e0e0a0',
		room: 'informatics',
		x: 236,
		y: 170,
		dir: 'E',
		costume: {
			colors: { shirt: '#8a7a5a', shirtShade: '#6a5a4a', pants: '#4a4a4a', hair: '#d0d0d0', tie: '#5a2a2a' },
			style: { top: 'jacket', hair: 'receding', moustache: true }
		},
		look: g => g.say('urbanek.professorUrbanekStrictPascalMan'), //Professor Urbánek, a strict Pascal man. He hates GOTO the way others hate taxes.
		interact: async g => {
			if (g.flag('urbanekLecturing'))
				await g.say('urbanek', 'urbanek.andEveryGotoYoungMan'); //...and every GOTO, young man, is a little lie about where your program is going.
			else
				await g.say('urbanek', 'urbanek.oneMomentYoungManKleinert'); //One moment, young man. Kleinert is wrong about something.
		}
	},
	//the two who carry Kleinert out
	ambulanceMan: {
		room: 'informatics',
		dir: 'E',
		visible: false,
		costume: ambulanceCostume
	},
	ambulanceMate: {
		room: 'informatics',
		dir: 'E',
		visible: false,
		costume: ambulanceMateCostume
	},
	jarosova: {
		name: 'actors.jarosova',
		talkColor: '#ffc0a0',
		room: 'chemistry',
		x: 258,
		y: 146,
		dir: 'W',
		costume: {
			colors: { shirt: '#f0f0f0', shirtShade: '#c8c8c8', pants: '#5a3a5a', hair: '#8a4a2a', inner: '#8a5a8a' },
			style: { build: 'woman', hair: 'bun', top: 'coat' }
		},
		look: g => g.say('jarosova.professorJarosovaInLabCoat'), //Professor Jarošová, in a lab coat with a few burns.
		interact: sendAway,
		useItem: {
			default: sendAway
		}
	},
	houskova: {
		name: 'actors.houskova',
		talkColor: '#c0ffe0',
		room: 'physics',
		x: 258,
		y: 146,
		dir: 'W',
		costume: {
			colors: { shirt: '#3a6a8a', shirtShade: '#2a5a7a', pants: '#3a3a4a', hair: '#e0c070' },
			style: { build: 'woman', hair: 'bob', top: 'blouse', skirt: true }
		},
		look: lookAtHouskova,
		interact: talkToHouskova
	},
	haquel: {
		name: 'actors.haquel',
		talkColor: '#d0ffa0',
		room: 'square',
		x: 240,
		y: 170,
		dir: 'W',
		visible: false,
		costume: {
			colors: { shirt: '#8a6a3a', shirtShade: '#6a4a2a', pants: '#5a4a3a', hair: '#3a2a1a', inner: '#c8c0a0', trim: '#4a7a3a' },
			style: { top: 'open', hair: 'tousled' },
			poses: { climbs: poses.climbs, brushes: poses.brushes }
		},
		look: g => g.say('haquel.haquelPTickwaOut'), //Haquel P. Tickwa, out of the leaves at last. A few are still in his hair.
		interact: g => g.say('haquel', 'haquel.shadowOfBeastOffMinska') //Shadow of the Beast, off Minská. Go on. I'll keep the leaves warm, just in case.
	},

	//Brazil
	clerk: {
		name: 'actors.clerk',
		talkColor: '#c0c0ff',
		room: 'airport',
		x: 435,
		y: 151,
		dir: 'S',
		walkTo: { x: 467, y: 170, dir: 'N' },
		costume: {
			colors: { shirt: '#4a3a7a', shirtShade: '#3a2a6a', pants: '#2a2a4a', hair: '#c08040', tie: '#d0b050', trim: '#d0b050' },
			style: { top: 'uniform' }
		},
		look: g => g.say('clerk.clerkBehindCounterWithName'), //The clerk behind the counter, with a name tag.
		interact: buyTicket,
		useItem: {
			cash: buyTicket,
			fee: buyTicket,
			orderForm: buyTicket,
			wallet: g => g.say('clerk', 'clerk.thatWouldNotCoverEven') //That would not cover even the airport tax, sir.
		}
	},
	attendant: {
		name: 'actors.attendant',
		talkColor: '#ffc0e0',
		room: 'airport',
		x: 612,
		y: 143,
		dir: 'W',
		costume: {
			colors: { shirt: '#3a4a7a', shirtShade: '#2a3a6a', pants: '#3a4a7a', hair: '#1a1a1a', inner: '#f0f0f0', tie: '#e06080' },
			style: { build: 'woman', hair: 'bob', top: 'jacket', skirt: true }
		},
		look: g => g.say('attendant.attendantAtGateSheChecks'), //The attendant at the gate. She checks tickets with suspicion.
		interact: board,
		useItem: {
			brazilTicket: board,
			nyTicket: board
		}
	},
	pilot: {
		name: 'actors.pilot',
		talkColor: '#ffe0a0',
		room: 'brazilAirfield',
		x: 270,
		y: 168,
		dir: 'W',
		costume: {
			colors: { shirt: '#c8b890', shirtShade: '#a89870', pants: '#5a5a3a', hair: '#8a8a8a', trim: '#6a5a3a' },
			style: { top: 'uniform', hair: 'receding', moustache: true }
		},
		look: g => g.say('pilot.pilotHeHasLanded'), //The pilot. He has landed on these stones more times than he would like.
		interact: g => g.say('pilot', 'pilot.everyTimeStonesOneDay') //Every time, the stones. One day I'll land on the stones and they'll move.
	},
	vegSeller: {
		name: 'actors.vegSeller',
		talkColor: '#c0ff80',
		room: 'market',
		x: 105,
		y: 148,
		dir: 'S',
		walkTo: { x: 105, y: 166, dir: 'N' },
		costume: {
			colors: { shirt: '#e0e0c0', shirtShade: '#c0c0a0', pants: '#5a3a2a', hair: '#1a1a1a' },
			style: { build: 'large', top: 'shirt', moustache: true }
		},
		look: g => g.say('vegSeller.vegetableSellerBehindEmptyStall'), //The vegetable seller, behind an empty stall.
		interact: async g => {
			if (g.flag('knowsVillage')) {
				await g.say('vegSeller', 'vegSeller.villageIsUpRiver'); //The village is up the river, and the scientists live past it. Potatoes well spent.
				return;
			}

			await g.say('vegSeller', 'vegSeller.villageResearchStationIKnow'); //The village? The research station? I know the way. Five potatoes.
			await g.say('vegSeller.fivePotatoesForDirections'); //Five potatoes. For directions. In a country full of potatoes.
			await g.say('vegSeller', 'vegSeller.iHaveRunOutEverybody'); //I have run out. Everybody takes them from the street for free.
		},
		useItem: {
			potatoes: async g => {
				g.take('potatoes');
				await g.say('vegSeller', 'vegSeller.fiveGoodVillageIsUp'); //Five. Good. The village is up the river, and the research station is past it.
				g.setFlag('knowsVillage');
				await g.say('vegSeller.bothOnMyMapNow'); //Both on my map now.
			}
		}
	},
	villagers: {
		name: 'actors.villagers',
		talkColor: '#ffd080',
		room: 'village',
		x: 120,
		y: 172,
		dir: 'E',
		costume: {
			colors: { shirt: '#c06030', shirtShade: '#a04820', pants: '#6a4a2a', skin: '#a46840', skinShade: '#7c4c2c', hair: '#1a1a1a', trim: '#f0c060' },
			style: { top: 'tee' }
		},
		look: g => g.say('villagers.villagersTheyLookAtMe'), //The villagers. They look at me as if I were the wrong colour.
		interact: async g => {
			if (!g.flag('hutStarted')) {
				await g.say('villagers', 'villagers.fishWeWantFish'); //Fish. We want fish. From the river, not from the market.
				await g.say('villagers.thenGoToRiver'); //Then go to the river.
				await g.say('villagers', 'villagers.atRiverStandsMan'); //At the river stands a man with a gun.
			}
			else if (!g.flag('redFire'))
				await g.say('villagers', 'villagers.rareTreeIsNot'); //The rare tree is not for strangers. Only for a man whose fire burns red.
			else
				await g.say('villagers', 'villagers.redFireManWelcomeRed'); //The red fire man! Welcome, red fire man.
		},
		useItem: {
			fish: tradeFish
		}
	},
	chief: {
		name: 'actors.chief',
		talkColor: '#ffb080',
		room: 'chiefHouse',
		x: 196,
		y: 163,
		dir: 'S',
		costume: {
			colors: {
				shirt: '#e0a020', shirtShade: '#c08010', pants: '#6a4a2a', skin: '#a46840', skinShade: '#7c4c2c', hair: '#e0e0e0', inner: '#a46840',
				belt: '#8a2a1a'
			},
			style: { build: 'large', top: 'robe' },
			hat: chiefHat
		},
		look: g => g.say('chief.chiefHeHasSeenLot'), //The chief. He has seen a lot of strangers, and trusted few.
		interact: async g => {
			await g.say('chief', 'chief.myPeopleTrustOnlyMan'); //My people trust only a man whose fire burns red.
			if (g.flag('redFire'))
				await g.say('chief', 'chief.youAreThatManRare'); //You are that man. The rare tree is yours.
		}
	},
	botanist: {
		name: 'actors.botanist',
		talkColor: '#a0ffa0',
		room: 'station',
		x: 154,
		y: 168,
		dir: 'W',
		work: 'lens',
		walkTo: { x: 126, y: 174, dir: 'E' },
		costume: scientist('#4a8a4a'),
		look: g => g.say('botanist.botanistHeHasLeaf'), //The botanist. He has a leaf in every pocket.
		interact: g => g.say('botanist', 'botanist.rareWoodVillagersHave'), //The rare wood! The villagers have it. Its grain, its rings! I can talk of nothing else, and I don't.
		useItem: {
			ordinaryWood: showOrdinaryWood,
			rareWood: giveRareWood
		}
	},
	engineer: {
		name: 'actors.engineer',
		talkColor: '#ffa0a0',
		room: 'station',
		x: 186,
		y: 166,
		dir: 'W',
		work: 'hammer',
		walkTo: { x: 212, y: 172, dir: 'W' },
		costume: scientist('#8a4a4a'),
		look: g => g.say('engineer.weaponsEngineerBoredNobodyNeeds'), //The weapons engineer. Bored. Nobody needs weapons in botany.
		interact: g => g.say('engineer', g.flag('weaponDeal') ? 'engineer.bringRightWood' : 'engineer.iDesignWeaponsHere'), //Bring the right wood and I build you a weapon. Please. | I design weapons. Here. In botany. Do you know how often botany needs a weapon?
		useItem: {
			ordinaryWood: showOrdinaryWood,
			rareWood: giveRareWood
		}
	},
	professor: {
		name: 'actors.professor',
		talkColor: '#e0e0ff',
		room: 'station',
		x: 290,
		y: 168,
		dir: 'E',
		work: 'chalk',
		walkTo: { x: 262, y: 174, dir: 'E' },
		costume: scientist('#4a4a8a'),
		look: g => g.say('professor.professorHeDecidesEverythingAfter'), //The professor. He decides everything after long deliberation, and wrongly.
		interact: async g => {
			await g.say('professor', 'professor.questionLetMeDeliberate'); //A question? Let me deliberate on whether to answer.
			g.pose('ponders', 'professor');
			await g.wait(2200);
			g.pose(null, 'professor');
			await g.say('professor', 'professor.no'); //No.
		},
		useItem: {
			ordinaryWood: showOrdinaryWood,
			rareWood: giveRareWood
		}
	},
	fisherman: {
		name: 'actors.fisherman',
		talkColor: '#c0e0c0',
		room: 'river',
		x: 214,
		y: 162,
		dir: 'W',
		work: 'fishing',
		walkTo: { x: 244, y: 176, dir: 'W' },
		costume: {
			colors: { shirt: '#5a6a3a', shirtShade: '#4a5a2a', pants: '#4a5a2a', hair: '#1a1a1a' },
			style: { top: 'uniform', moustache: true },
			poses,
			hat: anglerGear
		},
		look: g => g.say('fisherman.fishermanWithRodAndSubmachine'), //A fisherman with a rod and a submachine gun. A terrorist on his day off, I'd say.
		interact: g => g.dialog('fisherman'),
		useItem: {
			coin: g => g.flag('fishermanDoubts') ? leaveForBeer(g) : g.say('fisherman', 'fisherman.forWhatIAmFishing') //For what? I am fishing.
		}
	},
	guard: {
		name: 'actors.guard',
		talkColor: '#e0c0a0',
		room: 'camp',
		x: 290,
		y: 172,
		dir: 'W',
		work: 'patrol',
		costume: {
			colors: { shirt: '#5a6a3a', shirtShade: '#4a5a2a', pants: '#4a5a2a', hair: '#2a1a0a' },
			style: { build: 'large', top: 'uniform' },
			poses,
			hat: guardGear
		},
		look: g => g.say('guard.guardAwakeUnfortunately'), //The guard. Awake, unfortunately.
		interact: g => g.say('guard', 'guard.moveAlongThisIsPrivate') //Move along. This is a private camp.
	},
	dundy: {
		name: 'actors.dundy',
		talkColor: '#ffe0c0',
		room: 'camp',
		x: 250,
		y: 156,
		dir: 'S',
		sitting: true,
		work: 'reading',
		walkTo: { x: 226, y: 166, dir: 'E' },
		costume: {
			colors: { shirt: '#e0d0a0', shirtShade: '#c0b080', pants: '#8a7a5a', hair: '#c0a060' },
			style: { top: 'shirt', rolled: true },
			poses
		},
		look: g => g.say('dundy.dundyTiedUpAndReading'), //Dundy, tied up and reading by a lamp. He doesn't look in a hurry.
		interact: talkToDundy,
		useItem: {
			launcher: takeApart,
			bayonet: cutFree
		}
	},

	//Shadow of the Beast
	shadow: {
		name: 'actors.shadow',
		talkColor: '#a0e0f0',
		room: 'houses',
		x: 93,
		y: 181,
		dir: 'S',
		work: 'preening',
		costume: {
			colors: { shirt: '#7ab0c0', shirtShade: '#5a90a0', pants: '#2a2a3a', hair: '#e0e0e0' },
			style: { top: 'sweater' },
			poses,
			hat: featherJacket
		},
		look: g => g.say('shadow.shadowOfBeastInFeathered'), //Shadow of the Beast, in a feathered jacket of metal fans, after the game. Every feather rattles.
		interact: async g => {
			if (g.flag('shadowBack')) {
				await g.dialog('shadow');
				return;
			}

			await g.narrate('shadow.shadowLooksStraightThroughMarinel'); //Shadow looks straight through Marinel.
			await g.say('shadow.heIgnoresMeCompletely'); //He ignores me. Completely. It's almost an art.
		},
		useItem: {
			mask: g => g.flag('letIn') ? g.say('shadow', 'shadow.niceTryRealDolphineNever') : wearMask(g) //Nice try. The real Dolphine never touches my computer.
		}
	},
	shopAssistant: {
		name: 'actors.shopAssistant',
		talkColor: '#ffe0a0',
		room: 'shop',
		//behind the counter
		x: 104,
		y: 149,
		dir: 'S',
		//by the till, so that Marinel does not stand in front of her
		walkTo: { x: 136, y: 163, dir: 'W' },
		work: 'labelling',
		costume: {
			colors: { shirt: '#d05050', shirtShade: '#b03838', pants: '#3a3a4a', hair: '#e0b060' },
			style: { build: 'woman', hair: 'bun', top: 'blouse' },
			poses,
			hat: shopGear
		},
		look: g => g.say('shopAssistant.shopAssistantSheSellsEverything'), //The shop assistant. She sells everything, and approves of nothing.
		interact: async g => {
			faceMarinel(g, 'shopAssistant');
			await g.say('shopAssistant', 'shopAssistant.nextPlease'); //Next, please!
			await g.dialog('shopAssistant');
		},
		useItem: {
			cash: buyMask
		}
	},
	oldLady: {
		name: 'actors.oldLady',
		talkColor: '#ffc0e0',
		room: 'charvatska',
		x: 111,
		y: 157,
		dir: 'S',
		visible: false,
		costume: {
			colors: { shirt: '#8a6a9a', shirtShade: '#6a4a7a', pants: '#4a3a4a', hair: '#e8e8e8' },
			style: { build: 'woman', hair: 'bun', top: 'blouse', skirt: true },
			poses,
			hat: grannyGear
		}
	},

	//the Pirate; the pawnbroker and the newsagent only talk through their windows
	pawnbroker: {
		name: 'actors.pawnbroker',
		talkColor: '#d0c080',
		room: 'street',
		x: 457,
		y: 165,
		visible: false
	},
	newsagent: {
		name: 'actors.newsagent',
		talkColor: '#c0d0a0',
		room: 'street',
		x: 512,
		y: 166,
		visible: false
	},
	//until the arrest his hood is up and his face stays in its shadow, so that he is first seen at the arrest, as in the prologue
	hoodedPirate: {
		name: 'actors.hoodedPirate',
		talkColor: '#ff8080',
		room: 'houses',
		x: 246,
		y: 170,
		dir: 'W',
		visible: false,
		costume: {
			//the hood, the shadow it casts on his face and the glint of his sunglasses
			colors: {
				shirt: '#8a6a4a', shirtShade: '#6a4a2a', pants: '#3a3a4a', hair: '#7a5a3a',
				skin: '#1c1c24', skinShade: '#16161c', eyes: '#7a7a88', whites: '#2c2c38', mouth: '#1c1c24'
			},
			style: { top: 'sweater' }
		},
		look: g => g.say('hoodedPirate.pirateAtLastCardigan'), //The Pirate, at last. A cardigan with the hood up, and sunglasses. In October.
		interact: async g => {
			await g.say('hoodedPirate', 'hoodedPirate.whoAreYouGetAway'); //Who are you? Get away from my door.
			await g.say('hoodedPirate.iNeedToLookOfficial'); //I need to look official.
		},
		useItem: {
			badge: g => bluff(g, 'badge'),
			softwareBadge: g => bluff(g, 'softwareBadge')
		}
	},
	pirate: {
		name: 'actors.pirate',
		talkColor: '#ff8080',
		room: 'houses',
		x: 246,
		y: 170,
		dir: 'W',
		visible: false,
		costume: {
			colors: { shirt: '#8a6a4a', shirtShade: '#6a4a2a', pants: '#3a3a4a', hair: '#4a3020' },
			style: { top: 'sweater', hair: 'tousled' },
			poses
		},
		look: g => g.say('pirate.pirateOrdinaryYoungMan'), //The Pirate. An ordinary young man in a cardigan.
		interact: g => g.dialog('pirate')
	},
	officer: officer('#5a6a4a', '#8a6a3a', {
		work: 'counting',
		look: g => g.say('officer.softwarePoliceOfficerInPlain') //A Software Police officer in plain clothes. Very plain.
	}),
	officer2: officer('#6a4a5a', '#2a2a2a', {
		work: 'leafing',
		look: g => g.say(g.flag('arrested') ?
			'officer2.otherOfficerHeReadsRecords' : //The other officer. He reads the records like a novel.
			'officer2.otherOfficerHeIsStill') //The other officer. He is still looking at my badge.
	}),

	//Act 2: Prague
	olda: {
		name: 'actors.olda',
		talkColor: '#e0c0ff',
		room: 'oldaOffice',
		x: 150,
		y: 121,
		dir: 'N',
		sitting: true,
		visible: false,
		costume: {
			colors: { shirt: '#4a4a5a', shirtShade: '#34343e', pants: '#3a3a44', hair: '#4a3a2a', tie: '#a03040' },
			style: { top: 'jacket' },
			poses: { surrenders: poses.surrenders }
		},
		look: g => g.say(g.flag('oldaCaught') ?
			'olda.mrOldaHoldingOut' : //Mr. Olda, holding out his wrists. A publisher, caught red-handed with a pirated game.
			'olda.mrOldaBusinessmanByDay'), //Mr. Olda. A businessman by day. After six, a man with a shotgun on the screen and no ears.
		interact: advise,
		useItem: {
			reviewCopy: openBriefcase,
			priceList: openBriefcase
		}
	},
	irena: {
		name: 'actors.irena',
		talkColor: '#ffb0e0',
		room: 'irenaRoom',
		x: 204,
		y: 122,
		dir: 'E',
		sitting: true,
		work: 'typing',
		walkTo: { x: 177, y: 125, dir: 'E' },
		costume: irenaCostume,
		look: g => g.say('irena.irenaYoungestOfScoreShe'), //Irena, the youngest of Score. She rates the whole world by its puzzles.
		interact: async g => {
			faceMarinel(g, 'irena');
			await g.dialog('irena');
		}
	},
	barman: {
		name: 'actors.barman',
		talkColor: '#c0e0a0',
		room: 'bar',
		x: 91,
		y: 136,
		dir: 'S',
		walkTo: { x: 121, y: 155, dir: 'W' },
		costume: {
			colors: { shirt: '#e8e8e8', shirtShade: '#c8c8c8', pants: '#2a2a2a', hair: '#2a2a2a', tie: '#202020' },
			style: { top: 'shirt', rolled: true, moustache: true }
		},
		look: g => g.say('barman.barmanHeHasBeenPolishing'), //The barman. He has been polishing the same glass since I came in.
		interact: g => g.dialog('barman'),
		useItem: {
			cheque: g => payBill(g),
			wallet: g => g.say('barman.walletStaysInMyPocket') //The wallet stays in my pocket. It's on a tab.
		}
	},
	peterLee: {
		name: 'actors.peterLee',
		talkColor: '#ffe060',
		room: 'bar',
		x: 168,
		y: 148,
		dir: 'E',
		sitting: true,
		walkTo: { x: 209, y: 148, dir: 'W' },
		costume: {
			colors: { shirt: '#e8c020', shirtShade: '#c8a010', pants: '#e8c020', hair: '#1a1a1a', shoes: '#1a1a1a', belt: '#1a1a1a' },
			style: { top: 'robe' },
			poses: poses.signing
		},
		look: g => g.say(g.flag('peterLeeAsleep') ? 'peterLee.peterLeeAsleepOnBar' //Peter Lee, asleep on the bar in the crane stance.
			: drunk(g) ? 'peterLee.peterLeeConsiderablyLessStraight' : 'peterLee.peterLeeKungFuMaster'), //Peter Lee, considerably less straight than before. | Peter Lee, the kung fu master of Score. He sits very straight.
		interact: async g => {
			if (g.flag('peterLeeAsleep')) {
				await g.say('peterLee', 'peterLee.zzzHaiZzz'); //Zzz... hai... zzz...
				return;
			}

			faceMarinel(g, 'peterLee');
			if (drunk(g)) {
				await g.dialog('peterLee');
				return;
			}

			await g.say('peterLee', peterLeeLines[Math.min(g.flag('drinks') || 0, drinks.length - 1)]);
			g.face('E', 'peterLee');
		}
	},
	//the guests of the bar have no names, so they can't be talked to: two regulars at one table and a third on his own
	barRegular: {
		room: 'bar',
		x: 275,
		y: 129,
		dir: 'E',
		sitting: true,
		costume: {
			colors: { shirt: '#5a6a4a', shirtShade: '#445238', pants: '#3a3a42', hair: '#8a8a8a' },
			style: { build: 'large', top: 'sweater', hair: 'receding' }
		}
	},
	barFriend: {
		room: 'bar',
		x: 343,
		y: 126,
		dir: 'W',
		sitting: true,
		costume: {
			colors: { shirt: '#7a4a2a', shirtShade: '#5e3820', pants: '#2a2a3a', hair: '#3a2a1a', inner: '#c8c0a0' },
			style: { top: 'jacket', moustache: true }
		}
	},
	barLoner: {
		room: 'bar',
		x: 422,
		y: 118,
		dir: 'S',
		sitting: true,
		costume: {
			colors: { shirt: '#3a4a6a', shirtShade: '#2c3a54', pants: '#2a2a2a', hair: '#c8b070' },
			style: { top: 'shirt', rolled: true }
		}
	},
	receptionist: {
		name: 'actors.receptionist',
		talkColor: '#ffc0a0',
		room: 'orion',
		x: 160,
		y: 172,
		dir: 'S',
		costume: {
			colors: { shirt: '#f0f0f8', shirtShade: '#d0d0dc', pants: '#28305c', shoes: '#1c2244', hair: '#e0c060', legs: '#d0a080' },
			style: { build: 'woman', hair: 'bun', top: 'blouse', skirt: true, arms: false },
			hat: officeGear
		},
		look: g => g.say('receptionist.womanAtDoorHerJob'), //The woman at the door. Her job is to make sure nobody sees anything.
		interact: async g => {
			faceMarinel(g, 'receptionist');
			await g.dialog('receptionist');
		}
	},
	penguin: {
		name: 'actors.penguin',
		talkColor: '#b0e0ff',
		room: 'penguinInside',
		x: 186,
		y: 148,
		dir: 'E',
		sitting: true,
		costume: penguinCostume,
		look: g => g.say('penguin.penguinHeKnowsReleaseDate'), //Penguin. He knows the release date of every simulator ever made, and dresses like his house.
		interact: async g => {
			faceMarinel(g, 'penguin');
			if (g.flag('penguinDone')) {
				await g.say('penguin', 'penguin.stillUnopenedICheckEvery'); //Still unopened. I check every hour.
				return;
			}

			await g.dialog('penguin');
		},
		useItem: {
			strikeCaptainBox: g => g.say('penguin', 'penguin.strikeCaptainIHave'), //Strike Captain. I have it. Twice. Once to play, once to keep.
			sequelBox: showSequel
		}
	},
	bob: {
		name: 'actors.bob',
		talkColor: '#e0d0a0',
		room: 'bobInside',
		x: 106,
		y: 120,
		dir: 'N',
		sitting: true,
		costume: {
			colors: { shirt: '#a03030', shirtShade: '#802020', pants: '#3a4a6a', hair: '#8a6a3a', beard: '#8a6a3a' },
			style: { build: 'large', hair: 'long', top: 'sweater' },
			hat: hermitGear
		},
		look: g => g.say('bob.bobHermitSimmerHeSaves'), //Bob, a hermit simmer. He saves every watt for the computer.
		interact: async g => {
			faceMarinel(g, 'bob');
			if (g.flag('bobDone')) {
				await g.say('bob', 'bob.elitePilotBobHasRing'); //Elite pilot Bob. Has a ring to it.
				return;
			}

			await g.dialog('bob');
		},
		useItem: {
			invitation: giveInvitation
		}
	},
	pizzaSeller: {
		name: 'actors.pizzaSeller',
		talkColor: '#ffd080',
		room: 'pizzaWindow',
		x: 172,
		y: 148,
		dir: 'S',
		work: 'baking',
		walkTo: { x: 160, y: 172, dir: 'N' },
		costume: {
			colors: { shirt: '#a8b8c8', shirtShade: '#8c9cac', pants: '#3a3a3a', hair: '#2a1a10' },
			style: { build: 'large', top: 'shirt', rolled: true, moustache: true },
			poses,
			hat: bakerGear
		},
		look: g => g.say('pizzaSeller.pizzaSellerHeHasSeen'), //The pizza seller. He has seen everything through that window, and liked none of it.
		interact: orderPizza,
		useItem: {
			wallet: orderPizza
		}
	},
	visionClerk: {
		name: 'actors.visionClerk',
		talkColor: '#c0d0ff',
		room: 'vision',
		x: 302,
		y: 146,
		dir: 'W',
		walkTo: { x: 270, y: 172, dir: 'E' },
		work: 'polishing',
		costume: {
			colors: { shirt: '#24407c', shirtShade: '#183060', pants: '#24407c', shoes: '#181818', hair: '#2c2018', tie: '#a02828' },
			style: { top: 'jacket' },
			poses
		},
		look: g => g.say('visionClerk.salesmanOfVisionHeDusts'), //The salesman of Vision. He dusts the boxes more often than he sells them.
		interact: async g => {
			await g.say('visionClerk', 'visionClerk.originalsOnlySirWithBox'); //Originals only, sir. With a box, a manual and a clear conscience.
			await g.say('visionClerk.andPriceOfUsedCar'); //And the price of a used car.
		}
	},
	videoClerk: {
		name: 'actors.videoClerk',
		talkColor: '#c0ffc0',
		room: 'videoBoss',
		x: 298,
		y: 127,
		dir: 'W',
		walkTo: { x: 270, y: 142, dir: 'E' },
		work: 'rewinding',
		costume: {
			colors: { shirt: '#1a1a1a', shirtShade: '#0a0a0a', pants: '#1a1a1a', shoes: '#0a0a0a', hair: '#e8b080', beard: '#b8b4ac' },
			style: { build: 'large', hair: 'bald', top: 'tee' },
			poses,
			hat: metalGear
		},
		look: g => g.say('videoClerk.clerkOfVideoBossShaved'), //The clerk of Video-Boss. A shaved head, a long beard and black from head to toe. He looks like he fronts a band.
		interact: g => g.say('videoClerk', 'videoClerk.sciFiCyberpunkHorrorAction') //Sci-fi, cyberpunk, horror, action. Pick a shelf.
	},
	fuk: {
		name: 'actors.fuk',
		talkColor: '#a0ffa0',
		room: 'fukInside',
		x: 180,
		y: 167,
		dir: 'N',
		work: 'noting',
		costume: {
			colors: { shirt: '#22222a', shirtShade: '#16161c', pants: '#3a3a4a', hair: '#9a9a9a', shoes: '#8a4a3a' },
			style: { top: 'sweater' },
			poses,
			hat: fukGear
		},
		look: g => g.say('fuk.fukFilmBuffAndZx'), //Fuk. A film buff and a ZX Spectrum veteran. He looks at me like a film he has already seen.
		interact: async g => {
			faceMarinel(g, 'fuk');
			if (g.flag('fukDone')) {
				await g.say('fuk', 'fuk.fourPointsImStillGlowing'); //Four points. I'm still glowing. Like a cathode ray tube.
				return;
			}

			await g.dialog('fuk');
		},
		useItem: {
			film: giveFilm,
			cassette: giveCassette,
			deadReceiver: rebuildReceiver
		}
	},

	//Kennedy in New York
	customsOfficer: {
		name: 'actors.customsOfficer',
		talkColor: '#a0c0ff',
		room: 'nyAirport',
		x: 212,
		y: 148,
		dir: 'W',
		work: 'printout',
		costume: {
			colors: { shirt: '#c8d0e0', shirtShade: '#a8b0c0', pants: '#2a3a5a', hair: '#3a2a1a', tie: '#2a3a5a', trim: '#2a3a5a' },
			style: { top: 'uniform' },
			poses,
			hat: customsGear
		},
		look: g => g.say('customsOfficer.customsOfficerHeHasSeen'), //A customs officer. He has seen everything come through here, and believed none of it.
		interact: arrest
	},
	policeman: {
		name: 'actors.policeman',
		talkColor: '#80a0ff',
		room: 'nyAirport',
		x: 248,
		y: 146,
		dir: 'W',
		work: 'radio',
		costume: {
			colors: { shirt: '#2a3a6a', shirtShade: '#1a2a5a', pants: '#1a2a4a', hair: '#1a1a1a', tie: '#101830', belt: '#101010' },
			style: { build: 'large', top: 'uniform' },
			poses,
			hat: copGear
		},
		look: g => g.say('policeman.twoNewYorkPolicemenWaiting'), //Two New York policemen, waiting for somebody. I hope it's somebody else.
		interact: arrest
	},
	policeman2: {
		name: 'actors.policeman2',
		talkColor: '#80a0ff',
		room: 'nyAirport',
		x: 280,
		y: 144,
		dir: 'W',
		work: 'leaning',
		costume: {
			colors: { shirt: '#2a3a6a', shirtShade: '#1a2a5a', pants: '#1a2a4a', hair: '#8a5a2a', tie: '#101830', belt: '#101010' },
			style: { top: 'uniform', moustache: true },
			poses,
			hat: copGear
		},
		look: g => g.say('policeman2.twoNewYorkPolicemenWaiting'), //Two New York policemen, waiting for somebody. I hope it's somebody else.
		interact: arrest
	},
	taxiDriver: {
		name: 'actors.taxiDriver',
		talkColor: '#ffe080',
		room: 'nyStreet',
		x: 190,
		y: 161,
		dir: 'W',
		costume: {
			colors: { shirt: '#5a6a3a', shirtShade: '#4a5a2a', pants: '#3a3a3a', hair: '#2a2a2a', inner: '#e0d8c0', trim: '#e0d8c0' },
			style: { build: 'large', top: 'open', moustache: true }
		},
		look: g => g.say('taxiDriver.taxiDriverHeChewsToothpick'), //The taxi driver. He chews a toothpick and has an opinion about everything.
		interact: async g => {
			faceMarinel(g, 'taxiDriver');
			await g.dialog('taxi');
		}
	},
	kennedy: {
		name: 'actors.kennedy',
		talkColor: '#ffd0a0',
		room: 'kennedyHall',
		x: 257,
		y: 133,
		dir: 'W',
		costume: {
			colors: { shirt: '#f0f0f0', shirtShade: '#c8c8c8', pants: '#e8e8e0', hair: '#c8a040', inner: '#c0d8f0', tie: '#d06080' },
			style: { top: 'jacket' },
			poses
		},
		look: g => g.say('kennedy.kennedyScoreFreelancerWhoGot'), //Kennedy. A Score freelancer who got rich in New York, nobody knows how. In a white suit, at home.
		interact: async g => {
			faceMarinel(g, 'kennedy');
			if (g.flag('kennedyDone')) {
				await g.say('kennedy', 'kennedy.uvulaAndCptVladaGive'); //Uvula and Cpt. Vlada. Give them my regards. Actually, don't.
				return;
			}

			await g.dialog('kennedy');
		}
	},

	//Uvula and Cpt. Vlada; Uvula is painted in his cave and the broker speaks from behind the counters, so both are never seen as figures
	uvula: {
		name: 'actors.uvula',
		talkColor: '#ffd040',
		room: 'uvulaCave',
		x: 160,
		y: 160,
		visible: false,
		costume: {
			colors: { shirt: '#3a3a3a', shirtShade: '#2a2a2a', pants: '#2a2a2a', hair: '#5a4a3a' }
		}
	},
	broker: {
		name: 'actors.broker',
		talkColor: '#c0e0ff',
		room: 'exchange',
		x: 160,
		y: 160,
		visible: false,
		costume: {
			colors: { shirt: '#3a3a4a', shirtShade: '#2a2a3a', pants: '#2a2a3a', hair: '#3a2a1a' }
		}
	},
	vlada: {
		name: 'actors.vlada',
		talkColor: '#c8e080',
		room: 'vladaHall',
		x: 140,
		y: 124,
		dir: 'E',
		costume: {
			colors: { shirt: '#5a6a3a', shirtShade: '#4a5a2a', pants: '#4a5a2a', shoes: '#1a1a1a', hair: '#8a8a8a', trim: '#c8a040' },
			style: { top: 'uniform', hair: 'receding' },
			poses: poses.tasting
		},
		look: g => g.say('vlada.cptVladaExArmyCrew'), //Cpt. Vlada. Ex-army, crew cut, and a section of Score run like a barracks.
		interact: g => {
			faceMarinel(g, 'vlada');
			return serve(g);
		},
		useItem: {
			pizza: serve,
			filledCan: serve,
			pepsi: serve,
			colaCan: serve
		}
	},
	nerd: {
		name: 'actors.nerd',
		talkColor: '#e0c0ff',
		room: 'basketballCourt',
		x: 260,
		y: 161,
		dir: 'S',
		walkTo: { x: 236, y: 174, dir: 'E' },
		costume: {
			colors: { shirt: '#e0e0a0', shirtShade: '#c0c080', pants: '#5a4a3a', hair: '#2a1a10', belt: '#2a1a10' },
			style: { top: 'shirt' },
			poses: { topples: poses.topples, stuck: poses.stuck }
		},
		look: g => g.say('nerd.nerdInThickGlassesGuarding'), //A nerd in thick glasses, guarding the ice box like a treasury.
		interact: takePepsi
	},

	//Ice and Andrew; the electrician is painted on the close-up of Andrew's door and only speaks from there
	ice: {
		name: 'actors.ice',
		talkColor: '#c0f0ff',
		room: 'iceBlock',
		x: 160,
		y: 173,
		dir: 'S',
		visible: false,
		costume: {
			colors: { shirt: '#f0f0f8', shirtShade: '#c8c8d8', pants: '#2a2a3a', shoes: '#1a1a1a', hair: '#d8d8e0', trim: '#60b0e0' },
			style: { top: 'tee' }
		},
	},
	andrew: {
		name: 'actors.andrew',
		talkColor: '#b0ffb0',
		room: 'andrewFlat',
		x: 219,
		y: 164,
		dir: 'W',
		visible: false,
		costume: {
			colors: { shirt: '#3a3a3a', shirtShade: '#2a2a2a', pants: '#4a4a6a', skin: '#f0e0d8', skinShade: '#d8c8c0', hair: '#4a3a2a', trim: '#b0ffb0' },
			style: { top: 'tee', hair: 'tousled' },
			poses
		},
		look: g => g.say('andrew.andrewDeputyEditorInChief'), //Andrew, the deputy editor-in-chief. Pale as a screen, and about as easy to switch off.
		interact: async g => {
			if (g.flag('andrewDone')) {
				await g.say('andrew.heCantHearMeLevel'); //He can't hear me. Level nine.
				return;
			}

			faceMarinel(g, 'andrew');
			await g.dialog('andrew');
		}
	},
	electrician: {
		name: 'actors.electrician',
		talkColor: '#ffe0a0',
		room: 'andrewDoor',
		x: 256,
		y: 70,
		visible: false,
		costume: {
			colors: { shirt: '#3a5a9a', shirtShade: '#2a4a7a', pants: '#2a4a7a', hair: '#5a4a3a' }
		}
	},

	//Radio, who speaks only on air
	radio: {
		name: 'actors.radio',
		talkColor: '#ffb0e0',
		room: 'house',
		x: 46,
		y: 149,
		visible: false
	}
};

//a Software Police officer in plain clothes: show him the advert, then give him the money for a game
function officer(shirt, hair, definition) {
	return {
		name: 'actors.officer',
		talkColor: '#a0c0ff',
		room: 'houses',
		x: 330,
		y: 176,
		dir: 'W',
		visible: false,
		workRoom: 'pirateLair',
		costume: {
			colors: { shirt, shirtShade: shirt, pants: '#3a3a3a', hair },
			style: { top: 'jacket' },
			poses
		},
		interact: g => briefOfficer(g),
		useItem: {
			newspaper: g => briefOfficer(g, 'newspaper'),
			wallet: g => briefOfficer(g, 'wallet')
		},
		...definition
	};
}

function scientist(shirt) {
	return {
		colors: { shirt: '#f0f0f0', shirtShade: '#c8c8c8', pants: shirt, hair: '#8a8a8a', inner: shirt },
		style: { top: 'coat', hair: 'receding' },
		poses
	};
}
