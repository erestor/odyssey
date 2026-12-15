//sound effects synthesized in the browser with the Web Audio API. A sound is a recipe (see docs/AUTHORING.md) of layers,
//each a wave or filtered noise with a pitch that can glide and a volume that rises and dies away
import { AudioOutput, gainNode, impulse, noiseBuffer } from './audio.js';

const waves = ['sine', 'square', 'sawtooth', 'triangle'],
	noises = ['lowpass', 'bandpass', 'highpass'],
	reverbSeconds = 1.5;

//what is wrong with a sound recipe, as a list of messages
export function soundProblems(recipe) {
	if (!recipe.layers?.length)
		return ['needs layers'];

	return recipe.layers.flatMap((layer, index) => {
		const problems = [],
			where = `layer ${index + 1}`;

		if (!waves.includes(layer.wave) && !noises.includes(layer.noise))
			problems.push(`${where} needs a wave (${waves.join(', ')}) or a noise (${noises.join(', ')})`);

		if (typeof layer.length !== 'number' || layer.length <= 0)
			problems.push(`${where} needs a length in seconds`);

		if (![layer.pitch].flat().every(pitch => pitch > 0))
			problems.push(`${where} needs a pitch in Hz`);

		if (layer.times > 1 && !layer.every)
			problems.push(`${where} repeats and needs every in seconds`);

		return problems;
	});
}

//the layers one after another as they are played: repeated layers once for each time, with the pitch as a list to glide through.
//vary shifts the pitch and the time of every repetition at random by up to that part
export function soundLayers(recipe, random = Math.random) {
	return recipe.layers.flatMap(layer => Array.from({ length: layer.times ?? 1 }, (_, time) => {
		const vary = layer.vary ?? 0,
			shift = () => (random() * 2 - 1) * vary,
			factor = 1 + shift();

		return {
			...layer,
			at: Math.max(0, (layer.at ?? 0) + (time + (time ? shift() : 0)) * (layer.every ?? 0)),
			pitch: [layer.pitch].flat().map(pitch => pitch * factor)
		};
	}));
}

//plays the sounds of the game: play(id) starts a sound and goes on at once, setVolume sets the volume from the settings
export class SoundPlayer extends AudioOutput {
	constructor(recipes) {
		super();
		this.recipes = recipes;
		this._until = 0;
	}

	play(id) {
		const recipe = this.recipes[id];
		if (!recipe) {
			if (id)
				console.warn(`Unknown sound: ${id}`);

			return;
		}

		if (this._context && this.volume > 0)
			this._play(recipe, this._context.currentTime + 0.02);
	}

	//for the small sounds of the interface, which give way to a sound of the story
	playIfQuiet(id) {
		if (!this._context || this._context.currentTime >= this._until)
			this.play(id);
	}

	_createContext() {
		super._createContext();
		const context = this._context;
		this._noise = noiseBuffer(context);
		this._reverb = context.createConvolver();
		this._reverb.buffer = impulse(context, reverbSeconds);
		this._reverb.connect(this._master);
	}

	_play(recipe, time) {
		const bus = gainNode(this._context, recipe.gain ?? 1),
			layers = soundLayers(recipe);

		bus.connect(this._master);
		if (recipe.reverb)
			bus.connect(gainNode(this._context, recipe.reverb)).connect(this._reverb);

		layers.forEach(layer => this._playLayer(layer, time + layer.at, bus));
		this._until = Math.max(this._until, ...layers.map(layer => time + layer.at + layer.length));
	}

	_playLayer(layer, time, bus) {
		const context = this._context,
			end = time + layer.length,
			level = gainNode(context, 0),
			output = layer.wave ? this._wave(layer, time, end) : this._noiseThrough(layer, time, end);

		this._envelope(level.gain, layer, time, end);
		let last = output;
		if (layer.lowpass) {
			const filter = context.createBiquadFilter();
			filter.frequency.value = layer.lowpass;
			last = last.connect(filter);
		}
		last = last.connect(level);
		if (layer.tremolo) {
			const tremolo = gainNode(context, 1 - layer.tremolo.depth / 2);
			this._oscillator('sine', [layer.tremolo.rate], time, end).connect(gainNode(context, layer.tremolo.depth / 2)).connect(tremolo.gain);
			last = last.connect(tremolo);
		}
		last.connect(bus);
	}

	//a wave, made metallic or glassy by another one that modulates it when the layer has fm
	_wave(layer, time, end) {
		const carrier = this._oscillator(layer.wave, layer.pitch, time, end);
		if (layer.fm) {
			const pitch = layer.pitch[0],
				depth = gainNode(this._context, pitch * layer.fm.depth);

			depth.gain.setValueAtTime(pitch * layer.fm.depth, time);
			depth.gain.exponentialRampToValueAtTime(1, end);
			this._oscillator('sine', layer.pitch.map(step => step * layer.fm.ratio), time, end).connect(depth).connect(carrier.frequency);
		}
		return carrier;
	}

	_noiseThrough(layer, time, end) {
		const source = this._context.createBufferSource(),
			filter = this._context.createBiquadFilter();

		source.buffer = this._noise;
		source.loop = true;
		filter.type = layer.noise;
		filter.Q.value = layer.q ?? 1;
		glide(filter.frequency, layer.pitch, time, end);
		source.start(time, Math.random() * this._noise.duration);
		source.stop(end + 0.05);
		return source.connect(filter);
	}

	_oscillator(wave, pitch, time, end) {
		const oscillator = this._context.createOscillator();
		oscillator.type = wave;
		glide(oscillator.frequency, pitch, time, end);
		oscillator.start(time);
		oscillator.stop(end + 0.05);
		return oscillator;
	}

	//rises over the attack and dies away until the end, or with hold keeps its volume until just before the end
	_envelope(param, layer, time, end) {
		const peak = layer.gain ?? 1,
			attack = Math.min(layer.attack ?? 0.003, layer.length / 2);

		param.setValueAtTime(0, time);
		param.linearRampToValueAtTime(peak, time + attack);
		if (layer.hold) {
			param.setValueAtTime(peak, Math.max(time + attack, end - Math.min(0.05, layer.length / 4)));
			param.linearRampToValueAtTime(0, end);
		}
		else
			param.exponentialRampToValueAtTime(0.0001, end);
	}
}

//moves a frequency through the pitches evenly from time to end
function glide(param, pitches, time, end) {
	param.setValueAtTime(pitches[0], time);
	pitches.slice(1).forEach((pitch, index) =>
		param.exponentialRampToValueAtTime(pitch, time + (end - time) * (index + 1) / (pitches.length - 1)));
}
