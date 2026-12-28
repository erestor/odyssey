//rules of the interface that do not need a screen, kept apart from game.js so they can be tested
import { clamp } from './canvas.js';
import { logicalWidth, timing } from './config.js';

//decides what happens when the player uses a verb ('look', 'interact' or 'useItem' with item) on a target.
//returns { script }, { pickUp: item }, { exit } or { reply } naming the list of default messages to pick from.
export function resolveInteraction(definition, verb, item = null, items = {}, targetId = null) {
	if (verb === 'look')
		return definition.look ? { script: definition.look } : { reply: 'look' };

	if (verb === 'interact') {
		if (definition.interact)
			return { script: definition.interact };

		if (definition.item)
			return { pickUp: definition.item };

		if (definition.exit)
			return { exit: definition.exit };

		return { reply: 'interact' };
	}

	const script = definition.useItem?.[item] ?? definition.useItem?.default ?? items[item]?.useOn?.[targetId];
	return script ? { script } : { reply: 'useItem' };
}

//the script that combines two items, defined on either of them
export function findCombination(items, first, second) {
	return items[first]?.combine?.[second] ?? items[second]?.combine?.[first] ?? null;
}

//options of a dialog node the player can choose now: once options disappear after being chosen, when options need their condition
export function availableOptions(node, chosen, api) {
	return node.options.filter(option => !(option.once && chosen.includes(option.id)) && (!option.when || option.when(api)));
}

//the order a choice shows its options in, as indexes into them: the first count options shuffled, the rest kept in place after them.
//count is true for all of them and empty for none; random returns a number from 0 to 1, as Math.random does
export function choiceOrder(length, count, random = Math.random) {
	const order = [...Array(length).keys()],
		shuffled = count === true ? length : Math.min(count || 0, length);

	for (let i = shuffled - 1; i > 0; i--) {
		const j = Math.floor(random() * (i + 1));
		[order[i], order[j]] = [order[j], order[i]];
	}

	return order;
}

//adds the next idle action to the list of those done: a random one not done yet, so it is the last of the returned list.
//once all are done a new round starts, with any but the one done last; random returns a number from 0 to 1, as Math.random does
export function nextIdleAction(ids, done, random = Math.random) {
	if (ids.every(id => done.includes(id)))
		done = ids.length > 1 ? done.slice(-1) : [];

	const left = ids.filter(id => !done.includes(id));
	return [...done, left[Math.floor(random() * left.length)]];
}

//how far down the screen a text has to move, or up when negative, so it does not cover the others: over all of them where there is room
//for it, otherwise below them
export function textShift(box, others) {
	const beside = others.filter(other => box.x < other.x + other.width && other.x < box.x + box.width),
		free = (y, up) => {
			const other = beside.find(candidate => y < candidate.y + candidate.height && candidate.y < y + box.height);
			if (!other)
				return y;

			return free(up ? other.y - box.height : other.y + other.height, up);
		},
		above = free(box.y, true);

	return (above >= 0 ? above : free(box.y, false)) - box.y;
}

//one step of the camera of a wide room: a scroll starts when the player comes near a side of the screen and goes on until he is near the
//other one, so that most of the screen lies ahead of him. scroll is -1 or 1 while the camera moves to the left or right, otherwise 0.
export function moveCamera({ x, scroll }, playerX, roomWidth, step) {
	const { cameraMargin, cameraTrail } = timing;
	if (playerX - x < cameraMargin)
		scroll = -1;
	else if (playerX - x > logicalWidth - cameraMargin)
		scroll = 1;

	if (!scroll)
		return { x, scroll };

	const target = clamp(playerX - (scroll < 0 ? logicalWidth - cameraTrail : cameraTrail), 0, Math.max(0, roomWidth - logicalWidth)),
		next = x + clamp(target - x, -step, step);

	return { x: next, scroll: next === target ? 0 : scroll };
}
