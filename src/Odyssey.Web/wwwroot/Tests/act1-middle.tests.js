import { hasBriefcase } from '../App/game/briefcase.js';
import { Walkthrough } from './walkthrough.js';

//walkthroughs of the middle of Act 1, from Dolphine to Shadow's feathers, one for each part of the story between two checkpoints,
//see docs/ACT1.md
describe('Act 1 walkthrough', () => {
	describe('Ludwig\'s receipt', () => {
		it('the gang takes the wallet on Cejl and the water pistol scares a receipt for Kleinert out of Ludwig', async () => {
			const w = await Walkthrough.at('dolphine');
			await w.answer('cejl.itsSealed').interact('cejl');
			expect(w.said).toContain('cejl.weLikeSealed');
			expect(w.flag('mugged')).toBeTrue();
			expect(w.state.inventory).toEqual([]);
			expect(hasBriefcase(w.api)).toBeFalse();
			await w.interact('pistol');
			expect(w.has('waterPistol')).toBeTrue();

			await w.interact('ludwig');
			expect(w.room.id).toBe('ludwigHouse');
			await w.interact('doorbells');
			expect(w.said).toContain('ludwigHouse.goAway');
			await w.use('waterPistol', 'ludwig');
			expect(w.said).toContain('ludwig.everybodyThreatensMePirate');
			await w.use('waterPistol', 'ludwig');
			expect(w.said).toEqual(['ludwig.putItAwayITold']);
			await w.answer('ludwig.iNeedExcaliburSubscriptionReceipt', 'ludwig.gangOnCejlTook', 'ludwig.writeItOrElse', 'ludwig.letMeThinkAboutIt',
				'ludwig.whatIsKleinertLike', 'ludwig.iNeedExcaliburSubscriptionReceipt', 'ludwig.kleinertWantsToSeeIt', 'ludwig.goodnight').interact('ludwig');

			expect(w.choices[1]).not.toContain('ludwig.kleinertWantsToSeeIt');
			expect(w.choices.at(-2)).toContain('ludwig.kleinertWantsToSeeIt');
			expect(w.canClick('ludwig')).toBeFalse();
			expect(w.said).toContain('ludwig.shootMeThenReceipt');
			expect(w.has('receipt')).toBeTrue();
			expect(w.reached('ludwig')).toBeTrue();
		});

		it('Ludwig comes to the door but talks to nobody until the water pistol is pointed at him', async () => {
			const w = await Walkthrough.at('dolphine');
			await w.answer('cejl.imJustPassingThrough').interact('cejl');
			await w.interact('ludwig');
			await w.interact('doorbells');
			expect(w.said).toEqual(['ludwigHouse.ring', 'ludwigHouse.whoRingsAtThisHour', 'ludwigHouse.idLikeToTalkAbout',
				'ludwigHouse.iTalkToNobodyAbout', 'ludwigHouse.goAway']);

			expect(w.choices).toEqual([]);
			await w.look('ludwig');
			expect(w.said).toEqual(['ludwig.martinLudwigPublisherOfExcalibur']);
			await w.interact('ludwig');
			expect(w.said).toContain('ludwigHouse.goAway');
			await w.interact('doorbells');
			expect(w.said).toEqual(['ludwigHouse.heIsRightHere']);
			expect(w.flag('threatenedLudwig')).toBeFalsy();

			await w.interact('cejl');
			await w.interact('ludwig');
			expect(w.canClick('ludwig')).toBeFalse();
		});

		it('the pawnshop keeps out of it until Ludwig has written the receipt', async () => {
			const w = await Walkthrough.at('dolphine');
			await w.answer('cejl.itsFromMacrospore').interact('cejl');
			await w.interact('pistol');
			await w.goTo('street', 'map');
			await w.interact('pawnshop');
			expect(w.said).toEqual(['pirate.tearGasNotToday']);
			await w.use('waterPistol', 'pawnshop');
			expect(w.said).toEqual(['pirate.tearGasNotToday']);
			expect(w.has('waterPistol')).toBeTrue();
		});

		it('what the gang takes with the briefcase is won back with what Marinel finds later', async () => {
			const w = await Walkthrough.at('dolphine');
			w.api.give('pencils');
			w.api.give('floppy');
			const before = [...w.state.inventory];
			await w.answer('cejl.itsSealed').interact('cejl');
			expect(w.state.inventory).toEqual([]);
			await w.interact('pistol');
			await w.interact('ludwig');
			await w.interact('doorbells');
			await w.use('waterPistol', 'ludwig');
			await w.answer('ludwig.whatIsKleinertLike', 'ludwig.iNeedExcaliburSubscriptionReceipt', 'ludwig.kleinertWantsToSeeIt', 'ludwig.goodnight')
				.interact('ludwig');

			expect(w.has('receipt')).toBeTrue();
			await w.goTo('street', 'map');
			await w.use('waterPistol', 'pawnshop');
			expect(w.said).toContain('pirate.creditNeedsPledge');
			await w.goTo('cejl', 'map');
			await w.use('tearGas', 'gang');
			expect(w.state.inventory).toEqual([...before, 'receipt']);
			expect(hasBriefcase(w.api)).toBeTrue();
		});

		it('the gang walks away with the briefcase before Marinel comes round, and is back when he returns', async () => {
			const w = await Walkthrough.at('dolphine'),
				gang = ['gang', 'gangSmoker', 'gangTosser'],
				say = w.say.bind(w),
				present = {};

			w.say = (actorId, text) => {
				present[text] = [...gang, 'sheriff'].filter(id => w.canClick(id));
				return say(actorId, text);
			};
			await w.answer('cejl.itsSealed').interact('cejl');
			expect(present['cejl.oh']).toEqual([...gang, 'sheriff']);
			expect(present['cejl.myBriefcaseGone']).toEqual([]);
			expect(gang.some(id => w.canClick(id))).toBeFalse();
			expect(w.player.toJSON()).toEqual(jasmine.objectContaining({ visible: true, sitting: false, pose: null }));

			await w.interact('ludwig');
			await w.interact('cejl');
			expect(gang.every(id => w.canClick(id))).toBeTrue();
			expect(w.canClick('sheriff')).toBeFalse();
			expect(w.api.actor('gang').x).toBe(180);
		});

		it('the gang only eyes Marinel once the wallet is gone', async () => {
			const w = await Walkthrough.at('dolphine');
			await w.answer('cejl.itsSealed').interact('cejl');
			await w.goTo('cejl', 'ludwig');
			await w.look('gang');
			expect(w.said).toEqual(['gang.gangTheyJustEyeMe']);
			await w.interact('gang');
			expect(w.said).toEqual(['gang.niceNothing']);
		});
	});

	describe('Kleinert\'s last word', () => {
		it('a program full of GOTO draws Urbánek away, and the receipt makes Kleinert talk until the dark force takes him', async () => {
			const w = await Walkthrough.at('ludwig');
			await w.interact('cejl');
			expect(w.said).toEqual([]);
			await w.interact('map');
			await w.interact('school');
			await w.interact('school');
			await w.interact('entrance');
			await w.interact('informatics');
			expect(w.room.id).toBe('informatics');

			await w.use('receipt', 'kleinert');
			expect(w.said).toEqual(['informatics.heDoesntEvenLook']);
			await w.interact('kleinert');
			expect(w.said).toContain('informatics.notNowWe');
			await w.answer('informatics.writelnHello').interact('computer');
			expect(w.said).toContain('informatics.notEvenGlance');
			await w.answer('informatics.forI1To10').interact('computer');
			expect(w.said).toContain('informatics.nodFromAfarNotEnough');
			expect(w.flag('urbanekLecturing')).toBeFalsy();

			await w.answer('informatics.10WritelnHelloGoto10').interact('computer');
			expect(w.flag('urbanekLecturing')).toBeTrue();
			await w.interact('kleinert');
			expect(w.said.at(-1)).toBe('informatics.questionsFirstProofThatYou');
			await w.use('receipt', 'kleinert');
			expect(w.said).toContain('informatics.itAlreadyTookOne');
			expect(w.has('receipt')).toBeFalse();
			expect(w.flag('urbanekLecturing')).toBeFalse();
			expect(w.canClick('kleinert')).toBeFalse();
			expect(w.reached('kleinert')).toBeTrue();
		});

		it('Kleinert falls before Urbánek calls for help, and the ambulance men are gone with him in the end', async () => {
			const w = await Walkthrough.at('ludwig'),
				men = ['ambulanceMan', 'ambulanceMate'].map(id => w.actors.get(id)),
				kleinert = w.actors.get('kleinert'),
				say = w.say.bind(w),
				seen = {};

			w.say = (actorId, text) => {
				seen[text] = { standing: kleinert.visible, card: w.canClick('chipCard'), men: men.filter(actor => actor.visible).length };
				return say(actorId, text);
			};
			await w.goTo('informatics', 'door');
			await w.answer('informatics.10WritelnHelloGoto10').interact('computer');
			await w.use('receipt', 'kleinert');
			expect(seen['informatics.tick']).toEqual({ standing: true, card: false, men: 0 });
			expect(seen['informatics.kleinertKleinertSomebodyCallAmbulance']).toEqual({ standing: false, card: true, men: 0 });
			expect(men.some(actor => actor.visible)).toBeFalse();
			expect(kleinert.toJSON()).toEqual(jasmine.objectContaining({ visible: false, pose: null }));
			expect(w.canClick('chipCard')).toBeTrue();
		});

		it('the classroom chats on its own until one GOTO program starts Urbánek lecturing, and geography stays locked', async () => {
			const w = await Walkthrough.at('ludwig');
			await w.goTo('informatics', 'door');
			await w.look('kleinert');
			expect(w.said).toEqual(['kleinert.janKleinertHeKnowsEveryones']);
			await w.interact('urbanek');
			expect(w.said).toEqual(['urbanek.oneMomentYoungManKleinert']);
			const chatter = w.room.definition.chatter(w.api);
			expect(chatter.length).toBe(7);
			expect(chatter.flat().every(([speaker]) => speaker === 'kleinert' || speaker === 'urbanek')).toBeTrue();
			await w.answer('informatics.10WritelnHelloGoto10').interact('computer');
			expect(w.room.definition.chatter(w.api)).toBeNull();
			await w.interact('urbanek');
			expect(w.said).toEqual(['urbanek.andEveryGotoYoungMan']);
			await w.interact('computer');
			expect(w.said).toEqual(['informatics.iHaveWrittenEnoughPrograms']);

			await w.interact('door');
			await w.interact('geography');
			expect(w.said).toEqual(['schoolCorridor.lockedGeographyIsNot']);
			await w.interact('informatics');
			expect(w.actors.get('urbanek').x).toBe(146);
			expect(w.actors.get('urbanek').dir).toBe('N');
			await w.interact('urbanek');
			expect(w.said).toEqual(['urbanek.andEveryGotoYoungMan']);
		});
	});

	describe('Haquel pays the trip', () => {
		it('the chip card opens Haquel\'s gate, and the news of Kleinert brings him to talk in the leaves', async () => {
			const w = await Walkthrough.at('kleinert');
			await w.interact('chipCard');
			expect(w.has('chipCard')).toBeTrue();
			await w.interact('door');
			await w.interact('way');
			await w.interact('square');
			await w.interact('map');
			expect(w.canClick('haquel')).toBeFalse();

			await w.interact('street');
			await w.interact('directory');
			expect(w.flag('knowsHaquel')).toBeTrue();
			await w.interact('map');
			await w.interact('haquel');
			expect(w.room.id).toBe('haquelVilla');
			await w.interact('gate');
			expect(w.said).toEqual(['haquelVilla.lockedItWantsCard']);
			await w.interact('door');
			expect(w.said).toEqual(['haquelVilla.iCantGet']);
			await w.use('chipCard', 'gate');
			expect(w.flag('gateOpen')).toBeTrue();
			await w.interact('door');
			expect(w.flag('readNote')).toBeTrue();

			await w.interact('map');
			await w.interact('school');
			await w.answer('haquel.hello', 'haquel.kleinertNamedDarkForce', 'haquel.howCanIHelpDundy', 'haquel.goodbye').interact('pile');
			expect(w.said).toContain('haquel.theresNobodyHere');
			expect(w.said).toContain('haquel.peopleHereOnlyTrustMan');
			expect(w.has('brazilTicket')).toBeFalse();
			expect(w.has('cash')).toBeTrue();
			expect(w.has('coin')).toBeTrue();
			expect(w.reached('haquel')).toBeTrue();
		});

		it('the grammar school leads straight to the map of Brno, which marks the square as the place Marinel has come from', async () => {
			const w = await Walkthrough.at('ludwig');
			await w.goTo('school', 'corridor');
			await w.interact('map');
			expect(w.room.id).toBe('brnoMap');
			expect(w.flag('brnoFrom')).toBe('square');
		});

		it('the directory means nothing before Kleinert dies', async () => {
			const w = await Walkthrough.at('ludwig');
			await w.goTo('street', 'map');
			await w.interact('directory');
			expect(w.said).toEqual(['street.thousandsOfNamesIDont']);
		});

		it('the directory finds Haquel once, the dolphin mask wants money, and the reader and the door show the gate open', async () => {
			const w = await Walkthrough.at('kleinert');
			await w.interact('chipCard');
			await w.goTo('street', 'map');
			await w.interact('directory');
			await w.interact('directory');
			expect(w.said).toEqual(['street.haquelPTickwaIHave']);
			await w.interact('shop');
			await w.interact('masks');
			expect(w.said).toEqual(['shop.dolphinMaskIHaveNo']);
			expect(w.has('mask')).toBeFalse();

			await w.answer('shopAssistant.howMuchIsDolphinMask', 'shopAssistant.nothingThanks').interact('shopAssistant');
			expect(w.said).toContain('shopAssistant.cashOnlySirNoCheques');
			expect(w.said).not.toContain('shop.dolphinMaskIHaveNo');
			expect(w.choices[1]).toContain('shopAssistant.howMuchIsDolphinMask');

			await w.goTo('haquelVilla', 'map');
			await w.look('reader');
			expect(w.said).toEqual(['haquelVilla.cardReaderItWantsChip']);
			await w.look('door');
			expect(w.said).toEqual(['haquelVilla.villaDoorBehindGate']);
			await w.use('chipCard', 'reader');
			expect(w.flag('gateOpen')).toBeTrue();
			await w.look('reader');
			expect(w.said).toEqual(['haquelVilla.readerGlowsGreenKleinertHad']);
			await w.look('door');
			expect(w.said).toEqual(['haquelVilla.villaDoorThereIsNote']);
		});
	});

	describe('Landing in Brazil', () => {
		it('the flame test points at lithium, and a ticket bought with Haquel\'s cash flies it to Brazil', async () => {
			const w = await Walkthrough.at('haquel');
			await w.interact('school');
			await w.interact('entrance');
			await w.interact('chemistry');
			const lesson = w.room.definition.chatter(w.api).flat();
			expect(lesson).toContain(['jarosova', 'chemistry.lithiumCarmineRed']);
			await w.interact('jarosova');
			expect(w.said).toEqual(['chemistry.youngManLessonIsInProgress', 'chemistry.doorIsBehindYou']);
			expect(w.room.id).toBe('schoolCorridor');

			await w.goTo('pragueMap');
			await w.interact('airport');
			await w.interact('gate');
			expect(w.said).toEqual(['airport.ticketPleaseNoTicketNo']);
			await w.interact('forms');
			expect(w.said).toEqual(['airport.nothingToFillInCash']);
			await w.interact('clerk');
			expect(w.said).toContain('airport.yourTicketAndYourChange');
			expect(w.has('cash')).toBeTrue();
			await w.answer('airport.notYet').interact('gate');
			expect(w.said).toContain('airport.holdOnTheyOnlyTrust');
			expect(w.room.id).toBe('airport');
			expect(w.has('brazilTicket')).toBeTrue();

			await w.interact('doors');
			await w.interact('house');
			await w.interact('lab');
			await w.interact('copperSulphate');
			expect(w.has('copperSulphate')).toBeTrue();
			await w.interact('lithiumSulphate');
			expect(w.has('lithiumSulphate')).toBeTrue();
			expect(w.has('copperSulphate')).toBeFalse();
			expect(w.said).toEqual(['lab.iPutOtherOneBack']);

			await w.interact('door');
			await w.interact('door');
			await w.interact('airport');
			await w.use('brazilTicket', 'gate');
			expect(w.room.id).toBe('brazilAirfield');
			expect(w.has('brazilTicket')).toBeFalse();
			expect(w.said).toContain('flightMap.toBrazil');
			expect(w.said).toContain('brazilAirfield.everyTime');
			expect(w.reached('brazil')).toBeTrue();
		});

		it('the blackboards teach, the clerk sees the ticket, and a jar taken twice goes back on its shelf', async () => {
			const w = await Walkthrough.at('haquel');
			await w.goTo('chemistry', 'door');
			await w.look('blackboard');
			expect(w.said).toEqual(['chemistry.flameColoursLithiumCarmineRed']);
			await w.goTo('physics', 'door');
			await w.look('blackboard');
			expect(w.said).toEqual(['physics.fMaUnderneathSomebodyHas']);
			await w.interact('houskova');
			expect(w.room.definition.chatter(w.api)[0][0]).toEqual(['houskova', 'physics.pendulumSwingsSameTime']);
			w.api.setFlag('act2');
			expect(w.room.definition.chatter(w.api)[0][0]).toEqual(['houskova', 'physics.quietPleaseQuiet']);
			await w.interact('houskova');
			expect(w.said).toContain('physics.studentPsstHeIsHere');
			w.api.setFlag('act2', false);

			await w.goTo('airport', 'map');
			await w.use('cash', 'counter');
			expect(w.has('brazilTicket')).toBeTrue();
			await w.interact('counter');
			expect(w.said).toEqual(['airport.youHaveTicketAlreadySir']);
			await w.goTo('lab', 'house');
			await w.interact('lithiumSulphate');
			await w.interact('lithiumSulphate');
			expect(w.said).toEqual(['lab.iHaveSomeAlready']);
			await w.use('lithiumSulphate', 'lithiumSulphate');
			expect(w.said).toEqual(['lab.backOnShelf']);
			expect(w.has('lithiumSulphate')).toBeFalse();
		});

		it('Haquel\'s cash buys no dolphin mask before the ticket, and what is left of it does', async () => {
			const w = await Walkthrough.at('haquel');
			await w.goTo('shop', 'street');
			await w.use('cash', 'shopAssistant');
			expect(w.said).toEqual(['shop.dolphinMaskNoFlightFirst']);
			expect(w.has('cash')).toBeTrue();
			expect(w.has('mask')).toBeFalse();

			await w.goTo('airport', 'map');
			await w.interact('counter');
			await w.goTo('shop', 'street');
			await w.interact('masks');
			expect(w.has('mask')).toBeTrue();
			expect(w.has('cash')).toBeFalse();
			expect(w.has('brazilTicket')).toBeTrue();
		});
	});

	describe('Dundy is free', () => {
		it('potatoes, a fish, a red fire and the rare wood buy the launcher that frees Dundy', async () => {
			const w = await Walkthrough.at('brazil');
			await w.interact('market');
			await w.interact('vegSeller');
			expect(w.said).toContain('vegSeller.fivePotatoesForDirections');
			await w.interact('huts');
			await w.interact('potatoes');
			await w.interact('market');
			await w.use('potatoes', 'vegSeller');
			expect(w.flag('knowsVillage')).toBeTrue();

			await w.interact('path');
			await w.interact('village');
			await w.interact('villagers');
			expect(w.said).toContain('villagers.fishWeWantFish');
			await w.interact('map');
			await w.interact('river');
			await w.use('coin', 'fisherman');
			expect(w.said).toEqual(['fisherman.forWhatIAmFishing']);
			await w.answer('fisherman.catchingAnything', 'fisherman.goodLuck').interact('fisherman');
			expect(w.choices[0]).not.toContain('fisherman.sinceDawnAndNotOne');
			expect(w.choices[1]).not.toContain('fisherman.catchingAnything');
			await w.answer('fisherman.whatDoYouFishFor', 'fisherman.sinceDawnAndNotOne', 'fisherman.goodLuck').interact('fisherman');
			expect(w.said).toContain('fisherman.notThatIBroughtAny');
			await w.use('coin', 'fisherman');
			expect(w.flag('fishermanGone')).toBeTrue();
			expect(w.has('coin')).toBeFalse();

			await w.interact('rod');
			await w.use('rod', 'water');
			expect(w.has('fish')).toBeTrue();
			await w.use('rod', 'water');
			expect(w.has('magazine')).toBeTrue();
			expect(w.said).toContain('river.neverStartWhatYouCant');
			await w.interact('follow');
			expect(w.room.id).toBe('camp');
			for (const target of ['litHut', 'dundy', 'guard', 'bush']) {
				await w.interact(target);
				expect(w.said).toEqual(['camp.itsRightOutInOpen']);
			}
			await w.walk(200, 170);
			expect(w.said).toEqual(['camp.itsRightOutInOpen']);
			expect(w.player.x).toBe(42);

			await w.interact('map');
			await w.interact('village');
			await w.use('fish', 'villagers');
			expect(w.has('ordinaryWood')).toBeTrue();
			await w.interact('map');
			await w.interact('station');
			await w.use('ordinaryWood', 'botanist');
			expect(w.said).toContain('station.itIsWrongWood');
			expect(w.flag('weaponDeal')).toBeTrue();
			await w.interact('map');
			await w.interact('village');
			await w.use('lithiumSulphate', 'fire');
			expect(w.flag('redFire')).toBeTrue();
			expect(w.has('rareWood')).toBeTrue();
			await w.interact('map');
			await w.interact('station');
			await w.use('rareWood', 'engineer');
			expect(w.has('launcher')).toBeTrue();

			await w.interact('map');
			await w.interact('camp');
			await w.use('launcher', 'bush');
			expect(w.said).toEqual(['camp.launcherIsEmpty']);
			await w.combine('magazine', 'launcher');
			await w.use('loadedLauncher', 'bush');
			expect(w.flag('guardInPit')).toBeTrue();
			await w.walk(200, 170);
			expect(w.player.x).toBe(200);
			await w.use('launcher', 'dundy');
			expect(w.has('bayonet')).toBeTrue();
			expect(w.has('launcher')).toBeTrue();
			expect(w.flag('dundyFree')).toBeFalsy();
			await w.lookAtItem('launcher');
			expect(w.said).toEqual(['items.bulletLauncherWithoutItsBayonet']);
			await w.use('launcher', 'dundy');
			expect(w.said).toEqual(['camp.bayonetIsOffAlreadyNow']);
			await w.use('bayonet', 'dundy');
			expect(w.flag('knowsShadow')).toBeTrue();
			expect(w.room.id).toBe('square');
			expect(w.said).toContain('flightMap.lovelyManPiratesMainContact');
			expect(w.said).toContain('square.shadowOfBeastDundySays');
			expect(w.reached('rescue')).toBeTrue();
		});

		it('a wrong salt only colours the fire', async () => {
			const w = await Walkthrough.at('brazil');
			w.state.flags.hutStarted = true;
			w.api.take('lithiumSulphate');
			w.api.give('tableSalt');
			await w.goTo('village', 'map');
			await w.use('tableSalt', 'fire');
			expect(w.said).toContain('village.shrugWrongColourBack');
			expect(w.flag('redFire')).toBeFalsy();
			expect(w.has('rareWood')).toBeFalse();
		});

		it('once the fisherman doubts the fish, the coin alone sends him for a beer, and the river gives one magazine', async () => {
			const w = await Walkthrough.at('brazil');
			await w.goTo('river', 'map');
			await w.answer('fisherman.catchingAnything', 'fisherman.whatDoYouFishFor', 'fisherman.sinceDawnAndNotOne',
				'fisherman.catchingAnything', 'fisherman.goodLuck').interact('fisherman');

			expect(w.said).toContain('fisherman.nothingYouWereRight');
			expect(w.flag('fishermanGone')).toBeFalsy();
			await w.use('coin', 'fisherman');
			expect(w.said).toContain('river.beerYesKeepRodThere');
			expect(w.flag('fishermanGone')).toBeTrue();
			expect(w.has('coin')).toBeFalse();

			await w.interact('rod');
			await w.use('rod', 'water');
			await w.use('rod', 'water');
			await w.use('rod', 'water');
			expect(w.said).toEqual(['river.theresNothingElseDownThere']);
		});

		it('the seller, the villagers, the chief and the engineer change their tune as the deal goes on', async () => {
			const w = await Walkthrough.at('brazil');
			await w.interact('market');
			await w.interact('huts');
			await w.interact('potatoes');
			await w.interact('market');
			await w.use('potatoes', 'vegSeller');
			await w.interact('vegSeller');
			expect(w.said).toEqual(['vegSeller.villageIsUpRiver']);
			await w.interact('airfield');
			expect(w.room.id).toBe('brazilAirfield');
			expect(w.said).toEqual([]);

			w.api.give('fish');
			await w.goTo('village', 'map');
			await w.use('fish', 'villagers');
			await w.interact('villagers');
			expect(w.said).toEqual(['villagers.rareTreeIsNot']);
			await w.look('fire');
			expect(w.said).toEqual(['village.campfireVillagersLitByNew']);
			await w.interact('chiefHut');
			await w.interact('chief');
			expect(w.said).toEqual(['chief.myPeopleTrustOnlyMan']);

			await w.goTo('station', 'map');
			await w.interact('engineer');
			expect(w.said).toEqual(['engineer.iDesignWeaponsHere']);
			await w.use('ordinaryWood', 'botanist');
			await w.interact('engineer');
			expect(w.said).toEqual(['engineer.bringRightWood']);

			await w.goTo('village', 'map');
			await w.use('lithiumSulphate', 'fire');
			await w.look('fire');
			expect(w.said).toEqual(['village.fireStillBurnsLittleRed']);
			await w.interact('villagers');
			expect(w.said).toEqual(['villagers.redFireManWelcomeRed']);
			await w.interact('chiefHut');
			await w.interact('chief');
			expect(w.said).toEqual(['chief.myPeopleTrustOnlyMan', 'chief.youAreThatManRare']);

			await w.goTo('station', 'map');
			await w.use('rareWood', 'engineer');
			await w.goTo('camp', 'map');
			await w.use('launcher', 'dundy');
			expect(w.said).toEqual(['camp.itsRightOutInOpen']);
			expect(w.has('bayonet')).toBeFalse();
			expect(w.flag('dundyFree')).toBeFalsy();
		});

		it('Ludwig pays for the floppy disk only with a review on it, and only once he talks', async () => {
			const w = await Walkthrough.at('dolphine');
			w.api.give('waterPistol');
			await w.goTo('ludwigHouse', 'cejl');
			await w.interact('doorbells');
			await w.use('floppy', 'ludwig');
			expect(w.said).toContain('ludwigHouse.iTalkToNobodyAbout');
			await w.use('waterPistol', 'ludwig');
			await w.use('floppy', 'ludwig');
			expect(w.said).toEqual(['ludwig.holidayReportsIPayFor']);
			expect(w.has('fee')).toBeFalse();

			w.state.flags.reviewReady = true;
			await w.use('floppy', 'ludwig');
			expect(w.said.slice(0, 3)).toEqual(['ludwig.iWroteGameReview', 'ludwig.keepThatPistolWhere', 'ludwig.hereItsOnThisDisk']);
			expect(w.has('fee')).toBeTrue();
		});

		it('a game review sold to Ludwig pays for another ticket, but a second salt is no use once the fire burns red', async () => {
			const w = await Walkthrough.at('brazil');
			w.state.flags.hutStarted = true;
			await w.goTo('village', 'map');
			await w.use('lithiumSulphate', 'fire');
			expect(w.flag('redFire')).toBeTrue();

			await w.goTo('brazilAirfield', 'map');
			await w.answer('brazilAirfield.notYet').interact('plane');
			expect(w.room.id).toBe('brazilAirfield');
			await w.answer('brazilAirfield.flyHome').interact('plane');
			expect(w.said).toContain('flightMap.backToPrague');
			expect(w.room.id).toBe('airport');
			await w.interact('gate');
			expect(w.said).toEqual(['airport.ticketPleaseNoTicketNo']);
			await w.interact('counter');
			expect(w.said).toEqual(['airport.ticketToBrazilThatWould']);
			await w.interact('forms');
			expect(w.said).toEqual(['airport.iHaveNothingToFill']);

			await w.goTo('house', 'door');
			await w.interact('computer');
			expect(w.said).toEqual(['house.iCouldFinishGame']);
			await w.goTo('street', 'map');
			await w.use('waterPistol', 'pawnshop');
			await w.goTo('cejl', 'map');
			await w.use('tearGas', 'gang');
			expect(w.has('floppy')).toBeTrue();

			await w.goTo('house', 'door');
			await w.answer('house.jailer').interact('computer');
			expect(w.said).toContain('house.gameOverNobodyWillRead');
			await w.answer('house.piano').interact('computer');
			expect(w.flag('reviewReady')).toBeTrue();
			await w.interact('computer');
			expect(w.said).toEqual(['house.thereIsReviewOnFloppy']);
			await w.goTo('ludwigHouse', 'cejl');
			await w.answer('ludwig.iWroteGameReview').interact('doorbells');
			expect(w.said).toContain('ludwig.keepThatPistolWhere');
			expect(w.has('fee')).toBeFalse();
			await w.use('floppy', 'ludwig');
			expect(w.said).toEqual(['ludwig.hereItsOnThisDisk', 'ludwig.twoPagesIPay', 'ludwig.justEnoughForPlaneTicket']);
			expect(w.has('fee')).toBeTrue();
			expect(w.has('floppy')).toBeTrue();
			expect(w.flag('reviewReady')).toBeFalse();
			await w.use('floppy', 'ludwig');
			expect(w.said).toEqual(['ludwig.iHavePaidYouAlready']);

			await w.goTo('airport', 'map');
			await w.use('fee', 'counter');
			expect(w.has('brazilTicket')).toBeTrue();
			await w.goTo('lab', 'house');
			await w.interact('copperSulphate');
			await w.goTo('airport', 'map');
			await w.use('brazilTicket', 'gate');
			expect(w.room.id).toBe('brazilAirfield');
			await w.goTo('village', 'map');
			await w.use('copperSulphate', 'fire');
			expect(w.said).toEqual(['village.fireHasDoneItsJob']);
			expect(w.has('copperSulphate')).toBeTrue();
		});
	});

	describe('Dolphine minds Shadow\'s house', () => {
		it('a dolphin mask at four o\'clock passes for Dolphine', async () => {
			const w = await Walkthrough.at('rescue');
			await w.interact('benches');
			expect(w.said).toEqual(['square.noTimeToSitAround']);
			await w.goTo('house', 'door');
			await w.interact('pencils');
			expect(w.has('pencils')).toBeTrue();

			await w.goTo('street', 'map');
			await w.interact('houses');
			await w.interact('shadow');
			expect(w.said).toContain('shadow.heIgnoresMeCompletely');
			await w.interact('shadowDoor');
			expect(w.said).toEqual(['houses.shadowIsStanding']);
			await w.look('calendar');
			expect(w.flag('sawCalendar')).toBeTrue();

			await w.interact('street');
			await w.interact('shop');
			await w.interact('masks');
			expect(w.has('mask')).toBeTrue();
			expect(w.has('cash')).toBeFalse();
			await w.interact('door');
			await w.interact('houses');
			await w.use('mask', 'shadow');
			expect(w.said).toEqual(['houses.dolphineYoureEarlyFourOclock']);

			await w.interact('street');
			await w.interact('map');
			await w.interact('school');
			await w.interact('benches');
			expect(w.flag('afternoon')).toBeTrue();
			await w.interact('map');
			await w.interact('street');
			await w.interact('houses');
			await w.use('mask', 'shadow');
			expect(w.room.id).toBe('shadowHall');
			expect(w.flag('raining')).toBeTrue();
			expect(w.reached('shadowHall')).toBeTrue();
		});

		it('with Dundy home the Brazil flights are over and the salts stay on the shelf', async () => {
			const w = await Walkthrough.at('rescue');
			await w.goTo('airport', 'map');
			await w.interact('gate');
			expect(w.said).toEqual(['airport.brazilFlightIsCancelledSir']);
			await w.interact('counter');
			expect(w.said).toEqual(['airport.noMoreFlightsToBrazil']);
			await w.goTo('lab', 'house');
			await w.interact('lithiumSulphate');
			expect(w.said).toEqual(['lab.dundyIsHomeNoMore']);
			expect(w.has('lithiumSulphate')).toBeFalse();
		});

		it('the bench waits for the mask, the shop sells one dolphin and the park gives one leaf', async () => {
			const w = await Walkthrough.at('rescue');
			await w.goTo('houses', 'street');
			await w.look('shadowDoor');
			expect(w.said).toEqual(['houses.shadowsDoorOpenShadowStands']);
			await w.look('calendar');
			await w.goTo('square', 'map');
			await w.interact('benches');
			expect(w.said).toEqual(['square.waitUntilFourAndThen']);
			expect(w.flag('afternoon')).toBeFalsy();
			await w.interact('leaves');
			expect(w.has('leaf')).toBeTrue();
			await w.interact('leaves');
			expect(w.said).toEqual(['square.oneLeafIsEnoughIm']);

			await w.goTo('shop', 'street');
			await w.look('masks');
			expect(w.said).toEqual(['shop.carnivalMasksCatDevilPigAnd']);
			await w.interact('masks');
			await w.look('masks');
			expect(w.said).toEqual(['shop.carnivalMasksCatDevilPig']);
			await w.interact('masks');
			expect(w.said).toEqual(['shop.oneDolphinIsEnough']);
			expect(w.has('mask')).toBeTrue();
		});

		it('the shop assistant sells the dolphin mask in conversation, and then has an opinion on it', async () => {
			const w = await Walkthrough.at('rescue');
			await w.goTo('shop', 'street');
			await w.answer('shop.dolphinMaskPlease').interact('shopAssistant');
			expect(w.choices[0]).not.toContain('shopAssistant.howMuchIsDolphinMask');
			expect(w.has('mask')).toBeTrue();
			expect(w.has('cash')).toBeFalse();

			await w.answer('shopAssistant.doesDolphinSuitMe', 'shopAssistant.nothingThanks').interact('shopAssistant');
			expect(w.said).toContain('shopAssistant.betterThanWhatIsUnder');
			expect(w.choices[0]).not.toContain('shop.dolphinMaskPlease');
		});
	});

	describe('Shadow moults', () => {
		it('format c: makes Shadow lie about Charvatská, and the last Enter makes him moult the Pirate\'s address', async () => {
			const w = await Walkthrough.at('shadowHall');
			await w.answer(null).interact('computer');
			expect(w.flag('unlocked')).toBeFalsy();
			await w.use('pencils', 'notepad');
			expect(w.flag('rubbedNotepad')).toBeTrue();
			await w.answer('BEAST', 'plumage', 'format c:').interact('computer');
			expect(w.flag('unlocked')).toBeTrue();
			expect(w.flag('format')).toBe('typed');
			expect(w.flag('shadowBack')).toBeTrue();

			await w.answer('format c:').interact('computer');
			expect(w.said).toEqual(['shadowHall.notYetThreatIsNo']);
			await w.answer('shadow.tellMeWherePirate', 'shadow.dontTouchThatComputer').interact('shadow');
			expect(w.said).toContain('shadow.pressItThenDosWill');
			await w.answer('format c:', 'y').interact('computer');
			expect(w.flag('format')).toBe('confirmed');
			await w.answer('Y').interact('computer');
			expect(w.said).toEqual(['shadowHall.firstIGiveHimOne']);
			await w.answer('shadow.itAskedITypedY', 'shadow.dontTouchThatComputer').interact('shadow');
			expect(w.flag('knowsCharvatska')).toBeTrue();
			await w.answer('Y').interact('computer');
			expect(w.said).toEqual(['shadowHall.notYetFirstICheck']);

			await w.interact('door');
			await w.interact('street');
			await w.interact('map');
			await w.interact('charvatska');
			await w.interact('bell');
			expect(w.said).toContain('charvatska.shadowLiedOfCourseHe');
			await w.interact('map');
			await w.interact('street');
			await w.interact('houses');
			await w.interact('shadowDoor');
			await w.answer('shadow.charvatskaWasGrandmotherWithTea', 'shadow.dontTouchThatComputer').interact('shadow');
			expect(w.said).toContain('shadow.wasTeaGoodAtLeast');

			await w.answer('Y', null).interact('computer');
			expect(w.flag('format')).toBe('done');
			expect(w.said).toContain('shadowHall.myDiskMyBeautifulDisk');
			await w.interact('feathers');
			expect(w.said).toContain('shadowHall.thereIsWritingInsideFeather');
			expect(w.flag('raining')).toBeFalse();
			expect(w.reached('feather')).toBeTrue();

			await w.interact('feathers');
			expect(w.said).toEqual(['shadowHall.theyAllSaySame']);
			await w.look('computer');
			expect(w.said).toEqual(['shadowHall.emptyDiskInGrievingComputer']);
			await w.interact('computer');
			expect(w.said).toEqual(['shadowHall.theresNothingLeft']);
		});

		it('the DOS prompt knows a few commands, and a wrong command, N or a wrong key calls the format off', async () => {
			const w = await Walkthrough.at('shadowHall');
			await w.look('computer');
			expect(w.said).toEqual(['shadowHall.shadowsComputer']);
			await w.look('notepad');
			expect(w.said).toEqual(['shadowHall.notepadTopSheetIsBlank']);
			await w.use('pencils', 'notepad');
			await w.look('notepad');
			expect(w.said).toEqual(['shadowHall.notepadShadedWithPencilPlumage']);
			await w.answer('plumage', 'ver', 'dir', 'cls', 'win', 'exit').interact('computer');
			expect(w.flag('unlocked')).toBeTrue();
			expect(w.flag('format')).toBeFalsy();
			await w.answer(null).interact('computer');
			await w.answer('format c:').interact('computer');
			expect(w.flag('shadowBack')).toBeTrue();
			await w.use('mask', 'shadow');
			expect(w.said).toEqual(['shadow.niceTryRealDolphineNever']);

			await w.answer(null).interact('computer');
			expect(w.flag('format')).toBe('typed');
			await w.answer('format d:').interact('computer');
			expect(w.flag('format')).toBeFalse();
			await w.answer('format c:').interact('computer');
			expect(w.flag('format')).toBe('typed');
			await w.answer('shadow.tellMeWherePirate', 'shadow.dontTouchThatComputer').interact('shadow');
			await w.answer('format c:', null).interact('computer');
			expect(w.flag('format')).toBe('typed');
			await w.answer('format c:', 'x', 'n').interact('computer');
			expect(w.flag('format')).toBeFalse();

			await w.answer('format c:').interact('computer');
			await w.answer('format c:', 'y').interact('computer');
			expect(w.flag('format')).toBe('confirmed');
			await w.answer(null).interact('computer');
			expect(w.flag('format')).toBe('confirmed');
			await w.answer('n').interact('computer');
			expect(w.flag('format')).toBeFalse();
		});

		it('after four the bench is no use, and Shadow\'s door is Dolphine\'s', async () => {
			const w = await Walkthrough.at('shadowHall');
			await w.interact('door');
			await w.look('shadowDoor');
			expect(w.said).toEqual(['houses.shadowsDoorDolphineHasRun']);
			await w.goTo('square', 'map');
			await w.interact('benches');
			expect(w.said).toEqual(['square.itsPastFourAlreadyNo']);
		});
	});
});
