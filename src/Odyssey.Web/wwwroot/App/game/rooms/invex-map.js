import { dither, polygon, rect } from '../../engine/paint.js';

//the map of Invex: pavilions Sigma, A and B. Entrance is free for "the press".
export default {
	name: 'Invex',
	music: 'invex',
	map: true,
	background: paintBackground,
	onEnter: async (g, { firstVisit }) => {
		if (firstVisit)
			await g.say('"Press," I tell the girl at the gate. She waves me through. Macrospore is press now.');
	},
	objects: [
		pavilion('sigma', 'Pavilion Sigma', 60, 60, 'The Score magazine stand and an exhibition on the history of computers.',
			{ room: 'invexScore', entry: 'map' }),
		pavilion('a', 'Pavilion A', 200, 50, 'Virtual reality and Silicon Graphics.', { room: 'invexVr', entry: 'map' }),
		pavilion('b', 'Pavilion B', 140, 120, 'ESCOM, with a prize draw.', { room: 'invexEscom', entry: 'map' }),
		{
			id: 'brno',
			name: 'Brno',
			x: 270,
			y: 170,
			width: 40,
			height: 20,
			exit: { room: 'brnoMap' }
		}
	]
};

function pavilion(id, name, x, y, description, exit) {
	return {
		id,
		name,
		x,
		y,
		width: 60,
		height: 30,
		picture: paintPavilion,
		look: g => g.say(description),
		exit
	};
}

function paintPavilion(context) {
	rect(context, 0, 10, 60, 20, '#d8d8e0');
	polygon(context, [0, 10, 30, 0, 60, 10], '#5a7ab0');
	rect(context, 26, 18, 8, 12, '#3a3a5a');
}

function paintBackground(context, width, height) {
	dither(context, 0, 0, width, height, '#a8b890', '#98a880', 0.4);
	rect(context, 0, 100, width, 6, '#c8c0a8');
	rect(context, 120, 0, 6, height, '#c8c0a8');
	rect(context, 270, 170, 40, 20, '#8a7a5a');
	rect(context, 274, 174, 32, 12, '#c8b890');
}
