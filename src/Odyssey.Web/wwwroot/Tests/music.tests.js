import { Composer, noteFrequency, trackProblems, voiceChord } from '../App/engine/music.js';

describe('music', () => {
	const track = { root: 48, chordLength: 4, chords: [[0, 4, 7], [5, 9, 0]] },
		seeded = () => {
			let seed = 1;
			return () => (seed = seed * 16807 % 2147483647) / 2147483647;
		};

	it('noteFrequency gives A4 440 Hz and doubles it an octave up', () => {
		expect(noteFrequency(69)).toBe(440);
		expect(noteFrequency(81)).toBeCloseTo(880);
		expect(noteFrequency(60)).toBeCloseTo(261.63, 2);
	});

	it('voiceChord finds the notes of the chord in every octave of the range', () => {
		expect(voiceChord(48, [0, 4, 7], 60, 72)).toEqual([60, 64, 67, 72]);
	});

	it('voiceChord takes a pitch below the root as the same pitch class an octave up', () => {
		expect(voiceChord(48, [-5], 60, 67)).toEqual([67]);
	});

	it('Composer next plays the chords in order and repeats them', () => {
		const composer = new Composer(track);
		expect([composer.next(), composer.next(), composer.next()].map(plan => plan.bass)).toEqual([48, 53, 48]);
		expect(composer.next().length).toBe(4);
	});

	it('Composer next spreads every second note of the pad an octave up', () => {
		expect(new Composer(track).next().pad).toEqual([52, 67, 60]);
	});

	it('Composer next leaves out the layers the track does not have', () => {
		const plan = new Composer(track).next();
		expect([plan.choir, plan.bells, plan.arpeggio, plan.pulses, plan.drips]).toEqual([[], [], [], [], []]);
	});

	it('Composer next sings the top three notes of the chord in the choir', () => {
		expect(new Composer({ ...track, choir: { gain: 1 } }).next().choir).toEqual([64, 67, 72]);
	});

	it('Composer next scatters bells over the chord on its notes', () => {
		const bells = new Composer({ ...track, bells: { gain: 1, rate: 60 } }, seeded()).next().bells;

		expect(bells.length).toBeGreaterThan(0);
		bells.forEach(bell => {
			expect(bell.at).toBeGreaterThanOrEqual(0);
			expect(bell.at).toBeLessThan(4);
			expect([0, 4, 7]).toContain((bell.note - 48) % 12);
			expect(bell.note).toBeGreaterThanOrEqual(72);
		});
		expect(bells.map(bell => bell.at)).toEqual(bells.map(bell => bell.at).sort((a, b) => a - b));
	});

	it('Composer next steps the arpeggio up and down the chord', () => {
		const arpeggio = new Composer({ ...track, chordLength: 8, arpeggio: { gain: 1, step: 1 } }, () => 0).next().arpeggio;

		expect(arpeggio.map(step => step.note)).toEqual([60, 64, 67, 72, 76, 79, 76, 72]);
		expect(arpeggio.map(step => step.at)).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
	});

	it('Composer next beats the pulse evenly through the chord', () => {
		expect(new Composer({ ...track, chordLength: 8, pulse: { gain: 1, every: 2 } }).next().pulses).toEqual([0, 2, 4, 6]);
	});

	it('Composer next reads the melody with rests and held notes and adds a second voice from the chord', () => {
		const composer = new Composer({ ...track, melody: { gain: 1, lines: ['. 7 - 4', '5 - - -'] } });

		expect(composer.next().melody).toEqual([{ at: 1, length: 2, note: 79, second: 76 }, { at: 3, length: 1, note: 76, second: 72 }]);
		expect(composer.next().melody).toEqual([{ at: 0, length: 4, note: 77, second: 72 }]);
	});

	it('Composer next delays every second step by the swing', () => {
		const brushes = new Composer({ ...track, swing: 0.5, brushes: { gain: 1, line: 'x x X x' } }).next().brushes;

		expect(brushes.map(brush => brush.at)).toEqual([0, 1.5, 2, 3.5]);
		expect(brushes.map(brush => brush.token)).toEqual(['x', 'x', 'X', 'x']);
	});

	it('Composer next plays the bass and the fifth of the chord in turns in the bassline', () => {
		const bassline = new Composer({ ...track, bassline: { gain: 1, line: 'x . x -' } }).next().bassline;
		expect(bassline).toEqual([{ at: 0, length: 1, note: 36 }, { at: 2, length: 2, note: 43 }]);
	});

	it('Composer next gives the melody to the solo every second time through the chords', () => {
		const composer = new Composer(track);
		expect([1, 2, 3, 4, 5].map(() => composer.next().solo)).toEqual([false, false, true, true, false]);
	});

	it('trackProblems finds nothing wrong with a complete track', () => {
		expect(trackProblems({ ...track, noise: { kind: 'sea', gain: 1 }, choir: { gain: 1, vowel: 'o' } })).toEqual([]);
	});

	it('trackProblems reports missing chords and length and unknown noises and vowels', () => {
		expect(trackProblems({ noise: { kind: 'traffic' }, choir: { vowel: 'y' } })).toEqual([
			'needs chords',
			'needs a chordLength in seconds',
			'unknown noise \'traffic\'',
			'unknown vowel \'y\''
		]);
	});

	it('trackProblems accepts a track without chords when it has only a drone and noises', () => {
		expect(trackProblems({ root: 41, drone: { gain: 1 }, noise: [{ kind: 'jet', gain: 1 }, { kind: 'vents', gain: 1 }] })).toEqual([]);
		expect(trackProblems({ noise: [{ kind: 'jet' }, { kind: 'traffic' }] })).toEqual(['unknown noise \'traffic\'']);
		expect(trackProblems({ root: 41 })).toEqual(['needs chords', 'needs a chordLength in seconds']);
	});

	it('trackProblems reports a melody with missing lines and unknown notes', () => {
		expect(trackProblems({ ...track, melody: { gain: 1, lines: ['0 - . -5 c'] } })).toEqual([
			'needs one melody line for each chord',
			'unknown note \'c\' in the melody'
		]);
	});
});
