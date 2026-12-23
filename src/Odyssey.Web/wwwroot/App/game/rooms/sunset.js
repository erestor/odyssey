import { blend, ellipse, fade, finish, glow, polygon, ramp, rect, seeded } from '../../engine/paint.js';
import { lettering } from '../view.js';

const horizon = 120,
	sun = 160,
	flight = 14000,
	title = 5000; //when the title begins to appear

//the rows of the sea of clouds under the plane, from the horizon to the camera: the y of a row, how big its clouds are
//and their colours in the shade and in the light of the sun
const sea = [[124, 9, '#c06450', '#f0a060'], [129, 12, '#aa5450', '#e08a58'], [136, 16, '#904850', '#c87058'], [146, 22, '#763c50', '#aa5c58'],
	[159, 30, '#5c3050', '#8a4a58'], [176, 40, '#44244a', '#6a3a54'], [197, 52, '#2e1840', '#4c2a4c']];

//when the plane set out and when the scene was last painted; they only place what is painted, so they are not kept in the saved game
let departure = 0,
	painted = -Infinity;

//prologue: the plane flies into the sunset over the clouds and the title appears, then Marinel arrives at the safe house
export default {
	name: 'rooms.sunset',
	music: 'title',
	map: true, //a cutscene screen without Marinel
	background: paintBackground,
	objects: [
		{
			id: 'sky',
			x: 0,
			y: 0,
			width: 320,
			height: 200,
			draw: (context, time, g) => {
				//the plane sets out as soon as the scene is seen, while it still fades in
				if (time - painted > 500)
					departure = time;

				painted = time;
				paintLights(context, time);
				//it gathers speed, or it would be small before anybody has seen it
				paintPlane(context, time, Math.min(1, (time - departure) / flight) ** 1.7);
				paintTitle(context, g.translate('game.name').toUpperCase(), Math.min(1, Math.max(0, time - departure - title) / 1800));
			}
		}
	],
	onEnter: async g => {
		await g.cutscene(async () => {
			await g.wait(10500);
		});
		await g.goTo('house', 'arrival');
	}
};

function paintBackground(context, width, height) {
	//the sky from the night above down to the sun, and the haze round the sun
	blend(context, 0, 0, width, horizon + 8, ['#0a0526', '#1e0c40', '#4a1652', '#9a3652', '#e06a44', '#ffa050'], 48);
	glow(context, sun, horizon - 4, 150, 84, '#ffb060', 0.9, 14);

	//high wisps of cloud, dark against the sky with their bellies lit from below
	for (const [x, y, length] of [[20, 34, 60], [210, 26, 80], [96, 56, 50], [250, 62, 44]]) {
		ellipse(context, x + length / 2, y + 1, length / 2, 1, y > 40 ? '#d86a5c' : '#a8485c');
		ellipse(context, x + length / 2 - 2, y, length / 2 - 2, 1, '#3e1648');
	}

	//the sun
	ellipse(context, sun, horizon - 4, 29, 29, '#ffb858');
	ellipse(context, sun, horizon - 4, 26, 26, '#ffd480');
	ellipse(context, sun, horizon - 4, 21, 21, '#fff0c0');

	//the bands of cloud by the horizon, their lower edges glowing, more brightly the nearer they are to the sun, two of them across it
	for (const [x, y, half] of [[70, 98, 56], [262, 104, 50], [150, 108, 40], [176, 114, 30], [30, 112, 36], [296, 92, 30]]) {
		ellipse(context, x, y + 1, half, 3, Math.abs(x - sun) < 40 ? '#ffd890' : '#f89858');
		ellipse(context, x - 2, y, half - 3, 3, Math.abs(x - sun) < 40 ? '#8a3650' : '#6a2650');
	}

	//the sea of clouds seen from the plane: each cloud dark on the side turned to the camera, its top lit by the sun behind it
	//and rimmed with its light, which is brightest by the sun and far away; the sun glows on the far rows
	blend(context, 0, horizon, width, height - horizon, sea.map(([, , shade]) => shade), 32);
	for (const [y, size, shade, light] of sea) {
		const random = seeded(y),
			rim = ramp([light, '#ffe0a0'], 3)[1];

		for (let x = -size; x < width + size; x += size * 1.3) {
			const at = Math.round(x + random() * size * 0.6),
				tall = Math.round(size * (0.3 + random() * 0.2)),
				lit = at + Math.round((sun - at) * 0.08);

			ellipse(context, at, y - 1, size, tall, fade(rim, Math.max(0.1, 1 - Math.abs(at - sun) / 170) * (1.1 - (y - horizon) / 90)));
			ellipse(context, at, y, size, tall, shade);
			ellipse(context, lit, y - Math.round(tall * 0.45), Math.round(size * 0.7), Math.round(tall * 0.5), ramp([shade, light], 3)[1]);
			ellipse(context, lit, y - Math.round(tall * 0.6), Math.round(size * 0.5), Math.round(tall * 0.3), light);
		}
	}

	glow(context, sun, horizon + 2, 130, 22, '#ffb060', 0.6, 12);
	finish(context, width, height, { light: '#ffd8a0', shade: '#100a30', tone: 0.2, vignette: 0.45, colors: 192 });
}

//the first stars high in the sky, and the light of the sun lying across the clouds
function paintLights(context, time) {
	const random = seeded(3);
	for (let star = 0; star < 26; star++) {
		const x = Math.floor(random() * 320),
			y = Math.floor(random() * 44);

		if (Math.floor(time / 400 + star * 1.7) % 5)
			rect(context, x, y, 1, 1, star % 4 ? '#b8a8d8' : '#f0f0ff');
	}

	//broken glints, wider and fewer towards the camera
	const glint = seeded(Math.floor(time / 300));
	for (let i = 0; i < 26; i++) {
		const y = horizon + 2 + i * 3,
			reach = 3 + i * 1.2,
			color = fade('#ffd890', 0.55 - i * 0.015);

		for (let dash = 0; dash < 2; dash++)
			rect(context, Math.round(sun + (glint() * 2 - 1) * reach), y + dash, 2 + Math.floor(glint() * (2 + i / 3)), 1, color);
	}
}

//the jumbo seen from behind, flying away to the sun and growing small: the part is how much of its way it has made (0-1)
function paintPlane(context, time, part) {
	const size = 1.6 / (1 + 18 * part),
		x = 166 + 70 * size / 1.6,
		y = 110 - 70 * size / 1.6,
		at = (across, up) => [x + across * size, y - up * size];

	//the trails of the four engines, hanging in the air behind it
	for (const engine of [-22, -12, 12, 22]) {
		polygon(context, [...at(engine - 1, -3), ...at(engine + 1, -3), 236 + engine * 1.6 + 2, 40 + 5, 236 + engine * 1.6 - 2, 40 + 5],
			'#f0b89073');
	}

	//the swept wings, the body with its hump, the tail, and the engines
	polygon(context, [...at(-4, 0), ...at(-36, 3), ...at(-36, 4.5), ...at(-4, 4)], '#101018');
	polygon(context, [...at(4, 0), ...at(36, 3), ...at(36, 4.5), ...at(4, 4)], '#101018');
	ellipse(context, Math.round(x), Math.round(y - 2 * size), Math.max(1, Math.round(5 * size)), Math.max(1, Math.round(5.5 * size)), '#101018');
	ellipse(context, Math.round(x), Math.round(y - 6 * size), Math.max(1, Math.round(3 * size)), Math.max(1, Math.round(3 * size)), '#101018');
	polygon(context, [...at(-1, 4), ...at(1, 4), ...at(1, 19), ...at(-1, 17)], '#101018');
	polygon(context, [...at(-13, 5), ...at(13, 5), ...at(13, 6.5), ...at(-13, 6.5)], '#101018');
	for (const engine of [-22, -12, 12, 22])
		ellipse(context, Math.round(x + engine * size), Math.round(y + 2.5 * size), Math.max(1, Math.round(2.4 * size)), Math.max(1, Math.round(2.4 * size)), '#101018');

	//its lights: red on the left wing, green on the right and a white one flashing on the tail
	if (size < 0.2)
		return;

	rect(context, Math.round(x - 36 * size), Math.round(y - 4 * size), 1, 1, '#ff4030');
	rect(context, Math.round(x + 36 * size), Math.round(y - 4 * size), 1, 1, '#40e060');
	if (Math.floor(time / 300) % 4 === 0)
		rect(context, Math.round(x), Math.round(y - 19 * size), 1, 1, '#ffffff');
}

//the title in large letters over the sun, fading in
function paintTitle(context, title, shown) {
	const x = 160 - Math.floor(title.length * 24 / 2) + 2;
	lettering(context, title, x + 2, 42, fade('#2a0c30', shown * 0.6), 0, 4);
	lettering(context, title, x, 40, fade('#fff0c0', shown), 0, 4);
}
