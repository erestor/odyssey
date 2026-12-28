import { rect } from '../engine/paint.js';
import { flaunting } from './poses.js';

//Penguin is painted by hand, dressed like his house and as round: a black cardigan that does not close over a white shirt, a small orange bow
//and a pilot's headset. He rocks from side to side as he walks.
const black = '#1a1c26',
	shine = '#3c4256',
	white = '#f4f2ea',
	shade = '#c8ccd4';

const parts = {
	torso: ({ fill, line, dot }, facing) => {
		if (facing === 'E') {
			//the white belly goes ahead of him
			fill([[8, 12.6], [11.4, 14], [14.4, 18], [15.8, 23.4], [15, 28.4], [11.6, 32], [6, 32], [6, 14]], white);
			line([[14.4, 19], [15.2, 23.6], [14.4, 28], [12.4, 30.8]], shade, 1);
			fill([[7, 12.2], [4.4, 13.6], [3, 18], [2.6, 25], [3.2, 31], [5, 33], [9.8, 32.6], [11.6, 28], [11.8, 22], [10.8, 16], [9.6, 13]], black);
			line([[10.4, 15], [11.4, 21], [11.2, 28], [9.8, 32]], shine, 0.8);
			return;
		}

		fill([[5.6, 12], [2.6, 13.2], [0.6, 17], [-0.8, 23], [-0.4, 28.6], [2.2, 32.6], [8, 33.2], [13.8, 32.6], [16.4, 28.6], [16.8, 23], [15.4, 17],
			[13.4, 13.2], [10.4, 12]], black);

		if (facing === 'N') {
			line([[3, 15.4], [8, 16.4], [13, 15.4]], shine, 0.6);
			line([[8, 28], [8, 32.6]], shine, 0.5);
			return;
		}

		fill([[6, 12.4], [4.8, 17], [3.6, 23], [4.2, 29], [6.4, 32.4], [9.6, 32.4], [11.8, 29], [12.4, 23], [11.2, 17], [10, 12.4]], white);
		line([[5.8, 13], [4.4, 18], [3.6, 23.6], [4.4, 29]], shine, 0.7);
		line([[10.2, 13], [11.6, 18], [12.4, 23.6], [11.6, 29]], shine, 0.7);
		line([[5.4, 30.4], [8, 31.6], [10.6, 30.4]], shade, 0.8);
		for (const y of [18, 22, 26])
			dot(7.6, y, 1, 1, '#8890a0');

		fill([[8, 14.2], [5.6, 12.8], [5.6, 15.8]], '#f0a020', false);
		fill([[8, 14.2], [10.4, 12.8], [10.4, 15.8]], '#d88810', false);
		dot(7.4, 13.6, 1.2, 1.4, '#a86010');
	}
};

//the headset over his slicked hair, with its microphone
function headset(context, facing, talking) {
	const [left, right] = facing === 'E' ? [6, 6] : [3, 11];
	rect(context, facing === 'E' ? 6 : 4, -1, facing === 'E' ? 2 : 8, 1, '#a0a8b4');
	for (const x of new Set([left, right])) {
		rect(context, x, 0, 2, 4, '#a0a8b4');
		rect(context, x, 4, 2, 5, '#20242c');
		rect(context, x, 5, 2, 2, '#f0a020');
	}
	if (facing === 'N')
		return;

	const mouth = facing === 'E' ? 10 : 7;
	rect(context, left + 1, 9, mouth - left, 1, '#586070');
	rect(context, mouth - 1, 9, 2, 1, '#20242c');
	rect(context, mouth, 10, 2, 1, talking ? '#802020' : '#c08860');
}

export const penguinCostume = {
	colors: { shirt: '#30364a', shirtShade: '#1e2230', pants: '#1a1a22', hair: '#3a3a3a', shoes: '#e8a020' },
	//his arms hang over his sides like flippers
	style: { build: { shoulder: 6.9, hip: 6.4, arm: 1.05, leg: 1.12, out: 2.4 }, rock: 0.09 },
	parts,
	poses: flaunting,
	hat: headset
};
