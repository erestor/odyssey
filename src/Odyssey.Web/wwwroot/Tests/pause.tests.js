import { Game } from '../App/engine/game.js';
import { Terminal } from '../App/engine/ui/terminal.js';

describe('pause', () => {
	let game, events, sound;

	const press = key => {
		events.push({ type: 'key', key });
		game._update(100);
	};

	//a game in which only the time, the fade and the input go on
	beforeEach(() => {
		events = [];
		sound = [];
		game = Object.assign(Object.create(Game.prototype), {
			mode: 'play',
			room: null,
			paused: false,
			time: 0,
			overlays: [],
			options: {},
			fade: { level: 1, target: 0, resolve: () => {} },
			input: { poll: () => events.splice(0) },
			music: { setPaused: paused => sound.push(paused) },
			sounds: { setPaused: () => {} }
		});
	});

	it('update while paused leaves the time, the fade and the overlays as they are', () => {
		let updates = 0;
		game.overlays = [{ update: () => updates++, handle: () => {} }];
		press('p');
		game._update(100);
		expect(game.paused).toBeTrue();
		expect([game.time, game.fade.level, updates]).toEqual([0, 1, 0]);
		expect(sound).toEqual([true]);
	});

	it('a second pause key lets the game go on', () => {
		press('Pause');
		press('P');
		expect(game.paused).toBeFalse();
		expect(game.time).toBe(100);
		game._update(100);
		expect(game.time).toBe(200);
		expect(sound).toEqual([true, false]);
	});

	it('input while paused is ignored', () => {
		const handled = [];
		game.overlays = [{ handle: event => handled.push(event) }];
		press('p');
		press('1');
		events.push({ type: 'click', button: 0, x: 1, y: 1 });
		game._update(100);
		expect(handled).toEqual([]);
		expect(game.paused).toBeTrue();
	});

	it('P on a terminal is typed and Pause pauses it', () => {
		const typed = [],
			terminal = Object.assign(Object.create(Terminal.prototype), { handle: event => typed.push(event.key) });

		game.overlays = [terminal];
		press('p');
		expect(game.paused).toBeFalse();
		expect(typed).toEqual(['p']);
		press('Pause');
		expect(game.paused).toBeTrue();
	});

	it('the pause key outside a game does nothing', () => {
		game.mode = 'title';
		press('p');
		expect(game.paused).toBeFalse();
	});
});
