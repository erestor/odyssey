import { blend, ellipse, fade, finish, glow, polygon, rect, seeded, speckle } from '../engine/paint.js';

const horizon = 128,
	sunX = 160,
	//the islands on either side, each lit along its ridge from the side of the sun
	islands = [
		{ outline: [0, 150, 40, 120, 70, 132, 110, 110, 140, 140, 0, 160], toSun: 1 },
		{ outline: [320, 140, 280, 104, 250, 126, 220, 118, 190, 146, 320, 156], toSun: -1 }
	];

export function paintTitle(context, width, height) {
	//the sky from the night above down to the sun going into the sea, the stars coming out, and the haze round the sun
	blend(context, 0, 0, width, horizon, ['#06031a', '#160a36', '#3a1450', '#7a2a58', '#c8504a', '#f89048'], 48);
	speckle(context, 0, 0, width, 60, '#c0c0ff', 60, 3);
	speckle(context, 0, 0, width, 36, '#ffffff', 14, 7);
	glow(context, sunX, horizon, 150, 80, '#ffb060', 0.9);
	ellipse(context, sunX, horizon, 30, 30, '#ffc060');
	ellipse(context, sunX, horizon, 27, 27, '#ffdc88');
	ellipse(context, sunX, horizon, 22, 22, '#fff0c0');

	//long thin clouds passing in front of the sun, dark against it, with their bellies lit
	for (const [x, y, length] of [[96, 104, 70], [150, 114, 90], [40, 92, 50], [214, 96, 60]]) {
		ellipse(context, x + length / 2, y + 1, length / 2, 1, '#f8a068');
		ellipse(context, x + length / 2 - 2, y, length / 2 - 2, 1, '#5a2048');
	}

	//a far range of hills in the haze on the horizon, on either side of the sun
	polygon(context, [0, 129, 0, 123, 30, 119, 60, 124, 96, 116, 126, 129], '#6a2c50');
	polygon(context, [196, 129, 228, 114, 262, 122, 296, 117, 320, 122, 320, 129], '#6a2c50');

	//the sea, with the sun mirrored in it in broken lines that shrink towards the shore
	blend(context, 0, horizon, width, height - horizon, ['#e07850', '#6a3460', '#1c1840', '#05050f'], 32);
	glow(context, sunX, horizon, 110, 30, '#ffb060', 0.7);
	const random = seeded(5);
	for (let y = horizon + 1; y < height - 8; y += 2) {
		const near = (y - horizon) / (height - horizon),
			wide = Math.round(56 * (1 - near) * (0.6 + random() * 0.4));

		rect(context, sunX - Math.round(wide / 2) + Math.round((random() - 0.5) * 6), y, wide, 1, fade('#ffe0a0', 0.9 * Math.sqrt(1 - near)));
	}

	//the islands, their ridges catching the last light
	for (const { outline, toSun } of islands) {
		polygon(context, outline.map((value, i) => i % 2 ? value - 1 : value + toSun), '#c85a58');
		polygon(context, outline, '#0a0612');
	}

	finish(context, width, height, { light: '#ffd8a0', shade: '#100a30', tone: 0.2, vignette: 0.45, colors: 192 });
}
