import { Walkthrough } from './walkthrough.js';

//the hotline: the booth in the safe house calls the booths of the places Marinel has been to, and the booths out there call home
describe('Hotline phones', () => {
	it('the house booth connects only to booths of places visited', async () => {
		const w = await Walkthrough.at('arrival');
		await w.interact('booth');
		expect(w.said).toEqual(['house.hotlineOnlyConnectsToBooths']);

		await w.goTo('napoleonHouse', 'booth');
		await w.goTo('house', 'booth');
		await w.answer('house.hangUp').interact('booth');
		expect(w.choices).toEqual([['house.napoleonsHouseBrno', 'house.hangUp']]);
		expect(w.room.id).toBe('house');
		await w.answer('house.napoleonsHouseBrno').interact('booth');
		expect(w.room.id).toBe('napoleonHouse');
	});

	it('the house booth leaves out the Brno booths in Act 2', async () => {
		const w = await Walkthrough.at('act2');
		await w.goTo('house', 'booth');
		await w.interact('booth');
		expect(w.said).toEqual(['house.hotlineOnlyConnectsToBooths']);

		await w.goTo('airport', 'map');
		await w.goTo('house', 'booth');
		await w.answer('house.pragueAirport').interact('booth');
		expect(w.choices).toEqual([['house.pragueAirport', 'house.hangUp']]);
		expect(w.room.id).toBe('airport');
	});

	it('the booth on Minská is out of order in Act 2', async () => {
		const w = await Walkthrough.at('act2');
		await w.goTo('street', 'booth');
		await w.interact('booth');
		expect(w.said).toEqual(['street.outOfOrderAndDolphinMask']);
		expect(w.room.id).toBe('street');
	});

	it('the booth by Napoleon\'s house calls home', async () => {
		const w = await Walkthrough.at('napoleon');
		await w.interact('booth');
		expect(w.said).toContain('brno.helloHotlineHomePlease');
		expect(w.room.id).toBe('house');
	});

	it('the booth on Minská calls home at once until there is somebody else to call', async () => {
		const w = await Walkthrough.at('feather');
		await w.goTo('street', 'booth');
		await w.interact('booth');
		expect(w.choices).toEqual([]);
		expect(w.room.id).toBe('house');

		const later = await Walkthrough.at('pirate');
		await later.interact('street');
		await later.answer('pirate.hangUp').interact('booth');
		expect(later.choices).toEqual([['pirate.callSafeHouse', 'pirate.callPirate', 'pirate.callSoftwarePolice', 'pirate.hangUp']]);
		expect(later.room.id).toBe('street');
		await later.answer('pirate.callSafeHouse').interact('booth');
		expect(later.room.id).toBe('house');
	});

	it('the booth on Minská calls home at once when both calls are made', async () => {
		const w = await Walkthrough.at('meeting');
		await w.interact('booth');
		expect(w.choices).toEqual([]);
		expect(w.room.id).toBe('house');
	});

	it('the airport booth calls home, and in Act 2 also the clerk once her line is known', async () => {
		const w = await Walkthrough.at('haquel');
		await w.goTo('airport', 'map');
		await w.interact('booth');
		expect(w.said).toContain('airport.helloHotlineHomePlease');
		expect(w.room.id).toBe('house');

		const act2 = await Walkthrough.at('kennedy');
		await act2.goTo('airport', 'map');
		await act2.interact('booth');
		expect(act2.room.id).toBe('house');
		await act2.goTo('airport', 'map');
		await act2.look('nameTag');
		await act2.answer('airport.hangUp').interact('booth');
		expect(act2.choices).toEqual([['airport.callClerksDirectLine', 'airport.callHome', 'airport.hangUp']]);
		expect(act2.room.id).toBe('airport');
		await act2.answer('airport.callHome').interact('booth');
		expect(act2.room.id).toBe('house');
	});

	it('the New York payphone does not take international calls', async () => {
		const w = await Walkthrough.at('kennedy');
		await w.goTo('nyStreet', 'prison');
		await w.interact('payphone');
		expect(w.said).toContain('nyStreet.recordingYourHotlinePlanDoes');
		expect(w.room.id).toBe('nyStreet');
	});
});
