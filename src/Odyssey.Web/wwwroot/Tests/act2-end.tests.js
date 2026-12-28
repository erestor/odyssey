import { Walkthrough } from './walkthrough.js';
import { prices } from '../App/game/rooms/exchange.js';

//walkthroughs of Act 2, one for each part of the story between two checkpoints, see docs/ACT2.md
describe('Act 2 walkthrough', () => {
	const sleep = async w => {
		await w.goTo('house', 'door');
		await w.interact('bed');
	};

	describe('Uvula and Cpt. Vlada', () => {
		it('gold for Uvula grows from the pillow money in three nights', async () => {
			const w = await Walkthrough.at('topEditors');
			await w.interact('house');
			await w.interact('pillow');
			expect(w.has('savings')).toBeFalse();

			await w.goTo('pragueMap');
			await w.interact('uvula');
			expect(w.said).toContain('uvulaCave.goldOrGo');
			await w.interact('map');
			await w.interact('house');
			await w.interact('pillow');
			expect(w.has('savings')).toBeTrue();

			await w.goTo('orionOutside', 'map');
			await w.interact('exchange');
			await w.interact('orionShares');
			expect(w.has('shares')).toBeTrue();
			await sleep(w);
			await sleep(w);
			await w.goTo('exchange', 'door');
			await w.interact('gold');
			expect(w.has('gold')).toBeFalse();
			await sleep(w);
			expect(w.said).toContain('exchange.morningRadioPragueSharesSoar');

			await w.goTo('exchange', 'door');
			await w.interact('sales');
			await w.interact('gold');
			expect(w.has('gold')).toBeTrue();
			expect(w.has('fortune')).toBeFalse();

			await w.goTo('uvulaCave', 'map');
			await w.use('gold', 'stone');
			expect(w.has('gold')).toBeFalse();
			await w.interact('map');
			await w.goTo('uvulaCave', 'map');
			expect(w.flag('uvulaGreeted')).toBeFalsy();

			await sleep(w);
			await w.goTo('uvulaCave', 'map');
			expect(w.said).toContain('uvulaCave.goldGoldGoldGold');
			await w.answer('uvula.whereDoesMrOldaLive', 'uvula.goodbye').interact('uvula');
			expect(w.flag('uvulaDone')).toBeTrue();
			expect(w.reached('iceAndrew')).toBeFalsy();
		});

		it('an early sale returns half the money, which can be invested again', async () => {
			const w = await Walkthrough.at('topEditors');
			await w.goTo('uvulaCave', 'map');
			await w.goTo('house', 'door');
			await w.interact('pillow');
			await w.goTo('exchange', 'door');
			await w.interact('glassShares');
			await sleep(w);
			await w.goTo('exchange', 'door');
			await w.answer('exchange.hold').interact('sales');
			expect(w.has('shares')).toBeTrue();

			await w.answer('exchange.sellAnyway').interact('sales');
			expect(w.has('savings')).toBeTrue();
			await w.interact('gold');
			expect(w.said).toContain('exchange.forThatSirGoldTooth');

			await w.interact('millShares');
			for (let night = 0; night < 3; night++)
				await sleep(w);

			await w.goTo('exchange', 'door');
			await w.interact('sales');
			await w.interact('gold');
			expect(w.has('gold')).toBeTrue();
		});

		it('the diamond from the kiln buys Uvula\'s ice cube tray', async () => {
			const w = await Walkthrough.at('topEditors');
			await w.goTo('lab', 'house');
			await w.use('pencils', 'kiln');
			expect(w.has('diamond')).toBeFalse();

			w.state.flags.uvulaWantsGem = true;
			w.state.flags.uvulaGreeted = true;
			w.state.flags.goldLeft = true;
			w.state.flags.goldDay = 0;
			w.state.flags.days = 1;
			await w.use('pencils', 'kiln');
			expect(w.has('diamond')).toBeTrue();
			await w.use('pencils', 'kiln');
			expect(w.said).toEqual(['lab.onePencilIsAll']);

			await w.goTo('uvulaCave', 'map');
			await w.use('diamond', 'uvula');
			expect(w.has('iceTray')).toBeTrue();
			expect(w.has('diamond')).toBeFalse();
		});

		it('Cpt. Vlada lets in a free tasting of pizza with Coca-Cola, not Pepsi', async () => {
			const w = await Walkthrough.at('topEditors');
			await w.goTo('vladaHouse', 'map');
			await w.answer('vladaHouse.freeTastingPizzaWithCola').interact('intercom');
			expect(w.room.id).toBe('vladaHouse');
			await w.answer(null).interact('intercom');
			expect(w.said).toContain('vladaHouse.fiveSecondsDismissed');

			await w.goTo('pizzaWindow', 'map');
			await w.answer('pizzaWindow.special').interact('pizzaSeller');
			expect(w.has('pizza')).toBeTrue();

			await w.goTo('basketballCourt', 'map');
			await w.interact('icebox');
			expect(w.has('pepsi')).toBeFalse();
			await w.interact('players');
			await w.interact('icebox');
			expect(w.said).toContain('basketballCourt.forgetItPal');
			await w.interact('icebox');
			expect(w.has('pepsi')).toBeTrue();

			await w.goTo('vladaHouse', 'map');
			await w.answer('vladaHouse.freeTastingPizzaWithCola').interact('intercom');
			expect(w.room.id).toBe('vladaHall');
			await w.use('pepsi', 'vlada');
			expect(w.room.id).toBe('vladaHouse');
			expect(w.has('pizza')).toBeTrue();

			await w.combine('pepsi', 'colaCan');
			expect(w.has('filledCan')).toBeTrue();
			await w.answer('vladaHouse.freeTastingPizzaWithCola').interact('intercom');
			await w.answer('vlada.whereDoesMrOldaLive', 'vlada.goodbye').use('filledCan', 'vlada');
			expect(w.flag('vladaDone')).toBeTrue();
			expect(w.has('pizza')).toBeFalse();
		});

		it('Ice\'s block appears on the map once both have talked', async () => {
			const w = await Walkthrough.at('topEditors');
			await w.goTo('pragueMap');
			expect(w.canClick('ice')).toBeFalse();

			w.state.flags.uvulaDone = true;
			w.state.flags.vladaDone = true;
			await w.look('ice');
			expect(w.said.length).toBe(1);
		});

		it('the prices over the exchange fall until the third night, when the shares soar and gold turns cheap', () => {
			const market = (flags, items = []) => prices({ flag: name => flags[name], has: item => items.includes(item) })
				.map(({ price, up }) => `${price} ${up ? 'up' : 'down'}`);

			expect(market({})).toEqual(['1200 down', '700 down', '400 down', '380 up']);
			expect(market({ days: 3, sharesDay: 1 }, ['shares'])).toEqual(['600 down', '350 down', '200 down', '570 up']);
			expect(market({ days: 4, sharesDay: 1 }, ['shares'])).toEqual(['6000 up', '3500 up', '2000 up', '38 down']);
			expect(market({ goldLeft: true })[3]).toBe('38 down');
		});

		it('the exchange turns away investing without money or twice, and the board follows the shares', async () => {
			const w = await Walkthrough.at('topEditors');
			await w.goTo('orionOutside', 'map');
			await w.interact('exchange');
			expect(w.said).toEqual(['orionOutside.iHaveNothingToInvest']);
			expect(w.room.id).toBe('orionOutside');

			await w.goTo('exchange', 'door');
			await w.look('board');
			expect(w.said).toEqual(['exchange.sharesFallingGoldRisingNobody']);
			await w.interact('currency');
			expect(w.said).toContain('exchange.macrosporePaysMeInDollars');
			await w.interact('orionShares');
			expect(w.said).toEqual(['exchange.investWhatSirYourSmile']);
			await w.interact('sales');
			expect(w.said).toEqual(['exchange.nothingToSellSir']);
			await w.interact('gold');
			expect(w.said).toEqual(['exchange.goldIsForPeople']);

			await w.goTo('uvulaCave', 'map');
			await w.goTo('house', 'door');
			await w.look('pillow');
			expect(w.said).toEqual(['house.lumpyPillowItRustles']);
			await w.interact('pillow');
			await w.look('pillow');
			expect(w.said).toEqual(['house.pillowRippedOpenFeathersNow']);
			await w.interact('pillow');
			expect(w.said).toEqual(['house.onlyFeathersLeftAndFew']);
			await w.lookAtItem('savings');
			expect(w.said).toEqual(['items.previousAgentsSavingsOut']);

			await w.goTo('exchange', 'door');
			await w.interact('millShares');
			await w.look('board');
			expect(w.said).toEqual(['exchange.mySharesDownTwoPercent']);
			await w.interact('glassShares');
			expect(w.said).toEqual(['exchange.youHoldSharesAlreadySir']);
			await sleep(w);
			await w.goTo('exchange', 'door');
			await w.look('board');
			expect(w.said).toEqual(['exchange.mySharesDownFifthGold']);
			await w.answer('exchange.sellAnyway').interact('sales');
			await w.lookAtItem('savings');
			expect(w.said).toEqual(['items.whatIsLeftOfPillow']);
		});

		it('Uvula answers from the dark until the day after the gold is left, and the exchange sells only one pile', async () => {
			const soared = 'exchange.sharesUpFourHundredPercent',
				w = await Walkthrough.at('topEditors');

			await w.goTo('uvulaCave', 'map');
			await w.interact('cave');
			expect(w.said).toEqual(['uvulaCave.goldOrGo']);
			await w.look('stone');
			expect(w.said).toEqual(['uvulaCave.flatStoneInFront']);
			await w.interact('stone');
			expect(w.said).toEqual(['uvulaCave.nothingOnItYet']);

			await w.goTo('house', 'door');
			await w.interact('pillow');
			await w.goTo('exchange', 'door');
			await w.interact('orionShares');
			for (let night = 0; night < 3; night++)
				await sleep(w);

			await w.goTo('exchange', 'door');
			await w.look('board');
			expect(w.said).toEqual([soared]);
			await w.interact('sales');
			await w.interact('gold');
			await w.interact('millShares');
			expect(w.said).toEqual(['exchange.noMoreSharesOnce']);
			await w.interact('gold');
			expect(w.said).toEqual(['exchange.onePileIsPlentySir']);

			await w.goTo('uvulaCave', 'map');
			await w.use('gold', 'stone');
			expect(w.room.objects.find(object => object.id === 'pile').isVisible(w.api)).toBeTrue();
			await w.look('stone');
			expect(w.said).toEqual(['uvulaCave.myPileOfGoldWell']);
			await w.interact('stone');
			expect(w.said).toEqual(['uvulaCave.itsHisNowIdRather']);
			await w.interact('cave');
			expect(w.said).toEqual(['uvulaCave.tomorrowImCounting']);
			await w.goTo('exchange', 'door');
			await w.interact('gold');
			expect(w.said).toEqual(['exchange.onePileIsPlentySir']);
			await w.look('board');
			expect(w.said).toEqual([soared]);

			await sleep(w);
			await w.goTo('uvulaCave', 'map');
			expect(w.canClick('tray')).toBeTrue();
			expect(w.canClick('chest')).toBeFalse();
			await w.answer('uvula.whatAboutCptVlada', 'uvula.couldIHaveThatIce', 'uvula.goodbye').interact('cave');
			expect(w.said).toContain('uvulaCave.vladaSoldierAndMiserEats');
			expect(w.said).toContain('uvula.myTreasuryNeverNot');
		});

		it('Cpt. Vlada dismisses every other answer and an empty can, and once fed opens the door himself', async () => {
			const replies = {
				'vladaHouse.imFromMacrospore': 'vladaHouse.macrosporeNegativeDismissed',
				'vladaHouse.isMrOldaHere': 'vladaHouse.classifiedDismissed',
				'vladaHouse.encyclopaedias': 'vladaHouse.iAmEncyclopaediaDismissed'
			};
			const w = await Walkthrough.at('topEditors');
			await w.goTo('vladaHouse', 'map');
			for (const [answer, reply] of Object.entries(replies)) {
				await w.answer(answer).interact('intercom');
				expect(w.said).toContain(reply);
			}

			await w.goTo('pizzaWindow', 'map');
			await w.answer('pizzaWindow.notNowThanks').interact('pizzaSeller');
			expect(w.has('pizza')).toBeFalse();
			await w.answer('pizzaWindow.margherita').interact('pizzaSeller');
			await w.interact('pizzaSeller');
			expect(w.said).toEqual(['pizzaWindow.youveGotOneAlreadyEat', 'pizzaWindow.itsNotForMe']);

			await w.goTo('vladaHouse', 'map');
			await w.answer('vladaHouse.freeTastingPizzaWithCola').interact('intercom');
			await w.interact('vlada');
			expect(w.said).toContain('vladaHall.emptyCanIsThisJoke');
			expect(w.room.id).toBe('vladaHouse');

			await w.goTo('basketballCourt', 'map');
			await w.look('icebox');
			expect(w.said).toEqual(['basketballCourt.iceBoxFullOfCold']);
			await w.interact('players');
			await w.interact('players');
			expect(w.said).toEqual(['basketballCourt.onceWasEnoughMyKnees']);
			await w.interact('icebox');
			await w.interact('icebox');
			await w.look('icebox');
			expect(w.said).toEqual(['basketballCourt.iceBoxWithNerdSitting']);
			await w.interact('nerd');
			expect(w.said).toEqual(['basketballCourt.myTrousersAreFrozen']);

			await w.combine('pepsi', 'colaCan');
			await w.goTo('vladaHouse', 'map');
			await w.answer('vladaHouse.freeTastingPizzaWithCola').interact('intercom');
			await w.answer('vlada.whatAboutUvula', 'vlada.goodbye').interact('vlada');
			expect(w.said).toContain('vladaHall.uvulaMeltsEveryHonestPaycheque');
			await w.answer('vlada.goodbye').interact('vlada');
			expect(w.said).toEqual(['vlada.goodbye', 'vlada.dismissed']);

			await w.goTo('vladaHouse', 'map');
			await w.interact('intercom');
			expect(w.said).toContain('vladaHouse.atEaseSoldierDoor');
			expect(w.room.id).toBe('vladaHall');
		});

		it('Professor Houšková\'s Act 2 lecture is about the pencil and the diamond', async () => {
			const w = await Walkthrough.at('topEditors');
			await w.goTo('physics', 'door');
			await w.look('blackboard');
			expect(w.said).toEqual(['physics.fMaUnderneathSomebodyHas']);
			const lesson = () => w.room.definition.chatter(w.api).flat();
			expect(lesson()).not.toContain(['houskova', 'physics.thisPencilAndThisDiamond']);
			await w.interact('houskova');
			expect(w.said).toContain('physics.studentPsstItsSchoolInspector');
			expect(lesson()).toContain(['houskova', 'physics.thisPencilAndThisDiamond']);
			await w.interact('houskova');
			expect(w.said).toEqual(['physics.notNowInspectorTheyHave']);
			await w.look('houskova');
			expect(w.said).toEqual(['houskova.professorHouskovaSheIsEnjoying']);
			await w.look('students');
			expect(w.said).toEqual(['physics.studentsSittingStraightAsRulers']);
			await w.lookAtItem('pencils');
			expect(w.said).toEqual(['items.fourPencilsFromHouseSharpened']);
		});
	});

	describe('Ice and Andrew', () => {
		const iceCubes = async w => {
			await w.goTo('house', 'door');
			await w.use('iceTray', 'tap');
			await w.use('waterTray', 'fridge');
			await w.interact('fridge');
			expect(w.said).toContain('house.stillWaterIceTakesNight');
			await sleep(w);
			await w.interact('fridge');
			expect(w.has('iceCubes')).toBeTrue();
		};

		const interviewIce = async w => {
			await iceCubes(w);
			await w.goTo('iceBlock', 'map');
			await w.answer('iceBlock.hideBehindCorner', 'ice.wouldYouGiveScoreInterview', 'ice.thenLetItBeInterview',
				'ice.whereDoesMrOldaLive').use('iceCubes', 'window');
		};

		it('Ice comes down only when he sees nobody, and gives in to THE interview', async () => {
			const w = await Walkthrough.at('iceAndrew');
			await iceCubes(w);
			await w.goTo('iceBlock', 'map');
			await w.answer('iceBlock.stayWhereIAm').use('iceCubes', 'window');
			expect(w.said).toContain('iceBlock.tooSlowAnotherCubeThen');
			await w.answer(null).use('iceCubes', 'block');
			expect(w.actors.get('ice').visible).toBeFalse();

			await w.answer('iceBlock.hideBehindCorner', 'ice.imFromMacrospore', 'ice.whereDoesMrOldaLive', 'ice.goodbye').use('iceCubes', 'window');
			expect(w.said).toContain('ice.thenYouAreNotFan');
			expect(w.choices[1]).not.toContain('ice.thenLetItBeInterview');
			expect(w.flag('iceDone')).toBeFalsy();
			expect(w.actors.get('ice').visible).toBeFalse();

			await w.answer('iceBlock.hideBehindCorner', 'ice.wouldYouGiveScoreInterview', 'ice.thenLetItBeInterview',
				'ice.whereDoesMrOldaLive').use('iceCubes', 'window');

			expect(w.flag('iceDone')).toBeTrue();
			expect(w.has('iceTray')).toBeTrue();
			await w.goTo('pragueMap');
			expect(w.canClick('andrew')).toBeTrue();
		});

		it('Andrew calls the police on an open door and stays home until the next day', async () => {
			const w = await Walkthrough.at('iceAndrew');
			await interviewIce(w);
			await w.goTo('andrewStreet', 'map');
			expect(w.said).toContain('andrewStreet.releaseDayReleaseDay');
			await w.interact('door');
			await w.interact('door');
			expect(w.room.id).toBe('andrewDoor');
			await w.interact('doormat');
			await w.use('key', 'door');
			expect(w.room.id).toBe('andrewFlat');
			await w.interact('door');
			await w.interact('stairs');
			expect(w.said).toContain('andrewStreet.myDoorItsOpenSomebodys');

			await w.interact('door');
			await w.use('key', 'door');
			expect(w.room.id).toBe('andrewDoor');
			await w.interact('stairs');
			await w.interact('map');
			await w.goTo('andrewStreet', 'map');
			expect(w.said).not.toContain('andrewStreet.releaseDayReleaseDay');

			await sleep(w);
			await w.goTo('andrewStreet', 'map');
			expect(w.said).toContain('andrewStreet.releaseDayReleaseDay');
		});

		it('a locked door and a dark flat bring the electrician, and the electrician lets Marinel in', async () => {
			const w = await Walkthrough.at('iceAndrew');
			await interviewIce(w);
			await w.goTo('house', 'door');
			await w.interact('fridge');
			await w.use('bottle', 'tap');
			expect(w.has('waterBottle')).toBeTrue();

			await w.goTo('andrewStreet', 'map');
			await w.interact('door');
			await w.interact('doormat');
			await w.use('key', 'door');
			expect(w.canClick('fuses')).toBeFalse();
			await w.interact('cabinet');
			await w.interact('fuses');
			expect(w.flag('fusesOut')).toBeTrue();
			await w.interact('door');
			await w.use('key', 'door');
			expect(w.has('key')).toBeFalse();
			await w.interact('stairs');
			expect(w.said).toContain('andrewStreet.theyCutPowerHowCould');

			await w.interact('door');
			await w.interact('bell');
			expect(w.said).toContain('andrewDoor.heyQueueUp');
			await w.use('waterBottle', 'electrician');
			await w.answer('andrewDoor.macrospore').interact('bell');
			expect(w.room.id).toBe('andrewDoor');
			await w.answer('andrewDoor.electrician2', 'andrew.doYouAlwaysSit', 'andrew.whereDoesMrOldaLive').interact('bell');
			expect(w.room.id).toBe('andrewFlat');
			expect(w.has('deadReceiver')).toBeTrue();
			expect(w.reached('radio')).toBeTrue();
		});

		it('Ice gives one interview a decade, and the fridge is empty once the bottle is out', async () => {
			const w = await Walkthrough.at('iceAndrew');
			await interviewIce(w);
			await iceCubes(w);
			await w.interact('fridge');
			expect(w.has('bottle')).toBeTrue();
			await w.interact('fridge');
			expect(w.said).toEqual(['house.emptyApartFromLight']);

			await w.goTo('iceBlock', 'map');
			await w.use('iceCubes', 'window');
			expect(w.said).toEqual(['iceBlock.hesHadHisInterviewOnce']);
		});

		it('Uvula and Cpt. Vlada only joke about each other once both have talked', async () => {
			const w = await Walkthrough.at('iceAndrew');
			await w.lookAtItem('pencils');
			expect(w.said).toEqual(['items.onePencilLeftOtherThree']);
			await w.goTo('uvulaCave', 'map');
			expect(w.canClick('chest')).toBeTrue();
			expect(w.canClick('tray')).toBeFalse();
			await w.answer('uvula.whatAboutCptVlada', 'uvula.goodbye').interact('uvula');
			expect(w.said).toContain('uvulaCave.vladaFedYouThenYouve');

			await w.goTo('vladaHouse', 'map');
			await w.interact('intercom');
			await w.answer('vlada.whatAboutUvula', 'vlada.goodbye').interact('vlada');
			expect(w.said).toContain('vladaHall.uvulaHasHisGold');
		});

		it('Andrew\'s door and bells tell whether he is out, and with the power on he goes back to his game', async () => {
			const w = await Walkthrough.at('iceAndrew');
			await interviewIce(w);
			await w.goTo('andrewStreet', 'map');
			await w.interact('bells');
			expect(w.said).toEqual(['andrewStreet.nobodyHomeHesOutBuying']);
			await w.interact('door');
			await w.look('door');
			expect(w.said).toEqual(['andrewDoor.andrewsDoorSticker']);
			await w.interact('bell');
			expect(w.said).toEqual(['andrewDoor.nobodyHomeHesOutBuying']);
			expect(w.canClick('electrician')).toBeFalse();
			await w.interact('doormat');
			await w.interact('doormat');
			expect(w.said).toEqual(['andrewDoor.keyIsInMyPocket']);

			await w.use('key', 'door');
			await w.look('computer');
			expect(w.said).toEqual(['andrewFlat.andrewsComputerMidGame']);
			await w.interact('computer');
			expect(w.said).toEqual(['andrewFlat.iDontWantToLose']);
			await w.interact('cabinet');
			await w.interact('cabinet');
			expect(w.said).toEqual(['andrewFlat.shoesPushedAsideBehindThem']);
			await w.look('fuses');
			expect(w.said).toEqual(['andrewFlat.threeScrewInFusesWhole']);

			await w.interact('door');
			await w.look('door');
			expect(w.said).toEqual(['andrewDoor.andrewsDoorUnlockedAndOpen']);
			await w.interact('door');
			expect(w.room.id).toBe('andrewFlat');
			await w.interact('door');
			await w.use('key', 'door');
			await w.interact('stairs');
			expect(w.said).toContain('andrewStreet.backAtComputerHeWont');
			await w.interact('bells');
			expect(w.said).toEqual(['andrewStreet.nobodyAnswersFromWindowUpstairs']);
			await w.interact('door');
			await w.interact('bell');
			expect(w.said).toEqual(['andrewDoor.nobodyAnswersIceWasRight']);
		});

		it('the electrician sleeps it off on the landing, and Andrew, once interviewed, is deaf again', async () => {
			const w = await Walkthrough.at('iceAndrew');
			await interviewIce(w);
			await w.goTo('house', 'door');
			await w.interact('fridge');
			await w.use('bottle', 'tap');
			await w.goTo('andrewStreet', 'map');
			await w.interact('door');
			await w.interact('doormat');
			await w.use('key', 'door');
			await w.interact('cabinet');
			await w.interact('fuses');
			await w.interact('fuses');
			expect(w.said).toEqual(['andrewFlat.theyreOutAnyMore']);
			await w.look('fuses');
			expect(w.said).toEqual(['andrewFlat.fusesUnscrewedTurnEnough']);
			await w.look('computer');
			expect(w.said).toEqual(['andrewFlat.computerDeadSomewhereGame']);

			await w.interact('door');
			await w.use('key', 'door');
			await w.interact('stairs');
			await w.interact('door');
			await w.look('electrician');
			expect(w.said).toEqual(['andrewDoor.electricianInBlueOveralls']);
			await w.interact('electrician');
			expect(w.said).toContain('andrewDoor.soImNotDisturbingIm');
			await w.use('waterBottle', 'electrician');
			await w.look('electrician');
			expect(w.said).toEqual(['andrewDoor.electricianOutColdAndSmiling']);
			await w.interact('electrician');
			expect(w.said).toEqual(['andrewDoor.letHimSleepHesEarned']);
			await w.interact('stairs');
			expect(w.said).toEqual([]);

			await w.interact('door');
			await w.answer('andrewDoor.electrician2', 'andrew.goodbye').interact('bell');
			expect(w.said).toContain('andrew.goThenIllSitHere');
			await w.interact('fuses');
			expect(w.said).toEqual(['andrewFlat.notWithAndrewHere']);
			await w.answer('andrew.whereDoesMrOldaLive').interact('andrew');
			expect(w.flag('andrewDone')).toBeTrue();
			await w.interact('andrew');
			expect(w.said).toEqual(['andrew.heCantHearMeLevel']);
			await w.interact('computer');
			expect(w.said).toEqual(['andrewFlat.andrewsIdSoonerTouchSleeping']);
			await w.interact('fuses');
			expect(w.said).toEqual(['andrewFlat.notWithAndrewHere']);
		});
	});

	describe('Radio', () => {
		const chemicals = ['zinc', 'sulphuricAcid', 'ammoniumChloride', 'carbonRod', 'manganeseDioxide'];

		it('the night show on the rebuilt receiver gives Olda\'s address', async () => {
			const w = await Walkthrough.at('radio');
			await sleep(w);
			expect(w.flag('radioDone')).toBeFalsy();
			await w.goTo('lab', 'house');
			await w.interact('zinc');
			expect(w.said).toContain('lab.iDontNeedAny');

			await w.goTo('fukInside', 'door');
			await w.use('deadReceiver', 'fuk');
			expect(w.has('receiver')).toBeTrue();
			expect(w.has('copperWire')).toBeTrue();
			await w.goTo('lab', 'house');
			for (const chemical of chemicals)
				await w.interact(chemical);

			await w.use('copperWire', 'burner');
			expect(w.said).toContain('lab.wireGoesOnPolesLast');
			await w.use('ammoniumChloride', 'burner');
			expect(w.said).toContain('lab.wrongOrderIShouldHave');
			expect(w.has('ammoniumChloride')).toBeFalse();

			await w.goTo('chemistry', 'door');
			expect(w.room.definition.chatter(w.api).flat()).toContain(['jarosova', 'chemistry.wirePolesLastAnyOther']);
			await w.goTo('lab', 'house');
			await w.interact('ammoniumChloride');
			await w.use('zinc', 'burner');
			await w.use('sulphuricAcid', 'burner');
			await w.use('carbonRod', 'burner');
			expect(w.said).toContain('lab.notOrderProfessorJarosovaGave');
			for (const chemical of chemicals)
				await w.interact(chemical);

			for (const item of [...chemicals, 'copperWire'])
				await w.use(item, 'burner');

			expect(w.has('battery')).toBeTrue();
			await w.interact('zinc');
			expect(w.said).toContain('lab.batteryIsMadeEnoughChemistry');
			await w.combine('battery', 'receiver');
			expect(w.has('workingReceiver')).toBeTrue();

			await w.goTo('pragueMap');
			expect(w.canClick('olda')).toBeFalse();
			await sleep(w);
			expect(w.said).toContain('house.forOurFriendAtEnd');
			expect(w.said).toContain('house.oldaIsInDejviceAfter');
			expect(w.flag('night')).toBeFalse();
			expect(w.has('workingReceiver')).toBeTrue();
			await w.goTo('pragueMap');
			expect(w.canClick('olda')).toBeTrue();
			expect(w.reached('olda')).toBeTrue();
		});

		it('the blackboard draws the battery, and the dish on the burner shows it as it grows', async () => {
			const w = await Walkthrough.at('radio');
			await w.goTo('chemistry', 'door');
			await w.look('blackboard');
			expect(w.said).toEqual([
				'chemistry.drawingOfBatteryZincCup'
			]);

			await w.goTo('fukInside', 'door');
			await w.use('deadReceiver', 'fuk');
			await w.goTo('lab', 'house');
			await w.look('burner');
			expect(w.said).toEqual([
				'lab.burnerOnTripodWithMetal'
			]);

			for (const chemical of chemicals)
				await w.interact(chemical);

			await w.use('zinc', 'burner');
			await w.look('burner');
			expect(w.said).toEqual(['lab.metalDishOnBurner']);
			for (const item of [...chemicals.slice(1), 'copperWire'])
				await w.use(item, 'burner');

			await w.combine('battery', 'receiver');
			await w.lookAtItem('workingReceiver');
			expect(w.said).toEqual(['items.receiverWorksAndrewListened']);
		});
	});

	describe('Mr. Olda', () => {
		const waitForSix = async w => {
			await w.goTo('oldaBuilding', 'map');
			await w.interact('bench');
			await w.interact('door');
			await w.interact('door');
		};

		it('the door is ajar only after six on the bench, and only until the night', async () => {
			const w = await Walkthrough.at('olda');
			await w.interact('olda');
			await w.interact('door');
			await w.interact('door');
			expect(w.said).toContain('oldaDoor.lockedMrOldaIsNot');

			await waitForSix(w);
			expect(w.room.id).toBe('oldaOffice');
			await sleep(w);
			await w.goTo('oldaDoor');
			await w.interact('door');
			expect(w.said).toContain('oldaDoor.lockedMrOldaIsNot');
		});

		it('the bench, the windows and the bell tell the evening from the day', async () => {
			const w = await Walkthrough.at('olda');
			await w.interact('olda');
			await w.look('windows');
			expect(w.said).toContain('oldaBuilding.rowsOfWindowsRows');
			await w.interact('door');
			await w.interact('bell');
			expect(w.said).toContain('oldaDoor.nobodyAnswersSomewhereDownCorridor');

			await w.interact('stairs');
			await w.interact('bench');
			expect(w.said).toContain('oldaBuilding.buildingEmptiesWindowsGoDark');
			await w.look('windows');
			expect(w.said).toContain('oldaBuilding.windowsHaveGoneDarkOne');
			await w.interact('bench');
			expect(w.said).toEqual(['oldaBuilding.itsPastSixAlreadyNo']);
			await w.interact('door');
			await w.interact('bell');
			expect(w.said).toContain('oldaDoor.bellRingsInsideNobodyComes');
		});

		it('Olda ignores every other advice, and after IDDQD only waits for the handcuffs', async () => {
			const w = await Walkthrough.at('olda');
			await waitForSix(w);
			expect(w.said).toContain('oldaOffice.gunfireMonsterScreamsMrOlda');
			await w.look('olda');
			expect(w.said).toContain('olda.mrOldaBusinessmanByDay');
			await w.answer('oldaOffice.neverMind').interact('olda');
			expect(w.said).toEqual([]);
			for (const advice of ['oldaOffice.jump', 'oldaOffice.lookBehindYou']) {
				await w.answer(advice).interact('olda');
				expect(w.said).toContain('oldaOffice.mrOldaPlaysOnHe');
			}

			await w.answer('oldaOffice.typeIddqd').interact('olda');
			expect(w.flag('oldaCaught')).toBeTrue();
			await w.look('olda');
			expect(w.said).toContain('olda.mrOldaHoldingOut');
			await w.look('computer');
			expect(w.said).toContain('oldaOffice.gameOverSaysScreen');
			await w.interact('olda');
			expect(w.said).toContain('oldaOffice.goOnThenCuffMe');

			await w.interact('door');
			await w.interact('door');
			expect(w.room.id).toBe('oldaOffice');
			expect(w.said).not.toContain('oldaOffice.gunfireMonsterScreamsMrOlda');
			expect(w.has('priceList')).toBeTrue();
			expect(w.has('reviewCopy')).toBeTrue();
		});

		it('Olda trusts only IDDQD, and the finished game from the briefcase ends the game', async () => {
			const w = await Walkthrough.at('olda');
			await waitForSix(w);
			await w.use('reviewCopy', 'olda');
			expect(w.said).toContain('oldaOffice.heDoesntLookUp');
			await w.answer('oldaOffice.shootWalls').interact('olda');
			expect(w.said).toContain('oldaOffice.mrOldaPlaysOnHe');
			await w.answer('oldaOffice.mrOldaImFromMacrospore').interact('olda');
			expect(w.flag('oldaCaught')).toBeFalsy();

			await w.answer('oldaOffice.typeIddqd').interact('olda');
			expect(w.said).toContain('oldaOffice.thatsDoomWhoAreYou');
			expect(w.said).toContain('oldaOffice.macrosporeIKnewIt');
			await w.use('reviewCopy', 'olda');
			expect(w.said).toContain('oldaOffice.darkForce299Kc');
			expect(w.said).toContain('oldaOffice.atThatPriceIMight');
			expect(w.said).toContain('oldaOffice.irenaYouCanAllStop');
			expect(w.has('priceList')).toBeFalse();
			expect(w.has('reviewCopy')).toBeFalse();
			expect(w.said).toContain('credits.gentlemenOurNewCracker');
			expect(w.said).toContain('credits.end');
			expect(w.said).toContain('credits.dedicatedToAllReaders');
			expect(w.quit).toBeTrue();
		});

		it('the door and the computer show whether Mr. Olda is in, and whether he is still playing', async () => {
			const w = await Walkthrough.at('olda');
			await w.lookAtItem('workingReceiver');
			expect(w.said).toEqual(['items.receiverRichardJohnNightShow']);
			await w.interact('olda');
			await w.interact('door');
			await w.look('door');
			expect(w.said).toEqual(['oldaDoor.mrOldasDoorShut']);

			await waitForSix(w);
			await w.look('computer');
			expect(w.said).toEqual(['oldaOffice.shooterCorridorsMonstersAndLot']);
			await w.interact('computer');
			expect(w.said).toEqual(['oldaOffice.notWhileHesPlayingHed']);
			await w.answer('oldaOffice.typeIddqd').interact('olda');
			await w.interact('computer');
			expect(w.said).toEqual(['oldaOffice.lastLevelCantBeWon']);
			await w.interact('door');
			await w.look('door');
			expect(w.said).toEqual(['oldaDoor.mrOldasDoorAjarThrough']);
		});
	});
});
