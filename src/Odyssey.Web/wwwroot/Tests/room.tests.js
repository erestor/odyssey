import { Room } from '../App/engine/room.js';

describe('Room', () => {
	const api = { state: { taken: {} }, flag: () => false },
		room = new Room('hall', {
			scaling: { top: 100, topScale: 0.5, bottom: 200, bottomScale: 1 },
			entries: { door: { x: 10, y: 150 }, window: { x: 300, y: 150 } },
			objects: [
				{ id: 'wall', name: 'Wall', x: 0, y: 0, width: 320, height: 100 },
				{ id: 'painting', name: 'Painting', x: 100, y: 20, width: 40, height: 30 },
				{ id: 'ghost', name: 'Ghost', x: 200, y: 20, width: 40, height: 30, visible: g => g.flag('ghost') },
				{ id: 'key', name: 'Key', item: 'key', x: 50, y: 20, width: 10, height: 10 },
				{ id: 'lamp', x: 250, y: 20, width: 10, height: 10 }
			]
		});

	it('baselineNow of an object that moves follows it', () => {
		const object = new Room('yard', { objects: [{ id: 'cart', baseline: g => g.time }] }).objects[0];
		expect(object.baselineNow({ time: 170 })).toBe(170);
	});

	it('isDone follows the state and is false for an object without it', () => {
		const [island, sea] = new Room('chart', { objects: [{ id: 'island', done: g => g.flag('dug') }, { id: 'sea' }] }).objects;
		expect(island.isDone(api)).toBeFalse();
		expect(island.isDone({ ...api, flag: () => true })).toBeTrue();
		expect(sea.isDone(api)).toBeFalse();
	});

	it('scaleAt interpolates between top and bottom', () => {
		expect(room.scaleAt(150)).toBe(0.75);
	});

	it('scaleAt clamps outside the scaling band', () => {
		expect(room.scaleAt(0)).toBe(0.5);
		expect(room.scaleAt(250)).toBe(1);
	});

	it('scaleAt without scaling is 1', () => {
		expect(new Room('empty', {}).scaleAt(50)).toBe(1);
	});

	it('depthAt grows as actors get smaller', () => {
		const deep = new Room('hall', { scaling: { top: 100, topScale: 0.5, bottom: 200, bottomScale: 1, depth: 2 } });
		expect(deep.depthAt(200)).toBe(2);
		expect(deep.depthAt(100)).toBe(4);
	});

	it('depthAt without a depth is the usual one', () => {
		expect(room.depthAt(200)).toBe(3.5);
		expect(new Room('empty', {}).depthAt(50)).toBe(3.5);
	});

	it('constructor marks a map room', () => {
		expect(new Room('chart', { map: true }).isMap).toBeTrue();
		expect(room.isMap).toBeFalse();
	});

	it('entry falls back to the first entry and then to the bottom center', () => {
		expect(room.entry('window')).toEqual({ x: 300, y: 150 });
		expect(room.entry('chimney')).toEqual({ x: 10, y: 150 });
		expect(new Room('empty', {}).entry()).toEqual({ x: 160, y: 190, dir: 'S' });
	});

	it('objectAt returns the topmost interactive object', () => {
		expect(room.objectAt(110, 30, api).id).toBe('painting');
		expect(room.objectAt(10, 30, api).id).toBe('wall');
	});

	it('objectAt skips invisible and nameless objects', () => {
		expect(room.objectAt(210, 30, api).id).toBe('wall');
		expect(room.objectAt(255, 25, api).id).toBe('wall');
	});

	it('objectAt skips an object whose item was picked up', () => {
		expect(room.objectAt(55, 25, api).id).toBe('key');
		expect(room.objectAt(55, 25, { ...api, state: { taken: { 'hall.key': true } } }).id).toBe('wall');
	});

	it('objectAt at a side with an exit finds it wherever there is nothing else', () => {
		const yard = new Room('yard', {
			width: 400,
			objects: [
				{ id: 'map', name: 'Map', side: 'left', x: 0, y: 180, width: 10, height: 20 },
				{ id: 'street', name: 'Street', side: 'right', visible: g => g.flag('street') },
				{ id: 'tree', name: 'Tree', x: 0, y: 50, width: 30, height: 40 }
			]
		});

		expect(yard.objectAt(15, 10, api).id).toBe('map');
		expect(yard.objectAt(15, 60, api).id).toBe('tree');
		expect(yard.objectAt(25, 10, api)).toBeNull();
		expect(yard.objectAt(395, 10, api)).toBeNull();
		expect(yard.objectAt(395, 10, { ...api, flag: () => true }).id).toBe('street');
	});
});
