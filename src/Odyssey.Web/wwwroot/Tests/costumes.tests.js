import { PlaceholderCostume } from '../App/engine/costumes.js';

describe('PlaceholderCostume', () => {
	const pixels = ({ source }) => source.getContext('2d').getImageData(0, 0, source.width, source.height).data;

	//the lowest row with anything painted in it
	const lowest = frame => {
		const data = pixels(frame);
		for (let at = data.length - 1; at >= 0; at -= 4) {
			if (data[at])
				return Math.floor(at / 4 / frame.source.width);
		}
		return -1;
	};

	it('frame is painted in the size it is shown in', () => {
		const frame = new PlaceholderCostume().frame('idle', 'S', 0, 1.3, 2);
		expect(frame.source.width).toBe(Math.round(frame.width * 1.3) * 2);
		expect(frame.source.height).toBe(Math.round(frame.height * 1.3) * 2);
	});

	it('frame stands with its feet on the anchor', () => {
		const costume = new PlaceholderCostume();
		for (const animation of ['idle', 'sit-idle']) {
			const frame = costume.frame(animation, 'E', 0);
			expect(Math.abs(lowest(frame) + 1 - frame.anchorY)).toBeLessThanOrEqual(1);
		}
	});

	it('frame has no half transparent pixels', () => {
		const data = pixels(new PlaceholderCostume().frame('walk', 'E', 0, 1.2));
		expect(data.some((value, at) => at % 4 === 3 && value > 0 && value < 255)).toBeFalse();
	});

	it('frame walks through different pictures and keeps them for the next step', () => {
		const costume = new PlaceholderCostume(),
			sources = Array.from({ length: 24 }, (_, index) => costume.frame('walk', 'E', (index + 0.5) * 656.25 / 12).source);

		expect(new Set(sources).size).toBe(12);
		expect(sources[12]).toBe(sources[0]);
	});

	it('frame turns west by mirroring east', () => {
		const costume = new PlaceholderCostume(), west = costume.frame('talk', 'W', 0);
		expect(west.flip).toBeTrue();
		expect(costume.frame('talk', 'E', 0).source).toBe(west.source);
	});

	it('frame lets a pose replace the hat', () => {
		const worn = [],
			hat = () => worn.push('hat'),
			poses = { bare: { hat: null, paint: () => {} }, still: { paint: () => {} } },
			costume = new PlaceholderCostume({ poses, hat });

		costume.frame('bare-talk', 'S', 0);
		expect(worn).toEqual([]);
		costume.frame('still-talk', 'S', 0);
		expect(worn).toEqual(['hat']);
	});
});
