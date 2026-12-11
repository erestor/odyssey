import { Walkthrough } from './walkthrough.js';

//walkthroughs of the start of Act 2, one for each part of the story between two checkpoints, see docs/ACT2.md
describe('Act 2 walkthrough', () => {
	describe('Irena\'s address', () => {
		it('the Score stand at Invex gives Irena\'s address, which puts her house on the map', async () => {
			const w = await Walkthrough.at('act2');
			expect(w.flag('woke')).toBeTrue();
			await w.interact('door');
			expect(w.room.id).toBe('pragueMap');
			expect(w.canClick('irena')).toBeFalse();

			await w.interact('station');
			await w.interact('invex');
			await w.interact('sigma');
			await w.answer('Who writes for Score?', 'Where could I find Irena?', 'Goodbye.').interact('keeper');
			expect(w.said).toContain('Skalka, Prague. I\'ll remember that.');
			expect(w.reached('irena')).toBeTrue();

			await w.interact('map');
			await w.interact('brno');
			await w.interact('station');
			await w.interact('irena');
			expect(w.room.id).toBe('irenaHouse');
		});
	});

	describe('Irena', () => {
		it('Irena names Peter Lee for the story of the bust, and catches every exaggeration', async () => {
			const w = await Walkthrough.at('irena');
			await w.interact('door');
			expect(w.said).toEqual(['Locked. There is a bell.']);
			await w.interact('bell');
			expect(w.room.id).toBe('irenaRoom');
			expect(w.said).toContain('Irena, it\'s Olda. A man with a Macrospore briefcase is coming. Tell him nothing.');

			await w.answer(
				'Where does Mr. Olda live?',
				'Twenty Black Sheriffs jumped me. I fought them off with my bare hands.',
				'The Pirate locked himself in, so I called the Software Police.',
				'He pulled a laser pistol on me. I disarmed him with one move.',
				'Goodbye.'
			).interact('irena');

			expect(w.said).toContain('There were two of them. It was in the papers.');
			expect(w.said).toContain('Calling in help. Classic.');
			expect(w.said).toContain('He pulled a receipt book. Page three, with a photo.');
			expect(w.said).toContain('Good puzzles. Weak ending.');
			expect(w.reached('peterLee')).toBeTrue();

			await w.interact('door');
			await w.interact('map');
			await w.interact('bar');
			expect(w.room.id).toBe('barOutside');
		});
	});

	describe('Peter Lee drinks for the magazine', () => {
		it('six drinks on the tab loosen Peter Lee, and flattery gets his cheque for the bill', async () => {
			const w = await Walkthrough.at('peterLee');
			await w.interact('door');
			await w.interact('peterLee');
			expect(w.said).toEqual(['A master does not speak with strangers.']);

			await w.answer('A beer for the gentleman, please.').interact('barman');
			expect(w.said).toContain('Nothing. One of us has to stay sober. Put it on my tab.');
			for (let drink = 1; drink < 6; drink++)
				await w.answer('Another one for him. Whatever comes next on the shelf.').interact('barman');

			expect(w.said).toContain('Friend! My dearest friend! Ask me anything. Anything at all.');

			await w.answer(
				'Who would know?',
				'About the bill, master...',
				'But you were drinking.',
				'We could split it.',
				'They say a true master signs a cheque in one stroke.'
			).interact('peterLee');

			expect(w.said).toContain('A master does not drink. A master is poured for.');
			expect(w.flag('knowsSimmers')).toBeTrue();
			expect(w.has('cheque')).toBeTrue();
			expect(w.flag('peterLeeAsleep')).toBeTrue();

			await w.interact('door');
			expect(w.said).toEqual(['Not so fast. The bill.']);
			await w.use('cheque', 'bill');
			expect(w.flag('billPaid')).toBeTrue();
			await w.interact('door');
			expect(w.room.id).toBe('barOutside');
			expect(w.reached('simmers')).toBeTrue();
		});
	});

	describe('Penguin and Bob', () => {
		it('a pencilled sequel wins Penguin\'s recommendation, and Spectral Software\'s invitation wins Bob', async () => {
			const w = await Walkthrough.at('simmers');
			await w.interact('penguin');
			await w.interact('door');
			expect(w.said).toEqual(['Locked. There is a bell.']);
			await w.interact('bell');
			expect(w.said).toContain('Planes, yes. Olda, no.');
			await w.answer('Tell me about planes, then.', 'Goodbye.').interact('penguin');
			expect(w.flag('knowsStrikeCaptain')).toBeTrue();

			await w.interact('door');
			await w.interact('map');
			await w.interact('orion');
			await w.interact('orion');
			await w.answer('Could I have an empty Strike Captain box?', 'Goodbye.').interact('receptionist');
			expect(w.has('strikeCaptainBox')).toBeTrue();
			await w.combine('pencils', 'strikeCaptainBox');
			expect(w.has('sequelBox')).toBeTrue();

			await w.interact('door');
			await w.interact('map');
			await w.interact('penguin');
			await w.interact('bell');
			await w.answer(null).use('sequelBox', 'penguin');
			expect(w.said).toContain('It\'s... a collector\'s edition. Unopened is worth more.');
			expect(w.has('sequelBox')).toBeTrue();
			await w.answer('So, about that interview...').use('sequelBox', 'penguin');
			expect(w.said).toContain('Interview? Later. First let\'s see it run.');
			expect(w.has('recommendation')).toBeFalse();

			w.answer('The finest simulator ever made. And this one is even better.', 'So, about that interview...');
			await w.use('sequelBox', 'penguin');
			expect(w.flag('penguinDone')).toBeTrue();
			expect(w.has('sequelBox')).toBeFalse();
			await w.combine('pencils', 'recommendation');
			expect(w.has('filledRecommendation')).toBeTrue();

			await w.interact('door');
			await w.interact('map');
			await w.interact('bob');
			await w.interact('door');
			expect(w.said).toContain('Nobody\'s home. Especially not for Macrospore.');
			await w.use('filledRecommendation', 'door');
			expect(w.room.id).toBe('bobInside');
			await w.answer('I\'m a pilot.', 'Goodbye.').interact('bob');
			expect(w.flag('bobWantsProof')).toBeTrue();

			await w.interact('door');
			await w.interact('map');
			await w.interact('house');
			await w.interact('zephyr');
			expect(w.has('registrationCard')).toBeTrue();
			await w.combine('pencils', 'registrationCard');
			expect(w.has('filledCard')).toBeFalse();
			await w.answer('...with the wind behind you, for speed."').interact('computer');
			expect(w.flag('zephyrDone')).toBeFalsy();
			await w.answer('...into the wind."').interact('computer');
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
			expect(w.said).toContain('Something drops through the letter slot.');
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
	});

	describe('Fuk', () => {
		it('Fuk talks after four points: the film, the Spectrum, the violin and the mixtape', async () => {
			const w = await Walkthrough.at('kennedyFuk');
			await w.interact('fuk');
			await w.interact('door');
			expect(w.said).toContain('I watch, I play, I build. Talking is not on the list.');

			await w.answer(
				'Would you play me something on the Spectrum?',
				'Nice.',
				'Would you play me something on the Spectrum?',
				'That\'s not a Spectrum. That\'s an orchestra in a rubber keyboard.',
				'Would you play the violin for me?',
				'Beautiful. Truly beautiful.',
				'Would you play the violin for me?',
				'I\'ve never heard anything like it.',
				'Goodbye.'
			).interact('fuk');

			expect(w.said).toContain('Nice is for postcards. No points.');
			expect(w.said).toContain('Liar. I heard it too. No points.');
			expect(w.said).toContain('That\'s two points.');

			await w.interact('door');
			await w.interact('map');
			await w.interact('station');
			await w.interact('videoBoss');
			await w.interact('door');
			await w.interact('scifi');
			expect(w.said).toEqual(['Not this one. Fuk is a cyberpunk man.']);
			await w.interact('cyberpunk');
			expect(w.has('film')).toBeTrue();
			await w.interact('door');
			await w.interact('map');
			await w.interact('station');

			await w.interact('house');
			await w.interact('cassettes');
			expect(w.has('cassette')).toBeTrue();
			await w.interact('door');
			await w.interact('fuk');
			await w.interact('door');
			await w.use('film', 'fuk');
			expect(w.said).toContain('Three points.');
			await w.use('cassette', 'fuk');
			expect(w.said).toContain('Four points. A perfect score.');
			expect(w.reached('kennedy')).toBeTrue();

			await w.interact('door');
			await w.interact('map');
			expect(w.canClick('uvula')).toBeFalse();
		});
	});

	describe('Kennedy', () => {
		it('an unpaid ticket gets Marinel to New York, through a jail, to Kennedy and the cola can', async () => {
			const w = await Walkthrough.at('kennedy');
			await w.interact('airport');
			await w.interact('forms');
			expect(w.has('orderForm')).toBeTrue();
			await w.use('orderForm', 'clerk');
			expect(w.said).toContain('Nothing a jacket wouldn\'t fix.');

			await w.interact('doors');
			await w.interact('house');
			await w.interact('wardrobe');
			expect(w.has('jacket')).toBeTrue();
			await w.interact('door');
			await w.interact('airport');
			await w.use('orderForm', 'clerk');
			expect(w.flag('ticketPrinted')).toBeTrue();
			await w.interact('ticket');
			expect(w.said).toEqual(['After you pay, sir.']);

			await w.look('nameTag');
			await w.answer('Call the clerk\'s direct line.', 'Congratulations! You\'ve won a car!').interact('booth');
			expect(w.flag('clerkAway')).toBeFalsy();
			w.answer('Call the clerk\'s direct line.', 'Czech Telecom. We are testing your line. Please count to a thousand. Slowly.');
			await w.interact('booth');
			expect(w.flag('clerkAway')).toBeTrue();
			await w.interact('ticket');
			expect(w.has('nyTicket')).toBeTrue();

			await w.answer('I\'m a Macrospore agent. On a mission.').interact('gate');
			expect(w.room.id).toBe('airport');
			await w.answer('Look at this jacket. Does this look like a man who doesn\'t pay?').interact('gate');
			expect(w.room.id).toBe('nyAirport');
			expect(w.has('nyTicket')).toBeFalse();
			expect(w.has('waterPistol')).toBeTrue();

			await w.interact('checks');
			expect(w.said).toContain('The airline. Prague telexed us. One ticket to New York, never paid for.');
			expect(w.room.id).toBe('prisonCell');
			expect(w.state.inventory).toEqual([]);
			await w.interact('bars');
			expect(w.said).toEqual(['Solid New York steel. I\'d need a file. Or a cake with a file in it.']);
			await w.interact('bread');
			await w.use('file', 'bars');
			expect(w.room.id).toBe('guardRoom');
			expect(w.has('wallet')).toBeTrue();
			expect(w.has('jacket')).toBeTrue();
			expect(w.has('waterPistol')).toBeFalse();
			expect(w.has('launcher')).toBeFalse();

			await w.interact('door');
			await w.interact('payphone');
			expect(w.said).toContain('A recording: "Your hotline plan does not include international calls. Goodbye."');
			await w.answer('Take me to Mr. Kennedy.', 'I\'ll pay in Czech crowns.').interact('taxiDriver');
			expect(w.room.id).toBe('nyStreet');
			await w.answer('Take me to Mr. Kennedy.', 'Put it on Mr. Kennedy\'s account.').interact('taxiDriver');
			expect(w.room.id).toBe('kennedyVilla');

			await w.interact('door');
			expect(w.said).toContain('By way of a New York jail. It\'s a long story. It starts with a ticket.');
			await w.answer('Where does Mr. Olda live?').interact('kennedy');
			expect(w.flag('kennedyDone')).toBeTrue();
			await w.interact('door');
			await w.interact('limousine');
			expect(w.said).toEqual(['Something tells me I shouldn\'t walk past a perfectly good empty can.']);
			await w.interact('trash');
			await w.interact('limousine');
			expect(w.room.id).toBe('airport');
			expect(w.has('colaCan')).toBeTrue();
			expect(w.reached('topEditors')).toBeTrue();

			await w.interact('clerk');
			expect(w.said).toContain('Mr. Smith. You still owe us for New York. And New York knows it.');
			await w.interact('gate');
			expect(w.said).toEqual(['No more New York for you, sir. The airline was very clear.']);
		});
	});
});
