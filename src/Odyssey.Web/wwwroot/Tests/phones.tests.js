import { Walkthrough } from './walkthrough.js';

//the hotline: the booth in the safe house calls the booths of the places Marinel has been to, and the booths out there call home
describe('Hotline phones', () => {
	it('the house booth connects only to booths of places visited', async () => {
		const w = await Walkthrough.at('arrival');
		await w.interact('booth');
		expect(w.said).toEqual(['The hotline only connects to the booths of places I have been to. So far, none.']);

		await w.goTo('napoleonHouse', 'booth');
		await w.goTo('house', 'booth');
		await w.answer('Hang up.').interact('booth');
		expect(w.choices).toEqual([['Napoleon\'s house, Brno', 'Hang up.']]);
		expect(w.room.id).toBe('house');
		await w.answer('Napoleon\'s house, Brno').interact('booth');
		expect(w.room.id).toBe('napoleonHouse');
	});

	it('the house booth leaves out the Brno booths in Act 2', async () => {
		const w = await Walkthrough.at('act2');
		await w.goTo('house', 'booth');
		await w.interact('booth');
		expect(w.said).toEqual(['The hotline only connects to the booths of places I have been to. So far, none.']);

		await w.goTo('airport', 'map');
		await w.goTo('house', 'booth');
		await w.answer('Prague airport').interact('booth');
		expect(w.choices).toEqual([['Prague airport', 'Hang up.']]);
		expect(w.room.id).toBe('airport');
	});

	it('the booth by Napoleon\'s house calls home', async () => {
		const w = await Walkthrough.at('napoleon');
		await w.interact('booth');
		expect(w.said).toContain('Hello, hotline? Home, please.');
		expect(w.room.id).toBe('house');
	});

	it('the Street booth calls home at once until there is somebody else to call', async () => {
		const w = await Walkthrough.at('feather');
		await w.goTo('street', 'booth');
		await w.interact('booth');
		expect(w.choices).toEqual([]);
		expect(w.room.id).toBe('house');

		const later = await Walkthrough.at('pirate');
		await later.interact('street');
		await later.answer('Hang up.').interact('booth');
		expect(later.choices).toEqual([['Call the safe house.', 'Call the Pirate.', 'Call the Software Police.', 'Hang up.']]);
		expect(later.room.id).toBe('street');
		await later.answer('Call the safe house.').interact('booth');
		expect(later.room.id).toBe('house');
	});

	it('the Street booth calls home at once when both calls are made', async () => {
		const w = await Walkthrough.at('meeting');
		await w.interact('booth');
		expect(w.choices).toEqual([]);
		expect(w.room.id).toBe('house');
	});

	it('the airport booth calls home, and in Act 2 also the clerk once her line is known', async () => {
		const w = await Walkthrough.at('haquel');
		await w.goTo('airport', 'map');
		await w.interact('booth');
		expect(w.said).toContain('Hello, hotline? Home, please.');
		expect(w.room.id).toBe('house');

		const act2 = await Walkthrough.at('kennedy');
		await act2.goTo('airport', 'map');
		await act2.interact('booth');
		expect(act2.room.id).toBe('house');
		await act2.goTo('airport', 'map');
		await act2.look('nameTag');
		await act2.answer('Hang up.').interact('booth');
		expect(act2.choices).toEqual([['Call the clerk\'s direct line.', 'Call home.', 'Hang up.']]);
		expect(act2.room.id).toBe('airport');
		await act2.answer('Call home.').interact('booth');
		expect(act2.room.id).toBe('house');
	});

	it('the New York payphone does not take international calls', async () => {
		const w = await Walkthrough.at('kennedy');
		await w.goTo('nyStreet', 'prison');
		await w.interact('payphone');
		expect(w.said).toContain('A recording: "Your hotline plan does not include international calls. Goodbye."');
		expect(w.room.id).toBe('nyStreet');
	});
});
