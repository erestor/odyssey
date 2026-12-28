import { toPoints } from './geometry.js';

//helpers for painting placeholder art in code: crisp scanline shapes and ordered dithering in the spirit of VGA-era pixel art.
//all coordinates are whole logical pixels.
const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

export function rect(context, x, y, width, height, color) {
	context.fillStyle = color;
	context.fillRect(x, y, width, height);
}

//fills the area with color and mixes in the given amount (0-1) of ditherColor
export function dither(context, x, y, width, height, color, ditherColor, amount) {
	rect(context, x, y, width, height, color);
	ditherPixels(context, x, y, width, height, ditherColor, amount);
}

//vertical gradient through the colors with dithered transitions between neighbours
export function gradient(context, x, y, width, height, colors) {
	const segments = colors.length - 1;
	for (let row = 0; row < height; row++) {
		const position = row / Math.max(1, height - 1) * segments,
			index = Math.min(segments - 1, Math.floor(position));

		dither(context, x, y + row, width, 1, colors[index], colors[index + 1], position - index);
	}
}

//fills a polygon given as a flat coordinate list
export function polygon(context, flat, color, ditherColor = null, amount = 0) {
	const points = toPoints(flat),
		ys = points.map(point => point.y),
		top = Math.floor(Math.min(...ys)),
		bottom = Math.ceil(Math.max(...ys));

	for (let y = top; y < bottom; y++) {
		const scan = y + 0.5,
			crossings = [];

		for (let i = 0; i < points.length; i++) {
			const a = points[i], b = points[(i + 1) % points.length];
			if ((a.y <= scan) !== (b.y <= scan))
				crossings.push(a.x + (scan - a.y) / (b.y - a.y) * (b.x - a.x));
		}

		crossings.sort((p, q) => p - q);
		for (let i = 0; i + 1 < crossings.length; i += 2) {
			const left = Math.round(crossings[i]), right = Math.round(crossings[i + 1]);
			if (right > left)
				span(context, left, y, right - left, color, ditherColor, amount);
		}
	}
}

export function ellipse(context, cx, cy, rx, ry, color, ditherColor = null, amount = 0) {
	for (let y = -ry; y < ry; y++) {
		const t = (y + 0.5) / ry,
			half = Math.round(rx * Math.sqrt(1 - t * t));

		if (half > 0)
			span(context, cx - half, cy + y, half * 2, color, ditherColor, amount);
	}
}

//a thick line through the points, stamped in squares
export function track(context, points, color, size) {
	for (let i = 1; i < points.length; i++) {
		const [x1, y1] = points[i - 1],
			[x2, y2] = points[i],
			steps = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1));

		for (let step = 0; step <= steps; step++) {
			const x = x1 + (x2 - x1) * step / steps,
				y = y1 + (y2 - y1) * step / steps;

			rect(context, Math.round(x - size / 2), Math.round(y - size / 2), size, size, color);
		}
	}
}

//a picture given by its rows, a character for each dot. The colors are keyed by the characters, or it is one color for every '#'
export function paintDots(context, rows, x, y, colors, size = 1) {
	const palette = typeof colors === 'string' ? { '#': colors } : colors;
	for (const [row, dots] of rows.entries()) {
		for (let column = 0; column < dots.length; column++) {
			const color = palette[dots[column]];
			if (color)
				rect(context, x + column * size, y + row * size, size, size, color);
		}
	}
}

//the color (#rrggbb) made transparent; alpha is from 0 to 1
export function fade(color, alpha) {
	return color + Math.round(Math.min(1, Math.max(0, alpha)) * 255).toString(16).padStart(2, '0');
}

//paints only what falls into the areas, each given as [x, y, width, height]
export function clipped(context, areas, paint) {
	context.save();
	context.beginPath();
	for (const area of areas)
		context.rect(...area);

	context.clip();
	paint();
	context.restore();
}

//scatters single pixels with a seeded generator, so the pattern is identical every time the picture is painted
export function speckle(context, x, y, width, height, color, count, seed = 1) {
	const random = seeded(seed);
	context.fillStyle = color;
	for (let i = 0; i < count; i++)
		context.fillRect(x + Math.floor(random() * width), y + Math.floor(random() * height), 1, 1);
}

export function seeded(seed) {
	let state = seed >>> 0;
	return () => {
		state = (state + 0x6d2b79f5) >>> 0;
		let t = state;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

//count shades running evenly through the colors (#rrggbb), like a ramp of a 256-colour palette
export function ramp(colors, count) {
	const stops = colors.map(toRgb),
		segments = stops.length - 1;

	return Array.from({ length: count }, (_, i) => {
		const position = i / Math.max(1, count - 1) * segments,
			index = Math.min(segments - 1, Math.floor(position));

		return toHex(mix(stops[index], stops[index + 1], position - index));
	});
}

//vertical gradient through a ramp of count shades, smoother than gradient: neighbouring shades are scattered into each other
//only where they meet, as in the painted skies of 256-colour games
export function blend(context, x, y, width, height, colors, count = 32) {
	const shades = ramp(colors, count);
	for (let row = y; row < y + height; row++) {
		const position = (row - y) / Math.max(1, height - 1) * (count - 1),
			base = Math.round(position);

		rect(context, x, row, width, 1, shades[base]);
		for (let column = x; column < x + width; column++) {
			const shade = Math.min(count - 1, Math.max(0, Math.round(position + (noise(column, row) - 0.5) * 0.8)));
			if (shade !== base)
				rect(context, column, row, 1, 1, shades[shade]);
		}
	}
}

//a light round a point that fades out in a few scattered steps, such as the haze round the sun or a street lamp
export function glow(context, cx, cy, rx, ry, color, strength = 1, steps = 6) {
	for (let y = Math.floor(cy - ry); y < cy + ry; y++) {
		for (let x = Math.floor(cx - rx); x < cx + rx; x++) {
			const near = Math.max(0, 1 - Math.hypot((x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry)),
				level = Math.round(near * near * strength * steps + noise(x, y) - 0.5);

			if (level > 0)
				rect(context, x, y, 1, 1, fade(color, level / steps));
		}
	}
}

//the last pass over a painted picture, like a painter's final glazes: the lights are drawn towards the colour of the light and
//the shadows towards the colour of the shade by the part tone, the picture darkens towards its edges in scattered steps by up to
//vignette, every colour is rounded to the 6 bits per channel of the VGA palette, and the picture is left with at most colors of them
export function finish(context, width, height, { light, shade, tone = 0.25, vignette = 0, colors = 256 }) {
	const { canvas } = context,
		scale = canvas.width / width,
		image = context.getImageData(0, 0, canvas.width, canvas.height),
		data = image.data,
		lightColor = light && toRgb(light),
		shadeColor = shade && toRgb(shade);

	for (let i = 0; i < data.length; i += 4) {
		const x = Math.floor(i / 4 % canvas.width / scale),
			y = Math.floor(i / 4 / canvas.width / scale),
			brightness = (data[i] * 0.3 + data[i + 1] * 0.59 + data[i + 2] * 0.11) / 255,
			edge = (((x + 0.5) / width * 2 - 1) ** 2 + ((y + 0.5) / height * 2 - 1) ** 2) / 2,
			dark = Math.max(0, Math.round(edge * vignette / vignetteStep + noise(x, y) - 0.5)) * vignetteStep;

		let color = [data[i], data[i + 1], data[i + 2]];
		if (lightColor)
			color = mix(color, lightColor, tone * brightness);

		if (shadeColor)
			color = mix(color, shadeColor, tone * (1 - brightness));

		for (let channel = 0; channel < 3; channel++)
			data[i + channel] = toVga(color[channel] * (1 - dark));
	}
	reduce(data, colors);
	context.putImageData(image, 0, 0);
}

//takes the colour out of what is painted and fades it towards a pale grey, for what the player is done with; empty places stay empty
export function grey(context) {
	const { canvas } = context,
		image = context.getImageData(0, 0, canvas.width, canvas.height),
		data = image.data;

	for (let i = 0; i < data.length; i += 4) {
		const brightness = data[i] * 0.3 + data[i + 1] * 0.59 + data[i + 2] * 0.11;
		data[i] = data[i + 1] = data[i + 2] = toVga(brightness + (paleGrey - brightness) * 0.45);
	}
	context.putImageData(image, 0, 0);
}

const vignetteStep = 0.06,
	paleGrey = 168;

//leaves the pixels (rgba) with at most count colours: the set of colours is cut in two along the channel in which it differs most,
//again and again, and each part becomes the average of its pixels
function reduce(data, count) {
	const pixels = new Map();
	for (let i = 0; i < data.length; i += 4) {
		const key = data[i] << 16 | data[i + 1] << 8 | data[i + 2];
		pixels.set(key, (pixels.get(key) ?? 0) + 1);
	}
	if (pixels.size <= count)
		return;

	const parts = [[...pixels.keys()]];
	while (parts.length < count) {
		let widest = null, shift = 0, range = 0;
		for (const part of parts) {
			for (const channel of [16, 8, 0]) {
				const values = part.map(key => key >> channel & 255),
					spread = Math.max(...values) - Math.min(...values);

				if (spread > range)
					[widest, shift, range] = [part, channel, spread];
			}
		}
		if (!widest)
			break;

		parts.splice(parts.indexOf(widest), 1, ...halves(widest, shift));
	}

	const replaced = new Map();
	for (const part of parts) {
		const color = average(part, pixels);
		for (const key of part)
			replaced.set(key, color);
	}

	for (let i = 0; i < data.length; i += 4)
		[data[i], data[i + 1], data[i + 2]] = replaced.get(data[i] << 16 | data[i + 1] << 8 | data[i + 2]);
}

//the colours (keys 0xrrggbb) cut in two halves, the darker and the lighter in the channel at the shift
function halves(keys, shift) {
	const sorted = [...keys].sort((a, b) => (a >> shift & 255) - (b >> shift & 255));
	return [sorted.slice(0, sorted.length >> 1), sorted.slice(sorted.length >> 1)];
}

//the average of the colours (keys 0xrrggbb), each weighed by its count of pixels, in the VGA palette
function average(keys, pixels) {
	const sum = [0, 0, 0];
	let total = 0;
	for (const key of keys) {
		const weight = pixels.get(key);
		total += weight;
		for (const [i, channel] of [16, 8, 0].entries())
			sum[i] += (key >> channel & 255) * weight;
	}
	return sum.map(value => toVga(value / total));
}

//a channel (0-255) rounded to the 6 bits of the VGA palette
function toVga(value) {
	return Math.round(Math.round(value / 255 * 63) * 255 / 63);
}

//interleaved gradient noise: a threshold from 0 to 1 for each pixel, scattered more loosely than the Bayer pattern
function noise(x, y) {
	const value = 52.9829189 * fraction(0.06711056 * x + 0.00583715 * y);
	return fraction(value);
}

function fraction(value) {
	return value - Math.floor(value);
}

function toRgb(color) {
	const value = parseInt(color.slice(1, 7), 16);
	return [value >> 16, value >> 8 & 255, value & 255];
}

function toHex(rgb) {
	return '#' + rgb.map(channel => Math.round(channel).toString(16).padStart(2, '0')).join('');
}

function mix(from, to, part) {
	return from.map((channel, i) => channel + (to[i] - channel) * part);
}

function span(context, x, y, width, color, ditherColor, amount) {
	rect(context, x, y, width, 1, color);
	if (ditherColor)
		ditherPixels(context, x, y, width, 1, ditherColor, amount);
}

function ditherPixels(context, x, y, width, height, color, amount) {
	const threshold = amount * 16;
	if (threshold <= 0)
		return;

	context.fillStyle = color;
	for (let row = y; row < y + height; row++) {
		for (let column = x; column < x + width; column++) {
			if (bayer[(row & 3) * 4 + (column & 3)] < threshold)
				context.fillRect(column, row, 1, 1);
		}
	}
}
