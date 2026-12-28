import { Game } from '../App/engine/game.js';
import { GameState } from '../App/engine/state.js';

describe('chatter', () => {
	let game;

	const talk = [['ann', 'one'], ['bob', 'two']],
		shown = () => game.texts.map(line => line.text),
		//in steps, as the lines and the pauses between them follow one another
		pass = ms => {
			for (let time = 0; time < ms; time += 50) {
				game.time += 50;
				game._updateTexts(50);
				game._updateChatter(50);
			}
		};

	//a game in which two actors talk to each other
	beforeEach(() => {
		game = Object.assign(Object.create(Game.prototype), {
			definition: {},
			settings: {},
			state: new GameState(),
			actors: new Map(['ann', 'bob', 'player'].map(id => [id, { id }])),
			room: { definition: { chatter: () => [talk] } },
			time: 0,
			busy: 0,
			cutscenes: 0,
			texts: [],
			t: text => text,
			_looks: 0,
			_timers: [],
			_roomShown: -Infinity,
			_chatter: { topic: 0, opening: null, line: 0, wait: 0, showing: null }
		});
		pass(1850);
	});

	it('chatter goes on while the player looks at something', async () => {
		expect(shown()).toEqual(['one']);
		const look = game._look(() => game.say('player', 'a long look at the thing over there in the corner'));
		pass(500);
		expect(shown()).toEqual(['one', 'a long look at the thing over there in the corner']);
		pass(1800);
		expect(shown()).toEqual(['a long look at the thing over there in the corner', 'two']);
		game._skipLines();
		expect(shown()).toEqual(['two']);
		await look;
		pass(50);
		expect(shown()).toEqual(['two']);
	});

	it('any other script cuts the chatter short and the line comes again', async () => {
		const script = game.run(() => game.say('player', 'hello'));
		pass(50);
		expect(shown()).toEqual(['hello']);
		game._skipLines();
		await script;
		pass(4100);
		expect(shown()).toEqual(['one']);
	});

	it('a conversation that has changed starts from its beginning', () => {
		pass(2200);
		expect(shown()).toEqual(['two']);
		game._skipLines();
		game.room.definition.chatter = () => [[['bob', 'three'], ['ann', 'four']]];
		pass(1900);
		expect(shown()).toEqual(['three']);
	});
});
