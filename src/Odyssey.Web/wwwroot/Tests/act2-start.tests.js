import { Walkthrough } from './walkthrough.js';

//walkthroughs of the start of Act 2, one for each part of the story between two checkpoints, see docs/ACT2.md
describe('Act 2 walkthrough', () => {
	describe('Irena\'s address', () => {
		it('the woman at Orion steps beside Marinel wherever he stops', async () => {
			const w = await Walkthrough.at('topEditors'),
				woman = w.api.actor('receptionist');

			await w.goTo('orion', 'door');
			for (const [x, y] of [[100, 175], [220, 166], [285, 188]]) {
				await w.api.walk(x, y);
				w.room.definition.onUpdate(w.api);
				expect(Math.abs(woman.x - x)).toBe(28);
			}
		});

		it('the Score stand at Invex gives Irena\'s address, which puts her house on the map', async () => {
			const w = await Walkthrough.at('act2');
			expect(w.flag('woke')).toBeTrue();
			await w.interact('door');
			expect(w.room.id).toBe('pragueMap');
			expect(w.canClick('irena')).toBeFalse();

			await w.interact('station');
			await w.interact('invex');
			await w.interact('sigma');
			await w.answer('keeper.scoreOrExcaliburWhich', 'keeper.whoseReviewsDoYouLike', 'keeper.whereCouldIFindIrena', 'keeper.goodbye')
				.interact('keeper');

			expect(w.said).toContain('keeper.skalkaPragueIllRememberThat');
			expect(w.reached('irena')).toBeTrue();

			await w.interact('map');
			await w.interact('brno');
			await w.interact('station');
			await w.interact('irena');
			expect(w.room.id).toBe('irenaHouse');
		});

		it('the Vision shop shows what originals cost and sells nothing to Marinel', async () => {
			const w = await Walkthrough.at('act2');
			await w.interact('door');
			expect(w.isDone('vision')).toBeFalse();
			await w.interact('vision');
			expect(w.room.id).toBe('visionOutside');
			await w.interact('door');
			expect(w.room.id).toBe('vision');
			await w.look('adventures');
			expect(w.said).toEqual(['vision.castleOfSevenKeysMacrospore']);
			await w.look('simulators');
			expect(w.said).toEqual(['vision.zephyr301690PreviousAgent']);
			w.api.setFlag('knowsSimmers');
			await w.look('simulators');
			expect(w.said).toEqual(['vision.zephyr301690']);
			await w.interact('simulators');
			expect(w.said).toEqual(['vision.notOnMyWallet']);
			await w.look('poster');
			expect(w.said[0]).toBe('vision.darkForceComingSoonPre');
			await w.interact('visionClerk');
			expect(w.said).toEqual(['visionClerk.originalsOnlySirWithBox', 'visionClerk.andPriceOfUsedCar']);

			await w.interact('door');
			await w.interact('map');
			expect(w.room.id).toBe('pragueMap');
			expect(w.isDone('vision')).toBeTrue();
		});
	});

	describe('Irena', () => {
		it('Irena names Peter Lee for the story of the bust, and catches every exaggeration', async () => {
			const w = await Walkthrough.at('irena');
			await w.interact('door');
			expect(w.said).toEqual(['irenaHouse.lockedThereIsBell']);
			await w.interact('bell');
			expect(w.room.id).toBe('irenaRoom');
			expect(w.said).toContain('irenaRoom.irenaItsOldaMan');

			await w.answer(
				'irena.whereDoesMrOldaLive',
				'irena.twentyBlackSheriffsJumpedMe',
				'irena.pirateLockedHimself',
				'irena.hePulledLaserPistol',
				'irena.goodbye'
			).interact('irena');

			expect(w.said).toContain('irena.thereWereTwoOfThem');
			expect(w.said).toContain('irena.callingInHelpClassic');
			expect(w.said).toContain('irena.hePulledReceiptBookPage');
			expect(w.said).toContain('irena.goodPuzzlesWeakEnding');
			expect(w.reached('peterLee')).toBeTrue();

			await w.interact('door');
			await w.interact('map');
			await w.interact('bar');
			expect(w.room.id).toBe('barOutside');
		});

		it('Irena\'s door stays open once she has called down', async () => {
			const w = await Walkthrough.at('irena');
			await w.interact('bell');
			await w.interact('door');
			await w.interact('door');
			expect(w.room.id).toBe('irenaRoom');
		});
	});

	describe('Peter Lee drinks for the magazine', () => {
		it('six drinks on the tab loosen Peter Lee, and flattery gets his cheque for the bill', async () => {
			const w = await Walkthrough.at('peterLee');
			await w.interact('door');
			await w.interact('peterLee');
			expect(w.said).toEqual(['actors.masterDoesNotSpeak']);

			await w.answer('barman.whatIsHeDrinking', 'barman.thenPourHimBeer').interact('barman');
			expect(w.said).toContain('bar.nothingOneOfUsHas');
			for (let drink = 1; drink < 6; drink++)
				await w.answer('barman.anotherOneForHimWhatever').interact('barman');

			expect(w.said).toContain('bar.friendMyDearestFriendAsk');

			await w.answer(
				'peterLee.whoWouldKnow',
				'peterLee.aboutBillMaster',
				'peterLee.butYouWereDrinking',
				'peterLee.weCouldSplitIt',
				'peterLee.theySayTrueMasterSigns'
			).interact('peterLee');

			expect(w.said).toContain('peterLee.masterDoesNotDrinkMaster');
			expect(w.flag('knowsSimmers')).toBeTrue();
			expect(w.has('cheque')).toBeTrue();
			expect(w.flag('peterLeeAsleep')).toBeTrue();

			await w.interact('door');
			expect(w.said).toEqual(['bar.notSoFastBill']);
			await w.use('cheque', 'bill');
			expect(w.flag('billPaid')).toBeTrue();
			await w.interact('door');
			expect(w.room.id).toBe('barOutside');
			expect(w.reached('simmers')).toBeTrue();
		});

		it('Peter Lee loosens with every drink and sleeps after the cheque, and the barman wants cash or a cheque', async () => {
			const w = await Walkthrough.at('peterLee');
			await w.interact('door');
			await w.look('peterLee');
			expect(w.said).toEqual(['peterLee.peterLeeKungFuMaster']);
			await w.answer('barman.whatIsHeDrinking', 'barman.thenPourHimBeer').interact('barman');
			for (let drink = 1; drink < 6; drink++)
				await w.answer('barman.anotherOneForHimWhatever').interact('barman');

			await w.look('peterLee');
			expect(w.said).toEqual(['peterLee.peterLeeConsiderablyLessStraight']);

			await w.answer('peterLee.whoWouldKnow', 'peterLee.restMaster').interact('peterLee');
			await w.answer('barman.aboutBill', 'barman.nothingThanks').interact('barman');
			expect(w.said).toContain('barman.cashOrChequeNotPromise');
			await w.answer('peterLee.aboutBillMaster', 'peterLee.theySayTrueMasterSigns').interact('peterLee');
			await w.look('peterLee');
			expect(w.said).toEqual(['peterLee.peterLeeAsleepOnBar']);
			await w.interact('peterLee');
			expect(w.said).toEqual(['peterLee.zzzHaiZzz']);

			await w.answer('barman.aboutBill', 'barman.nothingThanks').interact('barman');
			expect(w.said).toContain('barman.hereCheque');
			expect(w.flag('billPaid')).toBeTrue();
			expect(w.has('cheque')).toBeFalse();
		});

		it('Peter Lee\'s cheque can be handed to the barman himself', async () => {
			const w = await Walkthrough.at('peterLee');
			await w.interact('door');
			await w.answer('barman.whatIsHeDrinking', 'barman.thenPourHimBeer').interact('barman');
			for (let drink = 1; drink < 6; drink++)
				await w.answer('barman.anotherOneForHimWhatever').interact('barman');

			w.answer('peterLee.whoWouldKnow', 'peterLee.aboutBillMaster', 'peterLee.theySayTrueMasterSigns');
			await w.interact('peterLee');
			await w.use('cheque', 'barman');
			expect(w.said).toEqual(['bar.chequeSignedWithKickHes']);
			expect(w.flag('billPaid')).toBeTrue();
		});
	});

	describe('Penguin and Bob', () => {
		it('a pencilled sequel wins Penguin\'s recommendation, and Spectral Software\'s invitation wins Bob', async () => {
			const w = await Walkthrough.at('simmers');
			await w.interact('penguin');
			await w.interact('door');
			expect(w.said).toEqual(['penguinHouse.lockedThereIsBell']);
			await w.interact('bell');
			expect(w.said).toContain('penguinInside.planesYesOldaNo');
			await w.answer('penguin.tellMeAboutPlanesThen', 'penguin.goodbye').interact('penguin');
			expect(w.flag('knowsStrikeCaptain')).toBeTrue();

			await w.interact('door');
			await w.interact('map');
			await w.interact('orion');
			await w.interact('orion');
			await w.answer('receptionist.couldIHaveEmptyStrike', 'receptionist.goodbye').interact('receptionist');
			expect(w.has('strikeCaptainBox')).toBeTrue();
			await w.combine('pencils', 'strikeCaptainBox');
			expect(w.has('sequelBox')).toBeTrue();

			await w.interact('door');
			await w.interact('map');
			await w.interact('penguin');
			await w.interact('bell');
			await w.answer(null).use('sequelBox', 'penguin');
			expect(w.said).toContain('penguinInside.itsCollectorsEditionUnopened');
			expect(w.has('sequelBox')).toBeTrue();
			await w.answer('penguinInside.soAboutThatInterview').use('sequelBox', 'penguin');
			expect(w.said).toContain('penguinInside.interviewLaterFirstLetsSee');
			expect(w.has('recommendation')).toBeFalse();

			w.answer('penguinInside.finestSimulatorEverMade', 'penguinInside.soAboutThatInterview');
			await w.use('sequelBox', 'penguin');
			expect(w.flag('penguinDone')).toBeTrue();
			expect(w.has('sequelBox')).toBeFalse();
			await w.combine('pencils', 'recommendation');
			expect(w.has('filledRecommendation')).toBeTrue();

			await w.interact('door');
			await w.interact('map');
			await w.interact('bob');
			await w.interact('door');
			expect(w.said).toContain('bobShack.nobodysHomeEspeciallyNot');
			await w.use('filledRecommendation', 'door');
			expect(w.room.id).toBe('bobInside');
			await w.answer('bob.imPilot', 'bob.goodbye').interact('bob');
			expect(w.flag('bobWantsProof')).toBeTrue();

			await w.interact('door');
			await w.interact('map');
			await w.interact('house');
			await w.interact('zephyr');
			expect(w.has('registrationCard')).toBeTrue();
			await w.combine('pencils', 'registrationCard');
			expect(w.has('filledCard')).toBeFalse();
			await w.answer('house.withWindBehindYou').interact('computer');
			expect(w.flag('zephyrDone')).toBeFalsy();
			await w.answer('house.intoWind').interact('computer');
			expect(w.flag('zephyrDone')).toBeTrue();
			await w.combine('pencils', 'registrationCard');
			expect(w.has('filledCard')).toBeTrue();

			await w.interact('door');
			await w.interact('pizza');
			await w.use('filledCard', 'mailbox');
			expect(w.flag('cardPosted')).toBeTrue();
			await w.interact('map');
			await w.interact('house');
			await w.interact('bed');
			expect(w.said).toContain('house.somethingDropsThroughLetterSlot');
			await w.interact('invitation');
			expect(w.has('invitation')).toBeTrue();

			await w.interact('door');
			await w.interact('bob');
			await w.interact('door');
			expect(w.room.id).toBe('bobInside');
			await w.use('invitation', 'bob');
			expect(w.flag('knowsKennedy')).toBeTrue();
			expect(w.reached('kennedyFuk')).toBeTrue();
		});

		it('the airport has nowhere to fly yet, Penguin is not won by model planes, and Bob wants a pilot', async () => {
			const w = await Walkthrough.at('simmers');
			await w.interact('airport');
			await w.interact('forms');
			expect(w.said).toEqual(['airport.flyWhereNobodyINeed']);

			await w.interact('doors');
			await w.interact('orion');
			await w.interact('orion');
			await w.answer('receptionist.goodbye').interact('receptionist');
			expect(w.choices[0]).not.toContain('receptionist.couldIHaveEmptyStrike');
			await w.interact('door');
			await w.interact('map');
			await w.interact('penguin');
			await w.interact('bell');
			await w.answer('penguin.tellMeAboutPlanesThen', 'penguin.goodbye').interact('penguin');
			await w.interact('door');
			await w.interact('map');
			await w.interact('orion');
			await w.interact('orion');
			await w.answer('receptionist.couldIHaveEmptyStrike', 'receptionist.goodbye').interact('receptionist');
			await w.combine('pencils', 'strikeCaptainBox');
			await w.interact('door');
			await w.interact('map');
			await w.interact('penguin');
			await w.interact('bell');
			await w.answer('penguinInside.niceModelPlanes').use('sequelBox', 'penguin');
			expect(w.said).toContain('penguinInside.mmLetsSeeItRun');
			expect(w.has('sequelBox')).toBeTrue();
			w.answer('penguinInside.finestSimulatorEverMade', 'penguinInside.soAboutThatInterview');
			await w.use('sequelBox', 'penguin');
			await w.interact('penguin');
			expect(w.said).toEqual(['penguin.stillUnopenedICheckEvery']);

			await w.combine('pencils', 'recommendation');
			await w.interact('door');
			await w.interact('map');
			await w.interact('bob');
			await w.use('filledRecommendation', 'door');
			await w.answer('bob.whereDoesMrOldaLive', 'bob.imPilot', 'bob.whereDoesMrOldaLive', 'bob.goodbye').interact('bob');
			expect(w.said).toContain('bob.iTalkToPilots');
			expect(w.said).toContain('bob.iTalkToPilotsProven');
		});
	});

	describe('Fuk', () => {
		it('Fuk talks after four points: the film, the Spectrum, the violin and the mixtape', async () => {
			const w = await Walkthrough.at('kennedyFuk');
			await w.interact('fuk');
			await w.interact('door');
			expect(w.said).toContain('fukInside.iWatchIPlay');

			await w.answer(
				'fuk.wouldYouPlayMeSomething',
				'fukInside.nice',
				'fuk.wouldYouPlayMeSomething',
				'fukInside.thatsNotSpectrumThatsOrchestra',
				'fuk.wouldYouPlayViolin',
				'fukInside.beautifulTrulyBeautiful',
				'fuk.wouldYouPlayViolin',
				'fukInside.iveNeverHeardAnythingLike',
				'fuk.goodbye'
			).interact('fuk');

			expect(w.said).toContain('fukInside.niceIsForPostcardsNo');
			expect(w.said).toContain('fukInside.liarIHeardItToo');
			expect(w.said).toContain('fukInside.thatsTwoPoints');

			await w.interact('door');
			await w.interact('map');
			await w.interact('station');
			await w.interact('street');
			await w.interact('videoBoss');
			await w.interact('scifi');
			expect(w.said).toEqual(['videoBoss.notThisOneFuk']);
			await w.interact('cyberpunk');
			expect(w.has('film')).toBeTrue();
			await w.interact('door');
			expect(w.room.id).toBe('street');
			await w.interact('map');
			expect(w.isDone('street')).toBeTrue();
			await w.interact('station');

			await w.interact('house');
			await w.interact('cassettes');
			expect(w.has('cassette')).toBeTrue();
			await w.interact('door');
			await w.interact('fuk');
			await w.interact('door');
			await w.use('film', 'fuk');
			expect(w.said).toContain('fukInside.threePoints');
			await w.use('cassette', 'fuk');
			expect(w.said).toContain('fukInside.fourPointsPerfectScore');
			expect(w.reached('kennedy')).toBeTrue();

			await w.interact('door');
			await w.interact('map');
			expect(w.canClick('uvula')).toBeFalse();
		});

		it('once Bob names Kennedy, Bob and the Zephyr box have nothing more, and the cassette rack gives one tape', async () => {
			const w = await Walkthrough.at('kennedyFuk');
			await w.interact('bob');
			await w.interact('door');
			await w.interact('bob');
			expect(w.said).toEqual(['bob.elitePilotBobHasRing']);

			await w.interact('door');
			await w.interact('map');
			await w.interact('house');
			await w.interact('zephyr');
			expect(w.said).toEqual(['house.onlyManualIsLeftFour']);
			await w.interact('computer');
			expect(w.said).toEqual(['house.iFinishedZephyr30']);
			await w.interact('cassettes');
			await w.interact('cassettes');
			expect(w.said).toEqual(['house.restAreBlankOrWorse']);
			expect(w.has('cassette')).toBeTrue();
		});

		it('Video-Boss is closed until Bob names Fuk, and its place is not greyed out', async () => {
			for (const checkpoint of ['pirate', 'act2']) {
				const w = await Walkthrough.at(checkpoint);
				await w.goTo('brnoMap');
				await w.interact('street');
				await w.look('videoBoss');
				expect(w.said).toEqual(['street.backInMinutePaperHas']);
				await w.interact('videoBoss');
				expect(w.said).toEqual(['street.lockedJustAsWellMacrospore']);
				expect(w.room.id).toBe('street');
				await w.interact('map');
				expect(w.isDone('street')).toBeFalse();
			}
		});
	});

	describe('Kennedy', () => {
		it('an unpaid ticket gets Marinel to New York, through a jail, to Kennedy and the cola can', async () => {
			const w = await Walkthrough.at('kennedy');
			await w.interact('airport');
			await w.interact('forms');
			expect(w.has('orderForm')).toBeTrue();
			await w.use('orderForm', 'clerk');
			expect(w.said).toContain('airport.nothingBusinessmanWouldWear');

			await w.interact('doors');
			await w.interact('house');
			await w.interact('wardrobe');
			expect(w.has('jacket')).toBeTrue();
			await w.interact('door');
			await w.interact('airport');
			await w.use('orderForm', 'clerk');
			expect(w.flag('ticketPrinted')).toBeTrue();
			await w.interact('ticket');
			expect(w.said).toEqual(['airport.afterYouPaySir']);

			await w.look('nameTag');
			await w.answer('airport.callClerksDirectLine', 'airport.congratulationsYouveWonCar').interact('booth');
			expect(w.flag('clerkAway')).toBeFalsy();
			w.answer('airport.callClerksDirectLine', 'airport.czechTelecomWeAreTesting');
			await w.interact('booth');
			expect(w.flag('clerkAway')).toBeTrue();
			await w.interact('ticket');
			expect(w.has('nyTicket')).toBeTrue();

			await w.answer('airport.imMacrosporeAgentOnMission').interact('gate');
			expect(w.room.id).toBe('airport');
			await w.answer('airport.lookAtThisJacketDoes').interact('gate');
			expect(w.said).toContain('flightMap.toNewYork');
			expect(w.room.id).toBe('nyAirport');
			expect(w.has('nyTicket')).toBeFalse();
			expect(w.has('waterPistol')).toBeTrue();

			await w.answer('nyAirport.priceListItsSealed').interact('checks');
			expect(w.said).toContain('nyAirport.airlinePragueTelexedUsOne');
			expect(w.room.id).toBe('prisonCell');
			expect(w.state.inventory).toEqual([]);
			await w.interact('bars');
			expect(w.said).toEqual(['prisonCell.solidNewYorkSteelBare']);
			await w.interact('bread');
			await w.use('file', 'bars');
			expect(w.room.id).toBe('guardRoom');
			expect(w.has('wallet')).toBeTrue();
			expect(w.has('jacket')).toBeTrue();
			expect(w.has('waterPistol')).toBeFalse();
			expect(w.has('launcher')).toBeFalse();

			await w.interact('door');
			await w.interact('payphone');
			expect(w.said).toContain('nyStreet.recordingYourHotlinePlanDoes');
			await w.answer('taxi.takeMeToMrKennedy', 'nyStreet.illPayInCzechCrowns').interact('taxiDriver');
			expect(w.choices[1]).not.toContain('nyStreet.putItOnMrKennedys');
			expect(w.room.id).toBe('nyStreet');
			await w.answer('taxi.takeMeToMrKennedy', 'nyStreet.putItOnMrKennedys').interact('taxiDriver');
			expect(w.room.id).toBe('kennedyVilla');

			await w.interact('door');
			expect(w.said).toContain('kennedyHall.byWayOfNewYork');
			await w.answer('kennedy.whereDoesMrOldaLive').interact('kennedy');
			expect(w.flag('kennedyDone')).toBeTrue();
			await w.interact('door');
			await w.interact('limousine');
			expect(w.said).toEqual(['kennedyVilla.somethingTellsMeIShouldnt']);
			await w.interact('trash');
			await w.interact('limousine');
			expect(w.said).toContain('flightMap.firstClassEvenSmoke');
			expect(w.room.id).toBe('airport');
			expect(w.has('colaCan')).toBeTrue();
			expect(w.reached('topEditors')).toBeTrue();

			await w.interact('clerk');
			expect(w.said).toContain('airport.mrSmithYouStillOwe');
			await w.interact('gate');
			expect(w.said).toEqual(['airport.noMoreNewYork']);
			await w.interact('forms');
			expect(w.said).toEqual(['airport.iveHadMyOneTrip']);
			await w.look('board');
			expect(w.said).toEqual(['airport.departuresNewYorkIsCrossed']);
			await w.look('gate');
			expect(w.said).toEqual(['airport.gate2MyNewYork']);
		});

		it('once Fuk has his four points, he only glows, and the rental has no second film', async () => {
			const w = await Walkthrough.at('kennedy');
			await w.interact('fuk');
			await w.interact('door');
			await w.interact('fuk');
			expect(w.said).toEqual(['fuk.fourPointsImStillGlowing']);

			await w.interact('door');
			await w.interact('map');
			await w.interact('station');
			await w.interact('street');
			await w.interact('videoBoss');
			await w.interact('videoClerk');
			expect(w.said).toEqual(['videoClerk.sciFiCyberpunkHorrorAction']);
			await w.interact('cyberpunk');
			expect(w.said).toEqual(['videoBoss.oneFilmIsEnoughFuk']);
		});

		it('the New York ticket takes a jacket, one order form and the clerk away, each in its turn', async () => {
			const w = await Walkthrough.at('kennedy');
			await w.interact('airport');
			await w.look('board');
			expect(w.said).toEqual(['airport.departuresNewYorkGate2']);
			await w.look('gate');
			expect(w.said).toEqual(['airport.gate2NewYorkReal']);
			await w.interact('gate');
			expect(w.said).toEqual(['airport.gate2NewYorkTicket']);
			await w.look('nameTag');
			await w.answer('airport.callClerksDirectLine').interact('booth');
			expect(w.said).toEqual(['airport.andSayWhatTheresNothing']);

			await w.interact('doors');
			await w.interact('house');
			await w.interact('wardrobe');
			await w.interact('wardrobe');
			expect(w.said).toEqual(['house.restIsShirtsIroned']);
			await w.interact('door');
			await w.interact('airport');
			await w.interact('clerk');
			expect(w.said).toEqual(['airport.certainlySirFillInOrder']);
			await w.interact('forms');
			await w.interact('forms');
			expect(w.said).toEqual(['airport.oneFormIsEnoughThey']);
			await w.use('orderForm', 'clerk');
			await w.interact('clerk');
			expect(w.said).toContain('airport.yourTicketIsReadyMr');

			await w.look('office');
			expect(w.said).toEqual(['airport.doorToBackOfficeStaff']);
			await w.answer('airport.callClerksDirectLine', 'airport.helloItsManWithOrder').interact('booth');
			expect(w.said).toContain('airport.fromBackOfficeYouCould');
			expect(w.flag('clerkAway')).toBeFalsy();
			w.answer('airport.callClerksDirectLine', 'airport.czechTelecomWeAreTesting');
			await w.interact('booth');
			await w.look('office');
			expect(w.said).toEqual(['airport.backOfficeSomebodyInThere']);
			await w.interact('counter');
			expect(w.said).toEqual(['airport.nobodyAtCounterJust']);
		});

		it('Kennedy, once he has talked, only sends his regards, and the trash can holds one can', async () => {
			const w = await Walkthrough.at('kennedy');
			await w.goTo('kennedyVilla', 'taxi');
			await w.interact('door');
			await w.answer('kennedy.whereDoesMrOldaLive').interact('kennedy');
			await w.interact('kennedy');
			expect(w.said).toEqual(['kennedy.uvulaAndCptVladaGive']);

			await w.interact('door');
			await w.interact('trash');
			await w.interact('trash');
			expect(w.said).toEqual(['kennedyVilla.onlyRichPeoplesRubbishLeft']);
			await w.interact('door');
			expect(w.room.id).toBe('kennedyHall');
			expect(w.said).toEqual([]);
		});
	});
});
