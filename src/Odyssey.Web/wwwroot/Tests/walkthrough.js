import { Actor } from '../App/engine/actor.js';
import { createApi } from '../App/engine/api.js';
import { checkpointsUpTo } from '../App/engine/checkpoints.js';
import { Game } from '../App/engine/game.js';
import { Room } from '../App/engine/room.js';
import { findCombination, resolveInteraction } from '../App/engine/rules.js';
import { GameState } from '../App/engine/state.js';
import definition from '../App/game/index.js';

//thrown to leave the script when the player dies
const gameOver = new Error('game over');

//plays the story through the real scripts of the game content without a screen, for the walkthrough tests.
//texts, walks and waits finish at once, choices are answered from the list the test gives with answer, and every action checks
//that the player could really do it: the target can be clicked in the current room and the item is in the inventory.
//every text must be a key with an English text. said holds the keys of the lines spoken during the last action; a default reply shows as '[look]', '[interact]', '[useItem]' or '[combine]'.
//choices holds the keys of the options of every choice and dialog offered during the last action.
//over holds the key of the text of the game over screen when the last action killed the player; it cuts the script short, as in the game.
export class Walkthrough {
	constructor() {
		this.definition = definition;
		this.items = definition.items;
		this.state = new GameState();
		this.actors = new Map(Object.entries(definition.actors).map(([id, actor]) => [id, new Actor(id, actor)]));
		this.room = null;
		this.time = 0;
		this.pickups = [];
		this.said = [];
		this.choices = [];
		this.answers = [];
		this.over = null;
		this._rooms = new Map();
		this.sounds = { play: id => this._checkSound(id), playIfQuiet: id => this._checkSound(id) };
		this.api = createApi(this);
	}

	//a new game at its start, with the answers for the choices of the opening scenes
	static async start(...answers) {
		const walkthrough = new Walkthrough();
		await walkthrough.answer(...answers).goTo(definition.start.room, definition.start.entry);
		return walkthrough;
	}

	//a new game jumped to the checkpoint, as the checkpoint menu does it
	static async at(checkpointId) {
		const walkthrough = new Walkthrough(),
			checkpoints = checkpointsUpTo(definition.checkpoints, checkpointId);

		if (!checkpoints)
			throw new Error(`unknown checkpoint '${checkpointId}'`);

		for (const checkpoint of checkpoints) {
			await checkpoint.apply(walkthrough.api);
			walkthrough.state.visited[checkpoint.room] = true;
		}
		const last = checkpoints.at(-1);
		await walkthrough.enterRoom(last.room, last.entry);
		walkthrough.said = [];
		return walkthrough;
	}

	get player() {
		return this.actors.get(definition.player);
	}

	//player actions

	//answers for the next choices, dialog options or typing, in order: the key of an option, null to let a timed choice run out,
	//or for the terminal the text typed and entered
	answer(...answers) {
		this.answers.push(...answers);
		return this;
	}

	look(targetId) {
		return this._act('look', targetId);
	}

	//the point is where the click falls, for a target whose script asks for it
	interact(targetId, point) {
		return this._act('interact', targetId, null, point);
	}

	use(item, targetId) {
		return this._act('useItem', targetId, item);
	}

	//a click on the floor, where the player walks unless the room makes him stay
	walk(x, y) {
		return this._perform(() => {
			const stay = this.room.definition.stay?.(this.api);
			return stay ? stay(this.api) : this.walkActor(this.player, { x, y });
		});
	}

	lookAtItem(item) {
		return this._perform(() => {
			this._checkHas(item);
			return this._run(this.items[item].look, 'look');
		});
	}

	combine(item, other) {
		return this._perform(() => {
			this._checkHas(item);
			this._checkHas(other);
			return this._run(findCombination(this.items, item, other), 'combine');
		});
	}

	//jumps to a room without walking there, for travel the tests do not need to repeat
	goTo(room, entry) {
		return this._perform(() => this.enterRoom(room, entry));
	}

	//whether an actor or object of the current room can be clicked now
	canClick(id) {
		return !!this._target(id);
	}

	//whether a place on the current map is greyed out
	isDone(id) {
		return this.room.objects.find(object => object.id === id).isDone(this.api);
	}

	has(item) {
		return this.state.inventory.includes(item);
	}

	flag(name) {
		return this.state.flags[name];
	}

	//whether the story has reached the checkpoint, by its done test
	reached(checkpointId) {
		return definition.checkpoints.find(checkpoint => checkpoint.id === checkpointId).done(this.api);
	}

	//services of the game used by the script api

	say(actorId, text) {
		(Array.isArray(text) ? text : [text]).forEach(line => this.said.push(this._checkText(line)));
		return Promise.resolve();
	}

	wait(ms) {
		this.time += ms;
		this.actors.forEach(actor => actor.update(ms));
		return Promise.resolve();
	}

	walkActor(actor, point) {
		actor.x = point.x;
		actor.y = point.y;
		return Promise.resolve(true);
	}

	async enterRoom(id, entryName) {
		if (this.room)
			await this.room.definition.onLeave?.(this.api);

		if (!definition.rooms[id])
			throw new Error(`unknown room '${id}'`);

		if (!this._rooms.has(id))
			this._rooms.set(id, new Room(id, definition.rooms[id]));

		const room = this._rooms.get(id),
			entry = room.entry(entryName),
			from = this.room?.id,
			firstVisit = !this.state.visited[id];

		this.player.restore({ room: room.isMap ? null : id, x: entry.x, y: entry.y, dir: entry.dir ?? 'S', sitting: entry.sitting });
		this.state.visited[id] = true;
		this.state.room = id;
		this.room = room;
		room.definition.beforeEnter?.(this.api, { from });
		await room.definition.onEnter?.(this.api, { firstVisit, entry: entryName, from });
	}

	choose(texts, { timeout } = {}) {
		texts.forEach(text => this._checkText(text));
		this.choices.push(texts);
		const answer = this._nextAnswer(texts.join(' / '));
		if (answer === null) {
			if (!timeout)
				throw new Error(`the choice has no timeout to run out: ${texts.join(' / ')}`);

			return Promise.resolve(-1);
		}

		const index = texts.indexOf(answer);
		if (index < 0)
			throw new Error(`'${answer}' is not offered: ${texts.join(' / ')}`);

		return Promise.resolve(index);
	}

	//as the terminal, an answer that matches one of stopAt resolves before Enter is pressed
	type({ prompt = '', stopAt = [] } = {}) {
		const answer = this._nextAnswer(`typing at '${prompt}'`);
		if (answer === null)
			return Promise.resolve(null);

		const stopped = stopAt.some(stop => stop.toLowerCase() === answer.toLowerCase());
		return Promise.resolve({ text: answer, entered: !stopped });
	}

	cutscene(script) {
		return script(this.api);
	}

	gameOver(text) {
		this.over = this._checkText(text);
		throw gameOver;
	}

	quitToTitle() {
		this.quit = true;
	}

	removeItem(id) {
		this.state.inventory = this.state.inventory.filter(item => item !== id);
	}

	_nextAnswer(question) {
		if (!this.answers.length)
			throw new Error(`no answer given for ${question}`);

		return this.answers.shift();
	}

	_act(verb, targetId, item = null, point = undefined) {
		return this._perform(() => {
			const target = this._target(targetId);
			if (!target)
				throw new Error(`'${targetId}' cannot be clicked in room '${this.room.id}'`);

			if (item)
				this._checkHas(item);

			const result = resolveInteraction(target.definition, verb, item, this.items, targetId);
			if (result.pickUp)
				return this.pickUp(targetId);

			if (result.exit)
				return this.enterRoom(result.exit.room, result.exit.entry);

			return this._run(result.script, result.reply, target.definition, point);
		});
	}

	async _perform(action) {
		this.said = [];
		this.choices = [];
		this.over = null;
		try {
			await action();
		}
		catch (error) {
			if (error !== gameOver)
				throw error;
		}

		if (this.answers.length)
			throw new Error(`answers left unused: ${this.answers.join(' / ')}`);
	}

	_run(script, reply, ...args) {
		if (script)
			return script(this.api, ...args);

		this.said.push(`[${reply}]`);
	}

	//an actor or an object of the current room the player can click now
	_target(id) {
		const actor = this.actors.get(id);
		if (actor?.room === this.room.id && actor.interactive)
			return { definition: actor.definition };

		const object = this.room.objects.find(candidate => candidate.id === id);
		if (object?.interactive && object.isVisible(this.api))
			return { definition: object.definition };

		return null;
	}

	_checkText(key) {
		if (definition.languages.en.strings[key] === undefined)
			throw new Error(`no text for '${key}'`);

		return key;
	}

	//a sound that does not exist would only be a warning in the console of the game
	_checkSound(id) {
		if (id && !definition.sounds[id])
			throw new Error(`unknown sound '${id}'`);
	}

	_checkHas(item) {
		if (!this.has(item))
			throw new Error(`the player does not have '${item}' (has ${this.state.inventory.join(', ')})`);
	}
}

//the engine's own handling of dialogs, items and picking up, so the walkthroughs follow the same rules as the game
Object.assign(Walkthrough.prototype, {
	runDialog: Game.prototype.runDialog,
	addItem: Game.prototype.addItem,
	pickUp: Game.prototype.pickUp
});
