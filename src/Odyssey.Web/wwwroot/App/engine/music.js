//ambient music synthesized in the browser with the Web Audio API, in the style of the orchestral adventure scores of the mid 90s:
//slow pads, a choir, glassy bells and the noises of the place, all in a long generated reverb. A track can also be a small swing band.
//a track is a recipe (see docs/AUTHORING.md); the Composer plans its chords and notes, the MusicPlayer plays them.

import { AudioOutput, gainNode, impulse, noiseBuffer } from './audio.js';

//the notes each layer is voiced in, as MIDI note numbers
const ranges = {
		pad: [52, 63],
		choir: [60, 72],
		bells: [72, 96],
		arpeggio: [57, 81],
		bassline: [33, 44],
		keys: [58, 69]
	},
	//the three formants of a sung vowel in Hz
	vowels = {
		a: [800, 1150, 2900],
		e: [400, 1600, 2700],
		o: [450, 800, 2830],
		u: [325, 700, 2700]
	},
	//filtered noise for the sounds of a place: the filter, how far and how fast it sweeps, and how much and how fast the noise swells
	noises = {
		wind: { type: 'bandpass', frequency: 500, q: 0.8, sweep: 350, sweepRate: 0.07, swell: 0.6, swellRate: 0.05 },
		sea: { type: 'lowpass', frequency: 700, q: 0.5, sweep: 250, sweepRate: 0.1, swell: 0.9, swellRate: 0.11 },
		rain: { type: 'highpass', frequency: 1400, q: 0.3, sweep: 200, sweepRate: 0.03, swell: 0.15, swellRate: 0.2 },
		city: { type: 'lowpass', frequency: 260, q: 0.6, sweep: 80, sweepRate: 0.03, swell: 0.3, swellRate: 0.04 },
		crowd: { type: 'bandpass', frequency: 650, q: 1.2, sweep: 250, sweepRate: 0.9, swell: 0.3, swellRate: 2.3 },
		insects: { type: 'bandpass', frequency: 5200, q: 7, sweep: 500, sweepRate: 0.2, swell: 0.8, swellRate: 13 },
		jet: { type: 'lowpass', frequency: 220, q: 0.4, sweep: 25, sweepRate: 0.05, swell: 0.08, swellRate: 0.1 },
		vents: { type: 'bandpass', frequency: 1800, q: 0.35, sweep: 60, sweepRate: 0.03, swell: 0.04, swellRate: 0.07 }
	},
	//what a track can have without chords: only the sound of a place and no music
	continuous = ['root', 'drone', 'noise', 'reverb'],
	lookahead = 1.5,
	fadeSeconds = 3,
	reverbSeconds = 5;

//what is wrong with a track recipe, as a list of messages
export function trackProblems(track) {
	const problems = [],
		ambience = (track.noise || track.drone) && Object.keys(track).every(key => continuous.includes(key));

	if (!ambience && !track.chords?.length)
		problems.push('needs chords');

	if (!ambience && (typeof track.chordLength !== 'number' || track.chordLength <= 0))
		problems.push('needs a chordLength in seconds');

	[track.noise ?? []].flat().filter(noise => !noises[noise.kind])
		.forEach(noise => problems.push(`unknown noise '${noise.kind}'`));

	if (track.choir?.vowel && !vowels[track.choir.vowel])
		problems.push(`unknown vowel '${track.choir.vowel}'`);

	if (track.melody && track.melody.lines?.length !== track.chords?.length)
		problems.push('needs one melody line for each chord');

	(track.melody?.lines ?? []).flatMap(line => line.split(' ')).filter(token => !/^(-?\d+|-|\.)$/.test(token))
		.forEach(token => problems.push(`unknown note '${token}' in the melody`));

	return problems;
}

export function noteFrequency(note) {
	return 440 * 2 ** ((note - 69) / 12);
}

//the notes between low and high (both included) whose pitch classes are in the chord; the chord counts semitones above the root
export function voiceChord(root, chord, low, high) {
	return Array.from({ length: high - low + 1 }, (_, index) => low + index)
		.filter(note => chord.some(pitch => (note - root - pitch) % 12 === 0));
}

//plans the chords of a track one after another, with the notes of every layer; random picks the bells and where the arpeggio starts
export class Composer {
	constructor(track, random = Math.random) {
		this.track = track;
		this.random = random;
		this.index = 0;
	}

	//the next chord: its length in seconds, the bass note, the held notes of the pad and the choir, and the bells, arpeggio notes,
	//pulses, drips and the parts of the band with their start in seconds from the start of the chord.
	//solo is true every second time through the chords, when the steel drum takes the melody over from the reeds
	next() {
		const track = this.track,
			position = this.index % track.chords.length,
			solo = Math.floor(this.index++ / track.chords.length) % 2 === 1,
			chord = track.chords[position],
			length = track.chordLength,
			root = track.root,
			bells = voiceChord(root, chord, ...ranges.bells);

		return {
			length,
			bass: root + (chord[0] % 12 + 12) % 12,
			pad: openVoicing(voiceChord(root, chord, ...ranges.pad)),
			choir: track.choir ? voiceChord(root, chord, ...ranges.choir).slice(-3) : [],
			bells: track.bells ? this._scatter(track.bells.rate, length).map(at => ({ at, note: this._pick(bells) })) : [],
			arpeggio: track.arpeggio ? this._arpeggio(voiceChord(root, chord, ...ranges.arpeggio), track.arpeggio.step, length) : [],
			pulses: track.pulse ? steps(track.pulse.every, length) : [],
			drips: track.drips ? this._scatter(track.drips.rate, length) : [],
			solo,
			melody: track.melody ? this._melody(track.melody.lines[position], chord) : [],
			bassline: track.bassline ? this._bassline(track.bassline.line, chord) : [],
			keys: track.keys ? voiceChord(root, chord, ...ranges.keys) : [],
			stabs: track.keys ? readLine(track.keys.line, length, track.swing) : [],
			brushes: track.brushes ? readLine(track.brushes.line, length, track.swing) : []
		};
	}

	//random times within the length, rate per minute on average
	_scatter(rate, length) {
		const count = Math.floor(rate * length / 60 + this.random());
		return Array.from({ length: count }, () => this.random() * length).sort((a, b) => a - b);
	}

	_pick(list) {
		return list[Math.floor(this.random() * list.length)];
	}

	//up and down the chord from a random note, one note every step
	_arpeggio(notes, step, length) {
		const cycle = [...notes, ...notes.slice(1, -1).reverse()],
			start = Math.floor(this.random() * cycle.length);

		return steps(step, length).map((at, index) => ({ at, note: cycle[(start + index) % cycle.length] }));
	}

	//the melody is written in semitones above the root two octaves up; the second voice plays the nearest note of the chord
	//at least a minor third below it
	_melody(line, chord) {
		const { root, chordLength, swing } = this.track;
		return readLine(line, chordLength, swing).map(({ at, length, token }) => {
			const note = root + 24 + Number(token);
			return { at, length, note, second: voiceChord(root, chord, note - 12, note - 3).at(-1) };
		});
	}

	//the bass and the fifth of the chord in turns; a chord lists its fifth as the third note
	_bassline(line, chord) {
		const { root, chordLength, swing } = this.track;
		return readLine(line, chordLength, swing).map(({ at, length }, index) => {
			return { at, length, note: voiceChord(root, [chord[index % 2 * 2] ?? chord[0]], ...ranges.bassline)[0] };
		});
	}
}

//plays the tracks of the game: play(id) fades over to a track, setVolume sets the volume from the settings.
//until the player clicks or presses a key, the player only remembers what to play
export class MusicPlayer extends AudioOutput {
	constructor(tracks) {
		super();
		this.tracks = tracks;
		this.wanted = null;
		this._voice = null;
	}

	//fades to the track with the id, or to silence without one
	play(id) {
		this.wanted = id ?? null;
		this._switch();
	}

	_createContext() {
		super._createContext();
		const context = this._context,
			reverb = context.createConvolver(),
			echo = context.createDelay(1),
			feedback = gainNode(context, 0.4),
			echoFilter = context.createBiquadFilter();

		reverb.buffer = impulse(context, reverbSeconds);
		reverb.connect(this._master);
		echo.delayTime.value = 0.42;
		echoFilter.frequency.value = 3000;
		echo.connect(echoFilter).connect(feedback).connect(echo);
		echoFilter.connect(this._master);
		echoFilter.connect(reverb);
		this._mix = { context, master: this._master, reverb, echo, noise: noiseBuffer(context) };
		setInterval(() => this._voice?.schedule(context.currentTime + lookahead), 250);
		this._switch();
	}

	_switch() {
		const context = this._context;
		if (!context || (this._voice?.id ?? null) === this.wanted)
			return;

		this._voice?.stop();
		const track = this.tracks[this.wanted];
		this._voice = track ? new TrackVoice(this.wanted, track, this._mix) : null;
	}
}

//one track sounding: the continuous drone and noise start at once, the chords are scheduled ahead as time goes on
class TrackVoice {
	constructor(id, track, mix) {
		const context = mix.context,
			now = context.currentTime;

		this.id = id;
		this.track = track;
		this.context = context;
		this.noise = mix.noise;
		this.composer = new Composer(track);
		//later than the player's next look at the schedule, so that the first notes of a melody are not late
		this.nextTime = now + 0.3;
		this.bus = gainNode(context, 0);
		this.bus.gain.setValueAtTime(0, now);
		this.bus.gain.linearRampToValueAtTime(1, now + fadeSeconds);
		this.bus.connect(mix.master);
		this.bus.connect(gainNode(context, track.reverb ?? 0.5)).connect(mix.reverb);
		//bells and arpeggios also go to the echo
		this.sparkle = gainNode(context, 1);
		this.sparkle.connect(this.bus);
		this.echoSend = gainNode(context, 0.35);
		this.sparkle.connect(this.echoSend).connect(mix.echo);
		this.endless = [];
		if (track.drone)
			this._drone(track.drone);

		[track.noise ?? []].flat().forEach(noise => this._noise(noise, mix.noise));
	}

	schedule(until) {
		if (!this.track.chords)
			return;

		while (this.nextTime < until) {
			const plan = this.composer.next();
			this._play(plan, this.nextTime);
			this.nextTime += plan.length;
		}
	}

	stop() {
		const now = this.context.currentTime,
			end = now + fadeSeconds;

		[this.bus.gain, this.echoSend.gain].forEach(param => {
			param.cancelScheduledValues(now);
			param.setValueAtTime(param.value, now);
			param.linearRampToValueAtTime(0, end);
		});
		this.endless.forEach(source => source.stop(end));
		setTimeout(() => this.bus.disconnect(), (fadeSeconds + (this.track.chordLength ?? 0) * 2) * 1000);
	}

	_play(plan, time) {
		const track = this.track,
			release = plan.length * 0.6;

		if (track.pad) {
			plan.pad.forEach(note => this._padNote(note, time, plan.length, release, track.pad.wave ?? 'sawtooth', track.pad.gain * 0.05));
			this._padNote(plan.bass, time, plan.length, release, 'triangle', track.pad.gain * 0.12);
		}

		plan.choir.forEach(note => this._choirNote(note, time, plan.length, release));
		plan.bells.forEach(bell => this._bell(bell.note, time + bell.at));
		plan.arpeggio.forEach(step => this._pluck(step.note, time + step.at));
		plan.pulses.forEach(at => this._pulse(plan.bass, time + at));
		plan.drips.forEach(at => this._drip(time + at));
		this._playBand(plan, time);
	}

	_playBand(plan, time) {
		const { melody, bassline, keys, brushes } = this.track;
		plan.melody.forEach(({ at, length, note, second }) => {
			if (plan.solo) {
				this._steelDrum(note, time + at, melody.gain);
				return;
			}
			this._reed(note, time + at, length, 'square', 2600, melody.gain * 0.09);
			this._reed(second, time + at, length, 'sawtooth', 1500, melody.gain * 0.07);
		});
		plan.bassline.forEach(({ at, length, note }) => this._reed(note, time + at, length, 'sawtooth', 420, bassline.gain * 0.22));
		plan.stabs.forEach(({ at }) => plan.keys.forEach(note => this._electricPiano(note, time + at, keys.gain)));
		plan.brushes.forEach(({ at, token }) => this._brush(time + at, token === 'X', brushes.gain));
	}

	//a held note that swells in over the first part of the chord and fades out into the next one, brightest in the middle
	_padNote(note, time, length, release, wave, peak) {
		const context = this.context,
			filter = context.createBiquadFilter(),
			brightness = this.track.pad.brightness ?? 900,
			envelope = this._envelope(time, length * 0.4, length, release, peak);

		filter.frequency.setValueAtTime(brightness * 0.5, time);
		filter.frequency.linearRampToValueAtTime(brightness, time + length * 0.5);
		filter.frequency.linearRampToValueAtTime(brightness * 0.5, time + length + release);
		[-7, 7].forEach(detune => {
			const oscillator = this._oscillator(wave, note, time, time + length + release);
			oscillator.detune.value = detune;
			oscillator.connect(filter);
		});
		filter.connect(envelope).connect(this.bus);
	}

	//two slightly detuned voices singing a vowel: sawtooth waves through the vowel's formant filters
	_choirNote(note, time, length, release) {
		const context = this.context,
			choir = this.track.choir,
			envelope = this._envelope(time, length * 0.3, length, release, choir.gain * 0.08),
			vibrato = this._oscillator('sine', 0, time, time + length + release, 5 + Math.random()),
			depth = gainNode(context, 6);

		vibrato.connect(depth);
		const voices = [-8, 8].map(detune => {
			const oscillator = this._oscillator('sawtooth', note, time, time + length + release);
			oscillator.detune.value = detune;
			depth.connect(oscillator.detune);
			return oscillator;
		});

		(vowels[choir.vowel] ?? vowels.a).forEach((frequency, index) => {
			const filter = context.createBiquadFilter(),
				level = gainNode(context, [1, 0.5, 0.25][index]);

			filter.type = 'bandpass';
			filter.frequency.value = frequency;
			filter.Q.value = 8;
			voices.forEach(voice => voice.connect(filter));
			filter.connect(level).connect(envelope);
		});
		envelope.connect(this.bus);
	}

	//a glassy bell: a sine wave modulated by another at an inharmonic ratio, ringing out for seconds
	_bell(note, time) {
		const context = this.context,
			frequency = noteFrequency(note),
			carrier = this._oscillator('sine', note, time, time + 5),
			modulator = this._oscillator('sine', 0, time, time + 5, frequency * 3.5),
			index = gainNode(context, 0),
			level = gainNode(context, 0);

		index.gain.setValueAtTime(frequency * 1.5, time);
		index.gain.exponentialRampToValueAtTime(1, time + 2.5);
		modulator.connect(index).connect(carrier.frequency);
		level.gain.setValueAtTime(0, time);
		level.gain.linearRampToValueAtTime(this.track.bells.gain * 0.08, time + 0.005);
		level.gain.exponentialRampToValueAtTime(0.0001, time + 4.5);
		carrier.connect(level).connect(this.sparkle);
	}

	//a soft plucked note of the arpeggio
	_pluck(note, time) {
		const context = this.context,
			filter = context.createBiquadFilter(),
			level = gainNode(context, 0);

		filter.frequency.setValueAtTime(2400, time);
		filter.frequency.exponentialRampToValueAtTime(400, time + 0.4);
		level.gain.setValueAtTime(0, time);
		level.gain.linearRampToValueAtTime(this.track.arpeggio.gain * 0.06, time + 0.01);
		level.gain.exponentialRampToValueAtTime(0.0001, time + 0.8);
		this._oscillator('triangle', note, time, time + 0.9).connect(filter).connect(level).connect(this.sparkle);
	}

	//a low thump like a muffled timpani
	_pulse(note, time) {
		const context = this.context,
			frequency = noteFrequency(note),
			oscillator = this._oscillator('sine', 0, time, time + 1, frequency * 1.5),
			level = gainNode(context, 0);

		oscillator.frequency.exponentialRampToValueAtTime(frequency, time + 0.06);
		level.gain.setValueAtTime(0, time);
		level.gain.linearRampToValueAtTime(this.track.pulse.gain * 0.4, time + 0.01);
		level.gain.exponentialRampToValueAtTime(0.0001, time + 0.9);
		oscillator.connect(level).connect(this.bus);
	}

	//a drop of water falling into a pool
	_drip(time) {
		const context = this.context,
			frequency = 1200 + Math.random() * 900,
			oscillator = this._oscillator('sine', 0, time, time + 0.3, frequency),
			level = gainNode(context, 0);

		oscillator.frequency.exponentialRampToValueAtTime(frequency * 0.5, time + 0.08);
		level.gain.setValueAtTime(0, time);
		level.gain.linearRampToValueAtTime(this.track.drips.gain * 0.15, time + 0.003);
		level.gain.exponentialRampToValueAtTime(0.0001, time + 0.2);
		oscillator.connect(level).connect(this.bus);
	}

	//a short blown note: a square wave for a clarinet, a sawtooth for a saxophone, and a sawtooth through a low filter for the bass.
	//it slides up to its pitch and is cut a little short, so that repeated notes stay apart
	_reed(note, time, length, wave, brightness, peak) {
		const context = this.context,
			end = time + length * 0.85,
			oscillator = this._oscillator(wave, note, time, end + 0.05),
			filter = context.createBiquadFilter(),
			level = gainNode(context, 0);

		oscillator.detune.setValueAtTime(-60, time);
		oscillator.detune.linearRampToValueAtTime(0, time + 0.04);
		filter.Q.value = 2;
		filter.frequency.setValueAtTime(brightness, time);
		filter.frequency.linearRampToValueAtTime(brightness * 0.7, end);
		level.gain.setValueAtTime(0, time);
		level.gain.linearRampToValueAtTime(peak, time + 0.015);
		level.gain.setValueAtTime(peak, end);
		level.gain.linearRampToValueAtTime(0, end + 0.04);
		oscillator.connect(filter).connect(level).connect(this.bus);
	}

	//a steel drum: the note with its octave and twelfth, each dying away faster than the one below
	_steelDrum(note, time, gain) {
		[1, 2, 3.01].forEach((ratio, index) => {
			const level = gainNode(this.context, 0),
				decay = 0.5 / (index + 1);

			level.gain.setValueAtTime(0, time);
			level.gain.linearRampToValueAtTime(gain * [0.2, 0.12, 0.06][index], time + 0.004);
			level.gain.exponentialRampToValueAtTime(0.0001, time + decay);
			this._oscillator('sine', 0, time, time + decay, noteFrequency(note) * ratio).connect(level).connect(this.bus);
		});
	}

	//a short chord note of an electric piano: a sine wave modulated by itself, bright only as it is struck
	_electricPiano(note, time, gain) {
		const context = this.context,
			frequency = noteFrequency(note),
			carrier = this._oscillator('sine', note, time, time + 0.35),
			index = gainNode(context, 0),
			level = gainNode(context, 0);

		index.gain.setValueAtTime(frequency * 2, time);
		index.gain.exponentialRampToValueAtTime(1, time + 0.2);
		this._oscillator('sine', note, time, time + 0.35).connect(index).connect(carrier.frequency);
		level.gain.setValueAtTime(0, time);
		level.gain.linearRampToValueAtTime(gain * 0.06, time + 0.005);
		level.gain.exponentialRampToValueAtTime(0.0001, time + 0.3);
		carrier.connect(level).connect(this.bus);
	}

	//a brush on a cymbal, or on the snare drum when accented
	_brush(time, accent, gain) {
		const context = this.context,
			source = context.createBufferSource(),
			filter = context.createBiquadFilter(),
			level = gainNode(context, 0),
			decay = accent ? 0.12 : 0.05;

		source.buffer = this.noise;
		filter.type = accent ? 'bandpass' : 'highpass';
		filter.frequency.value = accent ? 2200 : 7000;
		level.gain.setValueAtTime(0, time);
		level.gain.linearRampToValueAtTime(gain * (accent ? 0.2 : 0.08), time + 0.003);
		level.gain.exponentialRampToValueAtTime(0.0001, time + decay);
		source.connect(filter).connect(level).connect(this.bus);
		source.start(time, Math.random(), decay + 0.05);
	}

	//a low note held for as long as the track plays, breathing slowly
	_drone(drone) {
		const context = this.context,
			root = this.track.root,
			filter = context.createBiquadFilter(),
			level = gainNode(context, drone.gain * 0.12),
			low = this._oscillator('sine', root, context.currentTime),
			high = this._oscillator('sawtooth', root + 12, context.currentTime);

		filter.frequency.value = 300;
		low.connect(level);
		high.connect(filter).connect(level);
		this._lfo(0.04, drone.gain * 0.05).connect(level.gain);
		level.connect(this.bus);
		this.endless.push(low, high);
	}

	_noise(noise, buffer) {
		const context = this.context,
			kind = noises[noise.kind],
			source = context.createBufferSource(),
			filter = context.createBiquadFilter(),
			level = gainNode(context, noise.gain * 0.3);

		source.buffer = buffer;
		source.loop = true;
		filter.type = kind.type;
		filter.frequency.value = kind.frequency;
		filter.Q.value = kind.q;
		this._lfo(kind.sweepRate, kind.sweep).connect(filter.frequency);
		this._lfo(kind.swellRate, noise.gain * 0.3 * kind.swell).connect(level.gain);
		source.connect(filter).connect(level).connect(this.bus);
		source.start(context.currentTime, Math.random() * buffer.duration);
		this.endless.push(source);
	}

	//a slow sine wave that moves a parameter up and down by depth; it runs as long as the track does
	_lfo(rate, depth) {
		const oscillator = this._oscillator('sine', 0, this.context.currentTime, null, rate),
			level = gainNode(this.context, depth);

		this.endless.push(oscillator);
		return oscillator.connect(level);
	}

	//an oscillator playing a note, or a frequency in Hz when one is given, from start until stop (or until the track stops)
	_oscillator(wave, note, start, stop = null, frequency = noteFrequency(note)) {
		const oscillator = this.context.createOscillator();
		oscillator.type = wave;
		oscillator.frequency.value = frequency;
		oscillator.start(start);
		if (stop !== null)
			oscillator.stop(stop + 0.05);

		return oscillator;
	}

	//a gain that rises to peak over the attack, holds until the end of the chord and falls to silence over the release
	_envelope(time, attack, length, release, peak) {
		const envelope = gainNode(this.context, 0);
		envelope.gain.setValueAtTime(0, time);
		envelope.gain.linearRampToValueAtTime(peak, time + attack);
		envelope.gain.setValueAtTime(peak, time + length);
		envelope.gain.linearRampToValueAtTime(0, time + length + release);
		return envelope;
	}
}

function openVoicing(notes) {
	return notes.map((note, index) => index % 2 ? note + 12 : note);
}

//the starts of a beat every so many seconds within the length
function steps(every, length) {
	return Array.from({ length: Math.round(length / every) }, (_, index) => index * every);
}

//reads a line of the band: equal steps of the chord separated by spaces, where . is a rest, - holds the note before it and anything else
//starts a note. Swing delays every second step by that part of a step
function readLine(line, length, swing = 0) {
	const tokens = line.split(' '),
		startOf = index => (index + (index % 2 ? swing : 0)) * length / tokens.length;

	return tokens.flatMap((token, index) => {
		if (token === '.' || token === '-')
			return [];

		let end = index + 1;
		while (tokens[end] === '-')
			end++;

		return [{ at: startOf(index), length: startOf(end) - startOf(index), token }];
	});
}
