import { Game } from '../App/engine/game.js';
import { WalkArea } from '../App/engine/pathfinding.js';
import { GameState } from '../App/engine/state.js';
import definition from '../App/game/index.js';
import { Walkthrough } from './walkthrough.js';

describe('restart', () => {
	let game, hero, restored;

	//a game that saves to nowhere and shows nothing
	beforeEach(() => {
		hero = { x: 20, toJSON: () => ({ x: hero.x }) };
		restored = [];
		game = Object.assign(Object.create(Game.prototype), {
			room: { name: 'Hall' },
			state: new GameState({ room: 'hall', inventory: ['key'] }),
			actors: new Map([['hero', hero]]),
			storage: { save: () => Promise.resolve(), load: () => Promise.resolve({ state: { room: 'cellar' } }) },
			_lastSave: null,
			_restore: record => restored.push(record.state),
			newGame: () => restored.push('new game')
		});
	});

	it('restart returns to the state as it was when the game was last saved', async () => {
		await game.saveGame(0);
		game.state.inventory.push('lamp');
		game.state.flags.warned = true;
		hero.x = 200;
		game.restart();
		expect(restored.length).toBe(1);
		expect(restored[0]).toEqual(jasmine.objectContaining({ room: 'hall', inventory: ['key'], flags: {}, actors: { hero: { x: 20 } } }));
	});

	it('restart without any save starts a new game', () => {
		game.restart();
		expect(restored).toEqual(['new game']);
	});

	it('loadGame of an empty slot restores nothing', async () => {
		game.storage.load = () => Promise.resolve(undefined);
		await game.loadGame(3);
		expect(restored).toEqual([]);
	});
});

describe('The fatal mistakes', () => {
	const texts = definition.languages.cs.strings,
		expectDeath = (w, text) => {
			expect(w.over).toBe(text);
			[...w.said, ...w.choices.flat(), w.over].filter(line => line !== '...').forEach(line => expect(texts[line]).withContext(line).toBeDefined());
		};

	it('Silver warns about the shelf, and the second try brings it down on Marinel', async () => {
		const w = await Walkthrough.at('ted');
		await w.goTo('silverFlat', 'door');
		await w.interact('sierraShelf');
		expect(w.said[0]).toBe('Hands off! That shelf hangs on one nail. It\'ll kill somebody one day.');
		expect(w.over).toBeNull();

		await w.interact('sierraShelf');
		expect(w.said).toContain('You see? One wrong click and you\'re dead! Sierra!');
		expectDeath(w, 'Killed by forty-one Sierra games. In a LucasArts game this would never have happened.');
	});

	it('Ted has nothing to say about the shelf once he is gone', async () => {
		const w = await Walkthrough.at('silver');
		await w.goTo('silverFlat', 'door');
		await w.interact('sierraShelf');
		await w.interact('sierraShelf');
		expect(w.said).not.toContain('You see? One wrong click and you\'re dead! Sierra!');
		expect(w.over).not.toBeNull();
	});

	it('a bus on Ruská warns whoever steps off the kerb, and the second step ends under it', async () => {
		const w = await Walkthrough.at('elba');
		await w.goTo('ruska', 'map');
		await w.interact('road');
		expect(w.said).toContain('One more step and I\'m dead. I\'d better use the zebra crossing.');
		expect(w.over).toBeNull();

		await w.interact('road');
		expect(w.said).toContain('In a LucasArts game the bus would have missed.');
		expectDeath(w, 'Marinel Smith crossed the road ten metres from a zebra crossing. The bus was on time, for once.');
	});

	it('the pavements of Ruská are joined only by the zebra crossings', () => {
		const area = WalkArea.fromDefinition(definition.rooms.ruska.walkArea);
		expect(area.contains({ x: 210, y: 170 })).toBeFalse();
		expect(area.findPath({ x: 30, y: 186 }, { x: 240, y: 142 }).at(-1)).toEqual({ x: 240, y: 142 });
		expect(area.findPath({ x: 30, y: 186 }, { x: 130, y: 126 }).at(-1)).toEqual({ x: 130, y: 126 });
	});

	it('the fisherman warns about questions, and shoots whoever asks about his work', async () => {
		const w = await Walkthrough.at('brazil');
		await w.goTo('river', 'map');
		await w.answer('You fish with a submachine gun?', 'Good luck.').interact('fisherman');
		expect(w.choices[0]).not.toContain('You\'re one of the terrorists! What have you done with Dundy?');
		expect(w.said).toContain('People ask me about my work. I do not like it when people ask.');
		expect(w.over).toBeNull();

		await w.answer('You\'re one of the terrorists! What have you done with Dundy?').interact('fisherman');
		expectDeath(w, 'Marinel Smith was the best bait of the season. There are fish in the river after all.');
	});

	it('a joke about a bomb at the New York customs ends in prison for good', async () => {
		const w = await Walkthrough.at('kennedy');
		await w.goTo('nyAirport', 'plane');
		await w.look('sign');
		expect(w.said).toEqual(['"No fruit. No meat. No jokes about bombs." The last line is underlined. Twice.']);
		await w.answer('Only the bomb in the briefcase.').interact('checks');
		expectDeath(w, 'Twenty years for one joke. When Marinel Smith gets out, nobody remembers what a floppy disk was.');
		expect(w.room.id).toBe('nyAirport');
	});

	it('the other answers at the New York customs lead to the cell', async () => {
		const w = await Walkthrough.at('kennedy');
		await w.goTo('nyAirport', 'plane');
		await w.answer('No, sir.').interact('checks');
		expect(w.over).toBeNull();
		expect(w.room.id).toBe('prisonCell');
	});
});
