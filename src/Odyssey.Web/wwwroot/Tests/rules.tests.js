import { availableOptions, choiceOrder, findCombination, moveCamera, nextIdleAction, resolveInteraction, textShift } from '../App/engine/rules.js';

describe('rules', () => {
	const look = () => {},
		interact = () => {},
		useKey = () => {},
		useAny = () => {},
		keyOnDoor = () => {};

	it('resolveInteraction uses the look script or the default reply', () => {
		expect(resolveInteraction({ look }, 'look')).toEqual({ script: look });
		expect(resolveInteraction({}, 'look')).toEqual({ reply: 'look' });
	});

	it('resolveInteraction prefers interact to picking up and exits', () => {
		const exit = { room: 'cave' };
		expect(resolveInteraction({ interact, item: 'key', exit }, 'interact')).toEqual({ script: interact });
		expect(resolveInteraction({ item: 'key', exit }, 'interact')).toEqual({ pickUp: 'key' });
		expect(resolveInteraction({ exit }, 'interact')).toEqual({ exit });
		expect(resolveInteraction({}, 'interact')).toEqual({ reply: 'interact' });
	});

	it('resolveInteraction tries the target useItem, its default, the item useOn and then the default reply', () => {
		const items = { key: { useOn: { door: keyOnDoor } } };
		expect(resolveInteraction({ useItem: { key: useKey, default: useAny } }, 'useItem', 'key', items, 'door')).toEqual({ script: useKey });
		expect(resolveInteraction({ useItem: { default: useAny } }, 'useItem', 'key', items, 'door')).toEqual({ script: useAny });
		expect(resolveInteraction({}, 'useItem', 'key', items, 'door')).toEqual({ script: keyOnDoor });
		expect(resolveInteraction({}, 'useItem', 'key', items, 'window')).toEqual({ reply: 'useItem' });
	});

	it('findCombination finds the script on either item', () => {
		const combine = () => {}, items = { rag: {}, stick: { combine: { rag: combine } } };
		expect(findCombination(items, 'rag', 'stick')).toBe(combine);
		expect(findCombination(items, 'stick', 'rag')).toBe(combine);
		expect(findCombination(items, 'rag', 'rope')).toBeNull();
	});

	it('availableOptions hides chosen once options and options whose condition fails', () => {
		const node = {
				options: [
					{ id: 'who', once: true },
					{ id: 'again' },
					{ id: 'secret', when: api => api.flag },
					{ id: 'bye' }
				]
			},
			ids = (chosen, api) => availableOptions(node, chosen, api).map(option => option.id);

		expect(ids([], { flag: false })).toEqual(['who', 'again', 'bye']);
		expect(ids(['who', 'again'], { flag: true })).toEqual(['again', 'secret', 'bye']);
	});

	it('choiceOrder keeps the order when nothing is shuffled', () => {
		expect(choiceOrder(3)).toEqual([0, 1, 2]);
		expect(choiceOrder(3, 0)).toEqual([0, 1, 2]);
	});

	it('choiceOrder shuffles every option for true', () => {
		expect(choiceOrder(3, true, () => 0)).toEqual([1, 2, 0]);
		expect(choiceOrder(3, true, () => 0.99)).toEqual([0, 1, 2]);
	});

	it('choiceOrder shuffles only the first options for a number and keeps the rest last', () => {
		expect(choiceOrder(4, 3, () => 0)).toEqual([1, 2, 0, 3]);
		expect(choiceOrder(2, 5, () => 0)).toEqual([1, 0]);
	});

	it('nextIdleAction adds an action not done yet', () => {
		expect(nextIdleAction(['a', 'b', 'c'], ['b'], () => 0)).toEqual(['b', 'a']);
		expect(nextIdleAction(['a', 'b', 'c'], ['b'], () => 0.99)).toEqual(['b', 'c']);
	});

	it('nextIdleAction starts over when all are done, but not with the last one', () => {
		expect(nextIdleAction(['a', 'b'], ['b', 'a'], () => 0)).toEqual(['a', 'b']);
		expect(nextIdleAction(['a'], ['a'], () => 0)).toEqual(['a']);
	});

	it('moveCamera stands still while the player is away from the sides of the screen', () => {
		for (const playerX of [180, 260, 340])
			expect(moveCamera({ x: 100, scroll: 0 }, playerX, 640, 5)).toEqual({ x: 100, scroll: 0 });
	});

	it('moveCamera scrolls until the player is near the other side', () => {
		const scrolled = (camera, playerX) => {
			camera = moveCamera(camera, playerX, 640, 5);
			expect(camera.scroll).not.toBe(0);
			while (camera.scroll)
				camera = moveCamera(camera, playerX, 640, 5);

			return camera.x;
		};

		expect(scrolled({ x: 0, scroll: 0 }, 250)).toBe(140);
		expect(scrolled({ x: 320, scroll: 0 }, 390)).toBe(180);
	});

	it('moveCamera stops at the ends of the room', () => {
		expect(moveCamera({ x: 318, scroll: 1 }, 600, 640, 5)).toEqual({ x: 320, scroll: 0 });
		expect(moveCamera({ x: 2, scroll: -1 }, 40, 640, 5)).toEqual({ x: 0, scroll: 0 });
		expect(moveCamera({ x: 0, scroll: 0 }, 310, 320, 5)).toEqual({ x: 0, scroll: 0 });
	});

	it('textShift leaves a text that covers nothing where it is', () => {
		const others = [{ x: 60, y: 40, width: 50, height: 10 }];
		expect(textShift({ x: 0, y: 40, width: 60, height: 10 }, others)).toBe(0);
		expect(textShift({ x: 60, y: 50, width: 60, height: 10 }, others)).toBe(0);
	});

	it('textShift moves a text over the others, or below them at the top of the screen', () => {
		const others = [{ x: 0, y: 40, width: 50, height: 10 }, { x: 20, y: 25, width: 50, height: 10 }];
		expect(textShift({ x: 30, y: 45, width: 60, height: 10 }, others)).toBe(-30);
		expect(textShift({ x: 30, y: 45, width: 60, height: 20 }, others)).toBe(-40);
		expect(textShift({ x: 30, y: 45, width: 60, height: 30 }, others)).toBe(5);
	});
});
