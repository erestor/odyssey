import { stepAside } from '../App/game/view.js';

describe('stepAside', () => {
	const world = (x, y, time = 0) => ({ player: { x, y }, time });

	it('stepAside far from the player keeps to the way', () => {
		expect(stepAside('far', world(200, 160), 100, 158)).toBe(0);
	});

	it('stepAside with the player nearer goes behind him', () => {
		expect(stepAside('behind', world(100, 160), 100, 158)).toBe(-5);
	});

	it('stepAside with the player farther goes round the front', () => {
		expect(stepAside('front', world(100, 156), 100, 158)).toBe(5);
	});

	it('stepAside with enough room between them keeps to the way', () => {
		expect(stepAside('room', world(100, 180), 100, 158)).toBe(0);
	});

	it('stepAside of a player who comes suddenly takes a while', () => {
		stepAside('sudden', world(300, 158), 100, 158);
		expect(stepAside('sudden', world(100, 158, 50), 100, 158)).toBe(-2);
		expect(stepAside('sudden', world(100, 158, 500), 100, 158)).toBe(-7);
	});
});
