import { IdleAction } from '../App/engine/idle.js';
import definition from '../App/game/index.js';
import { Walkthrough } from './walkthrough.js';

//lets everything that is waiting only for promises finish
const settle = () => new Promise(resolve => setTimeout(resolve));

describe('IdleAction', () => {
	let said, finishLine, api;

	beforeEach(() => {
		said = [];
		api = {
			get time() {
				return 5;
			},
			say: (...args) => {
				said.push(args);
				return new Promise(resolve => {
					finishLine = resolve;
				});
			}
		};
	});

	it('say speaks the lines one after another', async () => {
		const action = new IdleAction(g => g.say(['one', 'two']), api);
		expect(said).toEqual([['one']]);
		finishLine();
		await settle();
		expect(said).toEqual([['one'], ['two']]);
		expect(action.running).toBeTrue();
		finishLine();
		await settle();
		expect(action.running).toBeFalse();
	});

	it('say of another actor keeps the actor for every line', async () => {
		new IdleAction(g => g.say('hermit', ['one', 'two']), api);
		finishLine();
		await settle();
		expect(said).toEqual([['hermit', 'one'], ['hermit', 'two']]);
	});

	it('stop leaves out the rest of the lines and of the script', async () => {
		let finished = false;
		const action = new IdleAction(async g => {
			await g.say(['one', 'two']);
			finished = true;
		}, api);

		action.stop();
		finishLine();
		await settle();
		expect(said).toEqual([['one']]);
		expect(finished).toBeFalse();
	});

	it('script sees the rest of the api unchanged', () => {
		let time = 0;
		new IdleAction(g => {
			time = g.time;
		}, api);

		expect(time).toBe(5);
	});

	it('script that fails is logged and the action ends', async () => {
		spyOn(console, 'error');
		const action = new IdleAction(() => {
			throw new Error('broken');
		}, api);

		await settle();
		expect(console.error).toHaveBeenCalled();
		expect(action.running).toBeFalse();
	});
});

describe('idle actions of the game', () => {
	Object.entries(definition.idle).forEach(([id, script]) => {
		it(`${id} plays, holds only poses there are and has a translation of every line`, async () => {
			const w = await Walkthrough.at('napoleon'),
				random = spyOn(Math, 'random'),
				poses = [];

			Object.defineProperty(w.player, 'pose', { get: () => poses.at(-1) ?? null, set: pose => poses.push(pose) });
			//once for each variant an action may pick at random
			for (const value of [0, 0.2, 0.4, 0.6, 0.8]) {
				random.and.returnValue(value);
				await script(w.api);
			}
			expect(w.said.length).toBeGreaterThan(0);
			expect(w.said.filter(line => !definition.languages.cs.strings[line])).toEqual([]);
			expect(poses.filter(pose => pose && !definition.actors.hero.costume.poses[pose])).toEqual([]);
			expect(w.player.pose).toBeNull();
		});
	});
});
