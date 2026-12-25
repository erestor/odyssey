import icons from './item-icons.js';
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

//icons are painted in item-icons.js at 24x16 logical pixels; replace the painter with a path such as 'items/letter.png' once art exists
export default {
	letter: {
		name: 'items.letter',
		icon: icons.letter,
		look: readLetter
	},
	priceList: {
		name: 'items.priceList',
		icon: icons.priceList,
		look: g => g.say('items.newPriceListForMr') //The new price list, for Mr. Olda's eyes only. Sealed.
	},
	reviewCopy: {
		name: 'items.reviewCopy',
		icon: icons.reviewCopy,
		look: g => g.say('items.darkForceFinishedReviewCopy') //Dark Force, finished. A review copy, sealed.
	},
	wallet: {
		name: 'items.wallet',
		icon: icons.wallet,
		look: g => g.say('items.asForExpensesBringReceipts') //As for expenses, bring receipts, he said.
	},
	paper: {
		name: 'items.paper',
		icon: icons.paper,
		look: g => g.say('items.sheetOfEmperorsWritingPaper') //A sheet of the Emperor's writing paper. There is plenty more.
	},
	wax: {
		name: 'items.wax',
		icon: icons.wax,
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
		icon: icons.forgedLetter,
		look: g => g.say('items.letterInLadysHand') //A letter in the lady's hand. It is still open.
	},
	sealedLetter: {
		name: 'items.sealedLetter',
		icon: icons.sealedLetter,
		look: g => g.say('items.sealedLetterInLadysHand') //A sealed letter in the lady's hand, for the colonel.
	},

	//Dolphine and Invex
	floppy: {
		name: 'items.floppy',
		icon: icons.floppy,
		look: g => g.say('items.previousAgentsFloppyDiskAlmost') //The previous agent's floppy disk. Almost full of his files. Holiday reports, mostly.
	},
	floppies: {
		name: 'items.floppies',
		icon: icons.floppies,
		look: g => g.say('items.boxOfTenEmptyFloppy') //A box of ten empty floppy disks, formatted. On expenses.
	},
	ticket: {
		name: 'items.ticket',
		icon: icons.ticket,
		look: g => g.say('items.surveyTicketForEscomPrize') //A survey ticket for the ESCOM prize draw, filled in.
	},
	idCard: {
		name: 'items.idCard',
		icon: icons.idCard,
		look: g => g.say('items.jiriBezosPhotoLooksNothing') //Jiří Bezoš. The photo looks nothing like me. He is twice my size.
	},
	deed: {
		name: 'items.deed',
		icon: icons.deed,
		look: g => g.say('items.deedOfGiftForComputer') //A deed of gift for a computer, the first prize from ESCOM. It will be delivered.
	},
	renderDisk: {
		name: 'items.renderDisk',
		icon: icons.renderDisk,
		look: g => g.say('items.copyOfRenderMostBeautiful') //A copy of the render. The most beautiful woman at Invex, on a floppy disk.
	},

	//Ludwig, Kleinert and Haquel
	waterPistol: {
		name: 'items.waterPistol',
		icon: icons.waterPistol,
		look: g => g.say('items.greenWaterPistolInBad') //A green water pistol. In bad light, to a short-sighted man, it might pass.
	},
	receipt: {
		name: 'items.receipt',
		icon: icons.receipt,
		look: g => g.say('items.excaliburSubscriptionReceiptPaid') //An Excalibur subscription receipt. "Paid in full, ten years in advance." Signed, Martin Ludwig.
	},
	chipCard: {
		name: 'items.chipCard',
		icon: icons.chipCard,
		look: g => g.say('items.kleinertsChipCardItMust') //Kleinert's chip card. It must open something.
	},
	leaf: {
		name: 'items.leaf',
		icon: icons.leaf,
		look: g => g.say('items.brownLeafFromPark') //A brown leaf from the park on Slovanské náměstí.
	},
	brazilTicket: {
		name: 'items.brazilTicket',
		icon: icons.brazilTicket,
		look: g => g.say('items.planeTicketToBrazilPaid') //A plane ticket to Brazil, paid by a pile of leaves.
	},
	cash: {
		name: 'items.cash',
		icon: icons.cash,
		look: g => g.say('items.haquelsCashSlightlyCrumpled') //Haquel's cash. Slightly crumpled, and smelling of autumn.
	},
	coin: {
		name: 'items.coin',
		icon: icons.coin,
		look: g => g.say('items.coinFromHaquelForEmergencies') //A coin from Haquel. For emergencies, he said.
	},

	//Brazil
	lithiumSulphate: {
		name: 'items.lithiumSulphate',
		icon: icons.lithiumSulphate,
		look: g => g.say('items.littleLithiumSulphateFromLab') //A little lithium sulphate from the lab.
	},
	copperSulphate: {
		name: 'items.copperSulphate',
		icon: icons.copperSulphate,
		look: g => g.say('items.littleCopperSulphateFromLab') //A little copper sulphate from the lab. Blue crystals.
	},
	tableSalt: {
		name: 'items.tableSalt',
		icon: icons.tableSalt,
		look: g => g.say('items.tableSaltFromLabOnly') //Table salt from the lab. The only chemical I could also put on chips.
	},
	potassiumChloride: {
		name: 'items.potassiumChloride',
		icon: icons.potassiumChloride,
		look: g => g.say('items.littlePotassiumChlorideFromLab') //A little potassium chloride from the lab.
	},
	zinc: {
		name: 'items.zinc',
		icon: icons.zinc,
		look: g => g.say('items.zincShavingsFromLab') //Zinc shavings from the lab, for the battery.
	},
	sulphuricAcid: {
		name: 'items.sulphuricAcid',
		icon: icons.sulphuricAcid,
		look: g => g.say('items.littleSulphuricAcidFromLab') //A little sulphuric acid from the lab. I hold it at arm's length.
	},
	ammoniumChloride: {
		name: 'items.ammoniumChloride',
		icon: icons.ammoniumChloride,
		look: g => g.say('items.littleAmmoniumChlorideFromLab') //A little ammonium chloride from the lab, for the battery.
	},
	carbonRod: {
		name: 'items.carbonRod',
		icon: icons.carbonRod,
		look: g => g.say('items.carbonRodFromLabPlus') //A carbon rod from the lab. The plus pole, if I remember my chemistry. I don't.
	},
	manganeseDioxide: {
		name: 'items.manganeseDioxide',
		icon: icons.manganeseDioxide,
		look: g => g.say('items.littleManganeseDioxideFromLab') //A little manganese dioxide from the lab. Black powder.
	},
	fee: {
		name: 'items.fee',
		icon: icons.fee,
		look: g => g.say('items.ludwigsFeeForReviewMiserable') //Ludwig's fee for a review. Miserable, and exactly the price of a ticket to Brazil.
	},
	potatoes: {
		name: 'items.potatoes',
		icon: icons.potatoes,
		look: g => g.say('items.fivePotatoesFromOverturnedTruck') //Five potatoes from the overturned truck.
	},
	fish: {
		name: 'items.fish',
		icon: icons.fish,
		look: g => g.say('items.smallFishFreshFromRiver') //A small fish, fresh from the river.
	},
	ordinaryWood: {
		name: 'items.ordinaryWood',
		icon: icons.ordinaryWood,
		look: g => g.say('items.ordinaryWoodFromVillage') //Ordinary wood from the village.
	},
	rareWood: {
		name: 'items.rareWood',
		icon: icons.rareWood,
		look: g => g.say('items.woodOfRareTreeVillagers') //Wood of the rare tree. The villagers gave it to the man whose fire burns red.
	},
	rod: {
		name: 'items.rod',
		icon: icons.rod,
		look: g => g.say('items.fishermansRod') //The fisherman's rod.
	},
	magazine: {
		name: 'items.magazine',
		icon: icons.magazine,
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
		icon: icons.launcher,
		look: g => g.say(g.has('bayonet') ?
			'items.bulletLauncherWithoutItsBayonet' : //A bullet launcher, without its bayonet. It still throws bullets, if I had any.
			'items.bulletLauncherItThrowsBullets') //A bullet launcher. It throws bullets rather than firing them, and has a bayonet built in.
	},
	loadedLauncher: {
		name: 'items.loadedLauncher',
		icon: icons.loadedLauncher,
		look: g => g.say('items.bulletLauncherLoadedReady') //The bullet launcher, loaded. Ready to throw.
	},
	pencils: {
		name: 'items.pencils',
		icon: icons.pencils,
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
		icon: icons.tearGas,
		look: g => g.say('items.tearGasFromPawnshop') //Tear gas from the pawnshop, on credit. Pledged against a water pistol.
	},
	badge: {
		name: 'items.badge',
		icon: icons.badge,
		look: g => g.say('items.policeBadgeFromPawnshopPolice') //A police badge from the pawnshop. Police of what, it doesn't say.
	},
	softwareBadge: {
		name: 'items.softwareBadge',
		icon: icons.softwareBadge,
		look: g => g.say('items.policeBadgeWithSoftwarePencilled') //A police badge with "SOFTWARE" pencilled on it. From a distance, in bad light...
	},
	leafNote: {
		name: 'items.leafNote',
		icon: icons.leafNote,
		look: g => g.say('items.yourHundredBlankDisksHave') //"Your hundred blank disks have arrived." In pencil, on a leaf.
	},
	newspaper: {
		name: 'items.newspaper',
		icon: icons.newspaper,
		look: readAdvert
	},
	mask: {
		name: 'items.mask',
		icon: icons.mask,
		look: g => g.say('items.carnivalMaskOfDolphin') //A carnival mask of a dolphin. From a distance, and to Shadow, I am Dolphine.
	},
	bayonet: {
		name: 'items.bayonet',
		icon: icons.bayonet,
		look: g => g.say('items.bayonetFromLauncher') //The bayonet from the launcher.
	},

	//Act 2
	cheque: {
		name: 'items.cheque',
		icon: icons.cheque,
		look: g => g.say('items.peterLeesChequeSigned') //Peter Lee's cheque, signed with a kung fu flourish. Half of the signature is a footprint.
	},
	strikeCaptainBox: {
		name: 'items.strikeCaptainBox',
		icon: icons.strikeCaptainBox,
		look: g => g.say('items.emptyBoxOfStrikeCaptain') //An empty box of Strike Captain, Orion Systems, 1994. A display copy for the shops.
	},
	sequelBox: {
		name: 'items.sequelBox',
		icon: icons.sequelBox,
		look: g => g.say('items.strikeCaptainIi1995') //Strike Captain II, 1995. In pencil, but very convincing. And very empty.
	},
	recommendation: {
		name: 'items.recommendation',
		icon: icons.recommendation,
		look: g => g.say('items.gamersRecommendationWithPenguinStamp') //A gamer's recommendation with a penguin stamp. The name is left blank.
	},
	filledRecommendation: {
		name: 'items.filledRecommendation',
		icon: icons.filledRecommendation,
		look: g => g.say('items.gamersRecommendationWithPenguinStampMade') //A gamer's recommendation with a penguin stamp, made out to me. For Bob.
	},
	registrationCard: {
		name: 'items.registrationCard',
		icon: icons.registrationCard,
		look: g => g.say('items.registerYourCopyOfZephyr') //"Register your copy of Zephyr 3.0 and join our elite pilots. Enter the password shown at the end of the game."
	},
	filledCard: {
		name: 'items.filledCard',
		icon: icons.filledCard,
		look: g => g.say('items.registrationCardOfZephyr3') //The registration card of Zephyr 3.0, with the password from the end of the game. Ready to post.
	},
	invitation: {
		name: 'items.invitation',
		icon: icons.invitation,
		look: g => g.say('items.spectralSoftwareInvitesElitePilot') //Spectral Software invites "an elite pilot" to tour their headquarters. No name, just warm words.
	},
	film: {
		name: 'items.film',
		icon: icons.film,
		look: g => g.say('items.neonRainCyberpunkFilm') //"Neon Rain", a cyberpunk film on VHS from Video-Boss. Rewind before returning.
	},
	cassette: {
		name: 'items.cassette',
		icon: icons.cassette,
		look: g => g.say('items.cassetteLabelledMixtape1989Previous') //A cassette labelled "Mixtape 1989". The previous agent's handwriting. Three song titles, then nothing.
	},
	jacket: {
		name: 'items.jacket',
		icon: icons.jacket,
		look: g => g.say('items.previousAgentsJacketTweed') //The previous agent's jacket. Tweed, with leather elbows. In it I look like a man with money.
	},
	orderForm: {
		name: 'items.orderForm',
		icon: icons.orderForm,
		look: g => g.say('items.orderFormForOneTicket') //An order form for one ticket to New York, one way, made out to Mr. Marinel Smith. Method of payment: blank.
	},
	nyTicket: {
		name: 'items.nyTicket',
		icon: icons.nyTicket,
		look: g => g.say('items.ticketToNewYork') //A ticket to New York in my name. Everything on it is in order, except the PAID stamp, which is missing.
	},
	file: {
		name: 'items.file',
		icon: icons.file,
		look: g => g.say('items.fileBakedIntoPrisonBread') //A file, baked into prison bread. Somebody in this prison likes old films.
	},
	colaCan: {
		name: 'items.colaCan',
		icon: icons.colaCan,
		look: g => g.say('items.emptyCanOfCocaCola') //An empty can of Coca-Cola from a rich man's trash. It still smells of the real thing.
	},

	//Uvula and Cpt. Vlada
	savings: {
		name: 'items.savings',
		icon: icons.savings,
		look: g => g.say(g.flag('soldEarly') ? 'items.whatIsLeftOfPillow' : 'items.previousAgentsSavingsOut') //What is left of the pillow money after the exchange had its way with it. | The previous agent's savings, out of the pillow. Early retirement, my foot.
	},
	shares: {
		name: 'items.shares',
		icon: icons.shares,
		look: g => g.say('items.sharesPrintedOnVeryGood') //Shares, printed on very good paper. Which is something, as the price falls.
	},
	fortune: {
		name: 'items.fortune',
		icon: icons.fortune,
		look: g => g.say('items.fortuneFromSharesThatSoared') //A fortune, from shares that soared. Gold has never been cheaper, they say.
	},
	gold: {
		name: 'items.gold',
		icon: icons.gold,
		look: g => g.say('items.pileOfGoldBoughtCheap') //A pile of gold, bought cheap. Heavy, and getting heavier.
	},
	diamond: {
		name: 'items.diamond',
		icon: icons.diamond,
		look: g => g.say('items.smallDiamondFromThreePencils') //A small diamond, from three pencils and a very bad day in the kiln.
	},
	iceTray: {
		name: 'items.iceTray',
		icon: icons.iceTray,
		look: g => g.say('items.plasticIceCubeTrayUvula') //A plastic ice cube tray. Uvula kept his jewels sorted in it, one per compartment. Worthless now, he says.
	},
	pizza: {
		name: 'items.pizza',
		icon: icons.pizza,
		look: g => g.say('items.pizzaInBoxStillWarm') //A pizza in a box, still warm. It isn't for me. A captain gets it, with cola.
	},
	pepsi: {
		name: 'items.pepsi',
		icon: icons.pepsi,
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
		icon: icons.filledCan,
		look: g => g.say('items.cocaColaCanFull') //A Coca-Cola can, full of Pepsi. A captain will never know. I hope.
	},

	//Ice and Andrew: ice for Ice's window, water for the electrician, and the spare key from under Andrew's doormat
	bottle: {
		name: 'items.bottle',
		icon: icons.bottle,
		look: g => g.say('items.emptyBottleKeptCold') //An empty bottle, kept cold in the fridge. The previous agent's idea of a full fridge.
	},
	waterBottle: {
		name: 'items.waterBottle',
		icon: icons.waterBottle,
		look: g => g.say('items.bottleOfPragueTapWater') //A bottle of Prague tap water. Conducts electricity nicely, I'm told.
	},
	waterTray: {
		name: 'items.waterTray',
		icon: icons.waterTray,
		look: g => g.say('items.iceCubeTrayFull') //The ice cube tray, full of water. It wants a night in the fridge.
	},
	iceCubes: {
		name: 'items.iceCubes',
		icon: icons.iceCubes,
		look: g => g.say('items.trayOfIceCubesFrozen') //A tray of ice cubes, frozen hard. Small, cold, and from a distance it knocks like a fan.
	},
	key: {
		name: 'items.key',
		icon: icons.key,
		look: g => g.say('items.andrewsSpareKeyFromUnder') //Andrew's spare key, from under the doormat. Rusty: he never needed it.
	},
	deadReceiver: {
		name: 'items.deadReceiver',
		icon: icons.deadReceiver,
		look: g => g.say('items.andrewsOldRadioReceiverBlackout') //Andrew's old radio receiver. The blackout killed it, just before tonight's broadcast. It smells of it, too.
	},
	receiver: {
		name: 'items.receiver',
		icon: icons.receiver,
		look: g => g.say('items.andrewsReceiverRebuiltByFuk') //Andrew's receiver, rebuilt by Fuk. It wants a battery nobody has made for thirty years.
	},
	copperWire: {
		name: 'items.copperWire',
		icon: icons.copperWire,
		look: g => g.say('items.copperWireFromFuk') //A copper wire from Fuk, for the terminals of a battery I don't have yet.
	},
	battery: {
		name: 'items.battery',
		icon: icons.battery,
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
		icon: icons.workingReceiver,
		look: g => g.say(g.flag('radioDone') ?
			'items.receiverRichardJohnNightShow' : //The receiver. The Richard John Night Show comes on every night, at midnight.
			'items.receiverWorksAndrewListened') //The receiver works. Andrew listened to the radio at night.
	}
};
