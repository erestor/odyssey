import { checkpointsUpTo, nextCheckpoint } from '../App/engine/checkpoints.js';

describe('checkpoints', () => {
	const checkpoint = id => ({ id, done: g => !!g.flags[id], apply: g => { g.flags[id] = true; } }),
		checkpoints = [checkpoint('arrival'), checkpoint('napoleon'), checkpoint('elba')];

	it('checkpointsUpTo returns the checkpoints before the id and the one with it', () => {
		expect(checkpointsUpTo(checkpoints, 'napoleon').map(item => item.id)).toEqual(['arrival', 'napoleon']);
	});

	it('checkpointsUpTo an unknown id returns null', () => {
		expect(checkpointsUpTo(checkpoints, 'brazil')).toBeNull();
	});

	it('nextCheckpoint returns the first checkpoint that is not done', () => {
		expect(nextCheckpoint(checkpoints, { flags: { arrival: true } }).id).toBe('napoleon');
	});

	it('nextCheckpoint after the last one returns null', () => {
		expect(nextCheckpoint(checkpoints, { flags: { arrival: true, napoleon: true, elba: true } })).toBeNull();
	});
});
