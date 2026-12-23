//what the music and the sound effects share: an audio context with a volume, and the building blocks of synthesized sound.
//browsers start sound only after the player clicks or presses a key, so the context is created then
export class AudioOutput {
	constructor() {
		this.volume = 0;
		this.paused = false;
		this._context = null;
		if (typeof window !== 'undefined' && window.AudioContext) {
			const unlock = () => this._unlock();
			//touch screens count only the lifting of a finger as permission to play
			['pointerdown', 'pointerup', 'touchend', 'keydown'].forEach(type => window.addEventListener(type, unlock));
			document.addEventListener('visibilitychange', () => this._updateRunning());
		}
	}

	setVolume(volume) {
		this.volume = volume;
		if (this._context) {
			this._master.gain.setTargetAtTime(volume, this._context.currentTime, 0.1);
			this._updateRunning();
		}
	}

	//a pause holds the sound where it is, to go on from there
	setPaused(paused) {
		this.paused = paused;
		this._updateRunning();
	}

	_unlock() {
		if (!this._context)
			this._createContext();

		this._updateRunning();
	}

	_createContext() {
		const context = new window.AudioContext(),
			compressor = context.createDynamicsCompressor();

		this._context = context;
		this._master = gainNode(context, this.volume);
		this._master.connect(compressor).connect(context.destination);
		compressor.threshold.value = -18;
		compressor.ratio.value = 4;
	}

	//runs the sound only while it can be heard: with some volume, with the page in view and with the game not paused
	_updateRunning() {
		const context = this._context,
			audible = this.volume > 0 && !document.hidden && !this.paused;

		if (audible && context?.state === 'suspended')
			context.resume();
		else if (!audible && context?.state === 'running')
			context.suspend();
	}
}

export function gainNode(context, value) {
	const node = context.createGain();
	node.gain.value = value;
	return node;
}

//white noise to be looped, long enough that the loop is not heard when nothing else plays
export function noiseBuffer(context) {
	const buffer = context.createBuffer(1, context.sampleRate * 10, context.sampleRate),
		data = buffer.getChannelData(0);

	for (let index = 0; index < data.length; index++)
		data[index] = Math.random() * 2 - 1;

	return buffer;
}

//the response of a hall: noise that dies away and grows darker as it does, different in each ear
export function impulse(context, seconds) {
	const length = Math.floor(context.sampleRate * seconds),
		buffer = context.createBuffer(2, length, context.sampleRate);

	for (let channel = 0; channel < 2; channel++) {
		const data = buffer.getChannelData(channel);
		let smooth = 0;
		for (let index = 0; index < length; index++) {
			const progress = index / length;
			smooth += (Math.random() * 2 - 1 - smooth) * (0.9 - 0.8 * progress);
			data[index] = smooth * (1 - progress) ** 3;
		}
	}
	return buffer;
}
