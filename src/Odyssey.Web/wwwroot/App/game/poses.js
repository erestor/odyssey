import { ellipse, rect } from '../engine/paint.js';
import { briefcaseColor } from './briefcase.js';
import { paintFeathers } from './hats.js';
import { paintHeld } from './people.js';

//poses of the placeholder figure, held with g.pose or as the work of an actor: the arms, and whatever they hold, painted over a 16x48 figure,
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
	},
	//from the side, the back a hook and the neck stretched out
	stoop = (context, colors, talking) => {
		//the back, a hump between the hips and the shoulders, and the neck pushed forward
		context.shape([[4, 31.4], [4.4, 26], [1.4, 21], [2.4, 16.4], [7, 14], [12.6, 14.6], [13.6, 18], [11.6, 23], [10.8, 31.4], [7.5, 31.8]], colors.shirt);
		context.limb([[11.5, 17], [15, 15]], 3.4, colors.skinShade);

		//the head hangs in front of the chest
		context.shape([[14, 9], [18, 8], [21, 9.4], [21.2, 14], [20.6, 18], [17, 18.4], [14, 15]], colors.skin);
		context.shape([[12.4, 9], [14, 6.4], [18, 5.8], [21.4, 7.6], [20.6, 9.8], [17, 10], [16, 13], [15, 15.6], [12.8, 13]], colors.hair);
		rect(context, 19, 14, 1, 1, colors.eyes);
		rect(context, 21, 14, 1, 2, colors.skin);
		rect(context, 19, 16, 2, 1, talking ? colors.mouth : colors.skinShade);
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
		stoop(context, colors, talking);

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
		holdChin(context, colors);
		look(context, colors, 1, -1);
		if (talking)
			rect(context, 7, 10, 2, 1, colors.mouth);
	}
};

//the same for somebody who thinks hard: the eyes search the ceiling and shut tight, and a finger taps the cheek
export const ponders = {
	frames: 12,
	fps: 4,
	paint: (context, index, colors) => {
		holdChin(context, colors);
		if (index > 8)
			closeEyes(context, colors);
		else
			look(context, colors, [-1, 0, 1][Math.floor(index / 3)], -1);

		rect(context, 11, index % 2 ? 8 : 9, 1, 3, colors.skinShade);
	}
};

function holdChin(context, colors) {
	rect(context, 1, 14, 2, 8, colors.shirt);
	rect(context, 1, 21, 10, 2, colors.shirtShade);
	rect(context, 13, 14, 2, 7, colors.shirt);
	rect(context, 10, 14, 3, 8, colors.shirtShade);
	rect(context, 8, 11, 4, 3, colors.skin);
	rect(context, 8, 13, 4, 1, colors.skinShade);
}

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

//the botanist, bent over his wood with a magnifying glass that wanders along the rings; a leaf looks out of his pocket
export const lens = {
	side: true,
	body: true,
	frames: 8,
	fps: 2,
	paint: (context, index, colors) => {
		const x = 21 + [0, 0, 1, 2, 3, 3, 2, 1][index],
			y = 25 + [0, 0, 1, 1, 0, -1, -1, 0][index];

		stoop(context, colors);
		rect(context, 11, 14, 4, 5, colors.skinShade);
		rect(context, 6, 23, 2, 3, '#4c9440');
		rect(context, 5, 22, 2, 2, '#74b050');
		rect(context, 5, 26, 4, 3, colors.shirtShade);

		rect(context, 8, 19, 3, 6, colors.shirtShade);
		rect(context, 10, 24, x - 14, 2, colors.shirtShade);
		rect(context, x - 5, 24, 3, 3, colors.skin);
		ellipse(context, x + 1, y, 4, 4, '#202020');
		ellipse(context, x + 1, y, 3, 3, '#b8dce0');
		rect(context, x, y - 2, 1, 3, '#f0fcfc');
	}
};

//the engineer, beating a piece of hot iron into something nobody has ordered, and now and then looking at what it has become
export const hammer = {
	side: true,
	frames: 12,
	fps: 5,
	paint: (context, index, colors) => {
		const down = [1, 4, 7].includes(index),
			resting = index > 8;

		//the iron in the other hand
		rect(context, 9, 18, 7, 2, colors.shirt);
		rect(context, 15, 18, 3, 2, colors.skin);
		rect(context, 18, 18, 8, 1, '#5c6870');
		rect(context, 24, 18, 4, 1, '#f09040');

		if (down) {
			rect(context, 7, 14, 10, 3, colors.shirtShade);
			rect(context, 17, 14, 3, 3, colors.skin);
			rect(context, 20, 15, 5, 1, '#a05c34');
			rect(context, 23, 12, 4, 6, '#202020');
			rect(context, 24, 13, 2, 4, '#b4bcc0');
			rect(context, 22, 12, 1, 1, '#f8e080');
			rect(context, 29, 13, 1, 1, '#f8e080');
			rect(context, 30, 17, 1, 1, '#f0a040');
			rect(context, 28, 11, 1, 1, '#f0a040');
		}
		else if (resting) {
			rect(context, 7, 14, 3, 11, colors.shirtShade);
			rect(context, 7, 25, 3, 3, colors.skin);
			rect(context, 8, 28, 1, 6, '#a05c34');
			rect(context, 6, 33, 5, 3, '#202020');
			rect(context, 7, 34, 3, 1, '#b4bcc0');
		}
		else {
			rect(context, 7, 14, 7, 3, colors.shirtShade);
			rect(context, 12, 8, 3, 7, colors.shirtShade);
			rect(context, 13, 5, 3, 3, colors.skin);
			rect(context, 14, 0, 1, 5, '#e0a060');
			rect(context, 11, -3, 7, 4, '#202020');
			rect(context, 12, -2, 5, 2, '#b4bcc0');
		}
	}
};

//the professor, who writes a decision on the blackboard and then has doubts about it
export const chalk = {
	side: true,
	frames: 16,
	fps: 4,
	paint: (context, index, colors) => {
		if (index < 10) {
			const x = 21 + index % 5,
				y = 6 + index % 2;

			rect(context, 8, 14, 6, 3, colors.shirtShade);
			rect(context, 13, 10, 4, 5, colors.shirtShade);
			rect(context, 16, y + 1, x - 17, 3, colors.shirtShade);
			rect(context, x - 1, y, 3, 3, colors.skin);
			rect(context, x + 2, y, 2, 1, '#f4f4ec');
		}
		else {
			rect(context, 7, 15, 3, 7, colors.shirtShade);
			rect(context, 9, 19, 5, 3, colors.shirtShade);
			rect(context, 13, 13, 2, 7, colors.shirtShade);
			rect(context, 11, 11, 4, 3, colors.skin);
		}
	}
};

//Colonel Campbell, who searches the sea with a spyglass at his eye, one hand by the eye and the other under the far end
export const spyglass = {
	side: true,
	frames: 6,
	fps: 2,
	hands: index => [[18.4, 9 - raised[index]], [14, 9]],
	under: ({ fill, line }, index) => {
		const up = raised[index],
			tube = (from, to, half, color) => fill([from, to].flatMap((x, end) => [-half, half].map(side => [x, rowAt(x, up) + (end ? -side : side)])),
				color, false);

		tube(12.2, 15.4, 0.9, '#d8b858');
		tube(15.2, 19.4, 1.25, '#c09838');
		tube(19.2, 26, 1.7, '#6a3c20');
		tube(25.4, 27.6, 2, '#e0c468');
		line([[19.6, rowAt(19.6, up) - 1], [25.2, rowAt(25.2, up) - 1]], '#a06c44', 0.6);
	}
};

//how far the far end of the spyglass is raised in each frame, and the row its middle is at
const raised = [0, 0, 0.4, 0.8, 0.8, 0.4],
	rowAt = (x, up) => 6.6 - (x - 12) * (0.03 + up * 0.06);

//the fisherman, who holds a rod that lies in its fork, lifts it full of hope and scratches his head
export const fishing = {
	side: true,
	frames: 20,
	fps: 2,
	paint: (context, index, colors) => {
		const hope = index === 11 || index === 13 ? 1 : 0;
		rect(context, 8, 15, 4, 6, colors.shirtShade);
		rect(context, 11, 20 - hope, 6, 3, colors.shirtShade);
		rect(context, 17, 20 - hope, 3, 3, colors.skin);
		if (index > 15) {
			rect(context, 4, 12, 3, 4, colors.shirtShade);
			rect(context, 1, 6, 3, 7, colors.shirtShade);
			rect(context, 2 + index % 2, 2, 3, 4, colors.skin);
		}
	}
};

//the guard, who looks left and right, yawns, nearly nods off and is woken up by a mosquito
export const patrol = {
	frames: 32,
	fps: 2,
	paint: (context, index, colors) => {
		left(context, colors);
		if (index >= 12 && index < 17) {
			//a yawn behind his hand
			closeEyes(context, colors);
			rect(context, 6, 9, 4, 3, colors.mouth);
			rect(context, 13, 14, 2, 6, colors.shirt);
			rect(context, 10, 13, 4, 3, colors.shirtShade);
			rect(context, 9, 10, 3, 3, colors.skin);
			return;
		}

		if (index >= 29) {
			//too late
			rect(context, 13, 11, 3, 5, colors.shirt);
			rect(context, 11, 7, 4, 4, colors.skin);
			look(context, colors, 1, 0);
			return;
		}

		right(context, colors);
		if (index >= 17 && index < 23)
			closeEyes(context, colors);
		else if (index >= 23) {
			look(context, colors, index % 2 ? 1 : 0, -1);
			rect(context, 14 + [3, 1, 4, 2, 0, -1][index - 23], [2, 6, 4, 8, 5, 7][index - 23], 1, 1, '#f4f4e0');
		}
		else
			look(context, colors, index % 12 < 6 ? -1 : 1, 0);
	}
};

//the ground has just gone from under his feet: both arms up and flapping
export const falling = {
	frames: 2,
	fps: 9,
	paint: (context, index, colors) => {
		for (const [x, lean] of [[1, -1], [13, 1]]) {
			const out = index ? lean * 2 : 0;
			rect(context, x, 10, 2, 6, colors.shirt);
			rect(context, x + out, 4, 2, 6, colors.shirt);
			rect(context, x + out, 1, 2, 3, colors.skin);
		}
		rect(context, 5, 5, 2, 3, '#f4f0e4');
		rect(context, 9, 5, 2, 3, '#f4f0e4');
		rect(context, 6, 6, 1, 1, colors.eyes);
		rect(context, 9, 6, 1, 1, colors.eyes);
		rect(context, 7, 9, 2, 3, colors.mouth);
	}
};

//the briefcase held tight to the chest, and the same when a blow throws him back
export const hugging = {
	side: true,
	hands: [[14.6, 19.6], [13.4, 25]],
	under: brush => paintHeld(brush, [12.2, 15.6], 'E', { briefcase: briefcaseColor })
};

export const struck = { ...hugging, lean: -0.4 };

//a can of tear gas held out at arm's length, the other hand over his nose
export const sprays = {
	side: true,
	lean: -0.06,
	hands: [[20, 14.4], [13.4, 9.4]],
	paint: ({ dot }) => {
		dot(21.4, 12.6, 2.6, 6, '#d83830');
		dot(21.4, 14.6, 2.6, 1.8, '#f0d040');
		dot(21.8, 11.2, 1.8, 1.4, '#a8b0bc');
	}
};

//both hands in the pockets of somebody who stands in front of him
export const frisks = {
	side: true,
	frames: 4,
	fps: 5,
	lean: 0.2,
	hands: index => [[19, [22, 24, 26, 24][index]], [18, [25, 23, 21, 23][index]]]
};

//a box pulled off a high shelf, seen from behind
export const takesDown = {
	away: true,
	hands: [[4.4, 2.6], [11.6, 2.6]],
	paint: ({ dot }) => {
		dot(4.2, -3.4, 7.6, 5.4, '#c03030');
		dot(5.2, -2.4, 4, 1, '#e8e0d0');
	}
};

//a sleeve over the nose, and a cough now and then
export const chokes = {
	side: true,
	frames: 4,
	fps: 5,
	lean: index => [-0.1, -0.1, 0.12, 0.04][index],
	hands: [[13.6, 9], [17.6, 12]],
	paint: shutEye
};

//something small thrown high up: the arm back, and then after it
export const throwsBack = {
	side: true,
	lean: -0.2,
	hands: [[-1, 6], [16, 12]]
};

export const throwsUp = {
	side: true,
	lean: 0.12,
	hands: [[17.6, 5], [6, 26]]
};

export const waves = {
	frames: 2,
	fps: 4,
	hands: index => [null, [index ? 19 : 15.6, 3]]
};

//a fishing rod swung back and thrown out, and then something heavy on it; the river paints the rod
export const castsBack = {
	side: true,
	lean: -0.16,
	hands: [[7, 8], [10, 11]]
};

export const castsOut = {
	side: true,
	lean: 0.14,
	hands: [[19.6, 16], [16.4, 19]]
};

export const reels = {
	side: true,
	frames: 2,
	fps: 7,
	lean: index => -0.2 - index * 0.06,
	hands: [[17.4, 18], [14.6, 21]]
};

//what he has in both hands, he bites
export const bites = {
	side: true,
	frames: 2,
	fps: 8,
	lean: index => 0.24 + index * 0.08,
	hands: [[17.6, 9.4], [16.4, 12]]
};

//bursts from a submachine gun at the hip
export const shoots = {
	side: true,
	frames: 2,
	fps: 11,
	lean: index => -0.06 - index * 0.04,
	hands: [[19, 21], [13, 22.4]],
	paint: ({ dot, fill }, index) => {
		dot(9, 20, 13, 2.4, '#2a2c30');
		dot(15.4, 22, 2, 4.4, '#1c1e22');
		dot(21, 20.4, 4, 1.2, '#4a4e54');
		if (index === 0)
			fill([[24.6, 21], [27, 18.6], [27.6, 20], [31, 21], [27.6, 22], [27, 23.6]], '#f8e080', false);
	}
};

//both hands against somebody who stands in the way
export const shoves = {
	side: true,
	lean: 0.24,
	hands: [[20, 14.6], [19.4, 17.6]]
};

//out cold, with his eyes shut
export const stunned = {
	side: true,
	hands: [null, null],
	paint: shutEye
};

//from the side, over an open eye
function shutEye({ dot, line }, index, colors) {
	dot(9.6, 6.2, 2.4, 1.8, colors.skin);
	line([[9.8, 7.6], [11.6, 7.6]], colors.skinShade, 0.7);
}

//the dolphin mask, lifted to the face, worn, and worn at the telephone
export const dons = {
	side: true,
	lean: 0.1,
	hands: [[16.4, 14], [14.6, 15.4]],
	paint: ({ fill }) => paintDolphin(fill, 5, 5)
};

export const masked = {
	side: true,
	hands: [null, null],
	hat: context => paintDolphin((points, color) => context.shape(points, color))
};

export const phonesMasked = {
	side: true,
	hands: [[9.4, 8.6], [14.8, 11.6]],
	hat: masked.hat,
	paint: ({ line }) => {
		line([[8.6, 4.4], [9.4, 10.4]], '#18181e', 2);
		line([[9.4, 10.4], [12.4, 12]], '#18181e', 1.6);
	}
};

//from the side, moved from where it covers the face
function paintDolphin(shape, right = 0, down = 0) {
	const moved = points => points.map(([x, y]) => [x + right, y + down]);
	for (const [points, color] of [
		[[[6.4, 1.4], [5.4, -4], [10, -0.8]], '#4880c0'],
		[[[6, 3], [8, -0.6], [11.4, -1], [13.6, 2.4], [19.4, 5.6], [20, 7.2], [14.4, 9], [11, 11.6], [7.6, 11], [6, 7]], '#78b4e8'],
		[[[8.6, 9.6], [13.6, 7.6], [19.8, 7], [18.8, 8.6], [14, 10], [11, 12], [8.4, 11.6]], '#e8f4fc'],
		[[[10.4, 2.8], [12.8, 2.8], [12.8, 5.4], [10.4, 5.4]], '#f8fcff'],
		[[[11.6, 3.4], [12.8, 3.4], [12.8, 5.2], [11.6, 5.2]], '#0c0814']
	])
		shape(moved(points), color);
}

//both hands tear at the pillow, and what was in it, fanned out
export const rips = {
	side: true,
	frames: 2,
	fps: 9,
	lean: 0.4,
	hands: index => [[16 + index * 1.6, 22], [15 - index * 1.6, 24]]
};

export const fansNotes = {
	hands: [[5.4, 19.6], [10.8, 20.4]],
	paint: ({ fill, dot }) => {
		for (const [x, lean, color] of [[2.6, -3, '#6a9a78'], [5.4, -1, '#a8c8a0'], [8, 1, '#7aac88'], [10.6, 3, '#b8d4ac']]) {
			fill([[x, 20], [x + lean, 11.6], [x + lean + 3.4, 11.6], [x + 2.8, 20]], color, false);
			dot(x + lean * 0.6 + 1, 14, 1.4, 1.8, '#3a6a4a');
		}
	}
};

//flying a simulator with a joystick held in both hands, and leaning into the turns
export const pilots = {
	side: true,
	frames: 6,
	fps: 3,
	lean: index => [0, 0.08, 0.14, 0.06, -0.06, -0.12][index],
	hands: index => [[16 + [0, 0.6, 1, 0.4, -0.4, -0.8][index], 21.4], [15, 24.6]],
	paint: ({ line, dot }, index) => {
		const tilt = [0, 0.8, 1.4, 0.6, -0.6, -1.2][index];
		dot(13, 24.4, 6.4, 2.4, '#2a2a30');
		line([[16, 24.4], [16 + tilt, 18.6]], '#4a4a54', 1.4);
		dot(15.4 + tilt, 17.6, 1.4, 1.4, '#e03020');
	}
};

//a blade or a file drawn back and forth over something in front of him
export const cuts = {
	side: true,
	frames: 4,
	fps: 9,
	lean: 0.08,
	hands: index => [[17 + [0, 1.4, 2.6, 1.4][index], 17], [16.4, 21]],
	paint: ({ line }, index) => {
		const x = 17 + [0, 1.4, 2.6, 1.4][index];
		line([[x - 1.4, 17.6], [x + 1.4, 17]], '#5a4a3a', 1.6);
		line([[x + 1.4, 17], [x + 8.4, 15.4]], '#d8dce8', 1.1);
	}
};

export const files = {
	side: true,
	frames: 4,
	fps: 7,
	lean: index => [0, 0.03, 0.06, 0.03][index],
	hands: index => [[10.6 + [0, 1.4, 2.8, 1.4][index], 16.4], [15.2, 10.6]],
	paint: ({ line }, index) => {
		const x = 10.6 + [0, 1.4, 2.8, 1.4][index];
		line([[x - 1.6, 16.8], [x + 1.2, 16.4]], '#a06828', 1.7);
		line([[x + 1.2, 16.4], [x + 8, 15.6]], '#a0a8b8', 1.2);
	}
};

//both arms thrown up, free at last
export const cheers = {
	frames: 2,
	fps: 4,
	hands: index => [[-0.4 - index, 5 - index * 2], [16.4 + index, 5 - index * 2]]
};

//a hand that takes something back, and the box it has got, held away from everybody
export const snatches = {
	side: true,
	lean: 0.26,
	hands: [[20.4, 21], [19, 24]]
};

export const clutches = {
	side: true,
	lean: -0.12,
	hands: [[15.2, 18.6], [14, 24]],
	under: brush => paintSequel(brush, 10.6, 15.6)
};

//down to something on the floor
export const stoops = {
	side: true,
	lean: 0.9,
	hands: [[16.4, 25], [14, 26.4]]
};

//a feather in the fingers, close to the eyes, and the fingers that have let go of it
export const readsFeather = {
	side: true,
	hands: [[16.4, 11.6], [12, 26]],
	paint: ({ line }) => {
		line([[16, 11.4], [18.8, 5.6]], '#c8e4f0', 2);
		line([[16, 11.4], [19, 5.2]], '#f8ffff', 0.6);
	}
};

export const letsGo = {
	side: true,
	frames: 2,
	fps: 4,
	hands: index => [[18, 11.4 - index], [12, 26]]
};

//somebody plays the violin nearby
export const coversEars = {
	frames: 2,
	fps: 5,
	hands: index => [[2.6 - index * 0.3, 6.4], [13.4 + index * 0.3, 6.4]],
	paint: shutEyes
};

//from the front, over open eyes
function shutEyes({ dot, line }, index, colors) {
	dot(5.2, 6, 5.6, 2.2, colors.skin);
	for (const x of [5.4, 8.6])
		line([[x, 7.4], [x + 2, 7.4]], colors.eyes, 0.7);
}

//Fuk mends a receiver with a screwdriver, and something jumps out of it now and then
export const repairs = {
	frames: 10,
	fps: 6,
	hands: index => [[3.4, 22], [12.6 + index % 2, 18 - index % 3 * 0.7]],
	under: ({ dot, line }) => {
		dot(2.6, 17, 11, 8, '#7a4a28');
		dot(2.6, 17, 11, 1, '#b07a48');
		dot(3.8, 19, 4, 4, '#e8d8a0');
		dot(9, 19, 3.4, 4, '#2a2018');
		line([[4, 17], [1, 9]], '#c8c8d0', 0.7);
	},
	paint: ({ dot, line }, index, colors) => {
		line([[12.4 + index % 2, 17.6 - index % 3 * 0.7], [10.4, 20.6]], '#d8dce8', 0.9);
		dot(6, 6.2, 1.2, 1.4, colors.skin);
		dot(9, 6.2, 1.2, 1.4, colors.skin);
		dot(6.2, 7.4, 1, 1, colors.eyes);
		dot(9.2, 7.4, 1, 1, colors.eyes);
		if (index === 3 || index === 4)
			dot(11 + (index - 3) * 3, 14 - (index - 3) * 2, 1.6, 1.6, '#e0b840');
		if (index > 6) {
			dot(9 + (index - 7) * 1.6, 17.6 - (index - 7) * 1.8, 0.9, 0.9, '#fff8c0');
			dot(9 - (index - 7) * 1.2, 17 - (index - 7) * 1.4, 0.9, 0.9, '#f8c040');
		}
	}
};

//his fingers all over the rubber keys, and his head goes with the beat
export const types = {
	side: true,
	frames: 4,
	fps: 9,
	lean: index => 0.12 + (index < 2 ? 0 : 0.05),
	hands: index => [[17.6 + index % 2, 25.4 - index % 2 * 1.6], [16.4 - index % 2, 24 + index % 2 * 1.6]]
};

//from behind, up to something on the wall
export const reachesUp = {
	away: true,
	hands: [null, [13, 3]]
};

//the violin under his chin, with his eyes shut for all the beauty of it
export const fiddles = {
	frames: 6,
	fps: 6,
	lean: index => [-0.04, -0.02, 0.02, 0.04, 0.02, -0.02][index],
	hands: index => [bowHand(index), [20.4, 14.6]],
	paint: (brush, index, colors) => {
		const { fill, line } = brush,
			[x, y] = bowHand(index);

		shutEyes(brush, index, colors);
		fill([[7.4, 13.4], [9.6, 11.2], [11.8, 12.4], [14, 11.4], [16, 13.6], [14.4, 16.2], [12, 15.4], [9.6, 16.6]], '#b8642a');
		line([[10, 13.8], [22.4, 13]], '#2a1a10', 1.1);
		line([[11, 13.5], [20, 12.9]], '#e8d8a0', 0.4);
		line([[x, y], [x + 11.4, y - 11]], '#e8d0a0', 0.8);
	}
};

//the hand with the bow, down and up again
function bowHand(index) {
	const drawn = [0, 1, 2, 3, 2, 1][index];
	return [6.4 - drawn * 1.4, 17 + drawn * 1.4];
}

//Penguin with the box of a game that does not exist: he admires it, reaches for the computer with it behind him, and has it no more. Then the card:
//the stamp goes up and down on it, and he holds it out
export const flaunting = {
	admires: {
		side: true,
		hands: [[18.6, 20], [18, 23]],
		under: brush => paintSequel(brush, 16.4, 13.4)
	},
	reaches: {
		side: true,
		lean: 0.12,
		hands: [[20.6, 15.6], [1.4, 25]],
		under: brush => paintSequel(brush, -4, 21)
	},
	gropes: {
		side: true,
		frames: 2,
		fps: 4,
		lean: 0.12,
		hands: index => [[20.6, 14.6 + index], [20, 18.4 - index]]
	},
	inks: {
		side: true,
		hands: [[18, 9.4], [18.4, 22.4]],
		paint: brush => {
			paintCard(brush, 16.4, 20);
			paintStamp(brush, 18, 9.4);
		}
	},
	stamps: {
		side: true,
		lean: 0.06,
		hands: [[19, 16], [18.4, 22.4]],
		paint: brush => {
			paintCard(brush, 16.4, 20);
			paintStamp(brush, 19, 16);
		}
	},
	offers: {
		side: true,
		hands: [[20.6, 15], [12, 26]],
		paint: brush => paintCard(brush, 19.6, 12, true)
	}
};

function paintCard({ fill, dot }, x, y, stamped = false) {
	fill([[x, y], [x + 7, y - 0.6], [x + 7, y + 3.4], [x, y + 4]], '#f8f0d8', false);
	if (stamped)
		dot(x + 2.6, y + 0.6, 2, 2.6, '#1a1c26');
}

function paintStamp({ dot }, x, y) {
	dot(x - 0.8, y - 1.6, 1.8, 3.4, '#8a4a20');
	dot(x - 1.8, y + 1.6, 3.8, 1.8, '#2a2a30');
}

function paintSequel({ dot }, x, y) {
	dot(x, y, 7, 9, '#20386c');
	dot(x + 0.8, y + 0.8, 5.4, 1.6, '#f0c040');
	dot(x + 0.8, y + 3.2, 5.4, 3.4, '#6aa8e0');
	dot(x + 1.8, y + 4.4, 3.4, 1, '#d8dce8');
	dot(x + 0.8, y + 7.4, 3, 0.9, '#c83028');
}

//Andrew does not turn round for it
export const tosses = {
	away: true,
	hands: [null, [18, 3]]
};

//Peter Lee signs a cheque: the pen goes up like a blade and comes down in one stroke, and he holds out what is left of the cheque.
//Then he sits less and less upright, and ends with his head on the bar, one arm still up in the crane stance
export const signing = {
	lifts: {
		side: true,
		hands: [[17.4, 14], [11.4, 25]],
		paint: brush => paintDrink(brush, 17.4, 14, 0, true)
	},
	drains: {
		side: true,
		frames: 2,
		fps: 5,
		lean: index => -0.22 - index * 0.05,
		hands: [[14.6, 8.4], [11.4, 25]],
		paint: (brush, index, colors) => {
			shutEye(brush, index, colors);
			paintDrink(brush, 14.6, 7.4, 1.9, index === 0);
		}
	},
	slams: {
		side: true,
		lean: 0.12,
		hands: [[19, 22], [11.4, 25]],
		paint: brush => paintDrink(brush, 19, 22, 0, false)
	},
	raisesPen: {
		side: true,
		lean: -0.14,
		hands: [[10.4, 2.8], [17, 21]],
		paint: brush => {
			paintCheque(brush, 17.4, 18.4);
			brush.line([[10.6, 1.4], [13.4, -3.4]], '#c8d0e0', 0.9);
		}
	},
	signs: {
		side: true,
		lean: 0.2,
		hands: [[20.6, 22.6], [15.6, 21.4]],
		paint: brush => {
			brush.line([[10, -3], [16, 0.4], [20.4, 7], [22.2, 14], [21.8, 21]], '#f8f8ff', 1.1);
			paintCheque(brush, 16.4, 20);
			brush.line([[20.8, 22.4], [18.4, 19]], '#c8d0e0', 0.9);
		}
	},
	presents: {
		side: true,
		hands: [[20, 14.6], [11.4, 25]],
		paint: brush => paintCheque(brush, 20, 11.6)
	},
	sways: {
		side: true,
		frames: 2,
		fps: 3,
		lean: index => -0.2 - index * 0.08,
		hands: [[13, 26], [12, 27]],
		paint: shutEye
	},
	nods: {
		side: true,
		lean: 0.42,
		hands: [[13, 24], [12, 26]],
		paint: shutEye
	},
	sleeps: {
		side: true,
		frames: 2,
		fps: 0.8,
		lean: index => 0.66 - index * 0.03,
		hands: [[18, 6], [-3, 10]],
		paint: shutEye
	}
};

//a glass in the hand at x, y, turned so far towards his mouth
function paintDrink({ fill }, x, y, turn, full) {
	const at = (across, up) => [x + across * Math.cos(turn) - up * Math.sin(turn), y - across * Math.sin(turn) - up * Math.cos(turn)];
	fill([at(-1.8, 5), at(1.8, 5), at(1.4, -1.6), at(-1.4, -1.6)], '#d8ecf0a0', false);
	if (full)
		fill([at(-1.6, 3.4), at(1.6, 3.4), at(1.4, -1.4), at(-1.4, -1.4)], '#e0a030', false);
}

function paintCheque({ fill, line }, x, y) {
	fill([[x, y], [x + 7, y - 0.8], [x + 7.2, y + 3], [x + 0.2, y + 3.8]], '#f0f0dc', false);
	line([[x + 1.4, y + 2.4], [x + 5.8, y + 1.4]], '#3050a0', 0.7);
}

//Cpt. Vlada at the tasting, a pizza box in one hand: a slice stands at attention before it goes, and the can after it
export const tasting = {
	presents: {
		side: true,
		lean: -0.04,
		hands: [[17.6, 13], [15, 23]],
		paint: brush => {
			paintPizzaBox(brush);
			paintSlice(brush, 17.6, 11.4, 1);
		}
	},
	bites: {
		side: true,
		frames: 2,
		fps: 4,
		lean: index => 0.02 + index * 0.05,
		hands: [[15.4, 10.6], [15, 23]],
		paint: (brush, index) => {
			paintPizzaBox(brush);
			paintSlice(brush, 15, 10, 0.7 - index * 0.2);
		}
	},
	chews: {
		side: true,
		frames: 2,
		fps: 4,
		hands: [[14, 25], [15, 23]],
		paint: (brush, index) => {
			paintPizzaBox(brush);
			brush.dot(11, 9 + index * 0.8, 2, 0.8, '#7a4a38');
		}
	},
	drinks: {
		side: true,
		lean: -0.18,
		hands: [[15.8, 8], [9, 28]],
		paint: ({ fill }) => fill([[12.4, 7], [16.6, 3.4], [18.8, 6], [14.4, 9.4]], '#d02020', false)
	},
	pauses: {
		side: true,
		hands: [[16.8, 16], [9, 28]],
		paint: ({ dot }) => {
			dot(15.8, 10.6, 3.2, 5, '#d02020');
			dot(15.8, 10.2, 3.2, 0.8, '#d8d8e0');
		}
	}
};

function paintPizzaBox({ fill }) {
	fill([[10, 23.4], [23, 22.4], [23, 24.4], [10, 25.4]], '#e8dcc0', false);
	fill([[10, 23], [23, 22], [23, 22.8], [10, 23.8]], '#c03020', false);
}

function paintSlice({ fill, dot }, x, y, size) {
	fill([[x - 2.6 * size, y], [x + 2.6 * size, y], [x, y - 8 * size]], '#f0c040', false);
	fill([[x - 2.8 * size, y - 0.4], [x + 2.8 * size, y - 0.4], [x + 2.8 * size, y + 1], [x - 2.8 * size, y + 1]], '#a86a30', false);
	dot(x - 0.8, y - 3 * size, 1.4, 1.4, '#c02020');
}

//the nerd by the ice box: off his balance with his arms in the air, and stuck in the box, holding on to its edges and shivering
export const topples = {
	side: true,
	lean: -0.42,
	hands: [[17.4, 7], [16, 4.4]]
};

export const stuck = {
	frames: 2,
	fps: 9,
	hands: index => [[-1.6 + index * 0.5, 29.6], [17.2 + index * 0.5, 29.6]]
};

//both wrists held out next to each other for the handcuffs
export const surrenders = {
	side: true,
	lean: 0.08,
	hands: [[20.4, 13.4], [20.8, 16]]
};

//Haquel gets up through the leaves with his arms out of them first, and then brushes them off his shirt, now with one hand and now the other
export const climbs = { hands: [[0.4, 11], [15.6, 11]] };

export const brushes = {
	frames: 8,
	fps: 8,
	hands: index => {
		const down = 17 + index % 4 * 2.6;
		return index < 4 ? [[9.6, down], [16, 27]] : [[0, 27], [6.4, down]];
	},
	paint: ({ dot }, index) => {
		for (const [leaf, color] of ['#c88830', '#b0642a', '#d8a840', '#8a4a20'].entries())
			dot(1 + leaf * 4.6 + (index + leaf) % 2, 20 + (index * 4 + leaf * 9) % 32, 1.8, 1.3, color);
	}
};

//coming round, a hand on his head
export const dazed = {
	side: true,
	lean: 0.3,
	hands: [[10.6, 3.6], [15, 26]]
};

//the bullet launcher on the shoulder, and the moment it kicks
export const aiming = {
	side: true,
	paint: (context, index, colors) => paintLauncher(context, colors, 0)
};

export const launching = {
	side: true,
	paint: (context, index, colors) => paintLauncher(context, colors, 3)
};

//its tube points up over the cheek and forward, and slides back by the kick
function paintLauncher(context, colors, kick) {
	for (let step = 0; step < 27; step++) {
		const x = step - 2 - kick,
			y = 12 - Math.floor(step * 0.36) + (kick ? 1 : 0);

		rect(context, x, y, 1, 4, '#38422c');
		rect(context, x, y, 1, 3, '#6a7a5a');
		rect(context, x, y, 1, 1, '#9aac80');
	}
	rect(context, 23 - kick, 2 + (kick ? 1 : 0), 2, 5, '#38422c');

	//the bayonet under the muzzle, the grip and both hands
	rect(context, 23 - kick, 7, 5, 1, '#c8c8d0');
	rect(context, 12 - kick, 12, 2, 4, '#5a4a3a');
	rect(context, 7, 15, 4, 4, colors.shirtShade);
	rect(context, 10 - kick, 13, 3, 3, colors.skin);
	rect(context, 10, 16, 6, 3, colors.shirt);
	rect(context, 15 - kick, 11, 3, 6, colors.shirt);
	rect(context, 16 - kick, 9, 3, 3, colors.skin);
}

//Shadow in front of his door: he smooths the feathers on his shoulder, polishes one of them with a cloth, and looks at anything but Marinel
export const preening = {
	frames: 30,
	fps: 3,
	paint: (context, index, colors) => {
		rect(context, 1, 16, 2, 10, colors.shirt);
		rect(context, 1, 26, 2, 3, colors.skin);
		if (index < 10) {
			//an arm across the chest, and the hand goes down the shoulder
			rect(context, 11, 19, 4, 3, colors.shirtShade);
			rect(context, 5, 18, 7, 3, colors.shirtShade);
			rect(context, 2, 13 + index % 5, 4, 3, colors.skin);
			look(context, colors, -1, 1);
		}
		else if (index < 20) {
			const round = [[0, 0], [1, 1], [0, 2], [-1, 1]][index % 4];
			rect(context, 13, 16, 2, 6, colors.shirt);
			rect(context, 9, 21, 5, 3, colors.shirtShade);
			rect(context, 6 + round[0], 19 + round[1], 5, 4, '#f4f0e0');
			rect(context, 8 + round[0], 20 + round[1], 3, 3, colors.skin);
			if (index % 4 === 2)
				rect(context, 5, 17, 1, 1, '#ffffff');
			look(context, colors, 0, 1);
		}
		else {
			rect(context, 13, 16, 2, 10, colors.shirt);
			rect(context, 13, 26, 2, 3, colors.skin);
			if (index < 28)
				look(context, colors, index < 24 ? -1 : 1, -1);
			else
				closeEyes(context, colors);
		}
	}
};

//the Pirate on his chair, caught and not sorry: arms crossed, half a smile, and now and then a look at his screens
export const smug = {
	frames: 16,
	fps: 2,
	paint: (context, index, colors, talking) => {
		//the hood of the cardigan, down at last, and a T-shirt under it
		rect(context, 2, 12, 3, 3, colors.shirtShade);
		rect(context, 11, 12, 3, 3, colors.shirtShade);
		rect(context, 6, 13, 4, 18, '#d8d8d0');
		rect(context, 7, 23, 2, 4, '#c02020');

		rect(context, 1, 14, 2, 6, colors.shirt);
		rect(context, 13, 14, 2, 6, colors.shirt);
		rect(context, 1, 19, 14, 3, colors.shirtShade);
		rect(context, 2, 18, 11, 2, colors.shirt);
		rect(context, 11, 17, 3, 2, colors.skin);
		rect(context, 2, 20, 3, 2, colors.skin);
		if (!talking) {
			rect(context, 7, 10, 3, 1, colors.mouth);
			rect(context, 10, 9, 1, 1, colors.mouth);
		}

		look(context, colors, index > 10 ? 1 : 0, 0);
	}
};

//an officer searches a shelf or a bed with both hands and throws what he finds over his shoulder
export const searches = {
	away: true,
	frames: 6,
	fps: 6,
	lean: index => [0, 0.06, 0, -0.06, 0, 0][index],
	hands: index => [[[3, 12], [13, 18]], [[2, 17], [12, 11]], [[4, 14], [15, 16]], [[3, 11], [13, 17]], [[4, 18], [20, 4]], [[4, 15], [18, 8]]][index],
	paint: ({ dot }, index) => {
		if (index === 4)
			dot(20, 0, 3, 3, '#202020');
	}
};

//an officer counts disks: one out of the pile in his hand, held up, and down into the box beside him
export const counting = {
	frames: 8,
	fps: 4,
	paint: (context, index, colors) => {
		rect(context, 1, 14, 2, 8, colors.shirt);
		rect(context, 1, 21, 5, 2, colors.shirt);
		rect(context, 4, 22, 3, 2, colors.skin);
		for (let disk = 0; disk < 4; disk++)
			rect(context, 4, 18 + disk, 5, 1, disk % 2 ? '#2a2a70' : '#202020');

		if (index < 3) {
			rect(context, 13, 14, 2, 8, colors.shirt);
			rect(context, 10, 20, 4, 2, colors.shirt);
			rect(context, 9, 19, 2, 3, colors.skin);
		}
		else {
			rect(context, 13, 14, 4, 2, colors.shirt);
			rect(context, 16, 15, 2, 6, colors.shirt);
			rect(context, 16, 21, 2, 2, colors.skin);
		}

		if (index === 3 || index === 4)
			rect(context, 15, 23, 5, 5, '#2a2a70');
		else if (index === 5 || index === 6)
			rect(context, 15, index === 5 ? 30 : 38, 5, 5, '#2a2a70');

		if (index % 4 > 1)
			rect(context, 7, 10, 2, 1, colors.mouth);

		look(context, colors, index < 3 ? 0 : 1, 1);
	}
};

//another one from the side, leafing through a card file on a desk and stopping to read one of the cards
export const leafing = {
	side: true,
	frames: 16,
	fps: 3,
	paint: (context, index, colors) => {
		const reads = index > 9,
			turn = index % 3;

		rect(context, 8, 15, 3, 6, colors.shirtShade);
		rect(context, 9, 20, 8, 3, colors.shirt);
		rect(context, 9, 22, 8, 1, '#00000040');
		rect(context, 17, 20, 3, 2, colors.skin);
		if (reads) {
			rect(context, 18, 12, 1, 8, '#f8f4e4');
			rect(context, 17, 18, 2, 3, colors.skin);
		}
		else
			rect(context, 18 + turn, 17 - turn % 2, 1, 4, '#f8f4e4');
	}
};

//the old lady at her door pours tea into a cup, though nobody has said yes yet, and holds it out
export const pouring = {
	frames: 24,
	fps: 4,
	paint: (context, index, colors) => {
		const pours = index < 14,
			tilt = pours && index > 2 ? 1 : 0,
			cupX = pours ? 1 : -4,
			potX = 10,
			potY = pours ? 15 - tilt : 21;

		//the hand with the cup on its saucer
		rect(context, 1, 15, 2, 8, colors.shirt);
		rect(context, Math.min(1, cupX + 2), 23, 5, 3, colors.shirtShade);
		rect(context, cupX - 1, 25, 7, 1, '#d8dce4');
		rect(context, cupX, 22, 5, 3, '#f8f8f4');
		rect(context, cupX, 23, 5, 1, '#d070a0');
		rect(context, cupX + 2, 26, 2, 2, colors.skin);

		//the other one with the pot
		rect(context, 13, 15, 2, 6, colors.shirt);
		rect(context, 14, potY, 3, 3, colors.skin);
		rect(context, potX - 1, potY - 1, 6, 6, '#3c74b8');
		rect(context, potX, potY - 2, 4, 1, '#3c74b8');
		rect(context, potX + 1, potY - 3, 2, 1, '#f0d060');
		rect(context, potX, potY + 1, 3, 2, '#f8f8f4');
		rect(context, potX - 3, potY + 1 + tilt, 2, 1, '#3c74b8');
		rect(context, potX - 4, potY + tilt * 2, 1, 1, '#3c74b8');
		if (tilt) {
			rect(context, potX - 5, potY + 2, 1, 22 - potY - 2, '#a86028');
			rect(context, cupX + 1, 20 - index % 3, 1, 1, '#ffffff90');
		}
		else if (!pours) {
			rect(context, cupX + 1, 20 - index % 4, 1, 1, '#ffffffa0');
			rect(context, cupX + 3, 19 - (index + 2) % 4, 1, 1, '#ffffffa0');
		}

		look(context, colors, pours ? -1 : 0, pours ? 1 : 0);
	}
};

//Shadow back from the rain: his crest hangs in his face, and he wrings the water out of his feathers
export const wringing = {
	hat: null,
	frames: 12,
	fps: 5,
	paint: (context, index, colors) => {
		const twist = index < 8 ? index % 4 : 0,
			grip = twist > 1 ? 1 : 0;

		paintFeathers(context, 'S');
		rect(context, 3, 13, 10, 18, '#1c304860');
		for (const [x, high] of [[3, 7], [5, 4], [8, 3], [11, 6], [12, 8]])
			rect(context, x, 1, 1, high, '#a0b8c4');

		//the feathers on his shoulders hang down, dripping
		for (const x of [1, 14]) {
			rect(context, x - 1, 14, 3, 5, '#5c8498');
			rect(context, x, 15, 1, 6, '#c8e4f0');
		}

		rect(context, 1, 18, 3, 5, colors.shirtShade);
		rect(context, 12, 18, 3, 5, colors.shirtShade);
		rect(context, 4 + grip, 21 + grip, 3, 3, colors.skin);
		rect(context, 9 - grip, 22 - grip, 3, 3, colors.skin);
		rect(context, 7, 22, 2, 2, '#c8e4f0');
		for (const [x, start] of [[7, 0], [1, 4], [14, 8], [8, 6]])
			rect(context, x, 25 + (index + start) % 12 * 2, 1, 2, '#b0d0f0');

		look(context, colors, 0, index < 8 ? 1 : 0);
	}
};

//Shadow after the format: plucked down to his vest, he looks at a feather that is left, sticks it back, and it falls off
export const plucked = {
	hat: null,
	frames: 20,
	fps: 3,
	paint: (context, index, colors) => {
		context.shape([[3.4, 13], [2.6, 16], [3.2, 20], [3.6, 26], [3, 31.4], [13, 31.4], [12.4, 26], [12.8, 20], [13.4, 16], [12.6, 13]], '#e4dcc8');
		rect(context, 3, 13, 2, 3, colors.skin);
		rect(context, 11, 13, 2, 3, colors.skin);
		rect(context, 6, 13, 4, 2, colors.skin);
		rect(context, 3, 30, 10, 1, '#b8b09c');
		for (const [x, y] of [[4, 18], [10, 21], [6, 26], [11, 28], [3, 23]]) {
			rect(context, x, y, 2, 3, '#88b8c8');
			rect(context, x, y + 2, 2, 1, '#385464');
		}

		//one is left of the crest
		rect(context, 8, -3, 1, 3, '#c8e4f0');
		rect(context, 9, -4, 2, 1, '#c8e4f0');
		rect(context, 1, 14, 2, 12, colors.skin);
		rect(context, 1, 26, 2, 3, colors.skin);
		const back = index >= 8 && index < 13,
			falling = index >= 13 ? index - 13 : -1;

		if (back) {
			rect(context, 13, 14, 2, 5, colors.skin);
			rect(context, 11, 12, 3, 3, colors.skin);
			rect(context, 11, 9, 2, 4, '#c8e4f0');
		}
		else if (falling >= 0) {
			rect(context, 13, 14, 2, 12, colors.skin);
			rect(context, 13, 26, 2, 3, colors.skin);
			rect(context, 15 + falling % 2, 13 + falling * 5, 2, 3, '#c8e4f0');
		}
		else {
			rect(context, 13, 14, 2, 8, colors.skin);
			rect(context, 9, 20, 5, 2, colors.skin);
			rect(context, 8, 16, 2, 5, '#c8e4f0');
		}

		if (index > 17)
			closeEyes(context, colors);
		else
			look(context, colors, back || falling >= 0 ? 1 : 0, back ? 0 : 1);
	}
};

//the shop assistant sticks prices on tins: each one she takes from her right, labels and puts down on her left. Every third one she
//stops, and looks over her glasses at whoever is in the shop
export const labelling = {
	frames: 24,
	fps: 3,
	paint: (context, index, colors) => {
		const watching = index >= 18,
			step = watching ? 2 : index % 6,
			tin = [-4, 0, 6, 6, 12, 17][step],
			pressed = step === 3;

		rect(context, 1, 14, 2, 7, colors.shirt);
		rect(context, 13, 14, 2, 7, colors.shirt);
		rect(context, Math.min(1, tin), 20, 4, 3, colors.shirtShade);
		rect(context, Math.min(tin + 1, 13), 21, 2, 2, colors.skin);
		rect(context, tin, 19, 5, 6, '#98a0a8');
		rect(context, tin, 20, 5, 4, '#f4f0e0');
		if (step >= 3)
			rect(context, tin + 2, 21, 2, 1, '#b83030');

		//the gun with the labels in her other hand
		const gunY = pressed ? 17 : 14;
		if (step < 4) {
			rect(context, 11, gunY + 1, 4, 3, colors.shirtShade);
			rect(context, 10, gunY, 3, 3, colors.skin);
			rect(context, 7, gunY, 4, 2, '#3c74b8');
			rect(context, 7, gunY + 2, 1, 1, '#f8f8f0');
		}
		else
			rect(context, 12, 20, 3, 3, colors.skin);

		if (watching)
			rect(context, 6, 4, 5, 1, colors.hair);
		else
			look(context, colors, step < 2 ? -1 : step > 3 ? 1 : 0, 1);
	}
};

//Dundy, whose hands are tied over his book: he reads a page down, and turning it takes him three tries
export const reading = {
	frames: 24,
	fps: 2,
	paint: (context, index, colors) => {
		const turning = index >= 18 ? [2, 0, 3, 0, 4, 6][index - 18] : 0;
		rect(context, 1, 14, 2, 10, colors.shirt);
		rect(context, 13, 14, 2, 10, colors.shirt);
		rect(context, 2, 23, 3, 2, colors.shirtShade);
		rect(context, 11, 23, 3, 2, colors.shirtShade);
		rect(context, 2, 23, 12, 8, '#8c3430');
		rect(context, 3, 22, 10, 8, '#f4ecd0');
		rect(context, 8, 22, 1, 8, '#b8a884');
		for (const line of [24, 26, 28]) {
			rect(context, 4, line, 3, 1, '#a09880');
			rect(context, 10, line, 2, 1, '#a09880');
		}

		if (turning)
			rect(context, 13 - turning * 1.5, 22 - turning, 2, 8, '#fffcec');
		rect(context, 5, 28, 2, 3, colors.skin);
		rect(context, 10, turning ? 26 : 28, 2, 3, colors.skin);
		look(context, colors, turning ? 1 : index % 6 < 3 ? -1 : 0, 1);
	}
};

//the clerk of the rental, in a T-shirt: he turns a cassette over in his hands, feeds it to the rewinder beside him, and waits with his
//arms crossed
export const rewinding = {
	frames: 24,
	fps: 3,
	paint: (context, index, colors) => {
		rect(context, 1, 14, 2, 5, colors.shirt);
		rect(context, 13, 14, 2, 5, colors.shirt);
		if (index < 8) {
			rect(context, 1, 19, 2, 4, colors.skin);
			rect(context, 13, 19, 2, 4, colors.skin);
			rect(context, 3, 21, 10, 2, colors.skin);
			rect(context, 5, 19, 6, 4, '#70747c');
			rect(context, 6, index % 4 < 2 ? 20 : 21, 4, 1, '#f4f0e0');
			look(context, colors, 0, 1);
		}
		else if (index < 14) {
			rect(context, 13, 19, 2, 10, colors.skin);
			rect(context, -7, 19, 10, 2, colors.skin);
			rect(context, -11, 18, 6, 4, '#70747c');
			look(context, colors, -1, 0);
		}
		else {
			rect(context, 1, 19, 2, 3, colors.skin);
			rect(context, 13, 19, 2, 3, colors.skin);
			rect(context, 2, 20, 12, 3, colors.skin);
			rect(context, 2, 22, 12, 1, colors.skinShade);
		}
	}
};

//a policeman from the side: the radio comes up to his mouth, and goes back down to his chest
export const radio = {
	side: true,
	frames: 8,
	fps: 2,
	paint: (context, index, colors) => {
		const up = index < 5 ? 0 : 6;
		rect(context, 6, 14, 3, 6, colors.shirtShade);
		rect(context, 8, 13 + up, 3, 2, colors.shirtShade);
		rect(context, 10, 12 + up, 1, 2, colors.skin);
		rect(context, 11, 11 + up, 2, 4, '#101010');
		rect(context, 12, 8 + up, 1, 3, '#101010');
		if (!up && index % 2)
			rect(context, 11, 12, 1, 1, '#40e060');
	}
};

//the other policeman, an arm stretched out behind him to the post of the barrier, drumming his fingers on it
export const leaning = {
	side: true,
	frames: 8,
	fps: 3,
	paint: (context, index, colors) => {
		rect(context, 3, 14, 4, 3, colors.shirtShade);
		rect(context, 0, 16, 4, 3, colors.shirtShade);
		rect(context, -3, 18, 4, 3, colors.shirtShade);
		rect(context, -5, index === 2 || index === 4 ? 19 : 20, 2, 2, colors.skin);
	}
};

//the customs officer holds the telex from Prague in front of him and reads it again
export const printout = {
	side: true,
	frames: 6,
	fps: 1,
	paint: (context, index, colors) => {
		rect(context, 6, 14, 3, 6, colors.shirtShade);
		rect(context, 8, 19, 4, 2, colors.shirtShade);
		rect(context, 12, 14 + index % 2, 4, 8, '#f0f0e8');
		rect(context, 13, 16 + index % 2, 2, 1, '#70747c');
		rect(context, 13, 18 + index % 2, 2, 1, '#70747c');
		rect(context, 11, 19, 2, 2, colors.skin);
	}
};

//Fuk watches a film from the side, one arm across his chest, and makes notes in a pad without looking at it
export const noting = {
	side: true,
	frames: 12,
	fps: 4,
	paint: (context, index, colors) => {
		rect(context, 6, 14, 3, 6, colors.shirtShade);
		rect(context, 6, 19, 6, 2, colors.shirtShade);
		rect(context, 10, 20, 5, 6, '#f0f0e0');
		rect(context, 10, 20, 5, 1, '#70747c');
		rect(context, 11, 22, 3, 1, '#9a9aa0');
		rect(context, 9, 23, 2, 2, colors.skin);
		if (index < 8) {
			rect(context, 11 + index % 3, 23, 1, 2, colors.skin);
			rect(context, 11 + index % 3, 21, 1, 2, '#c03028');
		}
		else
			rect(context, 13, 17, 1, 4, '#c03028');
	}
};

//the salesman of Vision: he breathes on a boxed game, polishes it with a cloth and sets it straight on the counter beside him
export const polishing = {
	frames: 24,
	fps: 3,
	paint: (context, index, colors) => {
		const box = (x, y) => {
			rect(context, x, y, 6, 7, '#c03028');
			rect(context, x + 1, y + 1, 4, 3, '#f8e060');
		};

		if (index < 4) {
			rect(context, 1, 14, 2, 5, colors.shirt);
			rect(context, 2, 17, 3, 2, colors.shirt);
			rect(context, 13, 14, 2, 5, colors.shirt);
			rect(context, 11, 17, 3, 2, colors.shirt);
			box(5, 12);
			rect(context, 4, 16, 1, 2, colors.skin);
			rect(context, 11, 16, 1, 2, colors.skin);
			if (index % 2)
				rect(context, 7, 11, 2, 1, '#ffffffa0');
			look(context, colors, 0, 1);
		}
		else if (index < 16) {
			rect(context, 1, 14, 2, 7, colors.shirt);
			rect(context, 2, 20, 3, 2, colors.shirt);
			rect(context, 4, 20, 1, 2, colors.skin);
			box(5, 17);
			rect(context, 13, 14, 2, 5, colors.shirt);
			rect(context, 11, 18, 4, 2, colors.shirt);
			rect(context, 6 + [0, 1, 2, 1][index % 4], 19, 3, 2, '#f8f8f8');
			look(context, colors, 0, 1);
		}
		else {
			right(context, colors);
			rect(context, 1, 14, 2, 8, colors.shirt);
			rect(context, -3, 21, 5, 2, colors.shirt);
			rect(context, -5, 22, 2, 2, colors.skin);
			box(index < 20 && index % 2 ? -11 : -12, 24);
			look(context, colors, -1, 1);
		}
	}
};

//the pizza seller: he spins the dough on his fingers, and now and then slides a pizza into the oven beside him
export const baking = {
	frames: 40,
	fps: 6,
	paint: (context, index, colors) => {
		const flour = '#f0e8d8';
		if (index < 28) {
			const high = [0, 2, 4, 5, 4, 2, 0][index % 7],
				wide = index % 2 ? 6 : 10;

			rect(context, 1, 14, 2, 9, colors.shirt);
			rect(context, 2, 22, 3, 2, flour);
			rect(context, 13, 13, 5, 2, colors.shirt);
			rect(context, 17, 8, 2, 6, colors.shirt);
			rect(context, 17, 5, 2, 3, flour);
			rect(context, 18 - wide / 2, 3 - high, wide, 2, '#f0e0b0');
			rect(context, 18 - wide / 2, 4 - high, wide, 1, '#c8b480');
			return;
		}

		const reach = [0, 3, 6, 8, 8, 8, 6, 3, 0, 0, 0, 0][index - 28],
			loaded = index < 33;

		rect(context, 13, 14, 2, 10, colors.shirt);
		rect(context, 13, 24, 2, 2, flour);
		rect(context, -1 - reach / 2, 15, 4 + reach / 2, 2, colors.shirt);
		rect(context, -3 - reach / 2, 15, 2, 2, flour);
		rect(context, -8 - reach, 16, 12, 1, '#c8a468');
		rect(context, -15 - reach, 15, 8, 3, '#d8b478');
		if (loaded) {
			rect(context, -14 - reach, 14, 6, 1, '#e8b848');
			rect(context, -12 - reach, 14, 2, 1, '#c03028');
		}
	}
};
