import { createCanvas } from '../App/engine/canvas.js';
import { paintPerson, strolled, walked } from '../App/game/people.js';

describe('people', () => {
	const look = { coat: '#c02020' };

	//the colors of a small picture somebody is painted into, as one text
	const painted = (state, who = look) => {
		const context = createCanvas(80, 80).getContext('2d');
		paintPerson(context, 40, 70, 54, who, state);
		return context.getImageData(0, 0, 80, 80).data;
	};

	//the first and the last row with anything painted in it
	const rows = data => {
		const filled = [];
		for (let y = 0; y < 80; y++) {
			if (data.slice(y * 320, (y + 1) * 320).some(value => value))
				filled.push(y);
		}
		return [filled[0], filled.at(-1)];
	};

	it('paintPerson stands as tall as given on the given row', () => {
		const [top, bottom] = rows(painted({ dir: 'E' }));
		expect(Math.abs(bottom - 69)).toBeLessThanOrEqual(1);
		expect(Math.abs(top - 16)).toBeLessThanOrEqual(2);
	});

	it('paintPerson hides what is below the low row', () => {
		expect(rows(painted({ low: 40 }))[1]).toBe(39);
	});

	it('paintPerson lays the tint over the figure only', () => {
		const data = painted({ tint: '#00ff00ff' });
		for (let at = 0; at < data.length; at += 4) {
			if (data[at + 3])
				expect([data[at], data[at + 1], data[at + 2]]).toEqual([0, 255, 0]);
		}
	});

	it('paintPerson with an index shows that frame of the pose', () => {
		const shown = [],
			poses = { counts: { frames: 4, hands: [null, null], paint: (_, index) => shown.push(index) } },
			counting = { ...look, poses };

		for (const index of [2, 0, 3])
			painted({ pose: 'counts', index }, counting);

		expect(shown).toEqual([2, 0, 3]);
	});

	it('walked counts steps by the size of who walks', () => {
		expect(walked(-27, 27)).toBe(54);
		expect(walked(27, 54)).toBe(27);
	});

	it('strolled goes on with time at a part of the pace', () => {
		expect(strolled(1000, 0.5)).toBe(strolled(500));
	});
});
