import { rect } from '../engine/paint.js';

//poses of Marinel's placeholder figure, held with g.pose: the arms, and whatever they hold, painted over a 16x48 figure,
//which has its head in the rows 0-11 and its shoulders in the row 13
const left = (context, colors) => {
		rect(context, 1, 14, 2, 12, colors.shirt);
		rect(context, 1, 26, 2, 3, colors.skin);
	},
	right = (context, colors) => {
		rect(context, 13, 14, 2, 12, colors.shirt);
		rect(context, 13, 26, 2, 3, colors.skin);
	},
	//the eyes of a figure that faces the camera, moved from where they look straight ahead
	look = (context, colors, dx, dy) => {
		rect(context, 6, 6, 1, 2, colors.skin);
		rect(context, 9, 6, 1, 2, colors.skin);
		rect(context, 6 + dx, 6 + dy, 1, 2, colors.eyes);
		rect(context, 9 + dx, 6 + dy, 1, 2, colors.eyes);
	},
	closeEyes = (context, colors, skin = colors.skin) => {
		rect(context, 5, 6, 6, 2, skin);
		rect(context, 5, 7, 2, 1, colors.eyes);
		rect(context, 9, 7, 2, 1, colors.eyes);
	};

//a hand in the trouser pocket
export const pocket = {
	paint: (context, index, colors) => {
		left(context, colors);
		rect(context, 13, 14, 2, 11, colors.shirt);
		rect(context, 12, 25, 2, 5, colors.shirtShade);
		rect(context, 11, 29, 2, 2, colors.skin);
	}
};

//from the side, the back a hook and the neck stretched out over a mobile phone, with a thumb going up and down
export const phone = {
	side: true,
	body: true,
	frames: 4,
	fps: 3,
	paint: (context, index, colors, talking) => {
		//the back, a hump between the hips and the shoulders, and the neck pushed forward
		rect(context, 5, 26, 6, 5, colors.shirt);
		rect(context, 3, 22, 8, 4, colors.shirt);
		rect(context, 2, 18, 10, 4, colors.shirt);
		rect(context, 3, 16, 10, 2, colors.shirt);
		rect(context, 5, 15, 8, 1, colors.shirt);
		rect(context, 12, 14, 3, 3, colors.skinShade);

		//the head hangs in front of the chest
		rect(context, 14, 9, 7, 9, colors.skin);
		rect(context, 13, 7, 8, 3, colors.hair);
		rect(context, 13, 10, 3, 5, colors.hair);
		rect(context, 19, 14, 1, 1, colors.eyes);
		rect(context, 21, 14, 1, 2, colors.skin);
		rect(context, 19, 16, 2, 1, talking ? colors.mouth : colors.skinShade);

		//the phone, edge on, with a thin line of its screen
		rect(context, 8, 19, 3, 7, colors.shirtShade);
		rect(context, 10, 25, 8, 2, colors.shirtShade);
		rect(context, 20, 19, 1, 7, '#101018');
		rect(context, 19, 20, 1, 5, '#a8d0ff');
		rect(context, 18, 24, 3, 3, colors.skin);
		rect(context, 18, [23, 22, 23, 22][index], 1, 2, colors.skin);
	}
};

//upright again, a hand on the back of the neck
export const neck = {
	paint: (context, index, colors) => {
		left(context, colors);
		rect(context, 13, 14, 3, 4, colors.shirt);
		rect(context, 15, 11, 2, 5, colors.shirtShade);
		rect(context, 10, 11, 5, 2, colors.skin);
		closeEyes(context, colors);
	}
};

//cheeks full of air in a face of the given color; at the end the eyes are shut tight
const breath = (color, shut = false) => ({
	paint: (context, index, colors) => {
		left(context, colors);
		right(context, colors);
		rect(context, 5, 3, 6, 9, color);
		rect(context, 4, 7, 8, 5, color);
		rect(context, 3, 8, 10, 3, color);
		rect(context, 7, 10, 2, 1, colors.mouth);
		if (shut)
			closeEyes(context, colors, color);
		else {
			rect(context, 6, 5, 1, 3, colors.eyes);
			rect(context, 9, 5, 1, 3, colors.eyes);
		}
	}
});

export const breathIn = breath('#e8b080');
export const breathRed = breath('#e87860');
export const breathPurple = breath('#b060a0');
export const breathBlue = breath('#6878c8', true);

//an arm stretched out and up, with a finger at the end of it
export const point = {
	paint: (context, index, colors) => {
		left(context, colors);
		rect(context, 13, 13, 4, 3, colors.shirt);
		rect(context, 16, 11, 4, 3, colors.shirt);
		rect(context, 20, 9, 3, 3, colors.skin);
		rect(context, 23, 8, 3, 1, colors.skin);
		rect(context, 6, 5, 1, 3, colors.eyes);
		rect(context, 9, 5, 1, 3, colors.eyes);
		rect(context, 7, 9, 2, 2, colors.mouth);
	}
};

//a rubber chicken with a pulley in the middle, held out by the neck; it dangles
export const chicken = {
	frames: 2,
	fps: 2,
	paint: (context, index, colors) => {
		const yellow = '#f0d040',
			orange = '#e88020';

		left(context, colors);
		rect(context, 13, 14, 5, 3, colors.shirt);
		look(context, colors, 1, 0);

		rect(context, 18, 10, 4, 4, yellow);
		rect(context, 18, 9, 3, 1, '#d02020');
		rect(context, 22, 11, 2, 1, orange);
		rect(context, 20, 11, 1, 1, colors.eyes);
		rect(context, 19, 14, 2, 4, yellow);
		rect(context, 17, 14, 4, 3, colors.skin);
		rect(context, 18 + index, 18, 5, 3, yellow);
		rect(context, 18 + index, 21, 5, 4, '#a0a0a8');
		rect(context, 20 + index, 22, 1, 2, '#303038');
		rect(context, 18 + index, 25, 5, 2, yellow);
		rect(context, 18 + index, 27, 1, 4, orange);
		rect(context, 22 + index, 27, 1, 4, orange);
	}
};

//a hand on the chin
export const think = {
	paint: (context, index, colors, talking) => {
		rect(context, 1, 14, 2, 8, colors.shirt);
		rect(context, 1, 21, 10, 2, colors.shirtShade);
		rect(context, 13, 14, 2, 7, colors.shirt);
		rect(context, 10, 14, 3, 8, colors.shirtShade);
		rect(context, 8, 11, 4, 3, colors.skin);
		rect(context, 8, 13, 4, 1, colors.skinShade);
		look(context, colors, 1, -1);
		if (talking)
			rect(context, 7, 10, 2, 1, colors.mouth);
	}
};

//a thumb at the ear and a little finger at the mouth: a telephone
export const call = {
	paint: (context, index, colors) => {
		left(context, colors);
		rect(context, 13, 14, 3, 5, colors.shirt);
		rect(context, 14, 11, 2, 7, colors.shirtShade);
		rect(context, 13, 7, 3, 4, colors.skin);
		rect(context, 12, 5, 1, 3, colors.skin);
		rect(context, 11, 10, 2, 1, colors.skinShade);
	}
};

//the whip itself has to be imagined: the arm far back, and then out in front
export const whipBack = {
	side: true,
	paint: (context, index, colors) => {
		rect(context, 4, 13, 5, 3, colors.shirtShade);
		rect(context, 0, 10, 5, 3, colors.shirtShade);
		rect(context, -1, 6, 3, 4, colors.skin);
	}
};

export const whipCrack = {
	side: true,
	paint: (context, index, colors) => {
		rect(context, 7, 14, 10, 3, colors.shirtShade);
		rect(context, 17, 14, 3, 3, colors.skin);
	}
};

//one hand holds the wrist of the other
export const wrist = {
	paint: (context, index, colors) => {
		rect(context, 1, 14, 2, 8, colors.shirt);
		rect(context, 2, 21, 5, 2, colors.shirtShade);
		rect(context, 13, 14, 2, 8, colors.shirt);
		rect(context, 10, 20, 4, 2, colors.shirtShade);
		rect(context, 6, 20, 4, 4, colors.skin);
		rect(context, 6, 24, 3, 3, colors.skin);
		rect(context, 7, 20, 1, 4, colors.skinShade);
		closeEyes(context, colors);
	}
};

//a Game Boy held low in both hands, upside down as seen by everybody but him
export const gameBoy = {
	frames: 4,
	fps: 5,
	paint: (context, index, colors) => {
		rect(context, 1, 14, 2, 9, colors.shirt);
		rect(context, 13, 14, 2, 9, colors.shirt);
		rect(context, 2, 22, 2, 2, colors.shirtShade);
		rect(context, 12, 22, 2, 2, colors.shirtShade);
		rect(context, 4, 18, 8, 11, '#c8c8c0');
		rect(context, 5, 24, 6, 4, '#788820');
		rect(context, 6 + index, 25, 1, 1, '#203010');
		rect(context, 8, 26, 2, 1, '#203010');
		rect(context, 5, 20, 1, 1, '#a02050');
		rect(context, 8, 20, 3, 1, '#303038');
		rect(context, 9, 19, 1, 3, '#303038');
		rect(context, 3, 21 + index % 2, 2, 3, colors.skin);
		rect(context, 11, 22 - index % 2, 2, 3, colors.skin);
		look(context, colors, 0, 2);
	}
};
