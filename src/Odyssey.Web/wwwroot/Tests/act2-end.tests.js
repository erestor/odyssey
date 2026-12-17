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
			expect(w.said).toEqual(['I have nothing to invest. Yet.']);
			expect(w.room.id).toBe('orionOutside');

			await w.goTo('exchange', 'door');
			await w.look('board');
			expect(w.said).toEqual(['Shares falling, gold rising. Nobody here looks happy.']);
			await w.interact('currency');
			expect(w.said).toContain('Macrospore pays me in dollars. I\'ll keep them, thank you.');
			await w.interact('orionShares');
			expect(w.said).toEqual(['Invest what, sir? Your smile?']);
			await w.interact('sales');
			expect(w.said).toEqual(['Nothing to sell, sir.']);
			await w.interact('gold');
			expect(w.said).toEqual(['Gold is for people with money, sir.']);

			await w.goTo('uvulaCave', 'map');
			await w.goTo('house', 'door');
			await w.look('pillow');
			expect(w.said).toEqual(['A lumpy pillow. It rustles.']);
			await w.interact('pillow');
			await w.look('pillow');
			expect(w.said).toEqual(['A pillow, ripped open. Feathers now, only feathers.']);
			await w.interact('pillow');
			expect(w.said).toEqual(['Only feathers left. And a few more on me.']);
			await w.lookAtItem('savings');
			expect(w.said).toEqual(['The previous agent\'s savings, out of the pillow. Early retirement, my foot.']);

			await w.goTo('exchange', 'door');
			await w.interact('millShares');
			await w.look('board');
			expect(w.said).toEqual(['My shares, down two percent. Gold, up.']);
			await w.interact('glassShares');
			expect(w.said).toEqual(['You hold shares already, sir. Patience is the whole trick.']);
			await sleep(w);
			await w.goTo('exchange', 'door');
			await w.look('board');
			expect(w.said).toEqual(['My shares, down a fifth. Gold, up again.']);
			await w.answer('Sell anyway.').interact('sales');
			await w.lookAtItem('savings');
			expect(w.said).toEqual(['What is left of the pillow money after the exchange had its way with it.']);
		});

		it('Uvula answers from the dark until the day after the gold is left, and the exchange sells only one pile', async () => {
			const soared = 'Shares up four hundred percent. Gold at a record low. The traders are crying either way.',
				w = await Walkthrough.at('topEditors');

			await w.goTo('uvulaCave', 'map');
			await w.interact('cave');
			expect(w.said).toEqual(['Gold. Or go.']);
			await w.look('stone');
			expect(w.said).toEqual(['A flat stone in front of the cave, worn smooth. Things get left here.']);
			await w.interact('stone');
			expect(w.said).toEqual(['Nothing on it. Yet.']);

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
			expect(w.said).toEqual(['No more shares. Once was exciting enough.']);
			await w.interact('gold');
			expect(w.said).toEqual(['One pile is plenty, sir. Even for a dragon.']);

			await w.goTo('uvulaCave', 'map');
			await w.use('gold', 'stone');
			expect(w.room.objects.find(object => object.id === 'pile').isVisible(w.api)).toBeTrue();
			await w.look('stone');
			expect(w.said).toEqual(['My pile of gold. Well, his now.']);
			await w.interact('stone');
			expect(w.said).toEqual(['It\'s his now. I\'d rather keep my fingers.']);
			await w.interact('cave');
			expect(w.said).toEqual(['Tomorrow. I\'m counting.']);
			await w.goTo('exchange', 'door');
			await w.interact('gold');
			expect(w.said).toEqual(['One pile is plenty, sir. Even for a dragon.']);
			await w.look('board');
			expect(w.said).toEqual([soared]);

			await sleep(w);
			await w.goTo('uvulaCave', 'map');
			expect(w.canClick('tray')).toBeTrue();
			expect(w.canClick('chest')).toBeFalse();
			await w.answer('What about Cpt. Vlada?', 'Could I have that ice cube tray?', 'Goodbye.').interact('cave');
			expect(w.said).toContain('Vlada? A soldier, and a miser. Eats like a soldier, drinks like an American one.');
			expect(w.said).toContain('My treasury? Never. Not for all the... well. For something that sparkles, maybe.');
		});

		it('Cpt. Vlada dismisses every other answer and an empty can, and once fed opens the door himself', async () => {
			const replies = {
				'I\'m from Macrospore.': 'Macrospore. Negative. Dismissed.',
				'Is Mr. Olda here?': 'Classified. Dismissed.',
				'Encyclopaedias?': 'I am an encyclopaedia. Dismissed.'
			};
			const w = await Walkthrough.at('topEditors');
			await w.goTo('vladaHouse', 'map');
			for (const [answer, reply] of Object.entries(replies)) {
				await w.answer(answer).interact('intercom');
				expect(w.said).toContain(reply);
			}

			await w.goTo('pizzaWindow', 'map');
			await w.answer('Not now, thanks.').interact('pizzaSeller');
			expect(w.has('pizza')).toBeFalse();
			await w.answer('Margherita.').interact('pizzaSeller');
			await w.interact('pizzaSeller');
			expect(w.said).toEqual(['You\'ve got one already. Eat it while it\'s hot.', 'It\'s not for me.']);

			await w.goTo('vladaHouse', 'map');
			await w.answer('A free tasting! Pizza with cola!').interact('intercom');
			await w.interact('vlada');
			expect(w.said).toContain('An empty can. Is this a joke, civilian? Out!');
			expect(w.room.id).toBe('vladaHouse');

			await w.goTo('basketballCourt', 'map');
			await w.look('icebox');
			expect(w.said).toEqual(['An ice box full of cold Pepsi. Guarded.']);
			await w.interact('players');
			await w.interact('players');
			expect(w.said).toEqual(['Once was enough. My knees agree.']);
			await w.interact('icebox');
			await w.interact('icebox');
			await w.look('icebox');
			expect(w.said).toEqual(['The ice box, with the nerd sitting in it.']);
			await w.interact('nerd');
			expect(w.said).toEqual(['My trousers are frozen to the cans. Happy?']);

			await w.combine('pepsi', 'colaCan');
			await w.goTo('vladaHouse', 'map');
			await w.answer('A free tasting! Pizza with cola!').interact('intercom');
			await w.answer('What about Uvula?', 'Goodbye.').interact('vlada');
			expect(w.said).toContain('Uvula. Melts every honest paycheque into gold.');
			await w.answer('Goodbye.').interact('vlada');
			expect(w.said).toEqual(['Goodbye.', 'Dismissed.']);

			await w.goTo('vladaHouse', 'map');
			await w.interact('intercom');
			expect(w.said).toContain('At ease, soldier. The door is open.');
			expect(w.room.id).toBe('vladaHall');
		});

		it('Professor Houšková\'s Act 2 lecture is about the pencil and the diamond', async () => {
			const w = await Walkthrough.at('topEditors');
			await w.goTo('physics', 'door');
			await w.look('blackboard');
			expect(w.said).toEqual(['F = ma. Underneath, somebody has drawn a pendulum. Or a very sad apple.']);
			await w.interact('houskova');
			expect(w.said).toContain('Quiet, please! This pencil and this diamond: the same element. Carbon.');
			await w.lookAtItem('pencils');
			expect(w.said).toEqual(['Four pencils from the house. Sharpened, and ready for anything.']);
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
			await w.answer('Hide behind the corner.', 'Would you give Score an interview?', 'Then let it be THE interview. On the cover, at last.',
				'Where does Mr. Olda live?').use('iceCubes', 'window');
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
			expect(w.choices[1]).not.toContain('Then let it be THE interview. On the cover, at last.');
			expect(w.flag('iceDone')).toBeFalsy();
			expect(w.actors.get('ice').visible).toBeFalse();

			await w.answer('Hide behind the corner.', 'Would you give Score an interview?', 'Then let it be THE interview. On the cover, at last.',
				'Where does Mr. Olda live?').use('iceCubes', 'window');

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

		it('Ice gives one interview a decade, and the fridge is empty once the bottle is out', async () => {
			const w = await Walkthrough.at('iceAndrew');
			await interviewIce(w);
			await iceCubes(w);
			await w.interact('fridge');
			expect(w.has('bottle')).toBeTrue();
			await w.interact('fridge');
			expect(w.said).toEqual(['Empty, apart from a light that works.']);

			await w.goTo('iceBlock', 'map');
			await w.use('iceCubes', 'window');
			expect(w.said).toEqual(['He\'s had his interview. Once a decade is enough for him.']);
		});

		it('Uvula and Cpt. Vlada only joke about each other once both have talked', async () => {
			const w = await Walkthrough.at('iceAndrew');
			await w.lookAtItem('pencils');
			expect(w.said).toEqual(['One pencil left. The other three are a diamond now.']);
			await w.goTo('uvulaCave', 'map');
			expect(w.canClick('chest')).toBeTrue();
			expect(w.canClick('tray')).toBeFalse();
			await w.answer('What about Cpt. Vlada?', 'Goodbye.').interact('uvula');
			expect(w.said).toContain('Vlada fed you? Then you\'ve seen him eat. In silence, like a parade. Brr.');

			await w.goTo('vladaHouse', 'map');
			await w.interact('intercom');
			await w.answer('What about Uvula?', 'Goodbye.').interact('vlada');
			expect(w.said).toContain('Uvula has his gold, I hear. Next he\'ll melt the fillings out of his own teeth.');
		});

		it('Andrew\'s door and bells tell whether he is out, and with the power on he goes back to his game', async () => {
			const w = await Walkthrough.at('iceAndrew');
			await interviewIce(w);
			await w.goTo('andrewStreet', 'map');
			await w.interact('bells');
			expect(w.said).toEqual(['Nobody home. He\'s out buying a game.']);
			await w.interact('door');
			await w.look('door');
			expect(w.said).toEqual(['Andrew\'s door. A sticker on it: "Do not disturb. Ever."']);
			await w.interact('bell');
			expect(w.said).toEqual(['Nobody home. He\'s out buying a game.']);
			expect(w.canClick('electrician')).toBeFalse();
			await w.interact('doormat');
			await w.interact('doormat');
			expect(w.said).toEqual(['The key is in my pocket. It goes back when the door is locked.']);

			await w.use('key', 'door');
			await w.look('computer');
			expect(w.said).toEqual(['Andrew\'s computer, mid-game and paused. A paused game, to Andrew, is a held breath.']);
			await w.interact('computer');
			expect(w.said).toEqual(['I don\'t want to lose his save. He\'d hunt me down.']);
			await w.interact('cabinet');
			await w.interact('cabinet');
			expect(w.said).toEqual(['Shoes, pushed aside. Behind them, the fuses.']);
			await w.look('fuses');
			expect(w.said).toEqual(['Three screw-in fuses. The whole flat runs through these.']);

			await w.interact('door');
			await w.look('door');
			expect(w.said).toEqual(['Andrew\'s door, unlocked and open.']);
			await w.interact('door');
			expect(w.room.id).toBe('andrewFlat');
			await w.interact('door');
			await w.use('key', 'door');
			await w.interact('stairs');
			expect(w.said).toContain('Back at the computer. He won\'t come out again today.');
			await w.interact('bells');
			expect(w.said).toEqual(['Nobody answers. From a window upstairs: explosions.']);
			await w.interact('door');
			await w.interact('bell');
			expect(w.said).toEqual(['Nobody answers. Ice was right: not with the computer on.']);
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
			expect(w.said).toEqual(['They\'re out. Any more and I\'d be the one needing an electrician.']);
			await w.look('fuses');
			expect(w.said).toEqual(['The fuses, unscrewed a turn. Enough.']);
			await w.look('computer');
			expect(w.said).toEqual(['The computer, dead. Somewhere a game is not being finished.']);

			await w.interact('door');
			await w.use('key', 'door');
			await w.interact('stairs');
			await w.interact('door');
			await w.look('electrician');
			expect(w.said).toEqual(['An electrician in blue overalls, with a toolbox. He is reading the sticker on the door.']);
			await w.interact('electrician');
			expect(w.said).toContain('So I\'m not disturbing. I\'m paid by the hour.');
			await w.use('waterBottle', 'electrician');
			await w.look('electrician');
			expect(w.said).toEqual(['The electrician. Out cold, and smiling.']);
			await w.interact('electrician');
			expect(w.said).toEqual(['Let him sleep. He\'s earned it.']);
			await w.interact('stairs');
			expect(w.said).toEqual([]);

			await w.interact('door');
			await w.answer('The electrician.', 'Goodbye.').interact('bell');
			expect(w.said).toContain('Go, then. I\'ll sit here in the dark. Bored. Alone. Gameless.');
			await w.interact('fuses');
			expect(w.said).toEqual(['Not with Andrew here.']);
			await w.answer('Where does Mr. Olda live?').interact('andrew');
			expect(w.flag('andrewDone')).toBeTrue();
			await w.interact('andrew');
			expect(w.said).toEqual(['He can\'t hear me. Level nine.']);
			await w.interact('computer');
			expect(w.said).toEqual(['Andrew\'s. I\'d sooner touch a sleeping bear.']);
			await w.interact('fuses');
			expect(w.said).toEqual(['Not with Andrew here.']);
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

		it('the blackboard draws the battery, and the dish on the burner shows it as it grows', async () => {
			const w = await Walkthrough.at('radio');
			await w.goTo('chemistry', 'door');
			await w.look('blackboard');
			expect(w.said).toEqual([
				'A drawing of a battery: a zinc cup, minus. Paste. A carbon rod in the middle, plus, in black powder. "Leclanché, 1866."'
			]);

			await w.goTo('fukInside', 'door');
			await w.use('deadReceiver', 'fuk');
			await w.goTo('lab', 'house');
			await w.look('burner');
			expect(w.said).toEqual([
				'A burner on a tripod, with a metal dish on an asbestos gauze. Something is still boiling in a flask beside it.'
			]);

			for (const chemical of chemicals)
				await w.interact(chemical);

			await w.use('zinc', 'burner');
			await w.look('burner');
			expect(w.said).toEqual(['The metal dish on the burner, with a cup of zinc in it.']);
			for (const item of [...chemicals.slice(1), 'copperWire'])
				await w.use(item, 'burner');

			await w.combine('battery', 'receiver');
			await w.lookAtItem('workingReceiver');
			expect(w.said).toEqual(['The receiver works. Andrew listened to the radio at night.']);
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
			expect(w.said).toContain('Locked. Mr. Olda is not in. Not yet, anyway.');

			await waitForSix(w);
			expect(w.room.id).toBe('oldaOffice');
			await sleep(w);
			await w.goTo('oldaDoor');
			await w.interact('door');
			expect(w.said).toContain('Locked. Mr. Olda is not in. Not yet, anyway.');
		});

		it('the bench, the windows and the bell tell the evening from the day', async () => {
			const w = await Walkthrough.at('olda');
			await w.interact('olda');
			await w.look('windows');
			expect(w.said).toContain('Rows of windows, rows of computers, rows of people in meetings.');
			await w.interact('door');
			await w.interact('bell');
			expect(w.said).toContain('Nobody answers. Somewhere down the corridor, a meeting drones on.');

			await w.interact('stairs');
			await w.interact('bench');
			expect(w.said).toContain('The building empties. The windows go dark, one by one. All but one.');
			await w.look('windows');
			expect(w.said).toContain('The windows have gone dark, one by one. All but one, on the top floor, flickering.');
			await w.interact('bench');
			expect(w.said).toEqual(['It\'s past six already. No time to sit around.']);
			await w.interact('door');
			await w.interact('bell');
			expect(w.said).toContain('The bell rings inside. Nobody comes. The gunfire goes on.');
		});

		it('Olda ignores every other advice, and after IDDQD only waits for the handcuffs', async () => {
			const w = await Walkthrough.at('olda');
			await waitForSix(w);
			expect(w.said).toContain('Gunfire. A monster screams. Mr. Olda doesn\'t turn round.');
			await w.look('olda');
			expect(w.said).toContain('Mr. Olda. A businessman by day. After six, a man with a shotgun on the screen and no ears.');
			await w.answer('Never mind.').interact('olda');
			expect(w.said).toEqual([]);
			for (const advice of ['Jump!', 'Look behind you!']) {
				await w.answer(advice).interact('olda');
				expect(w.said).toContain('Mr. Olda plays on. He didn\'t hear a word.');
			}

			await w.answer('Type IDDQD.').interact('olda');
			expect(w.flag('oldaCaught')).toBeTrue();
			await w.look('olda');
			expect(w.said).toContain('Mr. Olda, holding out his wrists. A publisher, caught red-handed with a pirated game.');
			await w.look('computer');
			expect(w.said).toContain('GAME OVER, says the screen. It says it with feeling.');
			await w.interact('olda');
			expect(w.said).toContain('Go on, then. Cuff me. After that last level I haven\'t the strength to run.');

			await w.interact('door');
			await w.interact('door');
			expect(w.room.id).toBe('oldaOffice');
			expect(w.said).not.toContain('Gunfire. A monster screams. Mr. Olda doesn\'t turn round.');
			expect(w.has('briefcase')).toBeTrue();
		});

		it('Olda trusts only IDDQD, and the finished game in the briefcase ends the game', async () => {
			const w = await Walkthrough.at('olda');
			await waitForSix(w);
			await w.use('briefcase', 'olda');
			expect(w.said).toContain('He doesn\'t look up from the game. Not for a briefcase. Not for anything.');
			await w.answer('Shoot the walls.').interact('olda');
			expect(w.said).toContain('Mr. Olda plays on. He didn\'t hear a word.');
			await w.answer('Mr. Olda? I\'m from Macrospore.').interact('olda');
			expect(w.flag('oldaCaught')).toBeFalsy();

			await w.answer('Type IDDQD.').interact('olda');
			expect(w.said).toContain('That\'s Doom. Who are you, and why are you so bad at this?');
			expect(w.said).toContain('Macrospore. I knew it.');
			await w.use('briefcase', 'olda');
			expect(w.said).toContain('"Dark Force: 299 Kč."');
			expect(w.said).toContain('At that price... I might even have bought it.');
			expect(w.said).toContain('Irena? You can all stop hiding.');
			expect(w.has('briefcase')).toBeFalse();
			expect(w.said).toContain('Gentlemen, our new cracker-in-chief.');
			expect(w.said).toContain('THE END');
			expect(w.said).toContain('Dedicated to all the readers of Score and Excalibur.');
			expect(w.quit).toBeTrue();
		});

		it('the door and the computer show whether Mr. Olda is in, and whether he is still playing', async () => {
			const w = await Walkthrough.at('olda');
			await w.lookAtItem('workingReceiver');
			expect(w.said).toEqual(['The receiver. The Richard John Night Show comes on every night, at midnight.']);
			await w.interact('olda');
			await w.interact('door');
			await w.look('door');
			expect(w.said).toEqual(['Mr. Olda\'s door. Shut.']);

			await waitForSix(w);
			await w.look('computer');
			expect(w.said).toEqual(['A shooter. Corridors, monsters and a lot of shooting. Mr. Olda is losing.']);
			await w.interact('computer');
			expect(w.said).toEqual(['Not while he\'s playing. He\'d bite.']);
			await w.answer('Type IDDQD.').interact('olda');
			await w.interact('computer');
			expect(w.said).toEqual(['The last level can\'t be won, he says. I believe him.']);
			await w.interact('door');
			await w.look('door');
			expect(w.said).toEqual(['Mr. Olda\'s door, ajar. Through the gap: the glow of a monitor, and gunfire.']);
		});
	});
});
