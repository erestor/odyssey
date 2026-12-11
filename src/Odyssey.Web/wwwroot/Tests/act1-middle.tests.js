import { Walkthrough } from './walkthrough.js';

//walkthroughs of the middle of Act 1, from Dolphine to Shadow's feathers, one for each part of the story between two checkpoints,
//see docs/ACT1.md
describe('Act 1 walkthrough', () => {
	describe('Ludwig\'s receipt', () => {
		it('the gang takes the wallet on Cejl and the water pistol scares a receipt for Kleinert out of Ludwig', async () => {
			const w = await Walkthrough.at('dolphine');
			await w.answer('It\'s sealed.').interact('cejl');
			expect(w.said).toContain('We like sealed.');
			expect(w.flag('mugged')).toBeTrue();
			expect(w.has('wallet')).toBeFalse();
			expect(w.has('briefcase')).toBeFalse();
			await w.interact('pistol');
			expect(w.has('waterPistol')).toBeTrue();

			await w.interact('ludwig');
			expect(w.room.id).toBe('ludwigHouse');
			await w.answer('Talk, or else.', 'I need an Excalibur subscription receipt.', 'The gang on Cejl took my wallet.', 'Write it, or else.',
				'It\'s for Kleinert.', 'Goodnight.').interact('doorbells');

			expect(w.said).toContain('Everybody threatens me. The Pirate at least sends games.');
			expect(w.said).toContain('Shoot me, then. A receipt for nothing? Never. It is a matter of principle. And taxes.');
			expect(w.has('receipt')).toBeTrue();
			expect(w.reached('ludwig')).toBeTrue();
		});

		it('Ludwig talks to nobody without the water pistol', async () => {
			const w = await Walkthrough.at('dolphine');
			await w.answer('I\'m just passing through.').interact('cejl');
			await w.interact('ludwig');
			await w.answer('Goodnight.').interact('doorbells');
			expect(w.choices[0]).not.toContain('Talk, or else.');
			expect(w.flag('threatenedLudwig')).toBeFalsy();
		});

		it('the pawnshop keeps out of it until Ludwig has written the receipt', async () => {
			const w = await Walkthrough.at('dolphine');
			await w.answer('It\'s from Macrospore.').interact('cejl');
			await w.interact('pistol');
			await w.goTo('street', 'map');
			await w.interact('pawnshop');
			expect(w.said).toEqual(['Tear gas would sort out the gang. But I still need the pistol for Ludwig.']);
			expect(w.has('waterPistol')).toBeTrue();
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
			expect(w.said).toEqual(['He doesn\'t even look at it. Urbánek has his full attention.']);
			await w.interact('kleinert');
			expect(w.said).toContain('Not now. We are in the middle of something.');
			await w.answer('writeln(\'Hello\');').interact('computer');
			expect(w.said).toContain('Not even a glance.');
			await w.answer('for i := 1 to 10 do writeln(i);').interact('computer');
			expect(w.said).toContain('A nod from afar. Not enough.');
			expect(w.flag('urbanekLecturing')).toBeFalsy();

			await w.answer('10: writeln(\'Hello\'); goto 10;').interact('computer');
			expect(w.flag('urbanekLecturing')).toBeTrue();
			await w.interact('kleinert');
			expect(w.said.at(-1)).toMatch(/^Questions! First, proof that you subscribe to Excalibur\./);
			await w.use('receipt', 'kleinert');
			expect(w.said).toContain('It already took one of us. Ask his friend, ask... Tick...');
			expect(w.has('receipt')).toBeFalse();
			expect(w.flag('urbanekLecturing')).toBeFalse();
			expect(w.canClick('kleinert')).toBeFalse();
			expect(w.reached('kleinert')).toBeTrue();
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
			expect(w.said).toEqual(['Locked. It wants a card.']);
			await w.interact('door');
			expect(w.said).toEqual(['I can\'t get to it through the gate.']);
			await w.use('chipCard', 'gate');
			expect(w.flag('gateOpen')).toBeTrue();
			await w.interact('door');
			expect(w.flag('readNote')).toBeTrue();

			await w.interact('map');
			await w.interact('school');
			await w.answer('Hello?', 'Kleinert named the dark force. And died.', 'How can I help Dundy?', 'Goodbye.').interact('pile');
			expect(w.said).toContain('There\'s nobody here.');
			expect(w.said).toContain('"The people here only trust a man whose fire burns red. I wish I had paid attention in chemistry. Dundy."');
			expect(w.has('brazilTicket')).toBeTrue();
			expect(w.has('cash')).toBeTrue();
			expect(w.has('coin')).toBeTrue();
			expect(w.reached('haquel')).toBeTrue();
		});

		it('the directory means nothing before Kleinert dies', async () => {
			const w = await Walkthrough.at('ludwig');
			await w.goTo('street', 'map');
			await w.interact('directory');
			expect(w.said).toEqual(['Thousands of names. I don\'t know whom to look for.']);
		});
	});

	describe('Landing in Brazil', () => {
		it('the flame test points at lithium, and Haquel\'s ticket flies it to Brazil', async () => {
			const w = await Walkthrough.at('haquel');
			await w.interact('school');
			await w.interact('entrance');
			await w.interact('chemistry');
			await w.interact('jarosova');
			expect(w.said).toContain('Lithium: carmine red.');

			await w.goTo('pragueMap');
			await w.interact('airport');
			await w.answer('Not yet.').interact('gate');
			expect(w.said).toContain('Hold on. "They only trust a man whose fire burns red." And I have nothing to make a fire burn anything.');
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
			expect(w.said).toEqual(['I put the other one back. One jar is suspicious enough at customs.']);

			await w.interact('door');
			await w.interact('door');
			await w.interact('airport');
			await w.use('brazilTicket', 'gate');
			expect(w.room.id).toBe('brazilAirfield');
			expect(w.has('brazilTicket')).toBeFalse();
			expect(w.said).toContain('Every time.');
			expect(w.reached('brazil')).toBeTrue();
		});
	});

	describe('Dundy is free', () => {
		it('potatoes, a fish, a red fire and the rare wood buy the launcher that frees Dundy', async () => {
			const w = await Walkthrough.at('brazil');
			await w.interact('market');
			await w.interact('vegSeller');
			expect(w.said).toContain('Five potatoes. For directions. In a country full of potatoes.');
			await w.interact('huts');
			await w.interact('potatoes');
			await w.interact('market');
			await w.use('potatoes', 'vegSeller');
			expect(w.flag('knowsVillage')).toBeTrue();

			await w.interact('path');
			await w.interact('village');
			await w.interact('villagers');
			expect(w.said).toContain('Fish. We want fish. From the river, not from the market.');
			await w.interact('map');
			await w.interact('river');
			await w.use('coin', 'fisherman');
			expect(w.said).toEqual(['For what? I am fishing.']);
			await w.answer('Catching anything?', 'There are no fish here anyway.', 'Here, a coin. Go and have a beer.').interact('fisherman');
			expect(w.flag('fishermanGone')).toBeTrue();
			expect(w.has('coin')).toBeFalse();

			await w.interact('rod');
			await w.use('rod', 'water');
			expect(w.has('fish')).toBeTrue();
			await w.use('rod', 'water');
			expect(w.has('magazine')).toBeTrue();
			expect(w.said).toContain('Never start what you can\'t finish.');
			await w.interact('follow');
			expect(w.room.id).toBe('camp');
			await w.interact('litHut');
			expect(w.said).toEqual(['Hey! Nobody goes near the prisoner.']);

			await w.interact('map');
			await w.interact('village');
			await w.use('fish', 'villagers');
			expect(w.has('ordinaryWood')).toBeTrue();
			await w.interact('map');
			await w.interact('station');
			await w.use('ordinaryWood', 'botanist');
			expect(w.said).toContain('It is the wrong wood.');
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
			expect(w.said).toEqual(['It throws bullets. I have no bullets.']);
			await w.combine('magazine', 'launcher');
			await w.use('loadedLauncher', 'bush');
			expect(w.flag('guardInPit')).toBeTrue();
			await w.use('launcher', 'dundy');
			expect(w.has('bayonet')).toBeTrue();
			expect(w.flag('knowsShadow')).toBeTrue();
			expect(w.room.id).toBe('square');
			expect(w.said).toContain('Shadow of the Beast, Dundy says. He lives in a house by the Street. Here, I wrote down the address.');
			expect(w.reached('rescue')).toBeTrue();
		});

		it('a wrong salt only colours the fire', async () => {
			const w = await Walkthrough.at('brazil');
			w.state.flags.hutStarted = true;
			w.api.take('lithiumSulphate');
			w.api.give('tableSalt');
			await w.goTo('village', 'map');
			await w.use('tableSalt', 'fire');
			expect(w.said).toContain('A shrug. Wrong colour. Back to the lab, then. By plane.');
			expect(w.flag('redFire')).toBeFalsy();
			expect(w.has('rareWood')).toBeFalse();
		});
	});

	describe('Dolphine minds Shadow\'s house', () => {
		it('a dolphin mask at four o\'clock passes for Dolphine', async () => {
			const w = await Walkthrough.at('rescue');
			await w.interact('benches');
			expect(w.said).toEqual(['No time to sit around. Not yet.']);
			await w.goTo('house', 'door');
			await w.interact('pencils');
			expect(w.has('pencils')).toBeTrue();

			await w.goTo('street', 'map');
			await w.interact('houses');
			await w.interact('shadow');
			expect(w.said).toContain('He ignores me. Completely. It\'s almost an art.');
			await w.interact('shadowDoor');
			expect(w.said).toEqual(['Shadow is standing in it. Shadow does not move.']);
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
			expect(w.said).toEqual(['Dolphine? You\'re early. Four o\'clock, it says. Come back at four.']);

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
			expect(w.said).toEqual(['Not yet. A threat is no fun if you carry it out first.']);
			await w.answer('Tell me where the Pirate is, or I press Enter.', 'Don\'t touch that computer.').interact('shadow');
			expect(w.said).toContain('Press it, then. DOS will only ask you to confirm. Nobody confirms.');
			await w.answer('format c:', 'y').interact('computer');
			expect(w.flag('format')).toBe('confirmed');
			await w.answer('Y').interact('computer');
			expect(w.said).toEqual(['First I give him one more chance to talk.']);
			await w.answer('It asked. I typed Y. One more key. Where is the Pirate?', 'Don\'t touch that computer.').interact('shadow');
			expect(w.flag('knowsCharvatska')).toBeTrue();
			await w.answer('Y').interact('computer');
			expect(w.said).toEqual(['Not yet. First I check his address. I\'ll leave it waiting.']);

			await w.interact('door');
			await w.interact('street');
			await w.interact('map');
			await w.interact('charvatska');
			await w.interact('bell');
			expect(w.said).toContain('Shadow lied. Of course he lied. That disk is still waiting for one key.');
			await w.interact('map');
			await w.interact('street');
			await w.interact('houses');
			await w.interact('shadowDoor');
			await w.answer('Charvatská was a grandmother with tea.', 'Don\'t touch that computer.').interact('shadow');
			expect(w.said).toContain('Was the tea good, at least?');

			await w.answer('Y', null).interact('computer');
			expect(w.flag('format')).toBe('done');
			expect(w.said).toContain('My disk! My beautiful disk!');
			await w.interact('feathers');
			expect(w.said).toContain('There is writing inside the feather. An address, "in case I forget"...');
			expect(w.flag('raining')).toBeFalse();
			expect(w.reached('feather')).toBeTrue();
		});
	});
});
