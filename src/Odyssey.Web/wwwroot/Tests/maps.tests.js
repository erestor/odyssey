import definition from '../App/game/index.js';
import { RoomObject } from '../App/engine/room.js';
import { Walkthrough } from './walkthrough.js';

describe('maps', () => {
	//the places on the map that show greyed out now
	const doneOn = (map, api) => definition.rooms[map].objects
		.filter(place => place.name)
		.map(place => new RoomObject(place))
		.filter(place => place.isVisible(api) && place.isDone(api))
		.map(place => place.id);

	it('a new game has no place that is done', () => {
		const { api } = new Walkthrough();
		expect(['brnoMap', 'pragueMap', 'invexMap', 'jungleMap'].flatMap(map => doneOn(map, api))).toEqual([]);
	});

	it('a place that is done stays done until the end of the act', () => {
		const { api } = new Walkthrough();
		let before = [];
		for (const checkpoint of definition.checkpoints) {
			checkpoint.apply(api);
			//nobody flies to Brazil in Act 2
			const travelMaps = ['brnoMap', 'pragueMap', 'invexMap', ...(api.flag('act2') ? [] : ['jungleMap'])],
				now = travelMaps.flatMap(map => doneOn(map, api).map(place => `${map}.${place}`));

			if (checkpoint.id !== 'act2')
				expect(before.filter(place => !now.includes(place))).withContext(checkpoint.id).toEqual([]);

			before = now;
		}
	});

	it('a place that is done can still be visited', async () => {
		const w = await Walkthrough.at('ted');
		await w.goTo('brnoMap');
		expect(doneOn('brnoMap', w.api)).toEqual(['napoleon', 'ruska']);
		await w.interact('napoleon');
		expect(w.room.id).toBe('napoleonHouse');
	});

	it('Invex is done in Brno once all of its pavilions are', async () => {
		const w = await Walkthrough.at('pirate');
		expect(doneOn('invexMap', w.api)).toEqual(['a', 'b']);
		expect(doneOn('brnoMap', w.api)).not.toContain('invex');
		w.api.setFlag('knowsIrena');
		expect(doneOn('invexMap', w.api)).toEqual(['sigma', 'a', 'b']);
		expect(doneOn('brnoMap', w.api)).toContain('invex');
	});

	it('the school is needed again in Act 2 for the battery', async () => {
		const w = await Walkthrough.at('pirate');
		w.api.setFlag('leftNote');
		expect(doneOn('brnoMap', w.api)).toContain('school');
		w.api.setFlag('act2');
		expect(doneOn('brnoMap', w.api)).not.toContain('school');
	});
});
