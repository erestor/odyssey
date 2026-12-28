import { watchingSea } from '../App/game/elba.js';
import { Walkthrough } from './walkthrough.js';

//walkthroughs of the start of Act 1, one for each part of the story between two checkpoints, see docs/ACT1.md
describe('Act 1 walkthrough', () => {
	//moves the dream clock on until the colonel looks at the sea through his spyglass, or back at the door
	const waitForSea = (w, watching = true) => {
		while (watchingSea(w.api) !== watching)
			w.time += 1000;
	};

	describe('Prologue', () => {
		it('the briefing and the flight bring Marinel to the safe house with the letter', async () => {
			const w = await Walkthrough.start('boardroom.imAsBusyAsShe');
			expect(w.said).toContain('boardroom.splendidYouHaveBeenPicked');
			expect(w.room.id).toBe('house');
			expect(w.has('letter')).toBeTrue();
			expect(w.has('priceList')).toBeTrue();
			expect(w.has('reviewCopy')).toBeTrue();
			expect(w.has('wallet')).toBeTrue();
			expect(w.reached('arrival')).toBeTrue();
		});
	});

	describe('Napoleon', () => {
		it('the letter leads to Napoleon, who talks until he is tired', async () => {
			const w = await Walkthrough.at('arrival');
			await w.interact('bed');
			expect(w.said).toEqual(['house.imNotTired']);
			await w.interact('booth');
			expect(w.said).toEqual(['house.hotlineOnlyConnectsToBooths']);
			await w.interact('computer');
			expect(w.said).toEqual(['house.iCouldFinishGame']);

			await w.lookAtItem('letter');
			expect(w.flag('readLetter')).toBeTrue();
			await w.interact('door');
			await w.interact('station');
			await w.interact('napoleon');
			expect(w.room.id).toBe('napoleonHouse');

			await w.answer('napoleon.youWroteToMacrospore', 'napoleon.napoleonFormerlyOfExcalibur', 'napoleon.illComeBackLater').interact('bell');
			expect(w.choices).toEqual([
				['napoleon.napoleonFormerlyOfExcalibur', 'napoleon.youWroteToMacrospore', 'napoleon.illComeBackLater'],
				['napoleon.napoleonFormerlyOfExcalibur', 'napoleon.illComeBackLater'],
				['napoleon.whereDoesExcaliburGet', 'napoleon.whoElseCouldTellMe', 'napoleon.illComeBackLater']
			]);

			expect(w.flag('tired')).toBeFalsy();
			await w.answer('napoleon.whoElseCouldTellMe', 'napoleon.whereDoesExcaliburGet', 'napoleon.youLookTired').interact('napoleon');
			expect(w.said).toContain('napoleon.soHaveISincePlane');
			expect(w.reached('napoleon')).toBeTrue();
		});

		it('Ruská shows on the map once Napoleon names it, but Marinel goes there only after the dream', async () => {
			const w = await Walkthrough.at('arrival');
			await w.lookAtItem('letter');
			await w.goTo('brnoMap');
			expect(w.canClick('ruska')).toBeFalse();
			await w.interact('napoleon');
			await w.answer('napoleon.napoleonFormerlyOfExcalibur', 'napoleon.youWroteToMacrospore', 'napoleon.whoElseCouldTellMe', 'napoleon.illComeBackLater')
				.interact('bell');

			await w.interact('map');
			await w.interact('ruska');
			expect(w.said).toEqual(['brnoMap.iHaventFinishedWithNapoleon']);
			await w.interact('napoleon');
			await w.answer('napoleon.whereDoesExcaliburGet', 'napoleon.youLookTired').interact('napoleon');
			await w.interact('map');
			await w.interact('ruska');
			expect(w.said).toEqual(['brnoMap.iCanBarelyKeepMyEyes']);
			expect(w.room.id).toBe('brnoMap');
		});

		it('the train to Brno reads the unread letter on the way', async () => {
			const w = await Walkthrough.at('arrival');
			await w.goTo('pragueMap');
			await w.interact('station');
			expect(w.said).toContain('trainMap.plentyOfTimeToRead');
			expect(w.flag('readLetter')).toBeTrue();
			await w.look('napoleon');
		});

		it('the train goes to the other city and back', async () => {
			spyOn(Math, 'random').and.returnValue(0.99);
			const w = await Walkthrough.at('napoleon');
			await w.goTo('brnoMap');
			await w.interact('station');
			expect(w.said).toEqual(['trainMap.byTrainToPrague']);
			expect(w.room.id).toBe('pragueMap');
			await w.interact('station');
			expect(w.said).toEqual(['trainMap.byTrainToBrno']);
			expect(w.room.id).toBe('brnoMap');
		});

		it('a late train stops on the way and still arrives, never twice in a row and at the latest after three on time', async () => {
			const random = spyOn(Math, 'random').and.returnValue(0),
				w = await Walkthrough.at('napoleon'),
				ride = async () => {
					await w.interact('station');
					return w.said.length > 1;
				};

			await w.goTo('brnoMap');
			expect([await ride(), await ride(), await ride(), await ride()]).toEqual([false, true, false, true]);
			expect(w.room.id).toBe('brnoMap');
			random.and.returnValue(0.99);
			expect([await ride(), await ride(), await ride(), await ride(), await ride()]).toEqual([false, false, false, true, false]);
			expect(w.room.id).toBe('pragueMap');
		});

		it('a delay of the train does not come again until all of them have been there', async () => {
			spyOn(Math, 'random').and.returnValue(0);
			const w = await Walkthrough.at('napoleon'),
				stops = [];

			await w.goTo('brnoMap');
			while (new Set(stops).size === stops.length) {
				await w.interact('station');
				if (w.said.length > 1)
					stops.push(w.said[1]);
			}
			expect(stops.length).toBe(10);
			expect(stops.at(-1)).not.toBe(stops.at(-2));
		});
	});

	describe('The dream of Elba', () => {
		it('a forged and sealed letter sends Campbell away, and the Emperor ends the dream', async () => {
			const w = await Walkthrough.at('napoleon');
			await w.interact('bell');
			expect(w.said).toEqual(['napoleonHouse.letHimSleepOne']);
			await w.interact('booth');
			expect(w.room.id).toBe('house');
			await w.interact('bed');
			expect(w.room.id).toBe('elbaStudy');
			expect(w.state.inventory).toEqual([]);

			await w.interact('emperor');
			expect(w.said).toContain('emperor.whisperingColonelGetRid');
			await w.interact('desk');
			await w.interact('candles');
			expect(w.has('paper')).toBeTrue();
			expect(w.has('wax')).toBeTrue();

			await w.interact('terrace');
			await w.answer('campbell.youSeemFarAwayColonel', 'campbell.goodDayColonel').interact('campbell');
			expect(w.said).toContain('campbell.sheNeverWritesFirst');
			waitForSea(w, false);
			await w.interact('diary');
			expect(w.said).toEqual(['elbaTerrace.myDiarySirPrivateIm']);
			await w.use('paper', 'diary');
			expect(w.said).toEqual(['elba.notWhileHeIsWatching']);

			waitForSea(w);
			await w.use('paper', 'diary');
			expect(w.said).toEqual(['elba.iWouldNeedToKnow']);
			await w.interact('diary');
			await w.answer('elba.iAmTerriblyIllCome').use('paper', 'diary');
			await w.use('forgedLetter', 'campbell');
			expect(w.said).toContain('campbell.openLetterSheWouldNever');
			await w.combine('wax', 'forgedLetter');
			await w.use('sealedLetter', 'campbell');
			expect(w.said).toContain('elba.illPoorThingIShall');
			expect(w.flag('campbellGone')).toBeFalsy();

			await w.interact('study');
			await w.interact('candles');
			await w.interact('terrace');
			waitForSea(w);
			await w.answer('elba.myHusbandIsAway').use('paper', 'diary');
			await w.combine('forgedLetter', 'wax');
			await w.use('sealedLetter', 'campbell');
			expect(w.flag('campbellGone')).toBeTrue();
			expect(w.canClick('campbell')).toBeFalse();

			await w.interact('study');
			await w.interact('emperor');
			expect(w.said).toContain('elba.andTheyCanNeverSpeak');
			expect(w.room.id).toBe('house');
			expect(w.state.inventory).toEqual(['letter', 'priceList', 'reviewCopy', 'wallet']);
			expect(w.reached('elba')).toBeTrue();
		});

		it('praising the view ends the talk and makes the colonel look at the sea', async () => {
			const w = await Walkthrough.at('napoleon');
			await w.goTo('elbaTerrace', 'study');
			waitForSea(w, false);
			await w.answer('campbell.lovelyViewOfSea').interact('campbell');
			expect(w.said.at(-1)).toBe('campbell.notThatILookMuch');
			expect(watchingSea(w.api)).toBeTrue();
			await w.interact('diary');
			expect(w.flag('readDiary')).toBeTrue();
			w.time += 8000;
			waitForSea(w, false);
			await w.interact('diary');
			expect(w.said).toEqual(['elbaTerrace.myDiarySirPrivateIm']);
		});

		it('the other letters only lock Campbell in for a while, and he sails with the lady\'s letter', async () => {
			const w = await Walkthrough.at('napoleon');
			await w.interact('booth');
			await w.interact('bed');
			await w.interact('desk');
			await w.interact('desk');
			expect(w.said).toEqual(['elbaStudy.oneSheetIsEnough']);
			await w.interact('candles');
			await w.interact('candles');
			expect(w.said).toEqual(['elbaStudy.iHaveSomeWaxAlready']);

			await w.interact('terrace');
			await w.look('ship');
			expect(w.said).toEqual(['elbaTerrace.shipAtAnchorWaiting']);
			waitForSea(w, false);
			await w.look('campbell');
			expect(w.said).toEqual(['campbell.colonelCampbellBritishWatchdogHe']);
			waitForSea(w);
			await w.look('campbell');
			expect(w.said).toEqual(['campbell.colonelCampbellLookingAtSea']);
			await w.interact('diary');
			await w.answer('elba.neverMind').use('paper', 'diary');
			expect(w.has('forgedLetter')).toBeFalse();

			await w.answer('elba.iHaveFoundYourOther').use('paper', 'diary');
			await w.combine('wax', 'forgedLetter');
			await w.use('sealedLetter', 'campbell');
			expect(w.said).toContain('elba.heHasLockedHimself');
			expect(w.said).toContain('elba.iHaveThoughtItOver');
			expect(w.flag('campbellGone')).toBeFalsy();
			expect(w.canClick('campbell')).toBeTrue();

			await w.interact('study');
			await w.interact('candles');
			await w.interact('terrace');
			waitForSea(w);
			await w.answer('elba.myHusbandIsAway').use('paper', 'diary');
			await w.combine('wax', 'forgedLetter');
			await w.use('sealedLetter', 'campbell');
			await w.interact('diary');
			expect(w.said).toEqual(['elbaTerrace.heTookLadysLetter']);
			expect(w.canClick('ship')).toBeFalse();
		});
	});

	describe('Ted comes along', () => {
		it('Ted comes along once he has heard both LucasArts and Sierra', async () => {
			const w = await Walkthrough.at('elba');
			await w.interact('bed');
			expect(w.said).toEqual(['house.imNotTired']);
			await w.interact('door');
			await w.interact('station');
			expect(w.canClick('silver')).toBeFalse();
			await w.interact('ruska');

			await w.answer('ted.idLikeToAskYou', 'ted.silverHasGreatNewGames', 'ted.origin').interact('ted');
			expect(w.said).toContain('ted.originThereAreOnlyTwo');
			expect(w.flag('tedComing')).toBeFalsy();
			await w.answer('ted.silverHasGreatNewGames', 'ted.sierra', 'ted.lucasArts', 'ted.comeAndSeeForYourself').interact('ted');
			expect(w.flag('tedComing')).toBeTrue();
			expect(w.canClick('ted')).toBeFalse();

			await w.interact('map');
			await w.interact('ruska');
			expect(w.canClick('ted')).toBeFalse();
			await w.interact('map');
			await w.interact('silver');
			expect(w.said).toEqual(['silverBlock.silverWithLucasArtsGamesThis']);
			expect(w.reached('ted')).toBeTrue();
		});
	});

	describe('The quarrel at Silver\'s', () => {
		it('Silver opens to Ted, and the quarrel gives away Dolphine', async () => {
			const w = await Walkthrough.at('ted');
			await w.interact('entrance');
			await w.interact('bell');
			expect(w.room.id).toBe('silverFlat');
			expect(w.said).toContain('silverFlat.atLeastYouCanDie');

			await w.answer('quarrel.cantWeAllJustPlay', 'quarrel.illLetYouTwoTalk').interact('silver');
			expect(w.flag('heardDolphine')).toBeFalsy();
			await w.answer('quarrel.silverHasPointDangerKeeps', 'quarrel.whoIsDolphine').interact('silver');
			expect(w.said).toContain('quarrel.evenDolphineSaysSierra');
			expect(w.said).toContain('quarrel.bigShotHeLives');

			await w.interact('door');
			await w.interact('map');
			await w.interact('dolphine');
			expect(w.room.id).toBe('dolphineHouse');
			expect(w.reached('silver')).toBeTrue();
		});

		it('Silver opens to Ted again, and after the quarrel Ted is back on Ruská', async () => {
			const w = await Walkthrough.at('ted');
			await w.interact('entrance');
			await w.interact('bell');
			await w.interact('door');
			await w.interact('entrance');
			await w.interact('bell');
			expect(w.room.id).toBe('silverFlat');
			expect(w.said).not.toContain('silverFlat.atLeastYouCanDie');
			expect(w.canClick('ted')).toBeTrue();

			await w.answer('quarrel.silverHasPointDangerKeeps', 'quarrel.cantWeAllJustPlay', 'quarrel.whoIsDolphine')
				.interact('silver');

			expect(w.flag('knowsDolphine')).toBeTrue();
			await w.interact('door');
			await w.interact('map');
			await w.interact('ruska');
			await w.interact('ted');
			expect(w.said).toEqual(['ted.notOneLucasArtsGame']);
		});

		it('Ted walks along with Marinel in front of the block', async () => {
			const w = await Walkthrough.at('ted'),
				ted = w.api.actor('ted');

			for (const [x, y] of [[200, 185], [300, 190], [20, 182], [160, 166]]) {
				await w.api.walk(x, y);
				w.room.definition.onUpdate(w.api);
				expect(Math.abs(ted.x - x)).toBe(26);
			}
		});

		it('Silver does not open without Ted', async () => {
			const w = await Walkthrough.at('silver');
			await w.goTo('silverDoor');
			await w.interact('bell');
			expect(w.said).toContain('silverDoor.neverHeardOfItGo');
			expect(w.room.id).toBe('silverDoor');
		});
	});

	describe('The render and the prize', () => {
		it('the ESCOM draw wins a computer and the render is copied on new disks', async () => {
			const w = await Walkthrough.at('silver');
			await w.answer('dolphine.areYouDolphine', 'dolphine.whoIsAboveYou', 'dolphine.busySocialLife', 'dolphine.goodbye').interact('peephole');
			expect(w.said).toContain('dolphine.butAllBrnoTalksAbout');

			await w.interact('map');
			await w.interact('station');
			await w.interact('house');
			await w.interact('floppy');
			expect(w.has('floppy')).toBeTrue();
			await w.interact('door');
			await w.interact('station');
			await w.interact('invex');
			await w.interact('b');
			await w.interact('host');
			expect(w.said).toContain('host.drawStartsAtThousandthRules');
			expect(w.canClick('lostWallet')).toBeFalse();

			await w.interact('tickets');
			await w.use('ticket', 'aquarium');
			expect(w.flag('drawStarted')).toBeTrue();
			await w.interact('lostWallet');
			expect(w.canClick('crowd')).toBeTrue();
			await w.use('idCard', 'host');
			expect(w.canClick('crowd')).toBeFalse();
			expect(w.said).toContain('invexEscom.youveLostWeight');
			expect(w.has('deed')).toBeTrue();

			await w.interact('map');
			await w.interact('a');
			await w.interact('diskStand');
			await w.interact('sgi');
			await w.use('floppy', 'drive');
			expect(w.said).toContain('invexSgi.iWontDeleteThemThey');
			await w.use('floppies', 'supercomputer');
			expect(w.said).toEqual(['invexSgi.copyWhatIHaventEven']);
			await w.interact('supercomputer');
			await w.answer('invexSgi.justLooking').use('floppies', 'supercomputer');
			expect(w.has('renderDisk')).toBeFalse();

			await w.answer('invexSgi.yes').use('floppies', 'supercomputer');
			expect(w.room.id).toBe('invexVr');
			expect(w.has('renderDisk')).toBeTrue();
			expect(w.has('floppies')).toBeFalse();
			expect(w.reached('invex')).toBeTrue();
		});

		it('the fair gives one ticket and one box of disks, and the saleswoman wants her forms', async () => {
			const w = await Walkthrough.at('silver');
			await w.interact('map');
			await w.interact('invex');
			await w.interact('sigma');
			await w.interact('exhibition');
			expect(w.said).toEqual(['invexHistory.welcomeToHistoryOfComputers']);

			await w.interact('intel');
			expect(w.said).toEqual(['invexHistory.pleaseDoNotTouchGlass']);

			await w.interact('score');
			await w.interact('map');
			await w.interact('b');
			await w.look('aquarium');
			expect(w.said).toEqual(['invexEscom.aquariumFullOfSurveyTickets']);
			await w.interact('tickets');
			await w.interact('tickets');
			expect(w.said).toEqual(['invexEscom.oneTicketIsEnough']);
			await w.use('ticket', 'aquarium');
			await w.look('aquarium');
			expect(w.said).toEqual(['invexEscom.aquariumFullOfTicketsOne']);

			await w.interact('map');
			await w.interact('a');
			await w.interact('diskStand');
			await w.interact('diskStand');
			expect(w.said).toEqual(['invexVr.oneBoxIsPlenty']);
			await w.interact('sgi');
			await w.look('render');
			expect(w.said).toEqual(['invexSgi.picturesOneAfterAnother']);
			await w.answer('saleswoman.howMuchDoesItCost', 'saleswoman.imJustLooking').interact('saleswoman');
			expect(w.choices[0]).toEqual(['saleswoman.howMuchDoesItCost', 'saleswoman.howManyHaveYouSold', 'saleswoman.imJustLooking']);
			expect(w.choices[1]).toEqual(['saleswoman.howManyHaveYouSold', 'saleswoman.imJustLooking']);
			await w.interact('supercomputer');
			await w.look('render');
			expect(w.said).toEqual(['invexSgi.renderOfHeroineAllBrno']);

			//the picture asks for a customer, and that question stays
			await w.answer('saleswoman.canICopyThatPicture', 'saleswoman.imJustLooking').interact('saleswoman');
			expect(w.said).toContain('saleswoman.customersOnlySir');
			expect(w.choices[1]).toContain('saleswoman.canICopyThatPicture');

			await w.answer('invexSgi.yes').use('floppies', 'supercomputer');
			await w.interact('sgi');
			await w.interact('saleswoman');
			expect(w.said).toEqual(['saleswoman.sirAboutForms']);
		});
	});

	describe('Dolphine names his superiors', () => {
		it('the render disk and the deed under the door make Dolphine name Ludwig and Kleinert', async () => {
			const w = await Walkthrough.at('invex');
			await w.use('floppy', 'gap');
			expect(w.said).toEqual(['dolphineHouse.whatIsThatSupposed']);
			await w.use('deed', 'gap');
			expect(w.said).toContain('dolphineHouse.niceButNotQuiteEnough');
			expect(w.flag('knowsLudwig')).toBeFalsy();

			await w.use('renderDisk', 'gap');
			expect(w.said).toContain('dolphineHouse.womenComeAndGoThis');
			expect(w.has('renderDisk')).toBeFalse();
			expect(w.has('deed')).toBeFalse();

			await w.interact('map');
			await w.look('cejl');
			expect(w.reached('dolphine')).toBeTrue();
		});

		it('the informatics room is no use before Dolphine names Kleinert', async () => {
			const w = await Walkthrough.at('invex');
			await w.goTo('informatics', 'door');
			await w.look('kleinert');
			expect(w.said).toEqual(['kleinert.manTalkingToTeacherTalking']);
			await w.interact('computer');
			expect(w.said).toEqual(['informatics.computersAreNoUse']);
			expect(w.flag('urbanekLecturing')).toBeFalsy();
			await w.interact('kleinert');
			expect(w.said).toContain('informatics.excuseMeNoIDont');
		});
	});
});
