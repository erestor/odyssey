import { loseBriefcase, regainBriefcase } from './briefcase.js';

//story checkpoints for testing in Development (F9 lists them, F10 completes the part in progress, ?checkpoint=id starts at one).
//each applies what its part of the story leaves behind, as if the player had played it, and done tells whether the story got there.
//the name is the part of the story that starts at the checkpoint, the one the walkthrough tests play from it.
//apply may only use the state part of the script api: state, flag, setFlag, has, give and take.
export default [
	{
		id: 'arrival',
		name: 'Act 1: Napoleon',
		room: 'house',
		entry: 'door',
		done: g => g.flag('briefed'),
		apply: g => {
			g.setFlag('sawLair');
			g.setFlag('briefed');
			g.give('letter');
			g.give('priceList');
			g.give('reviewCopy');
			g.give('wallet');
		}
	},
	{
		id: 'napoleon',
		name: 'Act 1: dream of Elba',
		room: 'napoleonHouse',
		entry: 'street',
		done: g => g.flag('tired'),
		apply: g => {
			g.setFlag('readLetter');
			g.setFlag('metNapoleon');
			g.setFlag('tired');
			g.state.visited.napoleonHouse = true;
		}
	},
	{
		id: 'elba',
		name: 'Act 1: Ted comes along',
		room: 'house',
		entry: 'bed',
		done: g => g.flag('dreamDone'),
		apply: g => {
			g.setFlag('campbellGone');
			g.setFlag('dreamDone');
		}
	},
	{
		id: 'ted',
		name: 'Act 1: the quarrel at Silver\'s',
		room: 'silverBlock',
		entry: 'map',
		done: g => g.flag('tedComing'),
		apply: g => {
			g.setFlag('saidLucasArts');
			g.setFlag('saidSierra');
			g.setFlag('tedComing');
		}
	},
	{
		id: 'silver',
		name: 'Act 1: the render and the prize',
		room: 'dolphineHouse',
		entry: 'map',
		done: g => g.flag('knowsDolphine'),
		apply: g => {
			g.setFlag('quarrelSides', 2);
			g.setFlag('heardDolphine');
			g.setFlag('knowsDolphine');
			g.state.visited.silverFlat = true;
		}
	},
	{
		id: 'invex',
		name: 'Act 1: Dolphine names his superiors',
		room: 'dolphineHouse',
		entry: 'door',
		done: g => g.flag('copiedRender') && g.flag('wonComputer'),
		apply: g => {
			g.setFlag('sawRender');
			g.setFlag('copiedRender');
			g.setFlag('drawStarted');
			g.setFlag('foundIdCard');
			g.setFlag('wonComputer');
			g.state.taken['house.floppy'] = true;
			g.give('floppy');
			g.give('renderDisk');
			g.give('deed');
		}
	},
	{
		id: 'dolphine',
		name: 'Act 1: Ludwig\'s receipt',
		room: 'brnoMap',
		done: g => g.flag('knowsLudwig'),
		apply: g => {
			g.take('renderDisk');
			g.take('deed');
			g.setFlag('dolphineHasGame');
			g.setFlag('dolphineHasComputer');
			g.setFlag('knowsLudwig');
			g.setFlag('knowsKleinert');
		}
	},
	{
		id: 'ludwig',
		name: 'Act 1: Kleinert\'s last word',
		room: 'ludwigHouse',
		entry: 'cejl',
		done: g => g.flag('gotReceipt'),
		apply: g => {
			g.setFlag('mugged');
			loseBriefcase(g);
			g.state.taken['cejl.pistol'] = true;
			g.give('waterPistol');
			g.setFlag('threatenedLudwig');
			g.setFlag('gotReceipt');
			g.give('receipt');
		}
	},
	{
		id: 'kleinert',
		name: 'Act 1: Haquel pays the trip',
		room: 'informatics',
		entry: 'door',
		done: g => g.flag('kleinertDead'),
		apply: g => {
			g.setFlag('urbanekLecturing', false);
			g.take('receipt');
			g.setFlag('kleinertDead');
		}
	},
	{
		id: 'haquel',
		name: 'Act 1: Landing in Brazil',
		room: 'square',
		entry: 'map',
		done: g => g.flag('haquelPaid'),
		apply: g => {
			g.state.taken['informatics.chipCard'] = true;
			g.setFlag('knowsHaquel');
			g.setFlag('gateOpen');
			g.setFlag('readNote');
			g.setFlag('haquelTalks');
			g.setFlag('haquelPaid');
			g.give('brazilTicket');
			g.give('cash');
			g.give('coin');
		}
	},
	{
		id: 'brazil',
		name: 'Act 1: Dundy is free',
		room: 'brazilAirfield',
		entry: 'plane',
		done: g => g.flag('landedBrazil'),
		apply: g => {
			g.give('lithiumSulphate');
			g.take('brazilTicket');
			g.setFlag('landedBrazil');
		}
	},
	{
		id: 'rescue',
		name: 'Act 1: Dolphine minds Shadow\'s house',
		room: 'square',
		entry: 'map',
		done: g => g.flag('dundyFree'),
		apply: g => {
			g.state.taken['huts.potatoes'] = true;
			g.state.taken['river.rod'] = true;
			g.take('lithiumSulphate');
			g.take('coin');
			g.give('rod');
			g.give('launcher');
			g.give('bayonet');
			g.setFlag('knowsVillage');
			g.setFlag('hutStarted');
			g.setFlag('fireColour', '#d02040');
			g.setFlag('redFire');
			g.setFlag('weaponDeal');
			g.setFlag('fishermanDoubts');
			g.setFlag('fishermanGone');
			g.setFlag('knowsCamp');
			g.setFlag('caughtFish');
			g.setFlag('caughtMagazine');
			g.setFlag('guardInPit');
			g.setFlag('dundyFree');
			g.setFlag('knowsShadow');
		}
	},
	{
		id: 'shadowHall',
		name: 'Act 1: Shadow moults',
		room: 'shadowHall',
		entry: 'door',
		done: g => g.flag('letIn'),
		apply: g => {
			g.state.taken['house.pencils'] = true;
			g.give('pencils');
			g.take('cash');
			g.give('mask');
			g.setFlag('sawCalendar');
			g.setFlag('afternoon');
			g.setFlag('letIn');
			g.setFlag('raining');
		}
	},
	{
		id: 'feather',
		name: 'Act 1: The Pirate locks himself in',
		room: 'shadowHall',
		entry: 'door',
		done: g => g.flag('knowsPirate'),
		apply: g => {
			g.setFlag('rubbedNotepad');
			g.setFlag('unlocked');
			g.setFlag('shadowBack');
			g.setFlag('threatFormat');
			g.setFlag('shadowLied');
			g.setFlag('knowsCharvatska');
			g.setFlag('visitedCharvatska');
			g.setFlag('format', 'done');
			g.setFlag('knowsPirate');
			g.setFlag('raining', false);
		}
	},
	{
		id: 'pirate',
		name: 'Act 1: The calls and the newspaper',
		room: 'houses',
		entry: 'street',
		done: g => g.flag('pirateLocked'),
		apply: g => {
			g.setFlag('pawned');
			g.setFlag('gassedGang');
			regainBriefcase(g);
			g.setFlag('redeemed');
			g.give('softwareBadge');
			g.setFlag('readPirateBell');
			g.setFlag('knowsPirateNumber');
			g.take('leaf');
			g.setFlag('leftNote');
			g.setFlag('pirateLocked');
		}
	},
	{
		id: 'meeting',
		name: 'Act 1: The meeting at two',
		room: 'street',
		entry: 'houses',
		done: g => g.flag('calledPirate') && g.flag('calledPolice') && g.flag('boughtPaper'),
		apply: g => {
			g.setFlag('calledPirate');
			g.take('mask');
			g.setFlag('calledPolice');
			g.setFlag('boughtPaper');
			g.give('newspaper');
		}
	},
	{
		id: 'lair',
		name: 'Act 1: The Pirate\'s confession',
		room: 'pirateLair',
		entry: 'door',
		done: g => g.flag('arrested'),
		apply: g => {
			g.setFlag('meeting');
			g.setFlag('showedAdvert');
			g.take('newspaper');
			g.setFlag('arrested');
		}
	},
	{
		id: 'act2',
		name: 'Act 2: the morning after',
		room: 'house',
		entry: 'morning',
		done: g => g.flag('act2'),
		apply: g => {
			g.setFlag('act2');
		}
	},
	{
		id: 'irena',
		name: 'Act 2: Irena',
		room: 'irenaHouse',
		entry: 'map',
		done: g => g.flag('knowsIrena'),
		apply: g => {
			g.setFlag('woke');
			g.setFlag('knowsIrena');
		}
	},
	{
		id: 'peterLee',
		name: 'Act 2: Peter Lee drinks for the magazine',
		room: 'barOutside',
		entry: 'map',
		done: g => g.flag('knowsPeterLee'),
		apply: g => {
			g.setFlag('irenaOpen');
			g.state.visited.irenaRoom = true;
			g.setFlag('toldStory');
			g.setFlag('knowsPeterLee');
		}
	},
	{
		id: 'simmers',
		name: 'Act 2: Penguin and Bob',
		room: 'pragueMap',
		done: g => g.flag('knowsSimmers'),
		apply: g => {
			g.state.visited.bar = true;
			g.setFlag('drinks', 6);
			g.setFlag('knowsSimmers');
			g.setFlag('peterLeeAsleep');
			g.setFlag('billPaid');
		}
	},
	{
		id: 'kennedyFuk',
		name: 'Act 2: Kennedy and Fuk',
		room: 'pragueMap',
		done: g => g.flag('knowsFuk'),
		apply: g => {
			g.state.visited.penguinInside = true;
			g.state.visited.bobInside = true;
			g.setFlag('knowsStrikeCaptain');
			g.setFlag('gotStrikeBox');
			g.setFlag('penguinDone');
			g.setFlag('bobLetIn');
			g.setFlag('bobWantsProof');
			g.setFlag('tookCard');
			g.setFlag('zephyrDone');
			g.setFlag('cardPosted');
			g.setFlag('invitationArrived');
			g.state.taken['house.invitation'] = true;
			g.setFlag('bobDone');
			g.setFlag('knowsKennedy');
			g.setFlag('knowsFuk');
		}
	},
	{
		id: 'kennedy',
		name: 'Act 2: Kennedy, after Fuk',
		room: 'pragueMap',
		done: g => g.flag('fukDone'),
		apply: g => {
			g.state.visited.fukInside = true;
			g.setFlag('rentedFilm');
			g.setFlag('tookCassette');
			g.setFlag('fukFilm');
			g.setFlag('fukMusic');
			g.setFlag('fukViolin');
			g.setFlag('fukTracker');
			g.setFlag('fukDone');
		}
	},
	{
		id: 'topEditors',
		name: 'Act 2: Uvula and Cpt. Vlada',
		room: 'pragueMap',
		done: g => g.flag('kennedyDone'),
		apply: g => {
			for (const room of ['nyAirport', 'prisonCell', 'guardRoom', 'nyStreet', 'kennedyVilla', 'kennedyHall'])
				g.state.visited[room] = true;

			for (const item of ['waterPistol', 'rod', 'softwareBadge', 'badge', 'bayonet', 'magazine', 'launcher', 'loadedLauncher'])
				g.take(item);

			g.setFlag('tookJacket');
			g.give('jacket');
			g.setFlag('knowsClerkLine');
			g.setFlag('ticketPrinted');
			g.setFlag('tookNyTicket');
			g.setFlag('flewToNewYork');
			g.setFlag('brokeBread');
			g.setFlag('tookCan');
			g.give('colaCan');
			g.setFlag('kennedyDone');
		}
	},
	{
		id: 'iceAndrew',
		name: 'Act 2: Ice and Andrew',
		room: 'pragueMap',
		done: g => g.flag('uvulaDone') && g.flag('vladaDone'),
		apply: g => {
			for (const room of ['uvulaCave', 'exchange', 'basketballCourt', 'vladaHouse', 'vladaHall'])
				g.state.visited[room] = true;

			g.setFlag('uvulaWantsGold');
			g.setFlag('rippedPillow');
			g.setFlag('sharesDay', 0);
			g.setFlag('days', 4);
			g.setFlag('goldLeft');
			g.setFlag('goldDay', 3);
			g.setFlag('uvulaGreeted');
			g.setFlag('uvulaWantsGem');
			g.setFlag('uvulaDone');
			g.setFlag('bakedPencils');
			g.setFlag('gaveDiamond');
			g.give('iceTray');
			g.setFlag('playedBall');
			g.setFlag('nerdRefused');
			g.setFlag('tookPepsi');
			g.take('colaCan');
			g.setFlag('vladaFed');
			g.setFlag('vladaDone');
		}
	},
	{
		id: 'radio',
		name: 'Act 2: Radio',
		room: 'pragueMap',
		done: g => g.flag('andrewDone'),
		apply: g => {
			for (const room of ['iceBlock', 'andrewStreet', 'andrewDoor', 'andrewFlat'])
				g.state.visited[room] = true;

			g.setFlag('tookBottle');
			g.setFlag('days', 6);
			g.setFlag('iceGaveIn');
			g.setFlag('iceDone');
			g.setFlag('andrewOutDay', 6);
			g.setFlag('andrewBack');
			g.setFlag('foundFuses');
			g.setFlag('electricianCalled');
			g.setFlag('electricianDown');
			g.setFlag('andrewDone');
			g.give('deadReceiver');
		}
	},
	{
		id: 'olda',
		name: 'Act 2: Mr. Olda',
		room: 'pragueMap',
		done: g => g.flag('radioDone'),
		apply: g => {
			g.take('deadReceiver');
			g.setFlag('fukRebuilt');
			g.setFlag('madeBattery');
			g.setFlag('heardCell');
			g.setFlag('days', 7);
			g.setFlag('radioDone');
			g.give('workingReceiver');
		}
	}
];
