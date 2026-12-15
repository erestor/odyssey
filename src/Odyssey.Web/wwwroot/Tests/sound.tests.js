import { soundLayers, soundProblems } from '../App/engine/sound.js';

describe('sound', () => {
	const tone = { wave: 'sine', pitch: 440, length: 0.5 };

	it('soundLayers plays a layer once from the start by default', () => {
		expect(soundLayers({ layers: [tone] })).toEqual([{ ...tone, at: 0, pitch: [440] }]);
	});

	it('soundLayers repeats a layer every so many seconds', () => {
		const layers = soundLayers({ layers: [{ ...tone, at: 1, times: 3, every: 0.25 }] });
		expect(layers.map(layer => layer.at)).toEqual([1, 1.25, 1.5]);
	});

	it('soundLayers keeps the glide of the pitch and shifts it as a whole when it varies', () => {
		const [layer] = soundLayers({ layers: [{ ...tone, pitch: [400, 200], vary: 0.5 }] }, () => 1);
		expect(layer.pitch).toEqual([600, 300]);
	});

	it('soundLayers varies the time of the repetitions but not of the first', () => {
		const layers = soundLayers({ layers: [{ ...tone, times: 2, every: 1, vary: 0.5 }] }, () => 1);
		expect(layers.map(layer => layer.at)).toEqual([0, 1.5]);
	});

	it('soundProblems finds nothing wrong with waves and noises', () => {
		expect(soundProblems({ layers: [tone, { noise: 'lowpass', pitch: [900, 100], length: 1, times: 2, every: 1 }] })).toEqual([]);
	});

	it('soundProblems reports missing layers, kinds, lengths, pitches and repetitions', () => {
		expect(soundProblems({})).toEqual(['needs layers']);
		expect(soundProblems({ layers: [{ wave: 'round', times: 2 }] })).toEqual([
			'layer 1 needs a wave (sine, square, sawtooth, triangle) or a noise (lowpass, bandpass, highpass)',
			'layer 1 needs a length in seconds',
			'layer 1 needs a pitch in Hz',
			'layer 1 repeats and needs every in seconds'
		]);
	});
});
