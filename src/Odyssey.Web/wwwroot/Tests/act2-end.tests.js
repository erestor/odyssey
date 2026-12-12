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

	describe('Ice and Andrew', () => {
		const iceCubes = async w => {
			await w.goTo('house', 'door');
			await w.use('iceTray', 'tap');
			await w.use('waterTray', 'fridge');
			await w.interact('fridge');
			expect(w.said).toContain('Still water. Ice takes a night.');
			await sleep(w);
			await w.interact('fridge');
			expect(w.has('iceCubes')).toBeTrue();
		};

		const interviewIce = async w => {
			await iceCubes(w);
			await w.goTo('iceBlock', 'map');
			await w.answer('Hide behind the corner.', 'It\'s THE interview. The cover interview with the editor-in-chief of Score.', 'Where does Mr. Olda live?')
				.use('iceCubes', 'window');
		};

		it('Ice comes down only when he sees nobody, and gives in to THE interview', async () => {
			const w = await Walkthrough.at('iceAndrew');
			await iceCubes(w);
			await w.goTo('iceBlock', 'map');
			await w.answer('Stay where I am.').use('iceCubes', 'window');
			expect(w.said).toContain('Too slow. Another cube, then.');
			await w.answer(null).use('iceCubes', 'block');
			expect(w.actors.get('ice').visible).toBeFalse();

			await w.answer('Hide behind the corner.', 'I\'m from Macrospore.', 'Where does Mr. Olda live?', 'Goodbye.').use('iceCubes', 'window');
			expect(w.said).toContain('Then you are not a fan. How disappointing. For you.');
			expect(w.flag('iceDone')).toBeFalsy();
			expect(w.actors.get('ice').visible).toBeFalse();

			await w.answer('Hide behind the corner.', 'It\'s THE interview. The cover interview with the editor-in-chief of Score.', 'Where does Mr. Olda live?')
				.use('iceCubes', 'window');
			expect(w.flag('iceDone')).toBeTrue();
			expect(w.has('iceTray')).toBeTrue();
			await w.goTo('pragueMap');
			expect(w.canClick('andrew')).toBeTrue();
		});

		it('Andrew calls the police on an open door and stays home until the next day', async () => {
			const w = await Walkthrough.at('iceAndrew');
			await interviewIce(w);
			await w.goTo('andrewStreet', 'map');
			expect(w.said).toContain('Release day! Release day! If they\'ve sold out, I\'ll die.');
			await w.interact('door');
			await w.interact('door');
			expect(w.room.id).toBe('andrewDoor');
			await w.interact('doormat');
			await w.use('key', 'door');
			expect(w.room.id).toBe('andrewFlat');
			await w.interact('door');
			await w.interact('stairs');
			expect(w.said).toContain('My door! It\'s open! Somebody\'s been in! Police!');

			await w.interact('door');
			await w.use('key', 'door');
			expect(w.room.id).toBe('andrewDoor');
			await w.interact('stairs');
			await w.interact('map');
			await w.goTo('andrewStreet', 'map');
			expect(w.said).not.toContain('Release day! Release day! If they\'ve sold out, I\'ll die.');

			await sleep(w);
			await w.goTo('andrewStreet', 'map');
			expect(w.said).toContain('Release day! Release day! If they\'ve sold out, I\'ll die.');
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
			expect(w.said).toContain('They cut the power? How could they cut the power, man?');

			await w.interact('door');
			await w.interact('bell');
			expect(w.said).toContain('Hey, queue up. I was here first.');
			await w.use('waterBottle', 'electrician');
			await w.answer('Macrospore.').interact('bell');
			expect(w.room.id).toBe('andrewDoor');
			await w.answer('The electrician.', 'Do you always sit in the dark?', 'Where does Mr. Olda live?').interact('bell');
			expect(w.room.id).toBe('andrewFlat');
			expect(w.has('deadReceiver')).toBeTrue();
			expect(w.reached('radio')).toBeTrue();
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
			expect(w.said).toContain('I don\'t need any of that. Not yet, anyway.');

			await w.goTo('fukInside', 'door');
			await w.use('deadReceiver', 'fuk');
			expect(w.has('receiver')).toBeTrue();
			expect(w.has('copperWire')).toBeTrue();
			await w.goTo('lab', 'house');
			for (const chemical of chemicals)
				await w.interact(chemical);

			await w.use('copperWire', 'burner');
			expect(w.said).toContain('The wire goes on the poles last. There are no poles yet.');
			await w.use('ammoniumChloride', 'burner');
			expect(w.said).toContain('Wrong order. I should have listened in chemistry.');
			expect(w.has('ammoniumChloride')).toBeFalse();

			await w.goTo('chemistry', 'door');
			await w.interact('jarosova');
			expect(w.said).toContain('Wire the poles last. Any other order, and you get a green cloud and a detention.');
			await w.goTo('lab', 'house');
			await w.interact('ammoniumChloride');
			await w.use('zinc', 'burner');
			await w.use('sulphuricAcid', 'burner');
			await w.use('carbonRod', 'burner');
			expect(w.said).toContain('Not the order Professor Jarošová gave. From the beginning.');
			for (const chemical of chemicals)
				await w.interact(chemical);

			for (const item of [...chemicals, 'copperWire'])
				await w.use(item, 'burner');

			expect(w.has('battery')).toBeTrue();
			await w.interact('zinc');
			expect(w.said).toContain('The battery is made. Enough chemistry for one life.');
			await w.combine('battery', 'receiver');
			expect(w.has('workingReceiver')).toBeTrue();

			await w.goTo('pragueMap');
			expect(w.canClick('olda')).toBeFalse();
			await sleep(w);
			expect(w.said).toContain('"For our friend at the end of the green line, and not the end where Irena lives."');
			expect(w.said).toContain('Olda is in Dejvice. After six.');
			expect(w.flag('night')).toBeFalse();
			expect(w.has('workingReceiver')).toBeTrue();
			await w.goTo('pragueMap');
			expect(w.canClick('olda')).toBeTrue();
			expect(w.reached('olda')).toBeTrue();
		});
	});
});
