import { Walkthrough } from './walkthrough.js';

//walkthroughs of the end of Act 1, one for each part of the story between two checkpoints, see docs/ACT1.md
describe('Act 1 walkthrough', () => {
	describe('The Pirate locks himself in', () => {
		it('the leaf brings the Pirate home, and the pencilled badge makes him lock himself in', async () => {
			const w = await Walkthrough.at('feather');
			await w.interact('door');
			expect(w.room.id).toBe('houses');
			await w.look('pirateDoor');
			expect(w.said).toEqual(['The Pirate\'s door. Next door to Shadow. All this time.']);
			await w.interact('pirateDoor');
			expect(w.said).toEqual(['Locked. The Pirate is not home.']);
			await w.look('pirateBell');
			expect(w.flag('readPirateBell')).toBeTrue();

			await w.interact('street');
			await w.interact('directory');
			expect(w.flag('knowsPirateNumber')).toBeTrue();
			await w.interact('newsstand');
			expect(w.said).toEqual(['No money. The gang has my wallet.']);
			await w.interact('pawnshop');
			expect(w.has('tearGas')).toBeTrue();
			expect(w.has('waterPistol')).toBeFalse();
			await w.interact('pawnshop');
			expect(w.said).toContain('Pay your debt, then we talk.');

			await w.interact('map');
			await w.interact('cejl');
			await w.use('tearGas', 'gang');
			expect(w.has('wallet')).toBeTrue();
			expect(w.has('briefcase')).toBeTrue();
			await w.look('gang');
			expect(w.said).toEqual(['The gang, still weeping. Nobody has ever been this sorry.']);
			await w.interact('gang');
			expect(w.said).toEqual(['Sniff.']);
			await w.interact('map');
			await w.interact('street');
			await w.interact('pawnshop');
			expect(w.has('badge')).toBeTrue();
			expect(w.has('waterPistol')).toBeTrue();
			await w.interact('pawnshop');
			expect(w.said).toEqual(['The pawnbroker taps the sign: "Buy or pawn. No browsing."']);

			await w.interact('map');
			await w.interact('school');
			await w.interact('leaves');
			await w.combine('pencils', 'leaf');
			expect(w.has('leafNote')).toBeTrue();
			await w.interact('map');
			await w.interact('street');
			await w.interact('houses');
			await w.use('leafNote', 'pirateDoor');
			expect(w.said).toContain('A hundred blank disks! Where are they?');
			await w.look('leaf');
			expect(w.said).toEqual(['My leaf. "Your hundred blank disks have arrived." Irresistible.']);

			await w.use('badge', 'hoodedPirate');
			expect(w.said).toContain('Police of what? Traffic?');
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
			expect(w.said).toEqual(['The door of the house next to Shadow\'s.']);
			await w.interact('pirateDoor');
			expect(w.said).toEqual(['Nobody answers. I don\'t even know who lives here.']);
			await w.interact('pirateBell');
			expect(w.said).toEqual(['A bell with a name I don\'t know.']);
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
			expect(w.said).toEqual(['I don\'t even know who lives here.']);
			expect(w.has('leafNote')).toBeTrue();
		});

		it('the pawnbroker deals only once Ludwig has written the receipt', async () => {
			const w = await Walkthrough.at('dolphine');
			await w.goTo('street', 'map');
			await w.interact('pawnshop');
			expect(w.said).toEqual(['Tear gas and a police badge. Nothing I need. Yet.']);
		});
	});

	describe('The calls and the newspaper', () => {
		it('the Pirate and the Software Police are called for two o\'clock, and the paper is bought', async () => {
			const w = await Walkthrough.at('pirate');
			await w.interact('street');
			await w.answer('Call the Pirate.').interact('booth');
			expect(w.flag('calledPirate')).toBeTrue();
			expect(w.has('mask')).toBeFalse();
			await w.answer('Call the Software Police.').interact('booth');
			expect(w.flag('calledPolice')).toBeTrue();

			await w.interact('houses');
			expect(w.flag('meeting')).toBeFalsy();
			await w.interact('pirateDoor');
			expect(w.said).toEqual(['Locked, and he won\'t open. Not to the police, anyway.']);
			await w.interact('street');
			await w.interact('newsstand');
			expect(w.said).toContain('The Pirate\'s number. The Pirate advertises.');
			expect(w.reached('meeting')).toBeTrue();
			await w.interact('newsstand');
			expect(w.said).toEqual(['I have today\'s paper already.']);
		});

		it('the Pirate knows Marinel\'s voice without the mask', async () => {
			const w = await Walkthrough.at('pirate');
			await w.interact('street');
			w.api.take('mask');
			await w.answer('Call the Pirate.').interact('booth');
			expect(w.said).toEqual(['He knows my voice now. I need to sound like somebody else.']);
			expect(w.flag('calledPirate')).toBeFalsy();
		});
	});

	describe('The meeting at two', () => {
		it('the officer buys a game with the advert and Marinel\'s money and arrests the Pirate', async () => {
			const w = await Walkthrough.at('meeting');
			await w.interact('houses');
			expect(w.flag('meeting')).toBeTrue();
			expect(w.said).toContain('Impersonating an officer. Hands where we can see them.');

			await w.use('wallet', 'officer');
			expect(w.said).toEqual(['We can\'t go in without evidence.']);
			await w.use('newspaper', 'officer');
			expect(w.flag('showedAdvert')).toBeTrue();
			await w.interact('officer');
			expect(w.said).toEqual(['Money first. Then I am a customer.']);
			await w.use('wallet', 'officer');
			expect(w.said).toContain('I expected... more.');
			expect(w.room.id).toBe('pirateLair');
			expect(w.reached('lair')).toBeTrue();
		});
	});

	describe('The Pirate\'s confession', () => {
		it('the confession ends Act 1 back in Prague', async () => {
			const w = await Walkthrough.at('lair');
			expect(w.flag('searched')).toBeTrue();
			const early = await w.answer('You could have just waited for a sale.').interact('pirate').catch(error => error);
			expect(early.message).toContain('is not offered');

			await w.look('records');
			expect(w.said[0]).toContain('Score');
			await w.answer('Why did you do it?', 'And Excalibur?', 'You could have just waited for a sale.').interact('pirate');
			expect(w.said).toContain('Sales? From Macrospore? Ha.');
			expect(w.room.id).toBe('house');
			expect(w.reached('act2')).toBeTrue();
		});
	});
});
