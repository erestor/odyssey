import { rect } from '../engine/paint.js';

//Irena is painted by hand, in the units of the figure (engine/figure.js): her auburn hair down over her shoulders, her green eyes
//and her purple blouse with a belt; her legs and her arms are left to the costume
const auburn = '#a03a1a',
	copper = '#d4703c',
	umber = '#70240f',
	skin = '#f8d0ac',
	skinShade = '#dca480',
	purple = '#8c4cb0',
	plum = '#683088',
	belt = '#4c2068',
	gold = '#f0c850';

const parts = {
	//what falls behind her shoulders
	behind: ({ fill }, facing) => {
		if (facing === 'S')
			fill([[8, 0], [3, 2], [1.9, 9], [2, 20], [5, 22], [11, 22], [14, 20], [14.1, 9], [13, 2]], umber);
	},
	torso: ({ fill, line, dot }, facing) => {
		if (facing === 'E') {
			fill([[5.6, 12.6], [4.6, 15], [4.7, 19], [5.6, 24], [3.8, 28], [3.9, 31.6], [12.2, 31.6], [12, 28], [10.6, 24], [12.8, 20.4],
				[12.6, 18], [10.6, 15], [9.8, 13]], purple);
			fill([[8.2, 12.6], [10, 12.8], [11, 15.2], [9, 15.6]], skin);
			line([[12, 20.8], [10.4, 23.4]], plum, 0.8);
			line([[8, 26], [7.4, 31]], plum, 0.6);
			line([[5.4, 24.6], [10.8, 24.6]], belt, 1.3);
			dot(10, 24, 1.2, 1.3, gold);
			return;
		}

		fill([[6, 12], [3.6, 13.4], [2.6, 15.6], [3.4, 19.6], [4.7, 24.4], [2.9, 28], [2.7, 31.6], [13.3, 31.6], [13.1, 28], [11.3, 24.4],
			[12.6, 19.6], [13.4, 15.6], [12.4, 13.4], [10, 12]], purple);
		if (facing === 'S') {
			//the neckline, wide and round
			fill([[4.9, 12.2], [5.6, 15.4], [8, 17.6], [10.4, 15.4], [11.1, 12.2]], skin);
			line([[6.6, 13.8], [7.6, 14.2]], skinShade, 0.6);
			line([[4.6, 20.6], [6.6, 21.3]], plum, 0.7);
			line([[9.4, 21.3], [11.6, 20.4]], plum, 0.8);
		}

		line([[6, 26], [5.4, 31]], plum, 0.6);
		line([[10, 26], [10.9, 31]], plum, 0.7);
		line([[4.8, 24.6], [11.2, 24.6]], belt, 1.3);
		if (facing === 'S')
			dot(7.4, 24, 1.2, 1.3, gold);
	},
	head: (brush, facing, state) => {
		if (facing === 'S')
			paintFace(brush, state);
		else if (facing === 'E')
			paintProfile(brush, state);
		else {
			const { fill, line } = brush;
			fill([[8, -1.4], [3.8, 0], [2.2, 5], [2, 12], [1.7, 21], [4.6, 23.4], [8, 22.6], [11.4, 23.4], [14.3, 21], [14, 12], [13.8, 5], [12.2, 0]],
				auburn);

			line([[5.4, 1.4], [4.2, 6], [4.1, 13], [3.7, 20]], copper, 0.9);
			line([[7.4, 0.6], [6.6, 7], [6.8, 17]], copper, 0.6);
			line([[9.4, 3], [9.8, 12], [9.4, 21.4]], umber, 0.7);
			line([[11.6, 5], [12, 13], [11.8, 21]], umber, 0.7);
		}
	}
};

function paintFace({ fill, line, dot }, { talking, blink }) {
	fill([[4.2, 2], [4.1, 7], [5, 10], [7.4, 12.6], [8.6, 12.6], [11, 10], [11.9, 7], [11.8, 2]], skin);
	dot(4.8, 8.6, 1.4, 0.9, '#f4b09c');
	dot(9.9, 8.6, 1.4, 0.9, '#f0a892');
	for (const [x, iris] of [[5, 6], [9, 9]]) {
		dot(x, 4.5, 2, 0.7, '#b06c40');
		if (blink)
			dot(x, 6.9, 2, 0.7, '#a86848');
		else {
			dot(x, 6.1, 2, 1.9, '#ffffff');
			dot(iris, 6.1, 1, 1.9, '#2c8c64');
			dot(x, 5.5, 2, 0.8, '#40201c');
		}
	}

	dot(8.1, 7, 0.7, 1.7, '#ecbc98');
	dot(7.5, 8.6, 1.2, 0.6, skinShade);
	if (talking) {
		dot(6.8, 9.8, 2.5, 1.6, '#d04058');
		dot(7.3, 10.2, 1.5, 0.8, '#801c30');
	}
	else {
		dot(6.7, 10, 2.7, 0.8, '#d04058');
		dot(7.3, 10.8, 1.5, 0.5, '#ec9c90');
	}

	//parted on the side, it frames her face and falls in waves over her shoulders
	fill([[9, -1.4], [4.4, -0.6], [2, 3.6], [1.9, 9], [1.4, 14], [1.8, 20], [3.4, 23], [5, 21], [4.4, 16], [4.6, 11], [4, 7.4], [5, 4], [7.6, 2.4],
		[9.4, 1]], auburn);
	fill([[6.6, -1], [11.4, -0.8], [14, 3], [14.1, 9], [14.6, 14], [14.2, 20], [12.6, 23], [11, 21], [11.6, 16], [11.4, 11], [12.2, 7.4],
		[11, 4.2], [8.6, 2.2]], auburn);

	line([[8, 0.2], [5, 1.4], [3.4, 5], [3.2, 10], [2.7, 14.4], [3, 19]], copper, 0.9);
	line([[9.4, 0.4], [11.6, 2.2], [12.8, 6]], copper, 0.6);
	line([[13.2, 7], [13.1, 12], [13.6, 16], [13, 21]], umber, 0.9);
	line([[4.3, 12], [3.9, 16], [4.4, 20]], umber, 0.6);
}

function paintProfile({ fill, line, dot }, { talking, blink }) {
	fill([[6, 1], [10.6, 1], [11.8, 3.6], [11.8, 5.6], [13.4, 7.8], [12.2, 8.6], [12.4, 10.4], [11.4, 12.2], [9.6, 12.3], [7, 10.6]], skin);
	line([[7.6, 11], [9, 12], [10.8, 12.2]], skinShade, 0.7);
	dot(8.6, 8.6, 1.6, 0.9, '#f4b09c');
	dot(9.7, 4.4, 2, 0.7, '#b06c40');
	if (blink)
		dot(9.8, 6.9, 1.8, 0.7, '#a86848');
	else {
		dot(9.7, 6.1, 1.9, 1.8, '#ffffff');
		dot(10.6, 6.1, 1, 1.8, '#2c8c64');
		dot(9.6, 5.5, 2, 0.8, '#40201c');
	}

	if (talking) {
		dot(10.6, 9.6, 1.8, 1.7, '#d04058');
		dot(10.6, 10.1, 1.3, 0.8, '#801c30');
	}
	else
		dot(10.9, 9.9, 1.6, 0.9, '#d04058');

	fill([[9.4, -1.3], [5.4, -0.8], [2.4, 2.4], [1.4, 8], [0.8, 14], [1, 21], [2.6, 25], [5.4, 24], [6.6, 19], [6.6, 13], [7.6, 9], [8.6, 5.4], [11, 3.6],
		[12.6, 3.4], [12, 0.6]], auburn);

	line([[8.6, 0.4], [5.2, 1.8], [3.6, 6], [3, 13], [3, 20]], copper, 1);
	line([[10.6, 0.6], [8, 2.6], [6.4, 7]], copper, 0.6);
	line([[2, 9], [1.7, 15], [2.4, 22.6]], umber, 0.8);
	line([[5.6, 9], [5, 14], [5.2, 20.6]], umber, 0.7);
	dot(7, 9.8, 0.9, 1.6, gold);
}

//at her computer: she types, stops to think with a finger on her chin, and pencils the next step into her map
const typing = {
	side: true,
	frames: 48,
	fps: 6,
	paint: (context, index, { shirt, shirtShade, skin }) => {
		const thinks = index > 27 && index < 37,
			draws = index > 36;

		if (thinks) {
			context.limb([[8, 16], [9, 22], [13, 20]], 3, shirt);
			context.limb([[13, 20], [13, 14]], 2.6, shirtShade);
			rect(context, 12, 11, 2, 3, skin);
			return;
		}

		context.limb([[8, 16], [8.5, 21], [15, 21.5]], 3, shirt);
		if (draws) {
			const stroke = index % 4;
			rect(context, 16 + stroke % 2, 21, 2, 2, skin);
			rect(context, 18 + stroke % 2, 19, 1, 3, '#e8b030');
			rect(context, 18 + stroke % 2, 22, 1, 1, '#282828');
			return;
		}

		const rests = index > 12 && index < 16;
		rect(context, 16, 20 + (rests ? 0 : index % 2), 3, 2, skin);
	}
};

//calling down from her window, a hand on the sill and waving with the other
const calling = {
	frames: 4,
	fps: 9,
	hands: index => [[2.4, 22.4], [16.6 + [0, 1, 2, 1][index], 9 - index % 2 * 0.6]]
};

export const irenaCostume = {
	colors: { shirt: purple, shirtShade: plum, pants: '#40588c', shoes: '#6c2838', hair: auburn, skin, skinShade },
	style: { build: 'woman' },
	parts,
	poses: { typing, calling }
};
