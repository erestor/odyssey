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
	const expectDeath = (w, text) => expect(w.over).toBe(text);

	it('Silver warns about the shelf, and the second try brings it down on Marinel', async () => {
		const w = await Walkthrough.at('ted');
		await w.goTo('silverFlat', 'door');
		await w.interact('sierraShelf');
		expect(w.said[0]).toBe('silverFlat.handsOffThatShelfHangs');
		expect(w.over).toBeNull();

		await w.interact('sierraShelf');
		expect(w.said).toContain('silverFlat.youSeeOneWrongClick');
		expectDeath(w, 'silverFlat.killedByFortyOneSierra');
	});

	it('Ted has nothing to say about the shelf once he is gone', async () => {
		const w = await Walkthrough.at('silver');
		await w.goTo('silverFlat', 'door');
		await w.interact('sierraShelf');
		await w.interact('sierraShelf');
		expect(w.said).not.toContain('silverFlat.youSeeOneWrongClick');
		expect(w.over).not.toBeNull();
	});

	it('a bus on Ruská warns whoever steps off the kerb, and the second step ends under it', async () => {
		const w = await Walkthrough.at('elba');
		await w.goTo('ruska', 'map');
		await w.interact('road', { x: 210, y: 175 });
		expect(w.said).toContain('ruska.oneMoreStepAndIm');
		expect(w.over).toBeNull();

		await w.interact('road', { x: 210, y: 175 });
		expect(w.said).toContain('ruska.inLucasArtsGameBusWould');
		expectDeath(w, 'ruska.marinelSmithCrossedRoadTen');
	});

	it('Marinel meets the bus on Ruská where the road was clicked, and is back on the kerb after the warning', async () => {
		const w = await Walkthrough.at('elba'),
			area = WalkArea.fromDefinition(definition.rooms.ruska.walkArea);

		for (const [from, point] of [[{ x: 100, y: 180 }, { x: 210, y: 175 }], [{ x: 245, y: 142 }, { x: 290, y: 180 }]]) {
			await w.goTo('ruska', 'map');
			Object.assign(w.player, from);
			w.state.flags.warnedRoad = false;
			await w.interact('road', point);
			expect(area.contains(w.player)).toBeTrue();
			expect(w.flag('ruskaBus')).toBeNull();

			await w.interact('road', point);
			expect(w.player).toEqual(jasmine.objectContaining(point));
			expect(w.flag('ruskaBus')).toEqual(jasmine.objectContaining(point));
		}
	});

	it('Ted waits across Ruská from where Marinel comes, and the way to him leads over the zebra crossing', async () => {
		const w = await Walkthrough.at('elba'),
			area = WalkArea.fromDefinition(definition.rooms.ruska.walkArea);

		await w.goTo('ruska', 'map');
		const ted = w.actors.get('ted'),
			path = area.findPath(w.player, ted);

		expect(area.contains(ted)).toBeTrue();
		expect(path.at(-1)).toEqual({ x: ted.x, y: ted.y });
		expect(path.length).toBeGreaterThan(1);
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
		await w.answer('fisherman.youFishWithSubmachineGun', 'fisherman.goodLuck').interact('fisherman');
		expect(w.choices[0]).not.toContain('fisherman.youreOneOfTerroristsWhat');
		expect(w.said).toContain('fisherman.peopleAskMeAbout');
		expect(w.over).toBeNull();

		await w.answer('fisherman.youreOneOfTerroristsWhat').interact('fisherman');
		expectDeath(w, 'river.marinelSmithWasBestBait');
	});

	it('a joke about a bomb at the New York customs ends in prison for good', async () => {
		const w = await Walkthrough.at('kennedy');
		await w.goTo('nyAirport', 'plane');
		await w.look('sign');
		expect(w.said).toEqual(['nyAirport.noFruitNoMeatNo']);
		await w.answer('nyAirport.onlyBombInBriefcase').interact('checks');
		expectDeath(w, 'nyAirport.twentyYearsForOneJoke');
		expect(w.room.id).toBe('nyAirport');
	});

	it('the other answers at the New York customs lead to the cell', async () => {
		const w = await Walkthrough.at('kennedy');
		await w.goTo('nyAirport', 'plane');
		await w.answer('nyAirport.noSir').interact('checks');
		expect(w.over).toBeNull();
		expect(w.room.id).toBe('prisonCell');
	});
});
