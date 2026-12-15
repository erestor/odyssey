import { dither, ellipse, polygon, rect } from '../../engine/paint.js';

//the jungle map, a Tolkienesque forest: the town, the river and the airfield from the start,
//the village and the research station once the vegetable seller tells, the terrorist camp after following the fisherman
export default {
	name: 'Jungle',
	music: 'jungle',
	map: true,
	background: paintBackground,
	objects: [
		place('airfield', 'Airfield', 30, 160, 'The airfield, and the plane home.', { room: 'brazilAirfield', entry: 'map' }, paintAirfield),
		place('market', 'Town', 70, 110, 'The town with the market.', { room: 'market', entry: 'map' }, paintTown),
		place('river', 'River', 180, 150, 'The river. The villagers are afraid of it.', { room: 'river', entry: 'map' }, paintRiver),
		place('village', 'Village', 150, 60, 'The village, up the river.', { room: 'village', entry: 'map' }, paintVillage, g => g.flag('knowsVillage')),
		place('station', 'Research station', 250, 90, 'The research station, past the village.', { room: 'station', entry: 'map' }, paintStation,
			g => g.flag('knowsVillage')),
		place('camp', 'Terrorist camp', 270, 30, 'The terrorist camp, where the fisherman went.', { room: 'camp', entry: 'map' }, paintCamp,
			g => g.flag('knowsCamp'))
	]
};

function place(id, name, x, y, look, exit, picture, visible) {
	return {
		id,
		name,
		x,
		y,
		width: 20,
		height: 16,
		picture,
		visible,
		look: g => g.say(look),
		exit
	};
}

function paintAirfield(context) {
	rect(context, 0, 8, 20, 4, '#c8a870');
	rect(context, 6, 4, 8, 3, '#e0e0d8');
	rect(context, 9, 2, 2, 7, '#e0e0d8');
}

function paintTown(context) {
	rect(context, 0, 6, 8, 10, '#c87040');
	rect(context, 10, 4, 10, 12, '#e0a020');
	rect(context, 0, 4, 8, 2, '#6a4a2a');
	rect(context, 10, 2, 10, 2, '#6a4a2a');
}

function paintRiver(context) {
	ellipse(context, 10, 8, 10, 6, '#4a7ab0', '#6a9ad0', 0.3);
}

function paintVillage(context) {
	for (const x of [0, 7, 14]) {
		polygon(context, [x, 10, x + 3, 4, x + 6, 10], '#8a6a3a');
		rect(context, x + 1, 10, 4, 6, '#a08a5a');
	}
}

function paintStation(context) {
	rect(context, 2, 6, 16, 10, '#d8d8d0');
	rect(context, 0, 4, 20, 3, '#6a6a6a');
	rect(context, 15, 0, 2, 6, '#3a3a3a');
}

function paintCamp(context) {
	for (const x of [0, 7, 14])
		polygon(context, [x, 14, x + 3, 6, x + 6, 14], x === 14 ? '#e0c040' : '#5a5a3a');
}

function paintBackground(context, width, height) {
	dither(context, 0, 0, width, height, '#3a6a2a', '#2a5a1a', 0.4);
	polygon(context, [140, 0, 160, 0, 200, 80, 190, 160, 220, 200, 196, 200, 168, 160, 176, 80], '#4a7ab0', '#5a8ac0', 0.3);
	for (let x = 8; x < width; x += 22) {
		for (let y = 10 + x % 3 * 6; y < height; y += 34)
			ellipse(context, x, y, 7, 6, '#1a4a1a');
	}
	rect(context, 0, 0, width, 2, '#2a1a0a');
	rect(context, 0, height - 2, width, 2, '#2a1a0a');
}
