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
			await w.interact('doorbells');
			expect(w.said).toContain('Go away.');
			await w.use('waterPistol', 'ludwig');
			expect(w.said).toContain('Everybody threatens me. The Pirate at least sends games.');
			await w.use('waterPistol', 'ludwig');
			expect(w.said).toEqual(['Put it away! I told you everything!']);
			await w.answer('I need an Excalibur subscription receipt.', 'The gang on Cejl took my wallet.', 'Write it, or else.', 'Let me think about it.',
				'What is Kleinert like?', 'I need an Excalibur subscription receipt.', 'Kleinert wants to see it.', 'Goodnight.').interact('ludwig');

			expect(w.choices[1]).not.toContain('Kleinert wants to see it.');
			expect(w.choices.at(-2)).toContain('Kleinert wants to see it.');
			expect(w.canClick('ludwig')).toBeFalse();
			expect(w.said).toContain('Shoot me, then. A receipt for nothing? Never. It is a matter of principle. And taxes.');
			expect(w.has('receipt')).toBeTrue();
			expect(w.reached('ludwig')).toBeTrue();
		});

		it('Ludwig comes to the door but talks to nobody until the water pistol is pointed at him', async () => {
			const w = await Walkthrough.at('dolphine');
			await w.answer('I\'m just passing through.').interact('cejl');
			await w.interact('ludwig');
			await w.interact('doorbells');
			expect(w.said).toEqual(['(ring)', 'Who rings at this hour? I am in my bathrobe!', 'I\'d like to talk about Excalibur.',
				'I talk to nobody about Excalibur. Not in my bathrobe.', 'Go away.']);

			expect(w.choices).toEqual([]);
			await w.look('ludwig');
			expect(w.said).toEqual(['Martin Ludwig, the publisher of Excalibur, in a bathrobe. He squints at me.']);
			await w.interact('ludwig');
			expect(w.said).toContain('Go away.');
			await w.interact('doorbells');
			expect(w.said).toEqual(['He is right here.']);
			expect(w.flag('threatenedLudwig')).toBeFalsy();

			await w.interact('cejl');
			await w.interact('ludwig');
			expect(w.canClick('ludwig')).toBeFalse();
		});

		it('the pawnshop keeps out of it until Ludwig has written the receipt', async () => {
			const w = await Walkthrough.at('dolphine');
			await w.answer('It\'s from Macrospore.').interact('cejl');
			await w.interact('pistol');
			await w.goTo('street', 'map');
			await w.interact('pawnshop');
			expect(w.said).toEqual(['Tear gas. Not today. I still need the pistol for Ludwig.']);
			expect(w.has('waterPistol')).toBeTrue();
		});

		it('the gang only eyes Marinel once the wallet is gone', async () => {
			const w = await Walkthrough.at('dolphine');
			await w.answer('It\'s sealed.').interact('cejl');
			await w.look('gang');
			expect(w.said).toEqual(['The gang. They just eye me now. Nothing left worth taking.']);
			await w.interact('gang');
			expect(w.said).toEqual(['Nice... nothing.']);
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

		it('the classroom chats on its own until one GOTO program starts Urbánek lecturing, and geography stays locked', async () => {
			const w = await Walkthrough.at('ludwig');
			await w.goTo('informatics', 'door');
			await w.look('kleinert');
			expect(w.said).toEqual(['Jan Kleinert. He knows everyone\'s secrets, says Ludwig.']);
			await w.interact('urbanek');
			expect(w.said).toEqual(['One moment, young man. Kleinert is wrong about something.']);
			const chatter = w.room.definition.chatter(w.api);
			expect(chatter.length).toBe(7);
			expect(chatter.flat().every(([speaker]) => speaker === 'kleinert' || speaker === 'urbanek')).toBeTrue();
			await w.answer('10: writeln(\'Hello\'); goto 10;').interact('computer');
			expect(w.room.definition.chatter(w.api)).toBeNull();
			await w.interact('urbanek');
			expect(w.said).toEqual(['...and every GOTO, young man, is a little lie about where your program is going.']);
			await w.interact('computer');
			expect(w.said).toEqual(['I have written enough programs for one day.']);

			await w.interact('door');
			await w.interact('geography');
			expect(w.said).toEqual(['Locked. Geography is not on today.']);
			await w.interact('informatics');
			expect(w.actors.get('urbanek').x).toBe(120);
			expect(w.actors.get('urbanek').dir).toBe('N');
			await w.interact('urbanek');
			expect(w.said).toEqual(['...and every GOTO, young man, is a little lie about where your program is going.']);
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

		it('the directory finds Haquel once, the dolphin mask wants money, and the reader and the door show the gate open', async () => {
			const w = await Walkthrough.at('kleinert');
			await w.interact('chipCard');
			await w.goTo('street', 'map');
			await w.interact('directory');
			await w.interact('directory');
			expect(w.said).toEqual(['Haquel P. Tickwa. I have his address already.']);
			await w.interact('shop');
			await w.interact('masks');
			expect(w.said).toEqual(['The dolphin mask. I have no money for it.']);
			expect(w.has('mask')).toBeFalse();

			await w.goTo('haquelVilla', 'map');
			await w.look('reader');
			expect(w.said).toEqual(['A card reader. It wants a chip card.']);
			await w.look('door');
			expect(w.said).toEqual(['The villa door, behind the gate.']);
			await w.use('chipCard', 'reader');
			expect(w.flag('gateOpen')).toBeTrue();
			await w.look('reader');
			expect(w.said).toEqual(['The reader glows green. Kleinert had friends in villas.']);
			await w.look('door');
			expect(w.said).toEqual(['The villa door. There is a note pinned to it.']);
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

		it('the blackboards teach, the clerk sees the ticket, and a jar taken twice goes back on its shelf', async () => {
			const w = await Walkthrough.at('haquel');
			await w.goTo('chemistry', 'door');
			await w.look('blackboard');
			expect(w.said).toEqual(['Flame colours: lithium carmine red, copper green, sodium yellow, potassium violet.']);
			await w.goTo('physics', 'door');
			await w.look('blackboard');
			expect(w.said).toEqual(['F = ma. Underneath, somebody has drawn a pendulum. Or a very sad apple.']);

			await w.goTo('airport', 'map');
			await w.interact('counter');
			expect(w.said).toEqual(['You have a ticket already, sir.']);
			await w.goTo('lab', 'house');
			await w.interact('lithiumSulphate');
			await w.interact('lithiumSulphate');
			expect(w.said).toEqual(['I have some already.']);
			await w.use('lithiumSulphate', 'lithiumSulphate');
			expect(w.said).toEqual(['Back on the shelf.']);
			expect(w.has('lithiumSulphate')).toBeFalse();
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
			await w.answer('Catching anything?', 'Good luck.').interact('fisherman');
			expect(w.choices[0]).not.toContain('Since dawn, and not one bite? From fish that bite at anything?');
			await w.answer('What do you fish for?', 'Since dawn, and not one bite? From fish that bite at anything?', 'Good luck.').interact('fisherman');
			expect(w.said).toContain('Not that I brought any money. Who brings money fishing?');
			await w.use('coin', 'fisherman');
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
			expect(w.said).toEqual(['The launcher is empty.']);
			await w.combine('magazine', 'launcher');
			await w.use('loadedLauncher', 'bush');
			expect(w.flag('guardInPit')).toBeTrue();
			await w.use('launcher', 'dundy');
			expect(w.has('bayonet')).toBeTrue();
			expect(w.has('launcher')).toBeTrue();
			expect(w.flag('dundyFree')).toBeFalsy();
			await w.lookAtItem('launcher');
			expect(w.said).toEqual(['A bullet launcher, without its bayonet. It still throws bullets, if I had any.']);
			await w.use('launcher', 'dundy');
			expect(w.said).toEqual(['The bayonet is off already. Now the ropes.']);
			await w.use('bayonet', 'dundy');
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

		it('once the fisherman doubts the fish, the coin alone sends him for a beer, and the river gives one magazine', async () => {
			const w = await Walkthrough.at('brazil');
			await w.goTo('river', 'map');
			await w.answer('Catching anything?', 'What do you fish for?', 'Since dawn, and not one bite? From fish that bite at anything?',
				'Catching anything?', 'Good luck.').interact('fisherman');

			expect(w.said).toContain('Nothing. You were right.');
			expect(w.flag('fishermanGone')).toBeFalsy();
			await w.use('coin', 'fisherman');
			expect(w.said).toContain('A beer. Yes. Keep the rod, there are no fish here anyway.');
			expect(w.flag('fishermanGone')).toBeTrue();
			expect(w.has('coin')).toBeFalse();

			await w.interact('rod');
			await w.use('rod', 'water');
			await w.use('rod', 'water');
			await w.use('rod', 'water');
			expect(w.said).toEqual(['There\'s nothing else down there that I want.']);
		});

		it('the seller, the villagers, the chief and the engineer change their tune as the deal goes on', async () => {
			const w = await Walkthrough.at('brazil');
			await w.interact('market');
			await w.interact('huts');
			await w.interact('potatoes');
			await w.interact('market');
			await w.use('potatoes', 'vegSeller');
			await w.interact('vegSeller');
			expect(w.said).toEqual(['The village is up the river, and the scientists live past it. Potatoes well spent.']);
			await w.interact('airfield');
			expect(w.room.id).toBe('brazilAirfield');
			expect(w.said).toEqual([]);

			w.api.give('fish');
			await w.goTo('village', 'map');
			await w.use('fish', 'villagers');
			await w.interact('villagers');
			expect(w.said).toEqual(['The rare tree is not for strangers. Only for a man whose fire burns red.']);
			await w.look('fire');
			expect(w.said).toEqual(['A campfire the villagers lit by the new hut.']);
			await w.interact('chiefHut');
			await w.interact('chief');
			expect(w.said).toEqual(['My people trust only a man whose fire burns red.']);

			await w.goTo('station', 'map');
			await w.interact('engineer');
			expect(w.said).toEqual(['I design weapons. Here. In botany. Do you know how often botany needs a weapon?']);
			await w.use('ordinaryWood', 'botanist');
			await w.interact('engineer');
			expect(w.said).toEqual(['Bring the right wood and I build you a weapon. Please.']);

			await w.goTo('village', 'map');
			await w.use('lithiumSulphate', 'fire');
			await w.look('fire');
			expect(w.said).toEqual(['The fire still burns a little red.']);
			await w.interact('villagers');
			expect(w.said).toEqual(['The red fire man! Welcome, red fire man.']);
			await w.interact('chiefHut');
			await w.interact('chief');
			expect(w.said).toEqual(['My people trust only a man whose fire burns red.', 'You are that man. The rare tree is yours.']);

			await w.goTo('station', 'map');
			await w.use('rareWood', 'engineer');
			await w.goTo('camp', 'map');
			await w.use('launcher', 'dundy');
			expect(w.said).toEqual(['Hey! Nobody goes near the prisoner.']);
			expect(w.has('bayonet')).toBeFalse();
			expect(w.flag('dundyFree')).toBeFalsy();
		});

		it('a game review sold to Ludwig pays for another ticket, but a second salt is no use once the fire burns red', async () => {
			const w = await Walkthrough.at('brazil');
			w.state.flags.hutStarted = true;
			await w.goTo('village', 'map');
			await w.use('lithiumSulphate', 'fire');
			expect(w.flag('redFire')).toBeTrue();

			await w.goTo('brazilAirfield', 'map');
			await w.answer('Not yet.').interact('plane');
			expect(w.room.id).toBe('brazilAirfield');
			await w.answer('Fly home.').interact('plane');
			expect(w.room.id).toBe('airport');
			await w.interact('gate');
			expect(w.said).toEqual(['Ticket, please. No ticket, no Brazil.']);
			await w.interact('counter');
			expect(w.said).toEqual(['A ticket to Brazil? That would be more than you have, sir. Much more.']);
			await w.interact('forms');
			expect(w.said).toEqual(['I have nothing to fill in. Nothing to pay with, either.']);

			await w.goTo('house', 'door');
			await w.answer('A jailer.').interact('computer');
			expect(w.said).toContain('Game over. Nobody will read a review of a game I couldn\'t finish.');
			await w.answer('A piano.').interact('computer');
			expect(w.flag('reviewReady')).toBeTrue();
			await w.interact('computer');
			expect(w.said).toEqual(['There is a review on the floppy disk already. Ludwig first.']);
			await w.goTo('ludwigHouse', 'cejl');
			await w.answer('I wrote a game review for Excalibur.', 'Goodnight.').interact('doorbells');
			expect(w.said).toContain('Two pages. I pay by the page. Here is your fee, and not a crown more.');
			expect(w.has('fee')).toBeTrue();
			expect(w.flag('reviewReady')).toBeFalse();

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
			expect(w.said).toEqual(['The fire has done its job.']);
			expect(w.has('copperSulphate')).toBeTrue();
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

		it('with Dundy home the Brazil flights are over and the salts stay on the shelf', async () => {
			const w = await Walkthrough.at('rescue');
			await w.goTo('airport', 'map');
			await w.interact('gate');
			expect(w.said).toEqual(['The Brazil flight is cancelled, sir. For good.']);
			await w.interact('counter');
			expect(w.said).toEqual(['No more flights to Brazil, sir. Somewhere else?']);
			await w.goTo('lab', 'house');
			await w.interact('lithiumSulphate');
			expect(w.said).toEqual(['Dundy is home. No more fires to colour.']);
			expect(w.has('lithiumSulphate')).toBeFalse();
		});

		it('the bench waits for the mask, the shop sells one dolphin and the park gives one leaf', async () => {
			const w = await Walkthrough.at('rescue');
			await w.goTo('houses', 'street');
			await w.look('shadowDoor');
			expect(w.said).toEqual(['Shadow\'s door, open. Shadow stands in it like a feathered bouncer.']);
			await w.look('calendar');
			await w.goTo('square', 'map');
			await w.interact('benches');
			expect(w.said).toEqual(['Wait until four, and then what? Shadow lets in only Dolphine. I\'d need to look like a dolphin.']);
			expect(w.flag('afternoon')).toBeFalsy();
			await w.interact('leaves');
			expect(w.has('leaf')).toBeTrue();
			await w.interact('leaves');
			expect(w.said).toEqual(['One leaf is enough. I\'m not starting a collection.']);

			await w.goTo('shop', 'street');
			await w.look('masks');
			expect(w.said).toEqual(['Carnival masks. A cat, a devil, a pig... and a dolphin.']);
			await w.interact('masks');
			await w.look('masks');
			expect(w.said).toEqual(['Carnival masks. A cat, a devil, a pig. The dolphin is mine now.']);
			await w.interact('masks');
			expect(w.said).toEqual(['One dolphin is enough.']);
			expect(w.has('mask')).toBeTrue();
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

			await w.interact('feathers');
			expect(w.said).toEqual(['They all say the same. "In case I forget."']);
			await w.look('computer');
			expect(w.said).toEqual(['An empty disk in a grieving computer.']);
			await w.interact('computer');
			expect(w.said).toEqual(['There\'s nothing left on it. Not even a feather.']);
		});

		it('the DOS prompt knows a few commands, and a wrong command, N or a wrong key calls the format off', async () => {
			const w = await Walkthrough.at('shadowHall');
			await w.look('computer');
			expect(w.said).toEqual(['Shadow\'s computer.']);
			await w.look('notepad');
			expect(w.said).toEqual(['A notepad. The top sheet is blank, but something was pressed into it.']);
			await w.use('pencils', 'notepad');
			await w.look('notepad');
			expect(w.said).toEqual(['The notepad, shaded with pencil. "PLUMAGE" stands out in white.']);
			await w.answer('plumage', 'ver', 'dir', 'cls', 'win', 'exit').interact('computer');
			expect(w.flag('unlocked')).toBeTrue();
			expect(w.flag('format')).toBeFalsy();
			await w.answer(null).interact('computer');
			await w.answer('format c:').interact('computer');
			expect(w.flag('shadowBack')).toBeTrue();
			await w.use('mask', 'shadow');
			expect(w.said).toEqual(['Nice try. The real Dolphine never touches my computer.']);

			await w.answer(null).interact('computer');
			expect(w.flag('format')).toBe('typed');
			await w.answer('format d:').interact('computer');
			expect(w.flag('format')).toBeFalse();
			await w.answer('format c:').interact('computer');
			expect(w.flag('format')).toBe('typed');
			await w.answer('Tell me where the Pirate is, or I press Enter.', 'Don\'t touch that computer.').interact('shadow');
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
			expect(w.said).toEqual(['Shadow\'s door. Dolphine has the run of the house.']);
			await w.goTo('square', 'map');
			await w.interact('benches');
			expect(w.said).toEqual(['It\'s past four already. No time to sit around.']);
		});
	});
});
