//the game logic always works in 320x200 logical pixels (VGA mode 13h);
//render profiles only change how many buffer pixels back each logical pixel and which asset variants are loaded
export const logicalWidth = 320;
export const logicalHeight = 200;

export const renderProfiles = {
	vga: { id: 'vga', name: 'VGA 320x200', renderScale: 1, assetSuffixes: [''] },
	hires: { id: 'hires', name: 'High 640x400', renderScale: 2, assetSuffixes: ['@2x', ''] }
};

export const defaultSettings = {
	profile: 'vga',
	//touch screens are phones and tablets, where every pixel of the small screen counts
	scaleMode: typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches ? 'fit' : 'integer',
	aspectCorrection: false,
	textSpeed: 'normal',
	music: 0.6,
	sound: 0.6
};

export const timing = {
	step: 1000 / 60,
	maxFrame: 250,
	fade: 800,
	cameraSpeed: 160,
	//how near to a side of the screen the player starts a scroll, and how far from the other side it leaves him
	cameraMargin: 80,
	cameraTrail: 110,
	pickup: 1000,
	chatterLine: 400,
	chatterTopic: 4000,
	//how long the player does nothing before an idle action starts, a random time between the two
	idleMin: 40000,
	idleMax: 80000
};

export const textTiming = {
	charMs: 65,
	minMs: 1500,
	//how long after the last line a script waits before it fades to another room, and after a room shows before anybody speaks in a script
	pauseMs: 1800,
	//how fast texts go by for each text speed setting
	speeds: { slow: 0.6, normal: 0.8, fast: 1 }
};
