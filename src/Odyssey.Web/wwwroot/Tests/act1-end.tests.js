import { hasBriefcase } from '../App/game/briefcase.js';
import { Walkthrough } from './walkthrough.js';

//walkthroughs of the end of Act 1, one for each part of the story between two checkpoints, see docs/ACT1.md
describe('Act 1 walkthrough', () => {
	describe('The Pirate locks himself in', () => {
		it('the leaf brings the Pirate home, and the pencilled badge makes him lock himself in', async () => {
			const w = await Walkthrough.at('feather');
			await w.interact('door');
			expect(w.room.id).toBe('houses');
			await w.look('pirateDoor');
			expect(w.said).toEqual(['houses.piratesDoorNextDoor']);
			await w.interact('pirateDoor');
			expect(w.said).toEqual(['houses.lockedPirateIsNotHome']);
			await w.look('pirateBell');
			expect(w.flag('readPirateBell')).toBeTrue();

			await w.interact('street');
			await w.interact('directory');
			expect(w.flag('knowsPirateNumber')).toBeTrue();
			await w.interact('newsstand');
			expect(w.said).toEqual(['pirate.noMoneyGangHas']);
			await w.interact('pawnshop');
			expect(w.said).toContain('pirate.creditNeedsPledge');
			expect(w.has('tearGas')).toBeFalse();
			expect(w.has('waterPistol')).toBeTrue();
			await w.use('waterPistol', 'pawnshop');
			expect(w.said).not.toContain('pirate.creditNeedsPledge');
			expect(w.has('tearGas')).toBeTrue();
			expect(w.has('waterPistol')).toBeFalse();
			await w.interact('pawnshop');
			expect(w.said).toContain('pirate.payYourDebtThenWe');

			await w.interact('map');
			await w.interact('cejl');
			await w.use('tearGas', 'gang');
			expect(w.has('wallet')).toBeTrue();
			expect(w.has('priceList')).toBeTrue();
			expect(w.has('reviewCopy')).toBeTrue();
			expect(w.has('letter')).toBeTrue();
			expect(hasBriefcase(w.api)).toBeTrue();
			await w.look('gang');
			expect(w.said).toEqual(['gang.gangStillWeepingNobodyHas']);
			await w.interact('gang');
			expect(w.said).toEqual(['gang.sniff']);
			await w.interact('map');
			await w.interact('street');
			await w.interact('pawnshop');
			expect(w.has('badge')).toBeTrue();
			expect(w.has('waterPistol')).toBeTrue();
			await w.interact('pawnshop');
			expect(w.said).toEqual(['pirate.pawnbrokerTapsSignBuy']);
			await w.use('waterPistol', 'pawnshop');
			expect(w.has('waterPistol')).toBeTrue();

			await w.interact('map');
			await w.interact('school');
			await w.interact('leaves');
			await w.combine('pencils', 'leaf');
			expect(w.has('leafNote')).toBeTrue();
			await w.interact('map');
			await w.interact('street');
			await w.interact('houses');
			await w.use('leafNote', 'pirateDoor');
			expect(w.said).toContain('pirate.hundredBlankDisksWhere');
			await w.look('leaf');
			expect(w.said).toEqual(['houses.myLeafYourHundredBlank']);

			await w.use('badge', 'hoodedPirate');
			expect(w.said).toContain('pirate.policeOfWhatTraffic');
			expect(w.flag('pirateLocked')).toBeFalsy();
			await w.combine('pencils', 'badge');
			await w.use('softwareBadge', 'hoodedPirate');
			expect(w.reached('pirate')).toBeTrue();
			expect(w.canClick('leaf')).toBeFalse();
		});

		it('the Pirate\'s door, his bell and a leaf for him mean nothing before Marinel knows who lives there', async () => {
			const w = await Walkthrough.at('shadowHall');
			await w.interact('door');
			await w.look('pirateDoor');
			expect(w.said).toEqual(['houses.doorOfHouseNext']);
			await w.interact('pirateDoor');
			expect(w.said).toEqual(['houses.nobodyAnswersIDontEven']);
			await w.interact('pirateBell');
			expect(w.said).toEqual(['houses.bellWithNameIDont']);
			expect(w.flag('readPirateBell')).toBeFalsy();

			await w.interact('street');
			await w.interact('map');
			await w.interact('school');
			await w.interact('leaves');
			await w.combine('pencils', 'leaf');
			await w.interact('map');
			await w.interact('street');
			await w.interact('houses');
			await w.use('leafNote', 'pirateDoor');
			expect(w.said).toEqual(['pirate.iDontEvenKnowWho']);
			expect(w.has('leafNote')).toBeTrue();
		});

		it('the pawnbroker deals only once Ludwig has written the receipt', async () => {
			const w = await Walkthrough.at('dolphine');
			await w.goTo('street', 'map');
			await w.interact('pawnshop');
			expect(w.said).toEqual(['pirate.tearGasAndPoliceBadge']);
		});
	});

	describe('The calls and the newspaper', () => {
		it('the Pirate and the Software Police are called for two o\'clock, and the paper is bought', async () => {
			const w = await Walkthrough.at('pirate');
			await w.interact('street');
			await w.answer('pirate.callPirate').interact('booth');
			expect(w.flag('calledPirate')).toBeTrue();
			expect(w.has('mask')).toBeFalse();
			await w.answer('pirate.callSoftwarePolice').interact('booth');
			expect(w.flag('calledPolice')).toBeTrue();

			await w.interact('houses');
			expect(w.flag('meeting')).toBeFalsy();
			await w.interact('pirateDoor');
			expect(w.said).toEqual(['houses.lockedAndHeWontOpen']);
			await w.interact('street');
			await w.interact('newsstand');
			expect(w.said).toContain('pirate.piratesNumberPirateAdvertises');
			expect(w.reached('meeting')).toBeTrue();
			await w.interact('newsstand');
			expect(w.said).toEqual(['pirate.iHaveTodaysPaperAlready']);
		});

		it('the Pirate knows Marinel\'s voice without the mask', async () => {
			const w = await Walkthrough.at('pirate');
			await w.interact('street');
			w.api.take('mask');
			await w.answer('pirate.callPirate').interact('booth');
			expect(w.said).toEqual(['pirate.heKnowsMyVoiceNow']);
			expect(w.flag('calledPirate')).toBeFalsy();
		});
	});

	describe('The meeting at two', () => {
		it('the officer buys a game with the advert and Marinel\'s money and arrests the Pirate', async () => {
			const w = await Walkthrough.at('meeting');
			await w.interact('houses');
			expect(w.flag('meeting')).toBeTrue();
			expect(w.said).toContain('pirate.impersonatingOfficerHandsWhereWe');

			await w.use('wallet', 'officer');
			expect(w.said).toEqual(['pirate.weCantGoInWithout']);
			await w.use('newspaper', 'officer');
			expect(w.flag('showedAdvert')).toBeTrue();
			await w.interact('officer');
			expect(w.said).toEqual(['pirate.moneyFirstThenIAm']);
			await w.use('wallet', 'officer');
			expect(w.said).toContain('pirate.iExpectedMore');
			expect(w.room.id).toBe('pirateLair');
			expect(w.reached('lair')).toBeTrue();
		});
	});

	describe('The Pirate\'s confession', () => {
		it('the confession ends Act 1 back in Prague', async () => {
			const w = await Walkthrough.at('lair');
			expect(w.flag('searched')).toBeTrue();
			const early = await w.answer('pirate.youCouldHaveJustWaited').interact('pirate').catch(error => error);
			expect(early.message).toContain('is not offered');

			await w.look('records');
			expect(w.said[0]).toBe('pirateLair.customerRecordsHalfOfBrno');
			await w.answer('pirate.whyDidYouDoIt', 'pirate.andExcalibur', 'pirate.youCouldHaveJustWaited').interact('pirate');
			expect(w.said).toContain('pirate.salesFromMacrosporeHa');
			expect(w.room.id).toBe('house');
			expect(w.reached('act2')).toBeTrue();
		});
	});
});
