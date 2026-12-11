import { watchingSea } from '../App/game/elba.js';
import { Walkthrough } from './walkthrough.js';

//walkthroughs of the start of Act 1, one for each part of the story between two checkpoints, see docs/ACT1.md
describe('Act 1 walkthrough', () => {
	//moves the dream clock on until the colonel looks at the sea through his spyglass, or back at the door
	const waitForSea = (w, watching = true) => {
		while (watchingSea(w.api) !== watching)
			w.time += 1000;
	};

	describe('Prologue', () => {
		it('the briefing and the flight bring Marinel to the safe house with the letter', async () => {
			const w = await Walkthrough.start('I\'m as busy as she is, sir. Busier.');
			expect(w.said).toContain('Splendid. You have been picked to go.');
			expect(w.said).toContain('Odyssey');
			expect(w.room.id).toBe('house');
			expect(w.has('letter')).toBeTrue();
			expect(w.has('briefcase')).toBeTrue();
			expect(w.has('wallet')).toBeTrue();
			expect(w.reached('arrival')).toBeTrue();
		});
	});

	describe('Napoleon', () => {
		it('the letter leads to Napoleon, who talks until he is tired', async () => {
			const w = await Walkthrough.at('arrival');
			await w.interact('bed');
			expect(w.said).toEqual(['I\'m not tired.']);
			await w.interact('booth');
			expect(w.said).toEqual(['The hotline only connects to the booths of places I have been to. So far, none.']);

			await w.lookAtItem('letter');
			expect(w.flag('readLetter')).toBeTrue();
			await w.interact('door');
			await w.interact('station');
			await w.interact('napoleon');
			expect(w.room.id).toBe('napoleonHouse');

			await w.answer('Napoleon, formerly of Excalibur?', 'I\'ll come back later.').interact('bell');
			expect(w.flag('tired')).toBeFalsy();
			await w.answer('You wrote to Macrospore.', 'Where does Excalibur get its games?', 'Who else could tell me more?', 'You look tired.')
				.interact('napoleon');

			expect(w.said).toContain('They know nothing, but they know it loudly.');
			expect(w.reached('napoleon')).toBeTrue();
		});

		it('the train to Brno reads the unread letter on the way', async () => {
			const w = await Walkthrough.at('arrival');
			await w.goTo('pragueMap');
			await w.interact('station');
			expect(w.said).toContain('Plenty of time to read that letter at last.');
			expect(w.flag('readLetter')).toBeTrue();
			await w.look('napoleon');
		});
	});

	describe('The dream of Elba', () => {
		it('a forged and sealed letter sends Campbell away, and the Emperor ends the dream', async () => {
			const w = await Walkthrough.at('napoleon');
			await w.interact('bell');
			expect(w.said).toEqual(['Let him sleep. One of us should.']);
			await w.interact('booth');
			expect(w.room.id).toBe('house');
			await w.interact('bed');
			expect(w.room.id).toBe('elbaStudy');
			expect(w.state.inventory).toEqual([]);

			await w.interact('emperor');
			expect(w.said).toContain('(whispering) The colonel. Get rid of him.');
			await w.interact('desk');
			await w.interact('candles');
			expect(w.has('paper')).toBeTrue();
			expect(w.has('wax')).toBeTrue();

			await w.interact('terrace');
			await w.answer('You seem far away, Colonel.', 'Good day, Colonel.').interact('campbell');
			expect(w.said).toContain('She never writes first.');
			waitForSea(w, false);
			await w.interact('diary');
			expect(w.said).toEqual(['My diary, sir. Private, I\'m afraid.']);
			await w.use('paper', 'diary');
			expect(w.said).toEqual(['Not while he is watching me.']);

			waitForSea(w);
			await w.use('paper', 'diary');
			expect(w.said).toEqual(['I would need to know her hand first.']);
			await w.interact('diary');
			await w.answer('I am terribly ill, come quickly.').use('paper', 'diary');
			await w.use('forgedLetter', 'campbell');
			expect(w.said).toContain('An open letter? She would never send an open letter. Somebody has been reading it, surely.');
			await w.combine('wax', 'forgedLetter');
			await w.use('sealedLetter', 'campbell');
			expect(w.said).toContain('Ill? Poor thing. I shall send a doctor at once.');
			expect(w.flag('campbellGone')).toBeFalsy();

			await w.interact('study');
			await w.interact('candles');
			await w.interact('terrace');
			waitForSea(w);
			await w.answer('My husband is away.').use('paper', 'diary');
			await w.combine('forgedLetter', 'wax');
			await w.use('sealedLetter', 'campbell');
			expect(w.flag('campbellGone')).toBeTrue();
			expect(w.canClick('campbell')).toBeFalse();

			await w.interact('study');
			await w.interact('emperor');
			expect(w.said).toContain('...and they can never speak against you.');
			expect(w.room.id).toBe('house');
			expect(w.state.inventory).toEqual(['letter', 'briefcase', 'wallet']);
			expect(w.reached('elba')).toBeTrue();
		});
	});

	describe('Ted comes along', () => {
		it('Ted comes along once he has heard both LucasArts and Sierra', async () => {
			const w = await Walkthrough.at('elba');
			await w.interact('bed');
			expect(w.said).toEqual(['I\'m not tired.']);
			await w.interact('door');
			await w.interact('station');
			expect(w.canClick('silver')).toBeFalse();
			await w.interact('ruska');

			await w.answer('I\'d like to ask you about Excalibur.', 'Silver has great new games.', 'Origin.').interact('ted');
			expect(w.said).toContain('Never heard of them.');
			expect(w.flag('tedComing')).toBeFalsy();
			await w.answer('Silver has great new games.', 'Sierra.', 'LucasArts.', 'Come and see for yourself.').interact('ted');
			expect(w.flag('tedComing')).toBeTrue();
			expect(w.canClick('ted')).toBeFalse();

			await w.interact('map');
			await w.interact('silver');
			expect(w.said).toEqual(['Silver, Sierra games. This I have to see.']);
			expect(w.reached('ted')).toBeTrue();
		});
	});

	describe('The quarrel at Silver\'s', () => {
		it('Silver opens to Ted, and the quarrel gives away Dolphine', async () => {
			const w = await Walkthrough.at('ted');
			await w.interact('entrance');
			await w.interact('bell');
			expect(w.room.id).toBe('silverFlat');
			expect(w.said).toContain('At least you can die!');

			await w.answer('Can\'t we all just play Tetris?', 'I\'ll let you two talk.').interact('silver');
			expect(w.flag('heardDolphine')).toBeFalsy();
			await w.answer('Silver has a point. Danger keeps you awake.', 'Who is Dolphine?').interact('silver');
			expect(w.said).toContain('Even Dolphine says Sierra is better!');
			expect(w.said).toContain('Big shot? He lives in a shack! Here, the address. Go and see for yourself.');

			await w.interact('door');
			await w.interact('map');
			await w.interact('dolphine');
			expect(w.room.id).toBe('dolphineHouse');
			expect(w.reached('silver')).toBeTrue();
		});

		it('Silver does not open without Ted', async () => {
			const w = await Walkthrough.at('silver');
			await w.goTo('silverDoor');
			await w.interact('bell');
			expect(w.said).toContain('Never heard of it. Go away.');
			expect(w.room.id).toBe('silverDoor');
		});
	});

	describe('The render and the prize', () => {
		it('the ESCOM draw wins a computer and the render is copied on new disks', async () => {
			const w = await Walkthrough.at('silver');
			await w.interact('door');
			await w.answer('Are you Dolphine?', 'Who is above you?', 'Busy social life?', 'Goodbye.').interact('peephole');
			expect(w.said).toContain('I would give anything for a copy of her.');

			await w.interact('back');
			await w.interact('map');
			await w.interact('station');
			await w.interact('house');
			await w.interact('floppy');
			expect(w.has('floppy')).toBeTrue();
			await w.interact('door');
			await w.interact('station');
			await w.interact('invex');
			await w.interact('b');
			await w.interact('host');
			expect(w.said).toContain('The draw starts at the thousandth. Rules are rules.');
			expect(w.canClick('lostWallet')).toBeFalse();

			await w.interact('tickets');
			await w.use('ticket', 'aquarium');
			expect(w.flag('drawStarted')).toBeTrue();
			await w.interact('lostWallet');
			await w.use('idCard', 'host');
			expect(w.said).toContain('You\'ve lost weight.');
			expect(w.has('deed')).toBeTrue();

			await w.interact('map');
			await w.interact('a');
			await w.interact('diskStand');
			await w.interact('sgi');
			await w.use('floppy', 'drive');
			expect(w.said).toContain('I won\'t delete them. They might be evidence.');
			await w.use('floppies', 'supercomputer');
			expect(w.said).toEqual(['Copy what? I haven\'t even looked at the pictures.']);
			await w.interact('supercomputer');
			await w.answer('Just looking.').use('floppies', 'supercomputer');
			expect(w.has('renderDisk')).toBeFalse();

			await w.answer('Yes.').use('floppies', 'supercomputer');
			expect(w.room.id).toBe('invexVr');
			expect(w.has('renderDisk')).toBeTrue();
			expect(w.has('floppies')).toBeFalse();
			expect(w.reached('invex')).toBeTrue();
		});
	});

	describe('Dolphine names his superiors', () => {
		it('the render disk and the deed under the door make Dolphine name Ludwig and Kleinert', async () => {
			const w = await Walkthrough.at('invex');
			await w.interact('door');
			await w.use('floppy', 'gap');
			expect(w.said).toEqual(['What is that supposed to be? Keep it.']);
			await w.use('deed', 'gap');
			expect(w.said).toContain('Nice. But not quite enough.');
			expect(w.flag('knowsLudwig')).toBeFalsy();

			await w.use('renderDisk', 'gap');
			expect(w.said).toContain('Women come and go. This is forever.');
			expect(w.has('renderDisk')).toBeFalse();
			expect(w.has('deed')).toBeFalse();

			await w.interact('back');
			await w.interact('map');
			await w.look('cejl');
			expect(w.reached('dolphine')).toBeTrue();
		});
	});
});
