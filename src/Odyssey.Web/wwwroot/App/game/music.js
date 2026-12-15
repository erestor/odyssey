//the music of the game, synthesized by engine/music.js: one slow ambient track for each kind of place, see docs/AUTHORING.md.
//chords count semitones above the root, the first one is the bass; they are played in order and repeated

//the tune of the bar: two endings of the same eight bars around a brighter middle
const barOpening = [
		'. 3 2 3 7 - 3 .',
		'. 3 2 3 8 - 3 .',
		'. 2 1 2 7 - 5 2',
		'3 - 0 . . . 7 8',
		'9 - 7 - 3 - 0 3',
		'8 - 6 - 3 - 0 .'
	],
	barFirstEnding = ['. 2 3 5 7 8 11 -', '12 - . 7 12 - . .'],
	barSecondEnding = ['11 - 8 7 5 3 2 -', '0 - . 7 0 - . .'],
	barMiddle = [
		'. 10 . 10 9 10 . 8',
		'5 - 2 - . . 5 8',
		'7 - . 7 6 7 . 10',
		'3 - - - . . 3 4',
		'. 9 . 9 8 9 . 6',
		'2 - 6 - 9 - 12 -',
		'11 - . 11 . 11 - .',
		'14 12 11 8 7 5 2 -'
	],
	barMinor = [0, 3, 7, 9],
	barSixth = [8, 0, 3, 6],
	barFifth = [7, 11, 2, 5],
	barOpeningChords = [barMinor, barSixth, barFifth, barMinor, barMinor, barSixth, barFifth, barMinor],
	barMiddleChords = [[10, 2, 5, 8], [10, 2, 5, 8], [3, 7, 10, 0], [3, 7, 10, 0], [2, 6, 9, 0], [2, 6, 9, 0], barFifth, barFifth];

export default {
	//the title and the prologue's sunset: D minor, wide and solemn, with a choir
	title: {
		root: 38,
		chordLength: 9,
		chords: [[0, 3, 7, 10, 2], [8, 0, 3, 7, 2], [5, 8, 0, 3, 7], [7, 0, 2, 5]],
		pad: { gain: 1, brightness: 1100 },
		choir: { gain: 0.8, vowel: 'a' },
		bells: { gain: 0.6, rate: 6 },
		drone: { gain: 0.6 },
		reverb: 0.7
	},
	//Manhattan, Macrospore and Kennedy: cool major sevenths, glass and the hum of the city
	newYork: {
		root: 45,
		chordLength: 7,
		chords: [[0, 4, 7, 11, 2], [9, 0, 4, 7, 2], [5, 9, 0, 4, 11], [7, 11, 2, 4, 9]],
		pad: { gain: 0.8, brightness: 1300 },
		bells: { gain: 0.8, rate: 10 },
		noise: { kind: 'city', gain: 0.5 },
		reverb: 0.6
	},
	//the Pirate's lair and Shadow's hall: low, dark and slow, with a muffled pulse
	lair: {
		root: 33,
		chordLength: 10,
		chords: [[0, 3, 7, 8], [10, 1, 5, 8], [0, 3, 6, 10], [8, 0, 3, 11]],
		pad: { gain: 0.9, brightness: 500 },
		choir: { gain: 0.4, vowel: 'u' },
		pulse: { gain: 0.7, every: 2.5 },
		drone: { gain: 1 },
		reverb: 0.7
	},
	//the jumbo jet: no music, only the cabin of an airplane in the air, with the roar and hum of the engines and the hiss of the vents
	flight: {
		root: 41,
		drone: { gain: 0.08 },
		noise: [{ kind: 'jet', gain: 2.5 }, { kind: 'vents', gain: 0.12 }],
		reverb: 0.4
	},
	//the streets of Brno: D dorian, melancholic, with far trams
	brno: {
		root: 38,
		chordLength: 9,
		chords: [[0, 3, 7, 10, 2], [5, 9, 0, 3, 7], [8, 0, 3, 7], [10, 2, 5, 7, 0]],
		pad: { gain: 0.9, brightness: 900 },
		bells: { gain: 0.6, rate: 5 },
		noise: { kind: 'city', gain: 0.3 },
		reverb: 0.6
	},
	//the streets of Prague: E minor and wonder under the spires, with soft rain
	prague: {
		root: 40,
		chordLength: 9,
		chords: [[0, 3, 7, 2], [8, 0, 3, 7, 2], [5, 8, 0, 3, 7], [7, 0, 2, 5]],
		pad: { gain: 0.9, brightness: 1000 },
		choir: { gain: 0.4, vowel: 'o' },
		bells: { gain: 0.6, rate: 6 },
		noise: { kind: 'rain', gain: 0.25 },
		reverb: 0.65
	},
	//flats, shops and bars: quiet and warm, so that talk is easy to follow
	indoors: {
		root: 45,
		chordLength: 10,
		chords: [[0, 4, 7, 11], [5, 9, 0, 4, 7], [9, 0, 4, 7], [7, 0, 2, 5]],
		pad: { gain: 0.6, brightness: 800, wave: 'triangle' },
		bells: { gain: 0.4, rate: 3 },
		reverb: 0.5
	},
	//Peter Lee's bar: a swing band from another galaxy in G minor, at 230 beats a minute, with clarinet, saxophone and a steel drum
	bar: {
		root: 43,
		chordLength: 1.04,
		swing: 0.25,
		chords: [...barOpeningChords, ...barOpeningChords, ...barMiddleChords, ...barOpeningChords],
		melody: {
			gain: 0.8,
			lines: [...barOpening, ...barFirstEnding, ...barOpening, ...barSecondEnding, ...barMiddle, ...barOpening, ...barSecondEnding]
		},
		bassline: { gain: 0.8, line: 'x - . . x - . .' },
		keys: { gain: 1.3, line: '. . x . . . x .' },
		brushes: { gain: 1.5, line: 'x . X x x . X x' },
		reverb: 0.15
	},
	//the grammar school and the lab: curious, with a slow arpeggio
	school: {
		root: 48,
		chordLength: 6,
		chords: [[0, 4, 7, 11], [9, 0, 4, 7, 11], [5, 9, 0, 4, 11], [7, 11, 2, 4]],
		pad: { gain: 0.6, brightness: 900, wave: 'triangle' },
		arpeggio: { gain: 0.5, step: 0.5 },
		reverb: 0.5
	},
	//Invex: F lydian, a crowded and lively fair, with a beat, a running arpeggio and the murmur of the crowd.
	//the beat is 0.56 s, so that the echo (0.42 s) falls on every third note of the arpeggio
	invex: {
		root: 41,
		chordLength: 4.48,
		chords: [[0, 4, 7, 11, 6], [2, 6, 9, 4], [11, 2, 6, 9], [4, 7, 11, 2, 6]],
		pad: { gain: 0.5, brightness: 1800 },
		arpeggio: { gain: 1.6, step: 0.14 },
		bells: { gain: 0.5, rate: 14 },
		pulse: { gain: 0.5, every: 0.56 },
		noise: { kind: 'crowd', gain: 0.7 },
		reverb: 0.4
	},
	//the dream of Elba: warm E flat major, a choir and the sea
	elba: {
		root: 39,
		chordLength: 10,
		chords: [[0, 4, 7, 11, 2], [5, 9, 0, 4, 11], [9, 0, 4, 7, 11], [7, 0, 2, 5]],
		pad: { gain: 0.9, brightness: 1000 },
		choir: { gain: 0.7, vowel: 'a' },
		bells: { gain: 0.5, rate: 4 },
		noise: { kind: 'sea', gain: 0.8 },
		reverb: 0.7
	},
	//Brazil: humid mystery over a low drone, with insects in the trees
	jungle: {
		root: 40,
		chordLength: 8,
		chords: [[0, 3, 7, 2], [10, 2, 5], [8, 0, 3, 7], [5, 8, 0, 7]],
		pad: { gain: 0.8, brightness: 700 },
		arpeggio: { gain: 0.3, step: 0.75 },
		drone: { gain: 0.6 },
		noise: { kind: 'insects', gain: 0.4 },
		reverb: 0.6
	},
	//the camp at night, the prison and Mr. Olda's office: suspense over a heartbeat
	tension: {
		root: 36,
		chordLength: 8,
		chords: [[0, 3, 7, 2], [8, 0, 3], [11, 2, 5], [5, 8, 0]],
		pad: { gain: 0.8, brightness: 600 },
		pulse: { gain: 0.8, every: 1 },
		drone: { gain: 0.8 },
		reverb: 0.55
	},
	//Uvula's cave under Vyšehrad: deep and mystical, with dripping water
	cave: {
		root: 31,
		chordLength: 12,
		chords: [[0, 3, 7, 2], [8, 0, 3, 7, 2], [5, 8, 0, 3, 7], [7, 0, 2]],
		pad: { gain: 0.8, brightness: 600 },
		choir: { gain: 0.6, vowel: 'o' },
		bells: { gain: 0.4, rate: 3 },
		drips: { gain: 0.6, rate: 14 },
		drone: { gain: 0.8 },
		reverb: 0.8
	},
	//the credits: D major, warm and bright, everything sounding together
	credits: {
		root: 38,
		chordLength: 7,
		chords: [[0, 4, 7, 11, 2], [9, 0, 4, 7, 11], [5, 9, 0, 4, 11], [7, 11, 2, 4, 9]],
		pad: { gain: 1, brightness: 1400 },
		choir: { gain: 0.7, vowel: 'a' },
		bells: { gain: 0.7, rate: 8 },
		arpeggio: { gain: 0.4, step: 0.35 },
		reverb: 0.65
	}
};
