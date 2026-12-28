import { distanceToSegment, pointInPolygon } from '../engine/geometry.js';
import { ramp, rect, seeded, track } from '../engine/paint.js';

//The world round the Atlantic on the monitor of the title screen, and its coasts, rivers and mountains also for the map of the flights,
//from real coordinates: every point is [longitude, latitude].
//On the title screen Europe is drawn larger than the rest, as the journey has most of its stops there, and the ocean narrower.

//where the meridians and the parallels run on the screen, which is a straight line between each two of them
const meridians = [[-98, 68], [-52, 120], [-10, 188], [26, 252], [60, 312]],
	parallels = [[76, 8], [68, 22], [35, 88], [0, 126], [-30, 158]];

export const coasts = [
		//North and Central America with the Hudson Bay
		[[-110, 74], [-94, 72], [-92, 69], [-82, 69], [-82, 67], [-87, 64.5], [-93, 62], [-94.5, 59], [-92.5, 57], [-87, 56], [-82.3, 55],
			[-82, 53], [-80, 51.2], [-79, 52], [-79, 54.5], [-76.7, 56.5], [-78, 58.7], [-77.5, 62.5], [-73.5, 62.3], [-70, 61], [-69.5, 59],
			[-67.5, 58.3], [-64.5, 60.3], [-62, 57.5], [-60, 55], [-57, 53.5], [-55.7, 52], [-60, 50.2], [-66, 50.2], [-69.5, 48], [-66, 49.1],
			[-64.3, 48.5], [-65, 47], [-63.5, 46], [-60.4, 47], [-60.2, 45.9], [-63.5, 44.5], [-66, 43.5], [-66, 45], [-69, 44], [-70.6, 43],
			[-70, 41.7], [-74, 40.6], [-74, 39.5], [-75.3, 38], [-76, 36.8], [-75.6, 35.2], [-78, 33.9], [-81, 32], [-81.3, 30], [-80.1, 27],
			[-80.4, 25.2], [-81.6, 26], [-82.7, 28], [-84, 30], [-89.2, 30.2], [-89.3, 29.1], [-94.5, 29.5], [-97.3, 27.5], [-97.7, 22],
			[-96, 19.2], [-94.5, 18.2], [-91.8, 18.6], [-90.5, 20.5], [-87, 21.5], [-87.6, 19], [-88.3, 16], [-83.3, 15], [-83.7, 11],
			[-81.5, 9], [-79.5, 9.5], [-77.4, 8.6], [-78, 7.5], [-80, 7.4], [-83, 8.4], [-86, 11], [-87.7, 13], [-92, 14.5], [-95, 16],
			[-110, 19]],
		//Baffin Island, Newfoundland, Cuba and Hispaniola
		[[-88, 73.5], [-80, 73.7], [-74, 71.5], [-68, 70], [-62, 66.8], [-64, 65], [-66, 62.2], [-72, 64], [-77, 65], [-73, 67.5], [-78, 70],
			[-88, 70.5]],
		[[-59.2, 47.7], [-57, 51.4], [-55.5, 51.5], [-56, 50], [-53, 48.5], [-53, 46.7], [-55.5, 47]],
		[[-84.8, 22], [-82, 23.1], [-77.5, 21.7], [-74.2, 20.2], [-77.5, 19.9], [-78, 20.8], [-82, 22.4]],
		[[-74.3, 18.4], [-73, 19.9], [-69.5, 19.5], [-68.4, 18.5], [-71, 17.8]],
		//Greenland and Iceland
		[[-60, 78], [-58, 75], [-54, 71], [-53.5, 67], [-51.5, 64], [-48, 61], [-43.5, 60], [-42, 62.5], [-38, 65.6], [-32, 68], [-24, 70.2],
			[-21.5, 72], [-19, 78]],
		[[-24, 65.5], [-22, 66.4], [-20.5, 65.8], [-16, 66.5], [-13.6, 65], [-18.5, 63.4], [-22.5, 63.9], [-22, 64.5]],
		//Great Britain and Ireland
		[[-5.6, 50.1], [-3.5, 50.3], [1.3, 51], [0.8, 51.5], [1.7, 52.7], [0.3, 53], [-1.3, 54.7], [-2, 55.9], [-3.2, 56], [-2, 57.6], [-4, 57.7],
			[-3.1, 58.6], [-5, 58.6], [-6, 56.8], [-5, 55.3], [-3.3, 54.9], [-3, 53.5], [-4.5, 53.2], [-4.2, 52.4], [-5.2, 51.8], [-3, 51.4]],
		[[-10, 51.6], [-6.4, 52.2], [-6, 55.2], [-8.3, 55.2], [-10, 54], [-9.2, 53]],
		//Europe with the Baltic, Italy and the Balkans
		[[40, 68], [31, 70.3], [25.7, 71], [19, 70], [14, 67.5], [12, 65], [9, 63.5], [5, 62], [5, 60], [5.6, 58.8], [7.5, 58], [10.6, 59.3],
			[11.3, 58.6], [12.8, 56], [13, 55.4], [14.3, 55.5], [16.3, 56.6], [16.8, 58.6], [18.8, 60], [17.2, 61.5], [17.7, 62.7], [21.5, 64.7],
			[22.2, 65.8], [25, 65], [21.3, 62.8], [21.4, 61], [23, 59.9], [28, 60.5], [28, 59.5], [23.5, 59.2], [24.3, 57.5], [21.6, 57.5],
			[21, 55.3], [19.5, 54.4], [14.2, 53.9], [10.9, 54], [10.5, 55.5], [10.6, 57.6], [8.2, 57], [8.5, 54], [5, 53.2], [3.5, 51.4],
			[1.7, 50.9], [1.5, 50.1], [-1.4, 49.6], [-1.5, 48.6], [-4.7, 48.4], [-2, 47], [-1.2, 45], [-1.7, 43.4], [-8.5, 43.7], [-9, 42],
			[-9.4, 38.7], [-8.9, 37], [-6.3, 36.8], [-5.5, 36], [-2, 36.8], [0, 38.7], [-0.3, 39.6], [3.2, 41.9], [3.2, 43.2], [6.5, 43.1],
			[8.8, 44.4], [10.4, 43.6], [12.2, 41.7], [15.6, 40], [15.7, 38], [16.9, 38.9], [16.9, 40.4], [18.4, 40], [16, 41.6], [13.6, 43.6],
			[12.4, 45.2], [13.7, 45.6], [15.2, 44.2], [19.4, 41.8], [19.4, 40.3], [21.2, 38.2], [21.7, 36.8], [23, 36.5], [24, 37.8],
			[23, 39.5], [24, 40.4], [28.9, 41.1], [28, 42.5], [29.7, 45.2], [40, 46]],
		[[26.2, 39.5], [27.3, 40.4], [29.5, 41.2], [40, 42], [40, 36], [30.5, 36.6], [27.5, 36.8]],
		//Zealand, Corsica, Sardinia, Sicily and Crete
		[[11, 55.8], [12.6, 56], [12.3, 55]],
		[[8.6, 42.4], [9.4, 43], [9.5, 41.5], [8.8, 41.6]],
		[[8.2, 41], [9.7, 41], [9.6, 39.1], [8.5, 39]],
		[[12.5, 38], [15.6, 38.2], [15.1, 36.7]],
		[[23.6, 35.6], [26.3, 35.3], [24.8, 34.8]],
		//Africa
		[[-6, 35.8], [-2, 35.1], [3, 36.9], [10, 37.3], [11, 35.2], [10.2, 34], [15.2, 32.3], [19, 30.3], [20, 32.5], [23, 32.6], [29, 31],
			[40, 31.3], [40, -30], [17, -30], [13.5, -22], [11.8, -16], [13.5, -12], [12, -5], [9, -1], [9.5, 4], [6, 4.3], [4, 6.3], [-2, 5],
			[-7.5, 4.4], [-13, 8.5], [-17, 13], [-17, 15], [-16, 19], [-17, 21], [-14.5, 26], [-10, 29.5], [-9.8, 31.5], [-7, 33.6]],
		//South America
		[[-77.4, 8.6], [-75.5, 10.7], [-72, 12], [-71.5, 10.8], [-68, 11], [-62, 10.7], [-60, 8.5], [-57, 6], [-51.5, 4.3], [-50, 1], [-48, -1],
			[-44, -2.6], [-40, -2.9], [-35.2, -5.5], [-35, -9], [-39, -13], [-39, -17.5], [-41, -22], [-45, -23.5], [-48.5, -26], [-50, -30],
			[-71.5, -30], [-70.3, -18], [-76, -14], [-81, -6], [-80, -3], [-80, 0.5], [-77.5, 4], [-77.8, 7]]
	],
	//the Great Lakes, painted as water over the land
	lakes = [
		[[-92, 46.7], [-88, 48.6], [-84.6, 47.8], [-85, 46.6]],
		[[-87.8, 42], [-87.6, 45], [-85.4, 45.6], [-86.4, 42]],
		[[-84, 45.8], [-80.6, 45.6], [-81.6, 43.2], [-83, 44]],
		[[-83.2, 41.6], [-79, 43], [-79.4, 42.2]]
	],
	rivers = [
		[[-94, 46], [-91, 42], [-90, 38], [-89.5, 35], [-91, 32], [-90, 30]],
		[[-74, -5], [-70, -4], [-65, -3], [-60, -3], [-55, -2], [-51, -0.5]],
		[[8.5, 47.6], [12, 48.8], [16, 48.2], [19, 47.6], [19, 45.2], [22, 44.4], [26, 44]],
		[[-8, 11], [-4, 15], [0, 16.8], [4, 12], [6.5, 5]],
		[[25, 0.5], [21, 2], [17, -1], [13, -5.5]]
	],
	//mountain ranges: the line of the ridge, how wide it is in pixels and how high
	ranges = [
		[[[-84, 34.5], [-79, 38.5], [-74, 43], [-70, 46]], 5, 0.6],
		[[[-79, 5], [-76, 1], [-79, -4], [-75, -11], [-69, -17], [-69, -30]], 6, 1.2],
		[[[-46, -14], [-44, -20], [-49, -25]], 7, 0.5],
		[[[-63, 5], [-57, 3]], 4, 0.5],
		[[[-100, 24], [-98, 18], [-91, 15]], 5, 0.8],
		[[[7, 60], [11, 63], [16, 67], [22, 69.5]], 5, 1],
		[[[-4.5, 57], [-3, 55]], 3, 0.5],
		[[[6.5, 44.5], [8, 46.3], [11, 47], [15, 47.3]], 4, 1.3],
		[[[9.5, 44.3], [13, 42.5], [15.8, 40]], 2, 0.7],
		[[[-1.5, 43], [2.5, 42.4]], 3, 1],
		[[[-6, 40.3], [-3, 41]], 3, 0.5],
		[[[18, 49.2], [22, 49.2], [25, 47], [25, 45.5], [22.5, 45]], 3, 0.9],
		[[[15, 45], [19, 43], [21.5, 40]], 3, 0.8],
		[[[-8, 31], [-3, 33.5], [4, 35.5], [9, 36]], 4, 1],
		[[[6, 23], [10, 24], [16, 21]], 6, 0.6]
	];

//how much of the sun's year a land gets decides what it looks like: the shades of each kind of land run from its shadows to its light
const count = 9,
	kinds = {
		ice: ramp(['#7898b8', '#c0d4e4', '#f4f8ff'], count),
		tundra: ramp(['#4a5a48', '#84906c', '#c0c4a0'], count),
		forest: ramp(['#123a2c', '#2c6a3a', '#7aa058'], count),
		meadow: ramp(['#2a5428', '#589040', '#b0c070'], count),
		steppe: ramp(['#5c5a2c', '#a09448', '#dccc84'], count),
		desert: ramp(['#8a5c30', '#cca45c', '#f4dca0'], count),
		jungle: ramp(['#0c3a1c', '#1c6e2c', '#5ca03c'], count)
	};

//where a value falls between the lines, going by the nearest two
function along(lines, value) {
	const next = Math.max(1, lines.findIndex(([at], index) => index && (value - at) * (value - lines[index - 1][0]) <= 0)),
		[from, start] = lines[next - 1],
		[to, end] = lines[next];

	return start + (value - from) / (to - from) * (end - start);
}

//the sea with its shelves and the lands with their mountains lit from the upper left, within the frame
export function paintWorld(context, { x: left, y: top, width, height }) {
	const across = width + 2,
		land = gridOf(across, height + 2, left - 1, top - 1, coasts),
		water = gridOf(across, height + 2, left - 1, top - 1, lakes),
		dry = land.map((isLand, index) => isLand && !water[index]),
		rough = roughness(),
		sea = ramp(['#0c2450', '#143a70', '#1c4c88', '#3478a8', '#58a0bc'], 12),
		slopes = ranges.map(([ridge, wide, high]) => ({ ridge: outlineOf(ridge), wide, high })),
		heights = dry.map((isDry, index) => {
			const x = index % across + left - 1,
				y = Math.floor(index / across) + top - 1;

			return isDry ? heightAt(slopes, x, y) + rough(x / 3, y / 3) * 0.3 : 0;
		});

	for (let y = top; y < top + height; y++) {
		for (let x = left; x < left + width; x++) {
			const index = (y - top + 1) * across + x - left + 1,
				grain = rough(x / 1.7 + 40, y / 1.7) - 0.5;

			if (dry[index]) {
				const slope = heights[index] - heights[index - across - 1],
					shades = kinds[kindAt(x, y, heights[index], rough)],
					shade = Math.round(4 + slope * 9 + grain * 1.5);

				rect(context, x, y, 1, 1, shades[Math.min(count - 1, Math.max(0, shade))]);
			} else {
				const depth = rough(x / 14 + 9, y / 10) * 4 + rough(x / 5, y / 4 + 70) * 1.5,
					shelf = shelfAt(dry, across, index);

				rect(context, x, y, 1, 1, sea[Math.min(11, Math.round(depth + shelf + grain))]);
			}
		}
	}

	for (const river of rivers)
		track(context, outlineOf(river).map(({ x, y }) => [Math.round(x), Math.round(y)]), '#2c6494', 1);
}

//for every pixel, whether any of the outlines covers it
function gridOf(across, down, left, top, outlines) {
	const grid = new Array(across * down).fill(false);
	for (const outline of outlines) {
		const points = outlineOf(outline),
			xs = points.map(point => point.x),
			ys = points.map(point => point.y);

		for (let y = Math.max(top, Math.floor(Math.min(...ys))); y < Math.min(top + down, Math.max(...ys)); y++) {
			for (let x = Math.max(left, Math.floor(Math.min(...xs))); x < Math.min(left + across, Math.max(...xs)); x++) {
				if (pointInPolygon({ x: x + 0.5, y: y + 0.5 }, points))
					grid[(y - top) * across + x - left] = true;
			}
		}
	}

	return grid;
}

//the places as points of the screen
function outlineOf(places) {
	return places.map(([longitude, latitude]) => ({ x: along(meridians, longitude), y: along(parallels, latitude) }));
}

function heightAt(slopes, x, y) {
	let height = 0;
	for (const { ridge, wide, high } of slopes) {
		for (let i = 1; i < ridge.length; i++)
			height = Math.max(height, high * (1 - distanceToSegment({ x, y }, ridge[i - 1], ridge[i]) / wide));
	}

	return height;
}

//the shallow water by the coast is lighter
function shelfAt(dry, across, index) {
	if (dry[index - 1] || dry[index + 1] || dry[index - across] || dry[index + across])
		return 4;

	return dry[index - 2] || dry[index + 2] || dry[index - 2 * across] || dry[index + 2 * across] ? 2 : 0;
}

//what grows there, by the latitude, with uneven borders between the kinds
function kindAt(x, y, height, rough) {
	const latitude = along(parallels.map(([at, line]) => [line, at]), y + (rough(x / 5 + 20, y / 5) - 0.5) * 9),
		longitude = along(meridians.map(([at, line]) => [line, at]), x),
		america = longitude < -30;

	if (height > 1.05 + rough(x / 1.5, y / 1.5) * 0.35 || latitude > (america ? 69 : 80) || longitude > -60 && longitude < -12 && latitude > 60)
		return 'ice';

	if (latitude > (america ? 58 : 67))
		return 'tundra';

	if (latitude > (america ? 46 : 56))
		return 'forest';

	if (latitude > (america ? 30 : 42))
		return america && longitude < -92 ? 'steppe' : 'meadow';

	if (latitude > 33)
		return 'steppe';

	if (!america && latitude > 16)
		return 'desert';

	if (latitude > (america ? 21 : 9))
		return 'steppe';

	return latitude > -12 ? 'jungle' : 'meadow';
}

//smooth noise from 0 to 1
function roughness() {
	const random = seeded(1994),
		size = 64,
		values = Array.from({ length: size * size }, random),
		at = (column, row) => values[(row & size - 1) * size + (column & size - 1)];

	return (x, y) => {
		const column = Math.floor(x),
			row = Math.floor(y),
			right = x - column,
			down = y - row;

		return (at(column, row) * (1 - right) + at(column + 1, row) * right) * (1 - down) +
			(at(column, row + 1) * (1 - right) + at(column + 1, row + 1) * right) * down;
	};
}
