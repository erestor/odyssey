import { ellipse, polygon, rect, track } from '../engine/paint.js';
import { readAdvert } from './pirate.js';

//reading Napoleon's letter puts his house on the map of Brno
export async function readLetter(g) {
	g.sound('paper');
	await g.say([
		'items.toMacrosporeNewYork', //"To Macrospore, New York. I have escaped. I know where your games go. Come to Brno. Napoleon, formerly of Excalibur."
		'items.hisAddressIsOnBack' //His address is on the back. Brno. Wherever that is.
	]);
	g.setFlag('readLetter');
}

//icons are painted at 24x16 logical pixels; replace the painter with a path such as 'items/letter.png' once art exists
export default {
	letter: {
		name: 'items.letter',
		icon: context => {
			polygon(context, [3, 4, 19, 2, 21, 13, 5, 14], '#e8e0c8', '#b8b098', 0.3);
			rect(context, 7, 6, 9, 1, '#5a5a8a');
			rect(context, 7, 8, 11, 1, '#5a5a8a');
			rect(context, 7, 10, 6, 1, '#5a5a8a');
		},
		look: readLetter
	},
	priceList: {
		name: 'items.priceList',
		icon: context => {
			rect(context, 4, 3, 16, 11, '#e8e0c8');
			rect(context, 4, 13, 16, 1, '#a89c80');
			track(context, [[4, 3], [12, 9], [19, 3]], '#a89c80', 1);
			ellipse(context, 12, 9, 2, 2, '#c02828');
			rect(context, 11, 8, 1, 1, '#f07060');
		},
		look: g => g.say('items.newPriceListForMr') //The new price list, for Mr. Olda's eyes only. Sealed.
	},
	reviewCopy: {
		name: 'items.reviewCopy',
		icon: context => {
			rect(context, 6, 1, 12, 14, '#14101c');
			rect(context, 18, 2, 2, 13, '#4a4458');
			rect(context, 7, 2, 10, 3, '#c02828');
			ellipse(context, 12, 9, 3, 3, '#5a4a8a');
			rect(context, 11, 8, 2, 2, '#e0c0ff');
			rect(context, 6, 13, 12, 1, '#c8a848');
		},
		look: g => g.say('items.darkForceFinishedReviewCopy') //Dark Force, finished. A review copy, sealed.
	},
	wallet: {
		name: 'items.wallet',
		icon: context => {
			rect(context, 5, 4, 14, 10, '#4a2a1a');
			rect(context, 5, 4, 14, 2, '#6a4028');
			rect(context, 15, 8, 4, 3, '#2a1a10');
		},
		look: g => g.say('items.asForExpensesBringReceipts') //As for expenses, bring receipts, he said.
	},
	paper: {
		name: 'items.paper',
		icon: context => polygon(context, [5, 2, 18, 2, 18, 15, 5, 15], '#f0e8d0', '#c8c0a8', 0.2),
		look: g => g.say('items.sheetOfEmperorsWritingPaper') //A sheet of the Emperor's writing paper. There is plenty more.
	},
	wax: {
		name: 'items.wax',
		icon: context => {
			ellipse(context, 12, 9, 6, 4, '#c02828');
			ellipse(context, 11, 8, 3, 2, '#e04848');
		},
		look: g => g.say('items.blobOfRedSealingWax'), //A blob of red sealing wax from the Emperor's candles.
		combine: {
			forgedLetter: async g => {
				g.sound('stamp');
				g.take('wax');
				g.take('forgedLetter');
				g.give('sealedLetter');
				await g.say('items.iSealLetterAndStamp'); //I seal the letter and stamp the wax with a button of my coat. Very aristocratic.
			}
		}
	},
	forgedLetter: {
		name: 'items.forgedLetter',
		icon: context => {
			polygon(context, [3, 4, 19, 2, 21, 13, 5, 14], '#f0e8d0', '#c8c0a8', 0.2);
			rect(context, 7, 6, 10, 1, '#4a3a6a');
			rect(context, 7, 9, 8, 1, '#4a3a6a');
		},
		look: g => g.say('items.letterInLadysHand') //A letter in the lady's hand. It is still open.
	},
	sealedLetter: {
		name: 'items.sealedLetter',
		icon: context => {
			polygon(context, [3, 4, 19, 2, 21, 13, 5, 14], '#f0e8d0', '#c8c0a8', 0.2);
			ellipse(context, 12, 9, 3, 3, '#c02828');
		},
		look: g => g.say('items.sealedLetterInLadysHand') //A sealed letter in the lady's hand, for the colonel.
	},

	//Dolphine and Invex
	floppy: {
		name: 'items.floppy',
		icon: paintDisk('#3a3a3a'),
		look: g => g.say('items.previousAgentsFloppyDiskAlmost') //The previous agent's floppy disk. Almost full of his files. Holiday reports, mostly.
	},
	floppies: {
		name: 'items.floppies',
		icon: context => {
			rect(context, 4, 3, 16, 12, '#2050a0');
			rect(context, 6, 1, 14, 12, '#3060c0');
			rect(context, 10, 1, 6, 4, '#c8c8d0');
		},
		look: g => g.say('items.boxOfTenEmptyFloppy') //A box of ten empty floppy disks, formatted. On expenses.
	},
	ticket: {
		name: 'items.ticket',
		icon: context => {
			rect(context, 4, 4, 16, 9, '#e8e0c8');
			rect(context, 6, 6, 10, 1, '#5a5a8a');
			rect(context, 6, 9, 8, 1, '#5a5a8a');
		},
		look: g => g.say('items.surveyTicketForEscomPrize') //A survey ticket for the ESCOM prize draw, filled in.
	},
	idCard: {
		name: 'items.idCard',
		icon: context => {
			rect(context, 3, 3, 18, 11, '#c8d8e8');
			rect(context, 5, 5, 6, 7, '#8a7a6a');
			rect(context, 13, 6, 6, 1, '#3a3a5a');
			rect(context, 13, 9, 5, 1, '#3a3a5a');
		},
		look: g => g.say('items.jiriBezosPhotoLooksNothing') //Jiří Bezoš. The photo looks nothing like me. He is twice my size.
	},
	deed: {
		name: 'items.deed',
		icon: context => {
			polygon(context, [5, 2, 18, 2, 18, 15, 5, 15], '#f0e8d0', '#c8c0a8', 0.2);
			ellipse(context, 14, 12, 2, 2, '#c02828');
		},
		look: g => g.say('items.deedOfGiftForComputer') //A deed of gift for a computer, the first prize from ESCOM. It will be delivered.
	},
	renderDisk: {
		name: 'items.renderDisk',
		icon: paintDisk('#3060c0'),
		look: g => g.say('items.copyOfRenderMostBeautiful') //A copy of the render. The most beautiful woman at Invex, on a floppy disk.
	},

	//Ludwig, Kleinert and Haquel
	waterPistol: {
		name: 'items.waterPistol',
		icon: context => {
			rect(context, 4, 5, 14, 5, '#40a040');
			rect(context, 6, 10, 4, 5, '#40a040');
			rect(context, 18, 6, 3, 2, '#2a7a2a');
		},
		look: g => g.say('items.greenWaterPistolInBad') //A green water pistol. In bad light, to a short-sighted man, it might pass.
	},
	receipt: {
		name: 'items.receipt',
		icon: context => {
			rect(context, 7, 2, 10, 13, '#f0f0e8');
			rect(context, 9, 5, 6, 1, '#5a5a8a');
			rect(context, 9, 8, 5, 1, '#5a5a8a');
			rect(context, 9, 11, 6, 1, '#c02828');
		},
		look: g => g.say('items.excaliburSubscriptionReceiptPaid') //An Excalibur subscription receipt. "Paid in full, ten years in advance." Signed, Martin Ludwig.
	},
	chipCard: {
		name: 'items.chipCard',
		icon: context => {
			rect(context, 3, 4, 18, 10, '#d0c040');
			rect(context, 6, 7, 4, 3, '#a08020');
		},
		look: g => g.say('items.kleinertsChipCardItMust') //Kleinert's chip card. It must open something.
	},
	leaf: {
		name: 'items.leaf',
		icon: context => {
			ellipse(context, 12, 8, 7, 4, '#a87030');
			rect(context, 5, 8, 14, 1, '#6a4020');
		},
		look: g => g.say('items.brownLeafFromPark') //A brown leaf from the park on Slovanské náměstí.
	},
	brazilTicket: {
		name: 'items.brazilTicket',
		icon: context => {
			rect(context, 3, 4, 18, 9, '#e0e8f0');
			rect(context, 3, 4, 5, 9, '#40a060');
			rect(context, 10, 7, 8, 1, '#3a3a5a');
		},
		look: g => g.say('items.planeTicketToBrazilPaid') //A plane ticket to Brazil, paid by a pile of leaves.
	},
	cash: {
		name: 'items.cash',
		icon: context => {
			rect(context, 4, 4, 16, 9, '#7aa06a');
			ellipse(context, 12, 8, 3, 3, '#5a805a');
		},
		look: g => g.say('items.haquelsCashSlightlyCrumpled') //Haquel's cash. Slightly crumpled, and smelling of autumn.
	},
	coin: {
		name: 'items.coin',
		icon: context => ellipse(context, 12, 8, 5, 5, '#d0b040', '#f0d060', 0.3),
		look: g => g.say('items.coinFromHaquelForEmergencies') //A coin from Haquel. For emergencies, he said.
	},

	//Brazil
	lithiumSulphate: {
		name: 'items.lithiumSulphate',
		icon: saltIcon('#f0f0f0'),
		look: g => g.say('items.littleLithiumSulphateFromLab') //A little lithium sulphate from the lab.
	},
	copperSulphate: {
		name: 'items.copperSulphate',
		icon: saltIcon('#3a7ac8'),
		look: g => g.say('items.littleCopperSulphateFromLab') //A little copper sulphate from the lab. Blue crystals.
	},
	tableSalt: {
		name: 'items.tableSalt',
		icon: saltIcon('#e8e8e8'),
		look: g => g.say('items.tableSaltFromLabOnly') //Table salt from the lab. The only chemical I could also put on chips.
	},
	potassiumChloride: {
		name: 'items.potassiumChloride',
		icon: saltIcon('#e8e0f0'),
		look: g => g.say('items.littlePotassiumChlorideFromLab') //A little potassium chloride from the lab.
	},
	zinc: {
		name: 'items.zinc',
		icon: saltIcon('#8a8a90'),
		look: g => g.say('items.zincShavingsFromLab') //Zinc shavings from the lab, for the battery.
	},
	sulphuricAcid: {
		name: 'items.sulphuricAcid',
		icon: context => {
			ellipse(context, 12, 14, 6, 6, '#e0d0a0');
			rect(context, 10, 3, 4, 6, '#d0e0e8');
			rect(context, 9, 2, 6, 2, '#8a8a8a');
		},
		look: g => g.say('items.littleSulphuricAcidFromLab') //A little sulphuric acid from the lab. I hold it at arm's length.
	},
	ammoniumChloride: {
		name: 'items.ammoniumChloride',
		icon: saltIcon('#f0f0f0'),
		look: g => g.say('items.littleAmmoniumChlorideFromLab') //A little ammonium chloride from the lab, for the battery.
	},
	carbonRod: {
		name: 'items.carbonRod',
		icon: context => {
			rect(context, 11, 3, 3, 18, '#2a2a2a');
			rect(context, 11, 3, 1, 18, '#5a5a5a');
		},
		look: g => g.say('items.carbonRodFromLabPlus') //A carbon rod from the lab. The plus pole, if I remember my chemistry. I don't.
	},
	manganeseDioxide: {
		name: 'items.manganeseDioxide',
		icon: saltIcon('#2a2a2a'),
		look: g => g.say('items.littleManganeseDioxideFromLab') //A little manganese dioxide from the lab. Black powder.
	},
	fee: {
		name: 'items.fee',
		icon: context => {
			rect(context, 4, 5, 16, 8, '#a0b090');
			rect(context, 6, 7, 4, 4, '#7a8a6a');
		},
		look: g => g.say('items.ludwigsFeeForReviewMiserable') //Ludwig's fee for a review. Miserable, and exactly the price of a ticket to Brazil.
	},
	potatoes: {
		name: 'items.potatoes',
		icon: context => {
			ellipse(context, 8, 9, 4, 3, '#b8904a');
			ellipse(context, 15, 7, 4, 3, '#a8803a');
			ellipse(context, 13, 12, 4, 3, '#c09a52');
		},
		look: g => g.say('items.fivePotatoesFromOverturnedTruck') //Five potatoes from the overturned truck.
	},
	fish: {
		name: 'items.fish',
		icon: context => {
			ellipse(context, 11, 8, 6, 3, '#8aa0b0');
			rect(context, 16, 6, 3, 5, '#6a8090');
		},
		look: g => g.say('items.smallFishFreshFromRiver') //A small fish, fresh from the river.
	},
	ordinaryWood: {
		name: 'items.ordinaryWood',
		icon: woodIcon('#8a6a3a'),
		look: g => g.say('items.ordinaryWoodFromVillage') //Ordinary wood from the village.
	},
	rareWood: {
		name: 'items.rareWood',
		icon: woodIcon('#a03a2a'),
		look: g => g.say('items.woodOfRareTreeVillagers') //Wood of the rare tree. The villagers gave it to the man whose fire burns red.
	},
	rod: {
		name: 'items.rod',
		icon: context => {
			rect(context, 3, 13, 18, 2, '#8a6a3a');
			rect(context, 19, 3, 1, 10, '#c8c8c8');
		},
		look: g => g.say('items.fishermansRod') //The fisherman's rod.
	},
	magazine: {
		name: 'items.magazine',
		icon: context => {
			rect(context, 8, 3, 8, 12, '#3a3a3a');
			rect(context, 9, 3, 6, 2, '#c8a040');
		},
		look: g => g.say('items.ammunitionMagazineFromRiverStill'), //An ammunition magazine from the river. Still slightly bitten.
		combine: {
			launcher: async g => {
				g.sound('click');
				g.take('magazine');
				g.take('launcher');
				g.give('loadedLauncher');
				await g.say('items.magazineClicksInNow'); //The magazine clicks in. Now it has bullets to throw.
			}
		}
	},
	launcher: {
		name: 'items.launcher',
		icon: launcherIcon,
		look: g => g.say(g.has('bayonet') ?
			'items.bulletLauncherWithoutItsBayonet' : //A bullet launcher, without its bayonet. It still throws bullets, if I had any.
			'items.bulletLauncherItThrowsBullets') //A bullet launcher. It throws bullets rather than firing them, and has a bayonet built in.
	},
	loadedLauncher: {
		name: 'items.loadedLauncher',
		icon: context => {
			launcherIcon(context);
			rect(context, 10, 10, 4, 5, '#3a3a3a');
		},
		look: g => g.say('items.bulletLauncherLoadedReady') //The bullet launcher, loaded. Ready to throw.
	},
	pencils: {
		name: 'items.pencils',
		icon: context => {
			for (let y = 5; y < 14; y += 3) {
				rect(context, 4, y, 14, 2, '#e0c040');
				rect(context, 18, y, 2, 2, '#f0d0a0');
			}
		},
		look: g => g.say(g.flag('bakedPencils') ? 'items.onePencilLeftOtherThree' : 'items.fourPencilsFromHouseSharpened'), //One pencil left. The other three are a diamond now. | Four pencils from the house. Sharpened, and ready for anything.
		combine: {
			strikeCaptainBox: async g => {
				g.sound('pencil');
				g.take('strikeCaptainBox');
				g.give('sequelBox');
				await g.say('items.iiAfterTitleAnd1994'); //A "II" after the title, and 1994 becomes 1995. Strike Captain II. Orion Systems should hire me.
			},
			recommendation: async g => {
				g.sound('pencil');
				g.take('recommendation');
				g.give('filledRecommendation');
				await g.say('items.myNameInMyNeatest'); //My name, in my neatest capitals. Now I'm a recommended gamer.
			},
			registrationCard: async g => {
				if (!g.flag('zephyrDone')) {
					await g.say('items.cardWantsPasswordFromEnd'); //The card wants the password from the end of the game. I haven't seen the end.
					return;
				}

				g.sound('pencil');
				g.take('registrationCard');
				g.give('filledCard');
				await g.say('items.passwordFromEndOfZephyr'); //The password from the end of Zephyr 3.0: CONTRAIL. Spectral Software can check it.
			},
			badge: async g => {
				g.sound('pencil');
				g.take('badge');
				g.give('softwareBadge');
				await g.say('items.inMyNeatestCapitalsSoftware'); //In my neatest capitals: "SOFTWARE". Now it's a Software Police badge. Almost.
			},
			leaf: async g => {
				g.sound('pencil');
				g.take('leaf');
				g.give('leafNote');
				await g.say('items.somethingHeCannotResist'); //Something he cannot resist: "Your hundred blank disks have arrived."
			}
		}
	},

	//the Pirate
	tearGas: {
		name: 'items.tearGas',
		icon: context => {
			rect(context, 8, 4, 8, 12, '#c03030');
			rect(context, 10, 2, 4, 2, '#3a3a3a');
		},
		look: g => g.say('items.tearGasFromPawnshop') //Tear gas from the pawnshop, on credit. Pledged against a water pistol.
	},
	badge: {
		name: 'items.badge',
		icon: paintBadge,
		look: g => g.say('items.policeBadgeFromPawnshopPolice') //A police badge from the pawnshop. Police of what, it doesn't say.
	},
	softwareBadge: {
		name: 'items.softwareBadge',
		icon: context => {
			paintBadge(context);
			rect(context, 8, 12, 8, 1, '#5a5a5a');
		},
		look: g => g.say('items.policeBadgeWithSoftwarePencilled') //A police badge with "SOFTWARE" pencilled on it. From a distance, in bad light...
	},
	leafNote: {
		name: 'items.leafNote',
		icon: context => {
			ellipse(context, 12, 8, 7, 4, '#a87030');
			rect(context, 8, 7, 8, 1, '#3a3a3a');
			rect(context, 8, 9, 6, 1, '#3a3a3a');
		},
		look: g => g.say('items.yourHundredBlankDisksHave') //"Your hundred blank disks have arrived." In pencil, on a leaf.
	},
	newspaper: {
		name: 'items.newspaper',
		icon: context => {
			rect(context, 4, 3, 16, 12, '#e0dcc8');
			rect(context, 6, 5, 12, 2, '#3a3a3a');
			rect(context, 6, 9, 5, 4, '#8a8a8a');
			rect(context, 13, 9, 5, 1, '#8a8a8a');
			rect(context, 13, 12, 5, 1, '#8a8a8a');
		},
		look: readAdvert
	},
	mask: {
		name: 'items.mask',
		icon: context => {
			ellipse(context, 12, 8, 8, 6, '#5a8ac8');
			rect(context, 18, 8, 4, 2, '#5a8ac8');
			rect(context, 8, 6, 2, 2, '#000');
		},
		look: g => g.say('items.carnivalMaskOfDolphin') //A carnival mask of a dolphin. From a distance, and to Shadow, I am Dolphine.
	},
	bayonet: {
		name: 'items.bayonet',
		icon: context => {
			polygon(context, [4, 12, 16, 4, 18, 6, 6, 14], '#c8c8d0');
			rect(context, 3, 12, 4, 3, '#5a3a1a');
		},
		look: g => g.say('items.bayonetFromLauncher') //The bayonet from the launcher.
	},

	//Act 2
	cheque: {
		name: 'items.cheque',
		icon: context => {
			rect(context, 3, 5, 18, 9, '#e8e0c0');
			rect(context, 5, 7, 8, 1, '#5a5a8a');
			polygon(context, [10, 12, 14, 9, 19, 12, 15, 11], '#2a2a6a');
		},
		look: g => g.say('items.peterLeesChequeSigned') //Peter Lee's cheque, signed with a kung fu flourish. Half of the signature is a footprint.
	},
	strikeCaptainBox: {
		name: 'items.strikeCaptainBox',
		icon: context => paintGameBox(context, '#3060c0'),
		look: g => g.say('items.emptyBoxOfStrikeCaptain') //An empty box of Strike Captain, Orion Systems, 1994. A display copy for the shops.
	},
	sequelBox: {
		name: 'items.sequelBox',
		icon: context => {
			paintGameBox(context, '#3060c0');
			rect(context, 14, 4, 1, 4, '#f0f0f0');
			rect(context, 16, 4, 1, 4, '#f0f0f0');
		},
		look: g => g.say('items.strikeCaptainIi1995') //Strike Captain II, 1995. In pencil, but very convincing. And very empty.
	},
	recommendation: {
		name: 'items.recommendation',
		icon: paintCard,
		look: g => g.say('items.gamersRecommendationWithPenguinStamp') //A gamer's recommendation with a penguin stamp. The name is left blank.
	},
	filledRecommendation: {
		name: 'items.filledRecommendation',
		icon: context => {
			paintCard(context);
			rect(context, 6, 11, 8, 1, '#3a3a3a');
		},
		look: g => g.say('items.gamersRecommendationWithPenguinStampMade') //A gamer's recommendation with a penguin stamp, made out to me. For Bob.
	},
	registrationCard: {
		name: 'items.registrationCard',
		icon: paintRegistration,
		look: g => g.say('items.registerYourCopyOfZephyr') //"Register your copy of Zephyr 3.0 and join our elite pilots. Enter the password shown at the end of the game."
	},
	filledCard: {
		name: 'items.filledCard',
		icon: context => {
			paintRegistration(context);
			rect(context, 7, 11, 10, 1, '#3a3a3a');
		},
		look: g => g.say('items.registrationCardOfZephyr3') //The registration card of Zephyr 3.0, with the password from the end of the game. Ready to post.
	},
	invitation: {
		name: 'items.invitation',
		icon: context => {
			rect(context, 3, 4, 18, 11, '#f0e8d8');
			rect(context, 3, 4, 18, 1, '#5a8ac8');
			rect(context, 10, 8, 4, 3, '#c02020');
		},
		look: g => g.say('items.spectralSoftwareInvitesElitePilot') //Spectral Software invites "an elite pilot" to tour their headquarters. No name, just warm words.
	},
	film: {
		name: 'items.film',
		icon: context => {
			rect(context, 4, 3, 16, 11, '#1a1a1a');
			rect(context, 6, 5, 12, 7, '#30c0a0');
			rect(context, 8, 6, 1, 5, '#a0f0ff');
			rect(context, 13, 7, 1, 4, '#a0f0ff');
		},
		look: g => g.say('items.neonRainCyberpunkFilm') //"Neon Rain", a cyberpunk film on VHS from Video-Boss. Rewind before returning.
	},
	cassette: {
		name: 'items.cassette',
		icon: context => {
			rect(context, 4, 4, 16, 10, '#3a3a3a');
			rect(context, 6, 5, 12, 4, '#f0e8d0');
			ellipse(context, 9, 11, 1, 1, '#c8c8c8');
			ellipse(context, 15, 11, 1, 1, '#c8c8c8');
		},
		look: g => g.say('items.cassetteLabelledMixtape1989Previous') //A cassette labelled "Mixtape 1989". The previous agent's handwriting. Three song titles, then nothing.
	},
	jacket: {
		name: 'items.jacket',
		icon: context => {
			polygon(context, [6, 2, 18, 2, 21, 15, 3, 15], '#6a5a3a');
			polygon(context, [9, 2, 12, 9, 15, 2], '#e8e0d0');
			rect(context, 11, 10, 2, 5, '#4a3a22');
		},
		look: g => g.say('items.previousAgentsJacketTweed') //The previous agent's jacket. Tweed, with leather elbows. In it I look like a man with money.
	},
	orderForm: {
		name: 'items.orderForm',
		icon: context => {
			rect(context, 5, 2, 14, 13, '#f0f0e8');
			for (let y = 5; y < 13; y += 3)
				rect(context, 7, y, 10, 1, '#8a8a9a');
		},
		look: g => g.say('items.orderFormForOneTicket') //An order form for one ticket to New York, one way, made out to Mr. Marinel Smith. Method of payment: blank.
	},
	nyTicket: {
		name: 'items.nyTicket',
		icon: context => {
			rect(context, 3, 4, 18, 9, '#e8e8f0');
			rect(context, 3, 4, 5, 9, '#3a5a9a');
			rect(context, 10, 6, 8, 1, '#5a5a5a');
			rect(context, 10, 9, 6, 1, '#5a5a5a');
		},
		look: g => g.say('items.ticketToNewYork') //A ticket to New York in my name. Everything on it is in order, except the PAID stamp, which is missing.
	},
	file: {
		name: 'items.file',
		icon: context => {
			rect(context, 4, 7, 13, 3, '#9a9aa0');
			rect(context, 17, 7, 4, 3, '#5a3a1a');
		},
		look: g => g.say('items.fileBakedIntoPrisonBread') //A file, baked into prison bread. Somebody in this prison likes old films.
	},
	colaCan: {
		name: 'items.colaCan',
		icon: context => {
			rect(context, 8, 3, 8, 12, '#c02020');
			rect(context, 8, 3, 8, 1, '#c8c8c8');
			rect(context, 9, 7, 6, 2, '#f0f0f0');
		},
		look: g => g.say('items.emptyCanOfCocaCola') //An empty can of Coca-Cola from a rich man's trash. It still smells of the real thing.
	},

	//Uvula and Cpt. Vlada
	savings: {
		name: 'items.savings',
		icon: paintMoney,
		look: g => g.say(g.flag('soldEarly') ? 'items.whatIsLeftOfPillow' : 'items.previousAgentsSavingsOut') //What is left of the pillow money after the exchange had its way with it. | The previous agent's savings, out of the pillow. Early retirement, my foot.
	},
	shares: {
		name: 'items.shares',
		icon: context => {
			rect(context, 4, 3, 16, 12, '#e8e0c0');
			rect(context, 6, 5, 12, 2, '#3a6a3a');
			rect(context, 6, 9, 9, 1, '#8a8a7a');
			rect(context, 6, 11, 11, 1, '#8a8a7a');
		},
		look: g => g.say('items.sharesPrintedOnVeryGood') //Shares, printed on very good paper. Which is something, as the price falls.
	},
	fortune: {
		name: 'items.fortune',
		icon: context => {
			paintMoney(context);
			rect(context, 2, 12, 20, 3, '#3a7a3a');
		},
		look: g => g.say('items.fortuneFromSharesThatSoared') //A fortune, from shares that soared. Gold has never been cheaper, they say.
	},
	gold: {
		name: 'items.gold',
		icon: context => {
			polygon(context, [2, 15, 8, 5, 16, 5, 22, 15], '#e0b030');
			rect(context, 9, 7, 6, 2, '#f8e070');
		},
		look: g => g.say('items.pileOfGoldBoughtCheap') //A pile of gold, bought cheap. Heavy, and getting heavier.
	},
	diamond: {
		name: 'items.diamond',
		icon: context => {
			polygon(context, [7, 6, 17, 6, 20, 9, 12, 16, 4, 9], '#c8f0ff');
			rect(context, 9, 7, 6, 1, '#ffffff');
		},
		look: g => g.say('items.smallDiamondFromThreePencils') //A small diamond, from three pencils and a very bad day in the kiln.
	},
	iceTray: {
		name: 'items.iceTray',
		icon: context => paintTray(context, '#c0e8f8'),
		look: g => g.say('items.plasticIceCubeTrayUvula') //A plastic ice cube tray. Uvula kept his jewels sorted in it, one per compartment. Worthless now, he says.
	},
	pizza: {
		name: 'items.pizza',
		icon: context => {
			rect(context, 3, 5, 18, 10, '#f0f0e8');
			rect(context, 3, 5, 18, 2, '#c02020');
		},
		look: g => g.say('items.pizzaInBoxStillWarm') //A pizza in a box, still warm. It isn't for me. A captain gets it, with cola.
	},
	pepsi: {
		name: 'items.pepsi',
		icon: context => {
			rect(context, 8, 3, 8, 12, '#2050c0');
			rect(context, 8, 3, 8, 1, '#c8c8c8');
			ellipse(context, 12, 9, 2, 2, '#f0f0f0');
		},
		look: g => g.say('items.coldPepsiFromIceBox'), //A cold Pepsi from the ice box. Liquid, brown and fizzy. To a civilian, the same thing.
		combine: {
			colaCan: async g => {
				g.sound('fizz');
				g.take('pepsi');
				g.take('colaCan');
				g.give('filledCan');
				await g.say('items.pepsiPouredIntoCocaCola'); //Pepsi, poured into the Coca-Cola can. On the outside, the real thing.
			}
		}
	},
	filledCan: {
		name: 'items.filledCan',
		icon: context => {
			rect(context, 8, 3, 8, 12, '#c02020');
			rect(context, 8, 3, 8, 1, '#c8c8c8');
			rect(context, 9, 7, 6, 2, '#f0f0f0');
			rect(context, 11, 2, 2, 1, '#2050c0');
		},
		look: g => g.say('items.cocaColaCanFull') //A Coca-Cola can, full of Pepsi. A captain will never know. I hope.
	},

	//Ice and Andrew: ice for Ice's window, water for the electrician, and the spare key from under Andrew's doormat
	bottle: {
		name: 'items.bottle',
		icon: context => paintBottle(context, null),
		look: g => g.say('items.emptyBottleKeptCold') //An empty bottle, kept cold in the fridge. The previous agent's idea of a full fridge.
	},
	waterBottle: {
		name: 'items.waterBottle',
		icon: context => paintBottle(context, '#60a0e0'),
		look: g => g.say('items.bottleOfPragueTapWater') //A bottle of Prague tap water. Conducts electricity nicely, I'm told.
	},
	waterTray: {
		name: 'items.waterTray',
		icon: context => paintTray(context, '#60a0e0'),
		look: g => g.say('items.iceCubeTrayFull') //The ice cube tray, full of water. It wants a night in the fridge.
	},
	iceCubes: {
		name: 'items.iceCubes',
		icon: context => paintTray(context, '#f0f8ff'),
		look: g => g.say('items.trayOfIceCubesFrozen') //A tray of ice cubes, frozen hard. Small, cold, and from a distance it knocks like a fan.
	},
	key: {
		name: 'items.key',
		icon: context => {
			rect(context, 4, 7, 6, 6, '#a08040');
			rect(context, 10, 9, 10, 2, '#a08040');
			rect(context, 16, 11, 2, 3, '#a08040');
			rect(context, 6, 9, 2, 2, '#4a3a20');
		},
		look: g => g.say('items.andrewsSpareKeyFromUnder') //Andrew's spare key, from under the doormat. Rusty: he never needed it.
	},
	deadReceiver: {
		name: 'items.deadReceiver',
		icon: context => paintReceiver(context, '#2a2a2a'),
		look: g => g.say('items.andrewsOldRadioReceiverBlackout') //Andrew's old radio receiver. The blackout killed it, just before tonight's broadcast. It smells of it, too.
	},
	receiver: {
		name: 'items.receiver',
		icon: context => paintReceiver(context, '#2a2a2a'),
		look: g => g.say('items.andrewsReceiverRebuiltByFuk') //Andrew's receiver, rebuilt by Fuk. It wants a battery nobody has made for thirty years.
	},
	copperWire: {
		name: 'items.copperWire',
		icon: context => {
			rect(context, 4, 14, 6, 2, '#c87a3a');
			rect(context, 8, 10, 6, 2, '#c87a3a');
			rect(context, 12, 6, 6, 2, '#c87a3a');
			rect(context, 16, 4, 2, 4, '#e09a5a');
		},
		look: g => g.say('items.copperWireFromFuk') //A copper wire from Fuk, for the terminals of a battery I don't have yet.
	},
	battery: {
		name: 'items.battery',
		icon: context => {
			rect(context, 7, 4, 10, 16, '#8a8a90');
			rect(context, 7, 4, 10, 3, '#c87a3a');
			rect(context, 11, 2, 2, 2, '#3a3a3a');
			rect(context, 9, 10, 6, 4, '#3a3a3a');
		},
		look: g => g.say('items.homeMadeBatteryItLooks'), //A home-made battery. It looks like a sausage, but it hums.
		combine: {
			receiver: async g => {
				g.sound('crackle');
				g.take('battery');
				g.take('receiver');
				g.give('workingReceiver');
				await g.say('items.batteryGoesInWithLittle'); //The battery goes in, with a little persuasion. A crackle, then a hiss. It works!
			}
		}
	},
	workingReceiver: {
		name: 'items.workingReceiver',
		icon: context => paintReceiver(context, '#40c040'),
		look: g => g.say(g.flag('radioDone') ?
			'items.receiverRichardJohnNightShow' : //The receiver. The Richard John Night Show comes on every night, at midnight.
			'items.receiverWorksAndrewListened') //The receiver works. Andrew listened to the radio at night.
	}
};

function paintReceiver(context, light) {
	rect(context, 3, 6, 18, 10, '#5a4a3a');
	rect(context, 5, 8, 8, 6, '#c8b890');
	rect(context, 15, 9, 3, 3, light);
	rect(context, 18, 2, 1, 4, '#8a8a8a');
}

function paintBottle(context, water) {
	rect(context, 9, 2, 4, 4, '#a0c8a0');
	rect(context, 7, 6, 8, 14, '#a0c8a0');
	if (water)
		rect(context, 8, 10, 6, 9, water);
}

function paintTray(context, fill) {
	rect(context, 2, 6, 20, 8, '#80c0e0');
	for (let x = 4; x < 20; x += 4)
		rect(context, x, 8, 3, 4, fill);
}

function paintMoney(context) {
	rect(context, 3, 4, 18, 9, '#7a9a6a');
	rect(context, 5, 6, 14, 5, '#a8c898');
	ellipse(context, 12, 8, 2, 2, '#5a7a4a');
}

function paintGameBox(context, color) {
	rect(context, 5, 2, 14, 13, color);
	rect(context, 7, 9, 10, 4, '#e0e0e0');
	rect(context, 9, 10, 6, 1, '#5a5a5a');
}

function paintCard(context) {
	rect(context, 3, 4, 18, 10, '#f0f0e8');
	ellipse(context, 17, 7, 2, 2, '#1a1a22');
	rect(context, 6, 6, 7, 1, '#8a8a8a');
}

function paintRegistration(context) {
	rect(context, 3, 4, 18, 10, '#d8e8f8');
	rect(context, 6, 6, 9, 2, '#5a8ac8');
	rect(context, 14, 5, 5, 1, '#8a8a8a');
}

function saltIcon(color) {
	return context => {
		rect(context, 8, 4, 8, 11, '#d0e0e8');
		rect(context, 8, 9, 8, 6, color);
		rect(context, 7, 3, 10, 2, '#8a8a8a');
	};
}

function woodIcon(color) {
	return context => {
		rect(context, 3, 6, 18, 4, color);
		rect(context, 5, 10, 16, 4, color);
		ellipse(context, 4, 8, 2, 2, '#d0b080');
	};
}

function launcherIcon(context) {
	rect(context, 3, 6, 16, 4, '#6a7a5a');
	rect(context, 6, 10, 4, 5, '#5a4a3a');
	rect(context, 19, 7, 3, 2, '#c8c8d0');
}

function paintDisk(color) {
	return context => {
		rect(context, 6, 2, 12, 12, color);
		rect(context, 9, 2, 6, 4, '#c8c8d0');
		rect(context, 8, 9, 8, 5, '#e8e8e0');
	};
}

function paintBadge(context) {
	polygon(context, [12, 2, 20, 6, 18, 14, 12, 17, 6, 14, 4, 6], '#c8a848');
	rect(context, 10, 7, 4, 4, '#8a6a28');
}
