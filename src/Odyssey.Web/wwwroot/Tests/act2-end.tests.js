import { Walkthrough } from './walkthrough.js';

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
			expect(w.said).toContain('Gold. Or go.');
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
			expect(w.said).toContain('The morning radio: "Prague shares soar! And gold has never been so cheap."');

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
			expect(w.said).toContain('Gold! Gold, gold, gold! It came in the night, like a dream!');
			await w.answer('Where does Mr. Olda live?', 'Goodbye.').interact('uvula');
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
			await w.answer('Hold.').interact('sales');
			expect(w.has('shares')).toBeTrue();

			await w.answer('Sell anyway.').interact('sales');
			expect(w.has('savings')).toBeTrue();
			await w.interact('gold');
			expect(w.said).toContain('For that, sir, a gold tooth. A pile of gold takes a fortune.');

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
			expect(w.said).toEqual(['One pencil is all I have left. I need something to write with.']);

			await w.goTo('uvulaCave', 'map');
			await w.use('diamond', 'uvula');
			expect(w.has('iceTray')).toBeTrue();
			expect(w.has('diamond')).toBeFalse();
		});

		it('Cpt. Vlada lets in a free tasting of pizza with Coca-Cola, not Pepsi', async () => {
			const w = await Walkthrough.at('topEditors');
			await w.goTo('vladaHouse', 'map');
			await w.answer('A free tasting! Pizza with cola!').interact('intercom');
			expect(w.room.id).toBe('vladaHouse');
			await w.answer(null).interact('intercom');
			expect(w.said).toContain('Five seconds. Dismissed.');

			await w.goTo('pizzaWindow', 'map');
			await w.answer('The special.').interact('pizzaSeller');
			expect(w.has('pizza')).toBeTrue();

			await w.goTo('basketballCourt', 'map');
			await w.interact('icebox');
			expect(w.has('pepsi')).toBeFalse();
			await w.interact('players');
			await w.interact('icebox');
			expect(w.said).toContain('Forget it, pal.');
			await w.interact('icebox');
			expect(w.has('pepsi')).toBeTrue();

			await w.goTo('vladaHouse', 'map');
			await w.answer('A free tasting! Pizza with cola!').interact('intercom');
			expect(w.room.id).toBe('vladaHall');
			await w.use('pepsi', 'vlada');
			expect(w.room.id).toBe('vladaHouse');
			expect(w.has('pizza')).toBeTrue();

			await w.combine('pepsi', 'colaCan');
			expect(w.has('filledCan')).toBeTrue();
			await w.answer('A free tasting! Pizza with cola!').interact('intercom');
			await w.answer('Where does Mr. Olda live?', 'Goodbye.').use('filledCan', 'vlada');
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
	});
});
