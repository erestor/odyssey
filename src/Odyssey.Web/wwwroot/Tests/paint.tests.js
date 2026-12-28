import { createSurface } from '../App/engine/canvas.js';
import { blend, finish, grey, ramp } from '../App/engine/paint.js';

describe('paint', () => {
	const colorsOf = context => {
		const data = context.getImageData(0, 0, context.canvas.width, context.canvas.height).data,
			colors = new Set();

		for (let i = 0; i < data.length; i += 4)
			colors.add(data[i] << 16 | data[i + 1] << 8 | data[i + 2]);

		return colors;
	};
	const inVga = channel => Math.round(Math.round(channel / 255 * 63) * 255 / 63) === channel;

	it('ramp of two colors runs evenly between them', () => {
		expect(ramp(['#000000', '#ff0000'], 3)).toEqual(['#000000', '#800000', '#ff0000']);
	});

	it('ramp of three colors passes through the middle one', () => {
		expect(ramp(['#000000', '#00ff00', '#000000'], 5)).toEqual(['#000000', '#008000', '#00ff00', '#008000', '#000000']);
	});

	it('blend starts and ends with the first and the last color', () => {
		const { context } = createSurface(8, 40, 1);
		blend(context, 0, 0, 8, 40, ['#102030', '#f0e0d0'], 16);
		expect([...context.getImageData(0, 0, 1, 1).data.slice(0, 3)]).toEqual([0x10, 0x20, 0x30]);
		expect([...context.getImageData(7, 39, 1, 1).data.slice(0, 3)]).toEqual([0xf0, 0xe0, 0xd0]);
	});

	it('blend uses only the shades of its ramp', () => {
		const { context } = createSurface(16, 40, 1),
			shades = ramp(['#102030', '#f0e0d0'], 8).map(color => parseInt(color.slice(1), 16));
		blend(context, 0, 0, 16, 40, ['#102030', '#f0e0d0'], 8);
		expect([...colorsOf(context)].every(color => shades.includes(color))).toBe(true);
	});

	it('finish rounds every channel to the 6 bits of the VGA palette', () => {
		const { context } = createSurface(4, 4, 1);
		blend(context, 0, 0, 4, 4, ['#010203', '#fdfcfb'], 4);
		finish(context, 4, 4, {});
		expect([...colorsOf(context)].every(color => [16, 8, 0].every(shift => inVga(color >> shift & 255)))).toBe(true);
	});

	it('finish with a limit of colors leaves no more of them', () => {
		const { context } = createSurface(64, 64, 1);
		blend(context, 0, 0, 64, 64, ['#000000', '#ff4080', '#40ff80', '#ffffff'], 64);
		finish(context, 64, 64, { colors: 16 });
		expect(colorsOf(context).size).toBeLessThanOrEqual(16);
	});

	it('grey takes the color out and leaves empty places empty', () => {
		const { context } = createSurface(2, 1, 1);
		blend(context, 0, 0, 1, 1, ['#ff0000', '#ff0000'], 2);
		grey(context);
		const [red, green, blue, alpha, , , , empty] = context.getImageData(0, 0, 2, 1).data;
		expect([green, blue, alpha, empty]).toEqual([red, red, 255, 0]);
	});

	it('finish at a higher render scale darkens the same logical pixels', () => {
		const [low, high] = [1, 2].map(scale => createSurface(20, 20, scale).context);
		for (const context of [low, high]) {
			blend(context, 0, 0, 20, 20, ['#808080', '#808080'], 2);
			finish(context, 20, 20, { vignette: 0.5 });
		}
		expect([...high.getImageData(2, 2, 1, 1).data]).toEqual([...low.getImageData(1, 1, 1, 1).data]);
	});
});
