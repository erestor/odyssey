//the sound effects of the game, synthesized by engine/sound.js, see docs/AUTHORING.md for the format.
//they are a little larger than life, as the sounds of a point and click adventure should be

//a tune: notes one after another, each [pitch, seconds], on the same kind of layer
function tune(layer, notes) {
	let at = 0;
	return notes.map(([pitch, length]) => {
		const note = { ...layer, at, pitch, length: length * 0.95 };
		at += length;
		return note;
	});
}

//a telephone number on the keys of a phone, two tones for each
function dialled(number) {
	const keys = { 0: [941, 1336], 1: [697, 1209], 2: [697, 1336], 4: [770, 1209], 7: [852, 1209] };
	return [...number].flatMap((key, index) =>
		keys[key].map(pitch => ({ wave: 'sine', pitch, at: index * 0.14, length: 0.09, gain: 0.4, hold: true })));
}

//one strike of a typewriter, all short knocks of metal without a tone: the key goes down, the typebar slaps the paper on the hard roller
//and shakes the frame, and the carriage ticks one step on
function strike(at, index) {
	const force = [1, 0.8, 0.9, 0.7][index % 4],
		slap = at + 0.022;

	return [
		{ noise: 'bandpass', pitch: 1700, q: 2, at, length: 0.018, gain: 0.5 * force },
		{ noise: 'highpass', pitch: 3200, at: slap, length: 0.02, gain: 0.4 * force },
		{ noise: 'bandpass', pitch: 1900, q: 1.5, at: slap, length: 0.04, gain: 1.5 * force },
		{ noise: 'bandpass', pitch: 820, q: 2, at: slap, length: 0.07, gain: 3.2 * force },
		{ noise: 'bandpass', pitch: 430, q: 1.5, at: slap, length: 0.065, gain: 3.4 * force },
		{ noise: 'bandpass', pitch: 4600, q: 5, at: slap + 0.045, length: 0.02, gain: 0.5 }
	];
}

//two pieces of glass touch: a hard tick, and the overtones of a glass, which fit no scale and die away the sooner the higher they are
function clink(at, pitch, force) {
	return [
		{ noise: 'highpass', pitch: 6000, at, length: 0.012, gain: 0.7 * force },
		...[[1, 0.3, 0.4], [1.006, 0.26, 0.25], [2.32, 0.17, 0.4], [4.25, 0.08, 0.3]].map(([overtone, length, gain]) =>
			({ wave: 'sine', pitch: pitch * overtone, at, length, attack: 0.001, gain: gain * force }))
	];
}

//the heads of a hard disk move in so many steps, each a dry knock on the metal case; many quick ones run together into a rattle
function seek([at, times, every]) {
	const knock = { at, times, every, vary: 0.06, attack: 0.001 };
	return [
		{ ...knock, noise: 'bandpass', pitch: 1250, q: 5, length: 0.016, gain: 2.6 },
		{ ...knock, noise: 'bandpass', pitch: 2900, q: 6, length: 0.01, gain: 2.2 },
		{ ...knock, wave: 'triangle', pitch: 840, length: 0.014, gain: 0.35 }
	];
}

//the stepper motor of a floppy drive buzzes at the rate of its steps: a single track is a short zik, a way across the disk a long one
function stepper([at, length, pitch]) {
	const buzz = { at, length, attack: 0.002, hold: true };
	return [
		{ ...buzz, wave: 'square', pitch, gain: 0.3, lowpass: 4500 },
		{ ...buzz, wave: 'sawtooth', pitch: pitch * 3.02, gain: 0.2, lowpass: 5000 },
		{ ...buzz, noise: 'bandpass', pitch: pitch * 5, q: 4, gain: 1.1 }
	];
}

//a shotgun in a computer game: the crack, the boom rolling away, and the pump pulled back and pushed home
function shotgun(at) {
	return [
		{ noise: 'highpass', pitch: 2200, at, length: 0.07, attack: 0.001, gain: 0.7 },
		{ noise: 'lowpass', pitch: [5000, 600, 250], at, length: 1.1, attack: 0.001, gain: 1.5 },
		{ noise: 'bandpass', pitch: [420, 160], q: 0.8, at, length: 1.2, attack: 0.002, gain: 2.6 },
		...[[0.52, 1500], [0.7, 2100]].flatMap(([after, pitch]) => [
			{ noise: 'bandpass', pitch: [pitch * 0.7, pitch], q: 2, at: at + after, length: 0.09, attack: 0.06, gain: 0.7 },
			{ noise: 'bandpass', pitch, q: 3, at: at + after + 0.08, length: 0.05, attack: 0.001, gain: 2.2 },
			{ noise: 'bandpass', pitch: pitch * 0.45, q: 3, at: at + after + 0.08, length: 0.07, attack: 0.001, gain: 2.4 }
		])
	];
}

//a monster: two rough throats that rattle against each other, and the breath through its mouth
function roar(at, length, pitch) {
	const throat = { wave: 'sawtooth', at, length, attack: 0.06, hold: true, lowpass: 1500, fm: { ratio: 0.5, depth: 0.5 } },
		breath = { at, length, attack: 0.08, hold: true, q: 3 };

	return [
		{ ...throat, pitch, gain: 0.6, tremolo: { rate: 29, depth: 0.7 } },
		{ ...throat, pitch: pitch.map(step => step * 1.07), gain: 0.45, tremolo: { rate: 41, depth: 0.7 } },
		{ ...breath, noise: 'bandpass', pitch: pitch.map(step => step * 3.4), gain: 1.6, tremolo: { rate: 33, depth: 0.8 } },
		{ ...breath, noise: 'bandpass', pitch: pitch.map(step => step * 8), gain: 0.6 }
	];
}

//an engine in one gear: the lumpy beat of the cylinders, its overtone, and the exhaust
function gear(at, length, pitch, gain) {
	const overtone = pitch.map(step => step * 2);
	return [
		{ wave: 'sawtooth', pitch, at, length, attack: 0.08, gain: gain * 0.6, hold: true, lowpass: 420, fm: { ratio: 0.5, depth: 0.5 } },
		{ wave: 'sawtooth', pitch: overtone, at, length, attack: 0.08, gain: gain * 0.5, hold: true, lowpass: 1100, tremolo: { rate: 21, depth: 0.5 } },
		{ noise: 'bandpass', pitch: pitch.map(step => step * 9), at, length, attack: 0.08, gain: gain * 2, hold: true, tremolo: { rate: 27, depth: 0.6 } }
	];
}

//a crowd clapping: everybody at their own pace and with their own hands, some starting and some stopping sooner
function crowd(people) {
	return Array.from({ length: people }, (_, person) => {
		const spread = step => person * step % people / people;
		return {
			noise: 'bandpass', pitch: 800 + 1500 * spread(7), q: 1.6, length: 0.03 + 0.02 * spread(5), attack: 0.001, gain: 0.5 + 0.6 * spread(11),
			at: 0.6 * spread(13), times: 7 + Math.round(6 * spread(17)), every: 0.19 + 0.08 * spread(19), vary: 0.12
		};
	});
}

//a train whistles and sets off: its wheels knock on so many joints of the rails, over a rumble of so many seconds
function trainRuns(joints, length) {
	return [
		{ wave: 'square', pitch: 370, length: 0.7, attack: 0.08, gain: 0.13, hold: true, lowpass: 1500 },
		{ wave: 'square', pitch: 466, length: 0.7, attack: 0.08, gain: 0.13, hold: true, lowpass: 1500 },
		{ noise: 'lowpass', pitch: [500, 150], at: 0.8, length: 0.12, gain: 1.4, times: joints, every: 0.6 },
		{ noise: 'lowpass', pitch: [450, 130], at: 0.95, length: 0.12, gain: 1.1, times: joints, every: 0.6 },
		{ noise: 'lowpass', pitch: 220, at: 0.6, length, attack: 0.5, gain: 0.5, hold: true }
	];
}

//breathing in through a loose throat: it flutters unevenly, faster and louder as the breath goes on, and sounds through the nose
function rasp(at, length) {
	const flutters = [];
	for (let time = 0, index = 0; time < length; index++) {
		const progress = time / length,
			uneven = (index * 7 % 11) / 11,
			gain = (0.15 + progress ** 1.5) * (0.6 + 0.6 * uneven);

		flutters.push(
			{ noise: 'bandpass', pitch: 330 + 130 * progress + 60 * uneven, q: 4, at: at + time, length: 0.06, attack: 0.006, gain: 2.6 * gain },
			{ noise: 'bandpass', pitch: 1050 + 250 * progress, q: 5, at: at + time, length: 0.035, attack: 0.004, gain: 1.3 * gain }
		);
		time += 1 / (42 + 22 * progress) * (0.7 + 0.6 * uneven);
	}
	return flutters;
}

const explosions = [
		{ noise: 'lowpass', pitch: [2500, 200], length: 0.7, gain: 1, lowpass: 2600 },
		{ noise: 'lowpass', pitch: [1800, 150], at: 0.9, length: 0.9, gain: 0.9, lowpass: 2600 },
		{ wave: 'square', pitch: [900, 120], at: 0.5, length: 0.25, gain: 0.25 },
		{ wave: 'square', pitch: [1200, 200], at: 1.5, length: 0.2, gain: 0.25 }
	],
	engine = { wave: 'sawtooth', lowpass: 500, hold: true };

export default {
	//the interface
	item: {
		gain: 1.0,
		layers: [
			{ noise: 'lowpass', pitch: [900, 300], length: 0.12, gain: 0.7 },
			{ wave: 'sine', pitch: [420, 180], at: 0.02, length: 0.14, gain: 0.5 }
		]
	},
	key: {
		gain: 0.63,
		layers: [
			{ noise: 'bandpass', pitch: 2600, q: 2, length: 0.03, gain: 1, vary: 0.2 },
			{ wave: 'sine', pitch: [320, 180], length: 0.03, gain: 0.4, vary: 0.1 }
		]
	},

	//doors, bells and locks
	door: {
		gain: 0.6,
		reverb: 0.25,
		layers: [
			{ noise: 'bandpass', pitch: 1800, q: 3, length: 0.04, gain: 0.8 },
			{ wave: 'sawtooth', pitch: [190, 260, 210], at: 0.08, length: 0.3, attack: 0.1, gain: 0.07, tremolo: { rate: 34, depth: 0.9 }, lowpass: 1500 },
			{ noise: 'lowpass', pitch: [400, 90], at: 0.5, length: 0.22, gain: 1.4 },
			{ wave: 'sine', pitch: [130, 60], at: 0.5, length: 0.18, gain: 0.9 }
		]
	},
	steelDoor: {
		gain: 0.6,
		reverb: 0.7,
		layers: [
			{ wave: 'square', pitch: [300, 240], length: 0.35, attack: 0.1, gain: 0.08, tremolo: { rate: 22, depth: 1 }, lowpass: 1800 },
			{ noise: 'lowpass', pitch: [700, 80], at: 0.45, length: 0.35, gain: 1.2 },
			{ wave: 'sine', pitch: 146, fm: { ratio: 2.76, depth: 2 }, at: 0.45, length: 1.1, gain: 0.5 }
		]
	},
	shopDoor: {
		gain: 0.45,
		reverb: 0.2,
		layers: [
			{ wave: 'sine', pitch: 2350, fm: { ratio: 2.4, depth: 0.8 }, length: 0.5, gain: 0.35, times: 4, every: 0.11, vary: 0.08 },
			{ noise: 'lowpass', pitch: [400, 90], at: 0.5, length: 0.2, gain: 1 }
		]
	},
	lift: {
		gain: 0.5,
		reverb: 0.3,
		layers: [
			{ wave: 'sine', pitch: 1046, fm: { ratio: 2, depth: 0.3 }, length: 0.9, gain: 0.6 },
			{ noise: 'bandpass', pitch: [500, 900, 500], at: 0.35, length: 0.8, attack: 0.3, gain: 0.5 },
			{ noise: 'lowpass', pitch: [300, 90], at: 1.1, length: 0.15, gain: 1 }
		]
	},
	doorBang: {
		gain: 0.8,
		reverb: 0.6,
		layers: [
			{ noise: 'lowpass', pitch: [1500, 80], length: 0.35, gain: 1.4 },
			{ wave: 'sine', pitch: [150, 45], length: 0.35, gain: 1 },
			{ noise: 'bandpass', pitch: 2200, q: 4, at: 0.09, length: 0.06, gain: 0.5, times: 3, every: 0.07 }
		]
	},
	cellDoor: {
		gain: 0.7,
		reverb: 0.9,
		layers: [
			{ noise: 'lowpass', pitch: [1200, 90], length: 0.4, gain: 1.4 },
			{ wave: 'sine', pitch: 110, fm: { ratio: 2.76, depth: 3 }, length: 1.6, gain: 0.6 },
			{ noise: 'bandpass', pitch: 2400, q: 5, at: 1.1, length: 0.05, gain: 1, times: 2, every: 0.16 },
			{ wave: 'sine', pitch: 420, fm: { ratio: 3.1, depth: 2 }, at: 1.26, length: 0.2, gain: 0.3 },
			{ noise: 'lowpass', pitch: [500, 150], at: 1.8, length: 0.12, gain: 0.6, times: 4, every: 0.45 }
		]
	},
	locked: {
		gain: 0.55,
		layers: [
			{ noise: 'bandpass', pitch: 1500, q: 4, length: 0.05, gain: 1, times: 4, every: 0.09, vary: 0.2 },
			{ wave: 'sine', pitch: [240, 150], length: 0.06, gain: 0.6, times: 4, every: 0.09, vary: 0.1 }
		]
	},
	keyTurn: {
		gain: 0.55,
		layers: [
			{ noise: 'bandpass', pitch: 3200, q: 4, length: 0.04, gain: 0.7, times: 3, every: 0.08, vary: 0.2 },
			{ noise: 'bandpass', pitch: 1700, q: 5, at: 0.42, length: 0.07, gain: 1.4 },
			{ wave: 'sine', pitch: [380, 190], at: 0.42, length: 0.08, gain: 0.7 }
		]
	},
	threeLocks: {
		gain: 0.6,
		layers: [
			{ noise: 'bandpass', pitch: 1700, q: 5, length: 0.07, gain: 1.4, times: 3, every: 0.45, vary: 0.1 },
			{ wave: 'sine', pitch: [380, 170], length: 0.1, gain: 0.8, times: 3, every: 0.45, vary: 0.1 }
		]
	},
	cardLock: {
		gain: 0.5,
		layers: [
			{ wave: 'square', pitch: 1760, length: 0.09, gain: 0.25, hold: true, times: 2, every: 0.14 },
			{ noise: 'bandpass', pitch: 1600, q: 4, at: 0.4, length: 0.07, gain: 1.4 },
			{ wave: 'sawtooth', pitch: [150, 230, 180], at: 0.5, length: 0.7, attack: 0.15, gain: 0.12, tremolo: { rate: 26, depth: 0.9 }, lowpass: 1600 }
		]
	},
	doorbell: {
		gain: 0.5,
		reverb: 0.4,
		layers: [
			{ wave: 'sine', pitch: 659, fm: { ratio: 3, depth: 0.5 }, length: 1, gain: 0.7 },
			{ wave: 'sine', pitch: 523, fm: { ratio: 3, depth: 0.5 }, at: 0.45, length: 1.3, gain: 0.7 }
		]
	},
	buzzer: {
		gain: 0.24,
		reverb: 0.15,
		layers: [
			{ wave: 'square', pitch: 98, length: 0.7, gain: 0.5, hold: true, lowpass: 1800 },
			{ wave: 'sawtooth', pitch: 103, length: 0.7, gain: 0.4, hold: true, lowpass: 1800 }
		]
	},
	knock: {
		gain: 0.64,
		reverb: 0.2,
		layers: [
			{ wave: 'sine', pitch: [260, 130], length: 0.09, gain: 1, times: 3, every: 0.2, vary: 0.06 },
			{ noise: 'bandpass', pitch: 700, q: 2, length: 0.05, gain: 1, times: 3, every: 0.2, vary: 0.06 }
		]
	},
	window: {
		gain: 2.0,
		layers: [
			{ noise: 'bandpass', pitch: 1500, q: 3, length: 0.05, gain: 1 },
			{ wave: 'sawtooth', pitch: [420, 560, 480], at: 0.1, length: 0.45, attack: 0.1, gain: 0.1, tremolo: { rate: 30, depth: 0.9 }, lowpass: 2000 }
		]
	},
	letterbox: {
		gain: 0.6,
		layers: [
			{ wave: 'sine', pitch: 520, fm: { ratio: 2.7, depth: 1.5 }, length: 0.15, gain: 0.4, times: 2, every: 0.16 },
			{ noise: 'highpass', pitch: 2500, at: 0.08, length: 0.15, attack: 0.05, gain: 0.3 },
			{ noise: 'lowpass', pitch: [700, 200], at: 0.5, length: 0.12, gain: 1 }
		]
	},

	//phones, money and paper
	dial: {
		gain: 0.4,
		layers: [
			...dialled('2470174'),
			{ wave: 'sine', pitch: 425, at: 1.25, length: 0.7, gain: 0.35, hold: true }
		]
	},
	telephone: {
		gain: 0.4,
		reverb: 0.3,
		layers: [
			{
				wave: 'sine', pitch: 1250, fm: { ratio: 1.5, depth: 0.6 }, length: 0.9, gain: 0.5, hold: true, tremolo: { rate: 22, depth: 1 },
				times: 2, every: 1.4
			}
		]
	},
	hangUp: {
		gain: 0.6,
		layers: [
			{ noise: 'bandpass', pitch: 1100, q: 2, length: 0.06, gain: 1, times: 2, every: 0.09 },
			{ wave: 'sine', pitch: [300, 140], length: 0.07, gain: 0.7, times: 2, every: 0.09 }
		]
	},
	answeringMachine: {
		gain: 0.32,
		layers: [
			{ noise: 'bandpass', pitch: 1500, q: 3, length: 0.05, gain: 1.4 },
			{ noise: 'highpass', pitch: 3000, at: 0.1, length: 1.2, gain: 0.07, hold: true },
			{ wave: 'sine', pitch: 1000, at: 0.5, length: 0.5, gain: 0.5, hold: true }
		]
	},
	coins: {
		gain: 0.45,
		layers: [
			{ wave: 'sine', pitch: 3100, fm: { ratio: 1.47, depth: 0.7 }, length: 0.3, gain: 0.5, times: 5, every: 0.08, vary: 0.25 }
		]
	},
	gold: {
		gain: 0.45,
		reverb: 0.3,
		layers: [
			{ wave: 'sine', pitch: 1900, fm: { ratio: 1.47, depth: 0.9 }, length: 0.5, gain: 0.35, times: 12, every: 0.07, vary: 0.35 },
			{ noise: 'lowpass', pitch: [400, 100], length: 0.3, gain: 1 }
		]
	},
	paper: {
		gain: 0.7,
		layers: [
			{ noise: 'highpass', pitch: [1800, 4000], length: 0.1, attack: 0.03, gain: 0.5, times: 4, every: 0.09, vary: 0.4 }
		]
	},
	pencil: {
		gain: 1.0,
		layers: [
			{ noise: 'bandpass', pitch: [2600, 3600], q: 2, length: 0.09, attack: 0.03, gain: 0.8, times: 9, every: 0.11, vary: 0.3 }
		]
	},
	stamp: {
		gain: 1.36,
		layers: [
			{ noise: 'lowpass', pitch: [700, 150], length: 0.14, gain: 1.3 },
			{ wave: 'sine', pitch: [170, 70], length: 0.16, gain: 1 },
			{ noise: 'bandpass', pitch: 900, at: 0.22, length: 0.07, attack: 0.03, gain: 0.4 }
		]
	},

	//things handled and put together
	click: {
		gain: 0.7,
		layers: [
			{ noise: 'bandpass', pitch: [900, 1600], length: 0.12, attack: 0.08, gain: 0.5 },
			{ noise: 'bandpass', pitch: 2300, q: 4, at: 0.16, length: 0.06, gain: 1.6 },
			{ wave: 'sine', pitch: 480, fm: { ratio: 2.7, depth: 2 }, at: 0.16, length: 0.16, gain: 0.5 }
		]
	},
	bayonet: {
		gain: 0.6,
		layers: [
			{ noise: 'bandpass', pitch: 2000, q: 4, length: 0.05, gain: 1.4, times: 2, every: 0.3 },
			{ wave: 'sine', pitch: 1700, fm: { ratio: 2.3, depth: 1 }, at: 0.32, length: 0.7, gain: 0.3 }
		]
	},
	fizz: {
		gain: 0.5,
		layers: [
			{ noise: 'bandpass', pitch: 1800, q: 2, length: 0.05, gain: 1.4 },
			{ noise: 'highpass', pitch: [4000, 6500], at: 0.06, length: 1.6, gain: 0.5 },
			{ wave: 'sine', pitch: [320, 640], at: 0.2, length: 0.08, gain: 0.35, times: 11, every: 0.1, vary: 0.25 }
		]
	},
	crackle: {
		gain: 0.45,
		layers: [
			{ noise: 'bandpass', pitch: 2400, length: 0.03, gain: 1.6, times: 12, every: 0.06, vary: 0.6 },
			{ noise: 'bandpass', pitch: [1200, 3000, 2200], at: 0.6, length: 1.4, attack: 0.2, gain: 0.5, hold: true },
			{ wave: 'sine', pitch: [400, 2200, 900], at: 0.6, length: 0.7, attack: 0.2, gain: 0.15 }
		]
	},
	static: {
		gain: 0.4,
		layers: [
			{ noise: 'bandpass', pitch: [2200, 1700, 2600], q: 0.6, length: 2.4, attack: 0.1, gain: 0.7, hold: true },
			{ noise: 'bandpass', pitch: 2800, length: 0.03, gain: 1.2, times: 10, every: 0.22, vary: 0.6 }
		]
	},
	can: {
		gain: 0.5,
		layers: [
			{ wave: 'sine', pitch: 880, fm: { ratio: 2.6, depth: 1.6 }, length: 0.16, gain: 0.6, times: 3, every: 0.13, vary: 0.15 }
		]
	},
	breakBread: {
		gain: 0.5,
		reverb: 0.3,
		layers: [
			{ noise: 'lowpass', pitch: [1500, 500], length: 0.16, gain: 0.8 },
			{ wave: 'sine', pitch: 2500, fm: { ratio: 2.3, depth: 0.8 }, at: 0.3, length: 0.6, gain: 0.5, times: 2, every: 0.14, vary: 0.1 }
		]
	},
	glass: {
		gain: 0.5,
		reverb: 0.08,
		layers: [...clink(0, 2150, 1), ...clink(0.085, 2480, 0.55), ...clink(0.14, 2150, 0.25)]
	},
	wood: {
		gain: 0.6,
		layers: [
			{ wave: 'sine', pitch: [420, 300], length: 0.08, gain: 0.8, times: 5, every: 0.09, vary: 0.3 },
			{ noise: 'bandpass', pitch: 900, q: 2, length: 0.05, gain: 0.8, times: 5, every: 0.09, vary: 0.3 }
		]
	},
	thud: {
		gain: 0.9,
		layers: [
			{ noise: 'lowpass', pitch: [500, 70], length: 0.25, gain: 1.2 },
			{ wave: 'sine', pitch: [120, 45], length: 0.25, gain: 1 }
		]
	},
	tap: {
		gain: 0.45,
		layers: [
			{ noise: 'bandpass', pitch: [1500, 2600], q: 0.8, length: 1.5, attack: 0.1, gain: 0.5, hold: true },
			{ wave: 'sine', pitch: [350, 900], at: 0.1, length: 0.07, gain: 0.3, times: 13, every: 0.1, vary: 0.3 }
		]
	},
	rip: {
		gain: 0.55,
		layers: [
			{ noise: 'bandpass', pitch: [1200, 3800], length: 0.7, attack: 0.1, gain: 1, tremolo: { rate: 48, depth: 1 }, hold: true },
			{ noise: 'highpass', pitch: 3000, at: 0.75, length: 0.5, attack: 0.1, gain: 0.25 }
		]
	},
	iceThrow: {
		gain: 0.6,
		layers: [
			{ noise: 'bandpass', pitch: [500, 1400], q: 1.5, length: 0.4, attack: 0.15, gain: 0.5 },
			{ wave: 'sine', pitch: 1500, fm: { ratio: 1.6, depth: 1 }, at: 1.1, length: 0.12, gain: 0.9 },
			{ noise: 'bandpass', pitch: 2500, q: 2, at: 1.1, length: 0.04, gain: 1 }
		]
	},

	//machines, computers and the games on them
	//a line typed in uneven bursts, the bell at its end, and the carriage pushed back until it hits the stop
	typewriter: {
		gain: 0.5,
		reverb: 0.06,
		layers: [
			...[0, 0.13, 0.25, 0.4, 0.51, 0.78, 0.9, 1.01, 1.15, 1.27, 1.52, 1.65].flatMap(strike),
			{ wave: 'sine', pitch: 2650, fm: { ratio: 2.4, depth: 0.4 }, at: 1.8, length: 0.9, gain: 0.25 },
			{ noise: 'bandpass', pitch: 3000, q: 3, at: 2.15, length: 0.016, gain: 1.2, times: 18, every: 0.024 },
			{ noise: 'bandpass', pitch: [700, 1100], q: 1, at: 2.15, length: 0.43, attack: 0.05, gain: 0.25, hold: true },
			{ noise: 'bandpass', pitch: 1500, q: 1.5, at: 2.59, length: 0.05, gain: 2 },
			{ noise: 'bandpass', pitch: 600, q: 2.5, at: 2.59, length: 0.08, gain: 2.4 }
		]
	},
	//the drive starts, finds the first track, reads a track at a time and goes back
	floppyDrive: {
		gain: 0.4,
		layers: [
			{ noise: 'bandpass', pitch: 1700, q: 2, length: 0.03, gain: 1.2 },
			{ noise: 'bandpass', pitch: 2400, q: 0.8, at: 0.03, length: 2.6, attack: 0.15, gain: 0.1, hold: true, tremolo: { rate: 5, depth: 0.8 } },
			{ wave: 'triangle', pitch: 300, at: 0.03, length: 2.6, attack: 0.15, gain: 0.05, hold: true },
			...[
				[0.25, 0.2, 340], [0.5, 0.06, 340],
				[0.8, 0.026, 560], [1, 0.026, 560], [1.2, 0.026, 560], [1.4, 0.026, 560], [1.6, 0.026, 560], [1.68, 0.026, 560], [1.88, 0.026, 560],
				[2.08, 0.026, 560], [2.3, 0.26, 420]
			].flatMap(stepper)
		]
	},
	//an old Conner: a thin steady whine, and the heads rattling over the disk
	hardDisk: {
		gain: 0.4,
		layers: [
			{ wave: 'sine', pitch: 1368, length: 4.2, attack: 0.25, gain: 0.03, hold: true },
			{ wave: 'sine', pitch: 2736, length: 4.2, attack: 0.25, gain: 0.04, hold: true, tremolo: { rate: 3, depth: 0.25 } },
			{ wave: 'sine', pitch: 2751, length: 4.2, attack: 0.25, gain: 0.02, hold: true },
			{ wave: 'sine', pitch: 5472, length: 4.2, attack: 0.25, gain: 0.012, hold: true },
			{ noise: 'highpass', pitch: 5000, length: 4.2, attack: 0.25, gain: 0.02, hold: true },
			...[
				[0.4, 9, 0.013], [0.62, 1], [0.72, 1], [0.82, 1], [0.92, 1], [1.02, 5, 0.017], [1.22, 1], [1.32, 1], [1.42, 1],
				[1.6, 14, 0.012], [1.88, 1], [1.98, 1], [2.08, 1], [2.18, 1], [2.28, 5, 0.017], [2.48, 1], [2.58, 1],
				[2.76, 8, 0.015], [2.98, 1], [3.08, 1], [3.18, 1], [3.28, 1], [3.4, 18, 0.012], [3.76, 1], [3.86, 1]
			].flatMap(seek)
		]
	},
	powerDown: {
		gain: 0.5,
		layers: [
			{ wave: 'sine', pitch: [1400, 1900, 1300], length: 0.14, attack: 0.04, gain: 0.25, times: 3, every: 0.22, vary: 0.1 },
			{ noise: 'bandpass', pitch: 1500, q: 3, at: 0.72, length: 0.05, gain: 1.2 },
			{ wave: 'sawtooth', pitch: [420, 30], at: 0.75, length: 1.1, gain: 0.6, lowpass: 1400 }
		]
	},
	powerUp: {
		gain: 0.5,
		layers: [
			{ noise: 'bandpass', pitch: 1500, q: 3, length: 0.05, gain: 1.2 },
			{ wave: 'sawtooth', pitch: [40, 420], at: 0.03, length: 0.8, attack: 0.5, gain: 0.5, lowpass: 1400 },
			{ wave: 'square', pitch: 1000, at: 0.95, length: 0.12, gain: 0.2, hold: true }
		]
	},
	//a short burst from the fisherman's submachine gun, over the water
	shots: {
		gain: 0.5,
		reverb: 0.5,
		layers: [
			{ noise: 'lowpass', pitch: [3800, 300], length: 0.11, attack: 0.001, gain: 1.6, times: 6, every: 0.09, vary: 0.1 },
			{ wave: 'sine', pitch: [170, 50], length: 0.08, attack: 0.001, gain: 1.1, times: 6, every: 0.09, vary: 0.1 },
			{ noise: 'lowpass', pitch: [2600, 300], at: 1.1, length: 0.8, attack: 0.02, gain: 1.4 }
		]
	},
	//Silver's shelf: the nail, the creak, and forty-one boxes
	shelfFalls: {
		gain: 0.5,
		reverb: 0.15,
		layers: [
			{ wave: 'triangle', pitch: [2400, 1500], length: 0.08, gain: 0.6 },
			{ wave: 'sawtooth', pitch: [90, 210], at: 0.2, length: 0.7, gain: 0.3, hold: true, lowpass: 900, tremolo: { rate: 24, depth: 0.8 } },
			{ noise: 'lowpass', pitch: [900, 60], at: 1, length: 0.5, attack: 0.001, gain: 2.2 },
			{ wave: 'sine', pitch: [110, 38], at: 1, length: 0.5, gain: 1.4 },
			{ noise: 'bandpass', pitch: 900, q: 1.2, at: 1.05, length: 0.07, gain: 1.3, times: 11, every: 0.09, vary: 0.5 }
		]
	},
	//the game is over: three low bells going down
	lost: {
		gain: 0.4,
		reverb: 0.7,
		layers: [
			...tune({ wave: 'triangle', gain: 0.8 }, [[220, 0.55], [208, 0.55], [[165, 163], 2]]),
			{ wave: 'sine', pitch: [82, 55], at: 1.1, length: 2.2, gain: 0.9 }
		]
	},
	//Mr. Olda's game
	gunfire: {
		gain: 0.4,
		reverb: 0.2,
		layers: [...shotgun(0), ...shotgun(1.15)]
	},
	monster: {
		gain: 0.4,
		reverb: 0.25,
		layers: [...shotgun(0), ...roar(1, 1.5, [130, 250, 290, 180, 80])]
	},
	//five keys typed, the monster, and the end
	iddqd: {
		gain: 0.4,
		reverb: 0.25,
		layers: [
			{ noise: 'bandpass', pitch: 2500, q: 2, length: 0.04, gain: 1.2, times: 5, every: 0.16, vary: 0.15 },
			...roar(1.3, 1.1, [75, 120, 95, 60]),
			{ noise: 'bandpass', pitch: 1100, q: 1.5, at: 2.35, length: 0.05, gain: 2, times: 3, every: 0.07, vary: 0.2 },
			{ noise: 'lowpass', pitch: [700, 120], at: 2.35, length: 0.35, gain: 2 }
		]
	},
	muffledGame: {
		gain: 1.0,
		reverb: 0.2,
		layers: explosions.map(layer => ({ ...layer, lowpass: 420, gain: layer.gain * 1.6 }))
	},
	crash: {
		gain: 0.72,
		layers: explosions
	},
	flyingGame: {
		gain: 0.35,
		layers: [
			{ wave: 'sawtooth', pitch: [90, 210, 150, 240], length: 2.4, attack: 0.3, gain: 0.6, hold: true, lowpass: 1100 },
			{ wave: 'square', pitch: 880, at: 1.4, length: 0.08, gain: 0.25, hold: true, times: 4, every: 0.16 }
		]
	},
	fanfare: {
		gain: 0.35,
		layers: tune({ wave: 'square', gain: 0.5, lowpass: 3000 }, [[523, 0.12], [659, 0.12], [784, 0.12], [1046, 0.24], [784, 0.12], [1046, 0.5]])
	},
	repair: {
		gain: 0.5,
		layers: [
			{ noise: 'bandpass', pitch: 2400, q: 4, length: 0.03, gain: 1.2, times: 12, every: 0.05 },
			{ wave: 'sine', pitch: 900, fm: { ratio: 2.6, depth: 1.5 }, at: 0.8, length: 0.15, gain: 0.6, times: 3, every: 0.22, vary: 0.1 },
			{ noise: 'highpass', pitch: 5000, at: 1.6, length: 0.4, attack: 0.05, gain: 0.5 }
		]
	},

	//the big moments of the story
	rustle: {
		gain: 0.55,
		layers: [
			{ noise: 'bandpass', pitch: [600, 1500], length: 0.35, attack: 0.2, gain: 0.5 },
			{ noise: 'bandpass', pitch: [3500, 2200], q: 0.8, at: 0.5, length: 0.14, attack: 0.04, gain: 1, times: 8, every: 0.11, vary: 0.4 }
		]
	},
	//a spring lets go and the bullet leaves the tube with a pop
	launcher: {
		gain: 0.5,
		layers: [
			{ noise: 'bandpass', pitch: 1800, q: 2, length: 0.04, gain: 1 },
			{ wave: 'sine', pitch: [520, 160], length: 0.09, gain: 1 },
			{ wave: 'triangle', pitch: [240, 330], at: 0.04, length: 0.16, gain: 0.35 }
		]
	},
	pitFall: {
		gain: 0.36,
		reverb: 0.4,
		layers: [
			{ noise: 'bandpass', pitch: 1400, q: 2, length: 0.05, gain: 1, times: 4, every: 0.05, vary: 0.4 },
			{ wave: 'sine', pitch: [1300, 260], at: 0.2, length: 1, gain: 0.45, hold: true },
			{ noise: 'lowpass', pitch: [600, 60], at: 1.25, length: 0.4, gain: 1.8 },
			{ wave: 'sine', pitch: [130, 40], at: 1.25, length: 0.35, gain: 1.4 }
		]
	},
	ropes: {
		gain: 0.55,
		layers: [
			{ noise: 'bandpass', pitch: [1400, 2100], q: 1.5, length: 0.16, attack: 0.06, gain: 0.9, times: 6, every: 0.2, vary: 0.1 },
			{ noise: 'bandpass', pitch: 1200, at: 1.3, length: 0.08, gain: 1.6 },
			{ wave: 'triangle', pitch: [500, 160], at: 1.3, length: 0.14, gain: 0.8 }
		]
	},
	spray: {
		gain: 0.25,
		layers: [
			{ noise: 'highpass', pitch: [2500, 3500], length: 1.5, attack: 0.04, gain: 0.8, hold: true }
		]
	},
	punches: {
		gain: 0.56,
		layers: [
			{ noise: 'lowpass', pitch: [1400, 150], length: 0.14, gain: 1.4, times: 4, every: 0.33, vary: 0.25 },
			{ wave: 'sine', pitch: [190, 60], length: 0.16, gain: 1, times: 4, every: 0.33, vary: 0.15 }
		]
	},
	//water, electricity, and an electrician lying down
	zap: {
		gain: 0.38,
		layers: [
			{ noise: 'lowpass', pitch: [3500, 500], length: 0.6, attack: 0.03, gain: 1.1 },
			{ wave: 'square', pitch: 100, at: 0.6, length: 1.1, gain: 0.45, hold: true, tremolo: { rate: 31, depth: 0.9 } },
			{ noise: 'highpass', pitch: 3500, at: 0.6, length: 0.05, gain: 0.9, times: 16, every: 0.07, vary: 0.5 },
			{ noise: 'lowpass', pitch: [400, 60], at: 2.1, length: 0.3, gain: 1.8 },
			{ wave: 'sine', pitch: [120, 45], at: 2.1, length: 0.25, gain: 1.2 }
		]
	},
	castRod: {
		gain: 0.55,
		layers: [
			{ noise: 'bandpass', pitch: [1500, 3000], q: 3, length: 0.05, gain: 0.5, times: 9, every: 0.05 },
			{ noise: 'lowpass', pitch: [4500, 600], at: 0.6, length: 0.5, gain: 1 },
			{ wave: 'sine', pitch: [300, 800], at: 0.75, length: 0.08, gain: 0.4, times: 4, every: 0.12, vary: 0.3 }
		]
	},
	piranha: {
		gain: 0.6,
		layers: [
			{ noise: 'lowpass', pitch: [4500, 600], length: 0.5, gain: 1 },
			{ noise: 'bandpass', pitch: 1900, q: 3, at: 0.55, length: 0.05, gain: 1.8, times: 3, every: 0.18 },
			{ wave: 'triangle', pitch: [700, 300], at: 0.55, length: 0.06, gain: 0.7, times: 3, every: 0.18 },
			{ noise: 'lowpass', pitch: [3500, 500], at: 1.4, length: 0.4, gain: 0.8 }
		]
	},
	furnace: {
		gain: 0.36,
		reverb: 0.2,
		layers: [
			{ noise: 'bandpass', pitch: 1500, q: 3, length: 0.05, gain: 1 },
			{ noise: 'lowpass', pitch: [150, 700, 500], at: 0.1, length: 3.2, attack: 1.2, gain: 1.6, hold: true },
			{ wave: 'sawtooth', pitch: [50, 75], at: 0.1, length: 3.2, attack: 1.2, gain: 0.4, hold: true, lowpass: 300 }
		]
	},
	fssst: {
		gain: 0.5,
		layers: [
			{ noise: 'highpass', pitch: [5000, 1500], length: 1.6, attack: 0.05, gain: 0.9 },
			{ wave: 'sine', pitch: [180, 420], at: 0.3, length: 0.12, gain: 0.5, times: 7, every: 0.17, vary: 0.35 }
		]
	},
	filing: {
		gain: 0.9,
		reverb: 0.4,
		layers: [
			{ noise: 'bandpass', pitch: [2600, 3900], q: 3, length: 0.26, attack: 0.08, gain: 1, times: 5, every: 0.6, vary: 0.05 },
			{ noise: 'bandpass', pitch: [3600, 2400], q: 3, at: 0.3, length: 0.24, attack: 0.08, gain: 0.8, times: 5, every: 0.6, vary: 0.05 }
		]
	},
	//slower and slower
	heartbeat: {
		gain: 0.68,
		layers: [0, 0.22, 0.9, 1.16, 2.2].map((at, index) => ({ wave: 'sine', pitch: [75, 45], at, length: 0.18, gain: index % 2 ? 0.7 : 1 }))
	},
	siren: {
		gain: 0.3,
		reverb: 0.3,
		layers: [
			{ wave: 'square', pitch: 435, length: 0.43, gain: 0.4, hold: true, lowpass: 2000, times: 3, every: 0.9 },
			{ wave: 'square', pitch: 580, at: 0.45, length: 0.43, gain: 0.4, hold: true, lowpass: 2000, times: 3, every: 0.9 }
		]
	},
	thunder: {
		gain: 0.8,
		reverb: 0.8,
		layers: [
			{ noise: 'lowpass', pitch: [900, 90], length: 1.4, attack: 0.05, gain: 1.4 },
			{ noise: 'lowpass', pitch: [250, 60], at: 0.7, length: 2, attack: 0.4, gain: 1.6 },
			{ noise: 'highpass', pitch: 2000, at: 1.2, length: 2, attack: 1, gain: 0.12, hold: true }
		]
	},

	//travel
	train: {
		gain: 0.6,
		reverb: 0.15,
		layers: trainRuns(10, 6.2)
	},
	//the same train when it has to stop on the way: only its first few seconds, and the brakes with a sigh of air at the end
	trainLeaves: {
		gain: 0.6,
		reverb: 0.15,
		layers: trainRuns(4, 2.4)
	},
	trainBrakes: {
		gain: 0.4,
		reverb: 0.3,
		layers: [
			{ wave: 'sawtooth', pitch: [2150, 1900], length: 1.15, attack: 0.3, gain: 0.12, hold: true, tremolo: { rate: 23, depth: 0.5 } },
			{ noise: 'bandpass', pitch: [2900, 2300], q: 8, length: 1.15, attack: 0.3, gain: 1.2, hold: true },
			{ noise: 'lowpass', pitch: [300, 90], at: 1.12, length: 0.25, gain: 1.8 },
			{ noise: 'highpass', pitch: 2600, at: 1.4, length: 0.8, attack: 0.03, gain: 0.35 }
		]
	},
	takeOff: {
		gain: 0.5,
		layers: [
			{ noise: 'lowpass', pitch: [200, 1400, 700], length: 3.4, attack: 1.6, gain: 1.2 },
			{ wave: 'sawtooth', pitch: [110, 420], length: 3.2, attack: 1.4, gain: 0.12, lowpass: 900 }
		]
	},
	//the jumbo and the propellers of the flights go on for as long as the red line creeps over the map
	jumbo: {
		gain: 0.5,
		layers: [
			{ noise: 'lowpass', pitch: [200, 1400, 700, 600, 500], length: 6.8, attack: 1.6, gain: 1.2 },
			{ wave: 'sawtooth', pitch: [110, 420, 380, 360], length: 6.6, attack: 1.4, gain: 0.12, lowpass: 900 }
		]
	},
	propeller: {
		gain: 0.33,
		layers: [
			{ ...engine, pitch: [35, 110, 104, 100], length: 6.6, attack: 0.6, gain: 1, tremolo: { rate: 17, depth: 0.7 } }
		]
	},
	landing: {
		gain: 0.48,
		layers: [
			{ ...engine, pitch: [95, 60], length: 3, attack: 0.2, gain: 0.5, tremolo: { rate: 17, depth: 0.7 } },
			{ noise: 'highpass', pitch: [2600, 1800], at: 0.4, length: 0.2, gain: 0.5 },
			{ noise: 'lowpass', pitch: [500, 70], at: 0.5, length: 0.2, gain: 1.8, times: 6, every: 0.34, vary: 0.35 }
		]
	},
	//the door shuts, the starter turns, the engine catches, and the car goes off through the gears
	car: {
		gain: 0.3,
		layers: [
			{ noise: 'lowpass', pitch: [800, 200], length: 0.18, gain: 5 },
			{ noise: 'bandpass', pitch: 1300, q: 2, at: 0.015, length: 0.05, gain: 2.5 },
			{ wave: 'sawtooth', pitch: [150, 175, 160], at: 0.45, length: 0.6, gain: 0.6, hold: true, lowpass: 1600, tremolo: { rate: 9, depth: 0.9 } },
			{ noise: 'bandpass', pitch: 900, q: 1.5, at: 0.45, length: 0.6, gain: 1.6, hold: true, tremolo: { rate: 9, depth: 0.9 } },
			...gear(1.02, 0.7, [34, 58, 38, 34], 0.8),
			...gear(1.7, 1, [36, 82], 1),
			...gear(2.75, 1.1, [50, 84], 0.6),
			...gear(3.9, 0.8, [56, 68], 0.25),
			...gear(4.65, 0.8, [68, 76], 0.1),
			{ noise: 'bandpass', pitch: [500, 1100, 800], q: 0.6, at: 1.9, length: 3.8, attack: 1.2, gain: 0.6 }
		]
	},

	//the two notes of a bus horn, and the bus roaring past
	busHorn: {
		gain: 0.35,
		layers: [
			{ wave: 'sawtooth', pitch: 311, length: 0.9, gain: 0.6, hold: true, lowpass: 1800 },
			{ wave: 'sawtooth', pitch: 392, length: 0.9, gain: 0.6, hold: true, lowpass: 1800 },
			{ noise: 'lowpass', pitch: [300, 900, 250], length: 2.2, attack: 0.5, gain: 2.4 },
			{ wave: 'sawtooth', pitch: [70, 82, 58], length: 2.2, attack: 0.4, gain: 0.8, lowpass: 400 }
		]
	},

	//people and places
	pour: {
		gain: 0.5,
		layers: [
			{ wave: 'sine', pitch: [420, 620], length: 0.07, gain: 0.7, times: 8, every: 0.09, vary: 0.2 },
			{ noise: 'bandpass', pitch: [900, 1900], q: 1.5, length: 0.8, attack: 0.08, gain: 0.4 }
		]
	},
	gulp: {
		gain: 0.6,
		layers: [
			{ wave: 'sine', pitch: [190, 420, 140], length: 0.16, attack: 0.03, gain: 0.9, times: 3, every: 0.28, vary: 0.1 },
			{ wave: 'sine', pitch: 1900, fm: { ratio: 1.8, depth: 0.6 }, at: 1.05, length: 0.25, gain: 0.3 },
			{ noise: 'lowpass', pitch: [500, 120], at: 1.05, length: 0.1, gain: 1.2 }
		]
	},
	//in with a rasp, and out with a sigh that whistles a little
	snore: {
		gain: 1.1,
		layers: [
			...rasp(0, 1.15),
			{ noise: 'bandpass', pitch: [450, 800], q: 1, length: 1.2, attack: 0.9, gain: 0.5, hold: true },
			{ noise: 'bandpass', pitch: [1100, 650], q: 1, at: 1.55, length: 1.5, attack: 0.3, gain: 0.5 },
			{ noise: 'bandpass', pitch: [1500, 1150], q: 25, at: 1.6, length: 1.3, attack: 0.3, gain: 0.9 }
		]
	},
	applause: {
		gain: 1,
		reverb: 0.3,
		layers: [
			...crowd(31),
			{ noise: 'bandpass', pitch: 1300, q: 0.5, length: 2.8, attack: 0.5, gain: 0.12 }
		]
	},
	basketball: {
		gain: 0.52,
		reverb: 0.2,
		layers: [
			{ wave: 'sine', pitch: [170, 90], length: 0.12, gain: 1, times: 5, every: 0.32 },
			{ noise: 'lowpass', pitch: [900, 200], length: 0.06, gain: 0.8, times: 5, every: 0.32 },
			{ wave: 'sine', pitch: 330, fm: { ratio: 2.7, depth: 1.5 }, at: 1.9, length: 0.5, gain: 0.5 },
			{ noise: 'highpass', pitch: 3500, at: 2.1, length: 0.2, attack: 0.05, gain: 0.35 }
		]
	},
	iceBox: {
		gain: 0.6,
		layers: [
			{ noise: 'lowpass', pitch: [900, 120], length: 0.2, gain: 1.2 },
			{ wave: 'sine', pitch: 1000, fm: { ratio: 2.6, depth: 1.6 }, at: 0.05, length: 0.16, gain: 0.4, times: 7, every: 0.07, vary: 0.4 },
			{ noise: 'highpass', pitch: 3000, at: 0.05, length: 0.06, gain: 0.5, times: 8, every: 0.07, vary: 0.4 }
		]
	},
	fireFlare: {
		gain: 0.83,
		layers: [
			{ noise: 'lowpass', pitch: [300, 2200, 600], length: 0.9, attack: 0.15, gain: 1.1 },
			{ noise: 'bandpass', pitch: 2500, q: 1.5, at: 0.4, length: 0.03, gain: 1, times: 10, every: 0.13, vary: 0.6 }
		]
	},
	purr: {
		gain: 1.6,
		reverb: 0.5,
		layers: [
			{ noise: 'lowpass', pitch: [180, 240, 180], q: 2, length: 1.1, attack: 0.3, gain: 1.4, tremolo: { rate: 24, depth: 1 }, times: 2, every: 1.2 }
		]
	},
	sparkle: {
		gain: 0.4,
		reverb: 0.7,
		layers: tune({ wave: 'sine', fm: { ratio: 3.5, depth: 0.4 }, gain: 0.5 }, [[1568, 0.08], [2093, 0.08], [2637, 0.08], [3136, 0.08], [4186, 0.7]])
	},
	creak: {
		gain: 0.5,
		reverb: 0.7,
		layers: [
			{ wave: 'sawtooth', pitch: [95, 170, 130, 260], length: 1.6, attack: 0.3, gain: 0.5, tremolo: { rate: 19, depth: 1 }, lowpass: 1700 },
			{ wave: 'square', pitch: [380, 680, 520, 1040], length: 1.6, attack: 0.4, gain: 0.12, tremolo: { rate: 19, depth: 1 }, lowpass: 2200 }
		]
	},

	//Fuk's instruments
	piano: {
		gain: 0.5,
		reverb: 0.3,
		layers: [
			{ wave: 'triangle', pitch: 1318, fm: { ratio: 1, depth: 1 }, length: 1.2, gain: 0.8 },
			{ wave: 'sine', pitch: 2650, length: 0.5, gain: 0.25 }
		]
	},
	//a Spectrum program loading: the long lead tone, then the data
	screech: {
		gain: 0.22,
		layers: [
			{ wave: 'square', pitch: 808, length: 1.1, gain: 0.5, hold: true },
			{
				wave: 'square', pitch: 1500, fm: { ratio: 0.31, depth: 0.5 }, at: 1.15, length: 1.8, gain: 0.5, hold: true,
				tremolo: { rate: 47, depth: 0.8 }
			},
			{ noise: 'bandpass', pitch: 1800, q: 0.8, at: 1.15, length: 1.8, gain: 0.6, hold: true }
		]
	},
	//three channels of beeps: the tune, the bass and a chord broken into quick notes
	spectrum: {
		gain: 0.28,
		layers: [
			...tune({ wave: 'square', gain: 0.5 }, [
				[659, 0.15], [784, 0.15], [988, 0.3], [880, 0.15], [784, 0.15], [740, 0.3], [659, 0.15], [740, 0.15], [784, 0.3], [988, 0.6]
			]),
			...tune({ wave: 'square', gain: 0.45 }, [[165, 0.3], [165, 0.3], [147, 0.3], [147, 0.3], [131, 0.3], [123, 0.3], [165, 0.6]]),
			...tune({ wave: 'square', gain: 0.2 }, Array.from({ length: 40 }, (_, index) => [[330, 392, 494][index % 3], 0.06]))
		]
	},
	//two strings that cannot agree, and then the dog
	violin: {
		gain: 0.3,
		reverb: 0.4,
		layers: [
			...tune({ wave: 'sawtooth', gain: 0.4, attack: 0.12, hold: true, lowpass: 3500, tremolo: { rate: 6, depth: 0.4 } },
				[[[430, 452], 0.6], [[500, 478], 0.5], [[560, 595], 0.6], [[610, 570, 640], 0.9]]),
			...tune({ wave: 'sawtooth', gain: 0.25, attack: 0.12, hold: true, lowpass: 3500, tremolo: { rate: 7, depth: 0.4 } },
				[[[441, 446], 0.6], [[492, 490], 0.5], [[571, 583], 0.6], [[597, 586, 615], 0.9]]),
			{ wave: 'triangle', pitch: [330, 560, 540, 380], at: 2.7, length: 1.4, attack: 0.3, gain: 0.5, hold: true, lowpass: 900 }
		]
	},

	//the songs of the Richard John Night Show, as bad as he says, through the small speaker of the receiver
	songBad: {
		gain: 0.35,
		layers: [
			...tune({ wave: 'triangle', gain: 0.7, attack: 0.03, lowpass: 2200, tremolo: { rate: 6, depth: 0.5 } },
				[[440, 0.4], [523, 0.2], [494, 0.2], [440, 0.4], [349, 0.4], [370, 0.2], [392, 0.2], [415, 0.8]]),
			...tune({ wave: 'sawtooth', gain: 0.3, lowpass: 900 }, [[110, 0.4], [165, 0.4], [110, 0.4], [175, 0.4], [131, 0.4], [104, 0.8]])
		]
	},
	songSynthesiser: {
		gain: 0.35,
		layers: [
			...tune({ wave: 'sawtooth', gain: 0.4, lowpass: 2400 },
				Array.from({ length: 24 }, (_, index) => [[220, 330, 440, 523, 440, 330][index % 6], 0.12])),
			...tune({ wave: 'square', gain: 0.35, lowpass: 600 }, [[110, 0.72], [87, 0.72], [98, 0.72], [110, 0.72]]),
			{ noise: 'highpass', pitch: 4000, length: 0.05, gain: 0.3, times: 12, every: 0.24 }
		]
	},
	songTimeClock: {
		gain: 0.35,
		layers: [
			{ noise: 'bandpass', pitch: 2400, q: 5, length: 0.04, gain: 1.4, times: 6, every: 0.5 },
			{ noise: 'bandpass', pitch: 1500, q: 5, at: 0.25, length: 0.04, gain: 1.4, times: 6, every: 0.5 },
			...tune({ wave: 'triangle', gain: 0.6, lowpass: 2000 },
				[[196, 0.5], [233, 0.25], [262, 0.5], [233, 0.25], [196, 0.5], [175, 0.25], [196, 0.75]]),
			{ wave: 'sine', pitch: 1900, fm: { ratio: 2.4, depth: 0.5 }, at: 2.75, length: 0.5, gain: 0.5 }
		]
	},

	//what Marinel does when he is bored
	breathIn: {
		gain: 0.5,
		layers: [
			{ noise: 'bandpass', pitch: [700, 1800], q: 1.2, length: 0.8, attack: 0.3, gain: 0.8, hold: true }
		]
	},
	gasp: {
		gain: 0.6,
		layers: [
			{ noise: 'bandpass', pitch: [1400, 500], q: 1, length: 0.5, attack: 0.03, gain: 1.2 },
			{ noise: 'bandpass', pitch: [600, 1900], q: 1.2, at: 0.5, length: 0.45, attack: 0.2, gain: 1 },
			{ noise: 'bandpass', pitch: [1200, 450], q: 1, at: 0.95, length: 0.6, attack: 0.05, gain: 0.8 }
		]
	},
	//a rubber toy, squeezed and let go
	squeak: {
		gain: 0.35,
		layers: [
			{ wave: 'square', pitch: [900, 1700, 1500], length: 0.18, gain: 0.5, hold: true, lowpass: 4000 },
			{ wave: 'square', pitch: [1300, 700], at: 0.28, length: 0.25, gain: 0.35, lowpass: 3000 }
		]
	},
	whip: {
		gain: 0.6,
		reverb: 0.35,
		layers: [
			{ noise: 'bandpass', pitch: [500, 2600], q: 1.5, length: 0.2, attack: 0.15, gain: 0.8, hold: true },
			{ noise: 'highpass', pitch: 2200, at: 0.2, length: 0.07, attack: 0.001, gain: 2.2 }
		]
	},
	//a game in the pocket: blips as the pieces turn, and a line that goes
	gameBoy: {
		gain: 0.22,
		layers: [
			...tune({ wave: 'square', gain: 0.5 }, [
				[523, 0.1], [659, 0.1], [587, 0.2], [523, 0.1], [440, 0.1], [494, 0.2], [523, 0.1], [587, 0.1], [698, 0.2], [659, 0.4]
			]),
			{ wave: 'square', pitch: [880, 1760], at: 1.7, length: 0.2, gain: 0.5, hold: true }
		]
	},
	gameOver: {
		gain: 0.22,
		layers: [
			...tune({ wave: 'square', gain: 0.5 }, [[494, 0.15], [466, 0.15], [440, 0.15], [415, 0.15], [[392, 130], 0.8]])
		]
	}
};
