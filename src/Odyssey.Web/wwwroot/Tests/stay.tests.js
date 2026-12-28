import { Game } from '../App/engine/game.js';

describe('stay', () => {
	let game, stays, done;

	const click = (x, y) => game._handleClick({ x, y, button: 0 }),
		targets = {
			50: { definition: { walkTo: { x: 60, y: 180 }, interact: () => done.push('door') }, point: { x: 50, y: 180 } },
			10: { definition: { exit: { room: 'hall' } }, point: { x: 10, y: 180 } }
		};

	//a game in a room that makes the player stay, with a door and an exit in it
	beforeEach(() => {
		stays = true;
		done = [];
		game = Object.assign(Object.create(Game.prototype), {
			definition: { player: 'marinel' },
			actors: new Map([['marinel', { face: () => {} }]]),
			room: { definition: { stay: () => stays ? () => done.push('stay') : null } },
			input: {},
			items: {},
			sounds: { play: () => {} },
			busy: 0,
			cameraX: 0,
			_stopIdle: () => {},
			_targetAt: x => targets[x] ?? null,
			walkActor: async () => done.push('walk'),
			enterRoom: async id => done.push(id)
		});
	});

	it('click on the floor runs the script of the room instead of walking', async () => {
		await click(150, 180);
		expect(done).toEqual(['stay']);
	});

	it('click on an object runs its handler without walking', async () => {
		await game._interact(targets[50], 'interact', { x: 50, y: 180 });
		expect(done).toEqual(['door']);
	});

	it('click on an exit still walks there and leaves', async () => {
		await game._interact(targets[10], 'interact', { x: 10, y: 180 });
		expect(done).toEqual(['walk', 'hall']);
	});

	it('click walks as usual once the room gives no script', async () => {
		stays = false;
		await click(150, 180);
		await game._interact(targets[50], 'interact', { x: 50, y: 180 });
		expect(done).toEqual(['walk', 'walk', 'door']);
	});
});
