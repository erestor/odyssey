import { Actor } from './actor.js';
import { createApi } from './api.js';
import { Assets } from './assets.js';
import { clamp } from './canvas.js';
import { checkpointsUpTo, nextCheckpoint } from './checkpoints.js';
import { defaultSettings, logicalHeight, logicalWidth, renderProfiles, textTiming, timing } from './config.js';
import { createCostume } from './costumes.js';
import { Display } from './display.js';
import { Translator } from './i18n.js';
import { IdleAction } from './idle.js';
import { Input } from './input.js';
import { MusicPlayer } from './music.js';
import { Room } from './room.js';
import { availableOptions, choiceOrder, findCombination, moveCamera, nextIdleAction, resolveInteraction, textShift } from './rules.js';
import { SoundPlayer } from './sound.js';
import { GameState } from './state.js';
import { Storage } from './storage.js';
import { TextRenderer } from './text.js';
import { validateGame } from './validate.js';
import { Cursor } from './ui/cursor.js';
import { DialogChoices } from './ui/dialog-choices.js';
import { iconHeight, iconWidth, InventoryPanel } from './ui/inventory.js';
import { drawMenuButton, Menu, menuButtonContains } from './ui/menu.js';
import { openCheckpointMenu, openGameOverMenu, openPauseMenu, openTitleMenu } from './ui/screens.js';
import { Terminal } from './ui/terminal.js';
import { colors } from './ui/theme.js';

const pauseKeys = ['p', 'P', 'Pause'];

const defaultMessages = {
	look: ['engine.nothingSpecial', 'engine.justWhatItLooksLike', 'engine.interestingNotReally'],
	interact: ['engine.cantDoAnything', 'engine.wontWork', 'engine.nope'],
	useItem: ['engine.doesntWork', 'engine.dontThinkSo', 'engine.whyWouldI'],
	combine: ['engine.dontGoTogether', 'engine.doesntWork'],
	useLabel: 'engine.useItem',
	useWithLabel: 'engine.useItemWithTarget',
	emptyInventory: 'engine.emptyPockets',
	saved: 'engine.gameSaved'
};

//runs the game: the main loop, routing of input, rooms, actors, speech, scripts, saving and loading.
//options.dev enables the development tools (story checkpoints on F9 and F10), options.checkpoint jumps to a checkpoint at start
export class Game {
	constructor(container, definition, options = {}) {
		this.definition = definition;
		this.options = options;
		this.items = definition.items ?? {};
		this.messages = { ...defaultMessages, ...definition.messages };
		this.storage = new Storage(definition.id);
		this.settings = this.storage.loadSettings(defaultSettings);
		this.translator = new Translator(definition.language, definition.languages);
		if (!this.translator.languages[this.settings.language])
			this.settings.language = this.translator.preferred(navigator.languages ?? []);

		this.display = new Display(container);
		this.input = new Input(this.display);
		this.assets = new Assets(definition.assetsUrl ?? 'Assets/');
		this.music = new MusicPlayer(definition.music ?? {});
		this.sounds = new SoundPlayer(definition.sounds ?? {});
		this.api = createApi(this);
		this.cursor = new Cursor(this);
		this.text = null;
		this.mode = 'loading';
		this.paused = false;
		this.state = null;
		this.room = null;
		this.actors = new Map(Object.entries(definition.actors ?? {}).map(([id, actor]) => [id, new Actor(id, actor)]));
		this.itemIcons = new Map();
		this.titlePicture = null;
		this.overlays = [];
		this.texts = [];
		this.busy = 0;
		this._looks = 0;
		this.cutscenes = 0;
		this.heldItem = null;
		this.pickups = [];
		this.hover = null;
		this.cameraX = 0;
		this.cameraScroll = 0;
		this.time = 0;
		this.fade = { level: 0, target: 0, resolve: null };
		this._renderScale = 0;
		this._rooms = new Map();
		this._timers = [];
		this._textEnded = -Infinity;
		this._roomShown = -Infinity;
		this._lastSave = null;
		this._idle = null;
		this._idleWait = timing.idleMax;
		this._idlePointer = {};
		this._last = 0;
		this._accumulator = 0;
	}

	get player() {
		return this.actors.get(this.definition.player);
	}

	async start() {
		validateGame(this.definition).forEach(problem => console.warn(problem));
		await this.applySettings();
		this.mode = 'title';
		this.music.play(this.definition.titleMusic);
		await openTitleMenu(this);
		requestAnimationFrame(now => this._frame(now));
		if (this.options.dev && this.options.checkpoint)
			await this.jumpToCheckpoint(this.options.checkpoint);
	}

	async applySettings() {
		const settings = this.settings,
			profile = renderProfiles[settings.profile] ?? renderProfiles.vga;

		this.display.configure({ renderScale: profile.renderScale, scaleMode: settings.scaleMode, aspectCorrection: settings.aspectCorrection });
		if (profile.renderScale !== this._renderScale) {
			this._renderScale = profile.renderScale;
			this.assets.configure({ renderScale: profile.renderScale, suffixes: profile.assetSuffixes });
			this.text = new TextRenderer(profile.renderScale);
			await this._loadResources();
		}
		this.music.setVolume(settings.music);
		this.sounds.setVolume(settings.sound);
		this.translator.use(settings.language);
		this.display.hint.textContent = this.t('engine.turnDevice');
		this.storage.saveSettings(settings);
	}

	//the text of a key in the current language, see i18n.js
	t(text, values = null) {
		return this.translator.translate(text, values);
	}

	//game flow

	async newGame() {
		this.closeAllOverlays();
		this._reset(new GameState());
		const start = this.definition.start;
		await this.enterRoom(start.room, start.entry);
	}

	//starts a new game and applies every checkpoint up to the one with the id, then enters the room the last one names
	async jumpToCheckpoint(id) {
		const checkpoints = checkpointsUpTo(this.definition.checkpoints ?? [], id);
		if (!checkpoints) {
			console.warn(`Unknown checkpoint: ${id}`);
			return;
		}

		this.closeAllOverlays();
		this._reset(new GameState());
		for (const checkpoint of checkpoints) {
			await checkpoint.apply(this.api);
			this.state.visited[checkpoint.room] = true;
		}
		this.pickups = [];
		const last = checkpoints.at(-1);
		await this.enterRoom(last.room, last.entry);
	}

	async loadGame(slot) {
		const record = await this.storage.load(slot);
		if (record)
			await this._restore(record);
	}

	async saveGame(slot) {
		this.state.actors = Object.fromEntries([...this.actors].map(([id, actor]) => [id, actor.toJSON()]));
		//a copy, as the state goes on changing
		this._lastSave = { label: this.room.name, savedAt: Date.now(), state: new GameState(this.state.toJSON()).toJSON() };
		await this.storage.save(slot, this._lastSave);
	}

	//the player died or lost: the script that led here never goes on, and the menu offers the way back to the last save, see restart
	async gameOver(text) {
		this.skipTexts();
		this.music.play(null);
		this.sounds.play(this.definition.interfaceSounds?.gameOver);
		await this._fadeTo(1);
		openGameOverMenu(this, text);
		this._fadeTo(0);
		return new Promise(() => {});
	}

	//goes back to where the game was last saved, by itself or by the player, or loaded. The record is kept in memory, because the autosave
	//in the storage may come from another game than the one the player has loaded
	restart() {
		return this._lastSave ? this._restore(this._lastSave) : this.newGame();
	}

	quitToTitle() {
		this.closeAllOverlays();
		this._reset(null);
		this.mode = 'title';
		this.fade.level = 0;
		this.music.play(this.definition.titleMusic);
		openTitleMenu(this);
	}

	//a room change by a script is part of its scene: right after a line it waits first, so the line does not vanish in the fade,
	//and the inventory button stays hidden as in a cutscene until the new room's script takes over. The player's own exits do neither
	async enterRoom(id, entryName, byScript = true) {
		let scene = byScript ? 1 : 0;
		this.busy++;
		this.cutscenes += scene;
		try {
			if (this.room) {
				await this.room.definition.onLeave?.(this.api);
				const pause = textTiming.pauseMs - (this.time - this._textEnded);
				if (byScript && pause > 0)
					await this.wait(pause);

				await this._fadeTo(1);
			}

			this.skipTexts();
			const room = await this._getRoom(id),
				entry = room.entry(entryName),
				player = this.player,
				from = this.room?.id,
				firstVisit = !this.state.visited[id];

			this.sounds.play(entry.sound);
			player.restore({ room: room.isMap ? null : id, x: entry.x, y: entry.y, dir: entry.dir ?? 'S', sitting: entry.sitting });
			this.state.visited[id] = true;
			room.definition.beforeEnter?.(this.api, { from });
			this._showRoom(room);
			await this._fadeTo(0);
			this._roomShown = this.time;
			this.cutscenes -= scene;
			scene = 0;
			await room.definition.onEnter?.(this.api, { firstVisit, entry: entryName, from });
		}
		finally {
			this.busy--;
			this.cutscenes -= scene;
		}
		this._autosave();
	}

	//scripting services used by the api

	say(actorId, text, atLeast = 0) {
		if (Array.isArray(text))
			return this._sayLines(actorId, text);

		//a script that enters a room lets the player look at it before anybody speaks; narration is a caption and shows at once
		const pause = textTiming.pauseMs - (this.time - this._roomShown);
		if (actorId && this.busy && pause > 0)
			return this.wait(pause).then(() => this.say(actorId, text));

		text = this.t(String(text));
		const actor = actorId ? this.actors.get(actorId) : null;
		this.texts.filter(line => line.actor === actor).forEach(line => this._finishText(line));
		return new Promise(resolve => {
			const duration = Math.max(textTiming.minMs, String(text).length * textTiming.charMs) /
					(textTiming.speeds[this.settings.textSpeed] ?? textTiming.speeds.normal),
				remaining = Math.max(atLeast, duration);

			this.texts.push({ actor, text, color: actor?.talkColor ?? this.definition.narratorColor ?? '#ffff80', remaining, resolve });
			if (actor)
				actor.talking = true;
		});
	}

	skipTexts() {
		[...this.texts].forEach(line => this._finishText(line));
	}

	wait(ms) {
		return new Promise(resolve => this._timers.push({ remaining: ms, resolve }));
	}

	walkActor(actor, point) {
		if (!this.room || actor.room !== this.room.id) {
			actor.x = point.x;
			actor.y = point.y;
			return Promise.resolve(true);
		}
		return actor.walk(this.room.walkArea.findPath(actor, point));
	}

	async cutscene(script) {
		this.cutscenes++;
		this.busy++;
		try {
			await script(this.api);
		}
		finally {
			this.cutscenes--;
			this.busy--;
		}
	}

	//runs a script as a blocking interaction; errors are logged so a broken script does not freeze the game
	async run(script, ...args) {
		//what the player does is answered at once, also right after entering a room
		this._roomShown = -Infinity;
		this.busy++;
		try {
			await script(this.api, ...args);
		}
		catch (error) {
			console.error(error);
		}
		finally {
			this.busy--;
		}
	}

	//settings are { timeout, shuffle }: when the timeout in milliseconds runs out, the choice resolves -1. Shuffle shows the options in
	//random order, all of them for true or only the first ones for a number, so an exit can stay last; the index resolved is the original one
	choose(texts, { timeout, shuffle } = {}) {
		const order = choiceOrder(texts.length, shuffle);
		return new Promise(resolve => this.openOverlay(new DialogChoices(this, order.map(index => this.t(texts[index])),
			index => resolve(index < 0 ? index : order[index]), timeout)));
	}

	//options are { lines, prompt, text, stopAt, maxLength }, see Terminal
	type(options) {
		return new Promise(resolve => this.openOverlay(new Terminal(this, options, resolve)));
	}

	//dialog is an id from the game definition's dialogs, or { id, start, nodes: { name: { options: [{ id, text, once, when, say, run, goto, end }] } } }
	async runDialog(dialog) {
		if (typeof dialog === 'string')
			dialog = this.definition.dialogs[dialog];

		const dialogs = this.state.dialogs;
		if (!dialogs[dialog.id])
			dialogs[dialog.id] = { chosen: [] };

		const chosen = dialogs[dialog.id].chosen;
		let node = dialog.nodes[dialog.start ?? 'root'];
		while (node) {
			const options = availableOptions(node, chosen, this.api);
			if (!options.length)
				return;

			const option = options[await this.choose(options.map(item => item.text))];
			if (!chosen.includes(option.id))
				chosen.push(option.id);

			if (option.say !== false)
				await this.say(this.definition.player, option.text);

			await option.run?.(this.api);
			if (option.end)
				return;

			if (option.goto)
				node = dialog.nodes[option.goto];
		}
	}

	addItem(id) {
		if (this.state.inventory.includes(id))
			return;

		this.state.inventory.push(id);
		this.pickups.push({ item: id, elapsed: 0 });
		this.sounds.playIfQuiet(this.definition.interfaceSounds?.item);
	}

	//picks up an object of the current room that has an item: the item goes to the inventory and the object is gone for good
	async pickUp(objectId) {
		const object = this.room.objects.find(candidate => candidate.id === objectId);
		if (!object?.definition.item || this.state.taken[object.key])
			return;

		this.addItem(object.definition.item);
		this.state.taken[object.key] = true;
		if (object.definition.pickUpText)
			await this.say(this.definition.player, object.definition.pickUpText);
	}

	removeItem(id) {
		this.state.inventory = this.state.inventory.filter(item => item !== id);
		if (this.heldItem === id)
			this.heldItem = null;
	}

	itemName(id) {
		return this.items[id]?.name ?? id;
	}

	//"Use item with target" in the current language; both names are source texts
	useLabel(itemId, targetName = null) {
		const item = this.itemName(itemId);
		return targetName ? this.t(this.messages.useWithLabel, { item, target: targetName }) : this.t(this.messages.useLabel, { item });
	}

	lookAtItem(id) {
		this._look(this.items[id]?.look ?? this._defaultReply('look'));
	}

	combineItems(held, other) {
		const handler = findCombination(this.items, held, other);
		this.heldItem = null;
		this.run(handler ?? this._defaultReply('combine'));
	}

	//overlays (menus, inventory, dialog choices) receive input before the world

	openOverlay(overlay) {
		this.overlays.push(overlay);
	}

	closeOverlay(overlay) {
		this.overlays = this.overlays.filter(item => item !== overlay);
	}

	closeAllOverlays() {
		this.overlays = [];
		this.input.stopTyping();
	}

	openInventory() {
		this.openOverlay(new InventoryPanel(this));
	}

	//main loop

	_frame(now) {
		const elapsed = Math.min(now - (this._last || now), timing.maxFrame);
		this._last = now;
		this._accumulator += elapsed;
		while (this._accumulator >= timing.step) {
			this._update(timing.step);
			this._accumulator -= timing.step;
		}
		this._render();
		requestAnimationFrame(next => this._frame(next));
	}

	_update(dt) {
		for (const event of this.input.poll())
			this._handleEvent(event);

		if (this.paused)
			return;

		this.time += dt;
		this._updateFade(dt);
		this.overlays.forEach(overlay => overlay.update?.(dt));
		if (this.mode !== 'play' || !this.room || this.overlays.some(overlay => overlay.pauses))
			return;

		this.state.playTime += dt;
		if (!this.busy)
			this.room.definition.onUpdate?.(this.api);

		this._updateTimers(dt);
		this._updateTexts(dt);
		this._updateChatter(dt);
		this._updateIdle(dt);
		for (const actor of this._actorsInRoom()) {
			actor.scale = this.room.scaleAt(actor.y);
			actor.depth = this.room.depthAt(actor.y);
			actor.updateWork(this.api);
			actor.update(dt);
		}
		this._updateCamera(dt);
		this._updatePickups(dt);

		const pointer = this.input.pointer;
		this.hover = !this.busy && !this.overlays.length && pointer.inside && !this._isOverButton(pointer.x, pointer.y) ?
			this._targetAt(pointer.x, pointer.y) : null;
	}

	_handleEvent(event) {
		if (this._handlePause(event))
			return;

		const overlay = this.overlays.at(-1);
		this._postponeIdle();
		if (event.type === 'key' && this.options.dev && this._handleDevKey(event.key))
			return;

		if (event.type === 'key' && event.key === 'Escape' && this.mode === 'play' && !(overlay instanceof Menu))
			this._openMenu();
		else if (overlay)
			overlay.handle(event);
		else if (this.mode === 'play' && this.room) {
			if (event.type === 'key')
				this._handleKey(event.key);
			else if (event.type === 'click')
				this._handleClick(event);
		}
	}

	//P or Pause freezes everything where it is, also in the middle of a line, a walk or a fade, and lets it go on again. Unlike the pause
	//menu it stops the time and the sound. Meanwhile other input is ignored, except Escape, which goes on to open the menu
	_handlePause(event) {
		const key = event.type === 'key' ? event.key : null;
		if (this.paused) {
			if (pauseKeys.includes(key) || key === 'Escape')
				this._setPaused(false);

			return key !== 'Escape';
		}

		//on a terminal P is a letter to type
		if (this.mode !== 'play' || !pauseKeys.includes(key) || (key !== 'Pause' && this.overlays.at(-1) instanceof Terminal))
			return false;

		this._setPaused(true);
		return true;
	}

	_setPaused(paused) {
		this.paused = paused;
		this.music.setPaused(paused);
		this.sounds.setPaused(paused);
	}

	//F9 opens the checkpoint menu, F10 completes the part of the story in progress by jumping to the next checkpoint
	_handleDevKey(key) {
		const checkpoints = this.definition.checkpoints ?? [];
		if (key === 'F9') {
			if (!this.overlays.some(overlay => overlay.checkpoints))
				openCheckpointMenu(this, checkpoints);
		}
		else if (key === 'F10') {
			const next = this.state ? nextCheckpoint(checkpoints, this.api) : checkpoints[0];
			if (next)
				this.jumpToCheckpoint(next.id);
		}
		else
			return false;

		return true;
	}

	//Escape opens the menu whatever is going on, over a scene, a dialog, the inventory or the terminal; in a menu it goes back
	_openMenu() {
		if (!this.room)
			return;

		this._stopIdle();
		openPauseMenu(this);
	}

	_handleKey(key) {
		if (key === '.' || key === ' ')
			this._skipLines();
		else if ((key === 'i' || key === 'I') && !this.busy) {
			this._stopIdle();
			this.openInventory();
		}
		else if (key === 'f' || key === 'F')
			this.display.toggleFullscreen();
	}

	_handleClick({ x, y, button }) {
		if (this.busy) {
			this._skipLines();
			return;
		}

		this._stopIdle();
		if (InventoryPanel.buttonContains(x, y)) {
			this.openInventory();
			return;
		}

		if (this.input.touch && menuButtonContains(x, y)) {
			openPauseMenu(this);
			return;
		}

		const target = this._targetAt(x, y),
			point = { x: x + Math.round(this.cameraX), y };

		if (button === 2) {
			if (this.heldItem)
				this.heldItem = null;
			else if (target)
				this._interact(target, 'look', point);
		}
		else if (target)
			this._interact(target, this.heldItem ? 'useItem' : 'interact', point);
		else if (!this.room.isMap) {
			const stay = this.room.definition.stay?.(this.api);
			if (stay)
				this.run(stay);
			else
				this.walkActor(this.player, point);
		}
	}

	//walks the player to the target (except when just looking, on a map, when its walkTo is false or while the room makes him stay) and runs
	//the matching handler of its definition, which also gets the clicked point
	async _interact(target, verb, point) {
		const player = this.player,
			definition = target.definition,
			item = this.heldItem,
			//he may still leave the room
			stays = !definition.exit && !!this.room.definition.stay?.(this.api),
			partner = verb === 'look' || stays ? null : target.actor;

		if (verb === 'useItem')
			this.heldItem = null;

		if (verb === 'look')
			player.face(target.point);
		else if (!this.room.isMap && definition.walkTo !== false && !stays) {
			const arrived = await this.walkActor(player, this._walkDestination(target, point));
			if (!arrived)
				return;

			player.face(definition.walkTo?.dir ?? target.point);
		}
		partner?.attend(player);
		const script = this._script(target, verb, item);
		await (verb === 'look' ? this._look(script, definition, point) : this.run(script, definition, point));
		partner?.attend(null);
	}

	//the talk among the actors of the room goes on while the player looks at something, see chatter
	async _look(script, ...args) {
		this._looks++;
		await this.run(script, ...args);
		this._looks--;
	}

	_script(target, verb, item) {
		const definition = target.definition,
			result = resolveInteraction(definition, verb, item, this.items, definition.id ?? target.actor?.id);

		if (result.pickUp)
			return () => this.pickUp(target.object.id);

		if (result.exit)
			return () => {
				this.sounds.play(result.exit.sound);
				return this.enterRoom(result.exit.room, result.exit.entry, false);
			};

		return result.script ?? this._defaultReply(result.reply);
	}

	_defaultReply(kind) {
		return g => g.say(g.random(this.messages[kind]));
	}

	_walkDestination(target, point) {
		const walkTo = target.definition.walkTo;
		if (walkTo)
			return walkTo;

		if (target.actor) {
			const actor = target.actor,
				side = this.player.x < actor.x ? -1 : 1;

			return { x: actor.x + side * 24 * actor.scale, y: actor.y };
		}
		return point;
	}

	_isOverButton(x, y) {
		return InventoryPanel.buttonContains(x, y) || this.input.touch && menuButtonContains(x, y);
	}

	_targetAt(x, y) {
		const roomX = x + Math.round(this.cameraX),
			actor = this._actorsInRoom()
				.filter(candidate => candidate !== this.player && candidate.interactive && candidate.contains(roomX, y))
				.sort((a, b) => b.y - a.y)[0];

		if (actor)
			return { name: actor.name, definition: actor.definition, actor, point: { x: actor.x, y: actor.y } };

		const object = this.room.objectAt(roomX, y, this.api);
		if (object)
			return { name: object.name, definition: object.definition, object, point: { x: roomX, y } };

		return null;
	}

	_actorsInRoom() {
		return [...this.actors.values()].filter(actor => actor.room === this.room?.id && actor.visible);
	}

	_updateTimers(dt) {
		const due = [];
		this._timers = this._timers.filter(timer => {
			timer.remaining -= dt;
			if (timer.remaining > 0)
				return true;

			due.push(timer);
			return false;
		});
		due.forEach(timer => timer.resolve());
	}

	_updateTexts(dt) {
		this.texts.forEach(line => {
			line.remaining -= dt;
		});
		this.texts.filter(line => line.remaining <= 0).forEach(line => this._finishText(line));
	}

	_finishText(line) {
		this.texts = this.texts.filter(item => item !== line);
		if (line.actor && !this.texts.some(item => item.actor === line.actor))
			line.actor.talking = false;

		if (!line.chatter)
			this._textEnded = this.time;

		line.resolve();
	}

	//skips what the player is being told, and the chatter only when it is the only thing said
	_skipLines() {
		const lines = this.texts.filter(line => !line.chatter);
		(lines.length ? lines : this.texts).forEach(line => this._finishText(line));
	}

	//chatter is the talk among the actors of a room while the player is free: the room's chatter(g) gives conversations, lists
	//of [actorId, text], said line after line without stopping the game. It goes on while the player looks at something,
	//any other script cuts it short, and the cut line comes again later.
	//In a room just entered, or when a script has changed what is talked about, it starts from the beginning and as soon as a script would
	_updateChatter(dt) {
		const chatter = this._chatter,
			conversations = this.room.definition.chatter?.(this.api),
			looking = this._looks && !this.cutscenes;

		if (this.busy && !looking || !conversations?.length) {
			const showing = chatter.showing;
			chatter.showing = null;
			chatter.wait = timing.chatterTopic;
			if (this.texts.includes(showing))
				this._finishText(showing);

			return;
		}

		if (chatter.showing && !this.texts.includes(chatter.showing)) {
			chatter.showing = null;
			chatter.line++;
			chatter.wait = timing.chatterLine;
		}

		//a conversation is known by its first text, as chatter(g) may put it together anew each time
		const opening = () => conversations[chatter.topic % conversations.length][0][1];
		if (chatter.opening !== opening())
			Object.assign(chatter, { opening: opening(), line: 0, wait: textTiming.pauseMs });

		chatter.wait -= dt;
		if (chatter.showing || this.texts.length && !looking || chatter.wait > 0)
			return;

		const conversation = conversations[chatter.topic % conversations.length];
		if (chatter.line >= conversation.length) {
			chatter.topic++;
			chatter.opening = opening();
			chatter.line = 0;
			chatter.wait = timing.chatterTopic;
			return;
		}

		const [actorId, text] = conversation[chatter.line],
			actor = actorId ? this.actors.get(actorId) : null;

		//he may be answering the player's look just now
		if (this.texts.some(line => line.actor === actor))
			return;

		this.say(actorId, text);
		chatter.showing = Object.assign(this.texts.at(-1), { chatter: true });
	}

	//while the player does nothing, his character starts one of the game definition's idle actions. The player stays free: a click,
	//the inventory or Escape stops the action, and moving the mouse only puts off the next one. Not while others talk, see chatter
	_updateIdle(dt) {
		const { x, y } = this.input.pointer,
			moved = x !== this._idlePointer.x || y !== this._idlePointer.y,
			actions = this.definition.idle ?? {};

		this._idlePointer = { x, y };
		if (this._idle?.running)
			return;

		if (this._idle || moved || !this._canIdle()) {
			this._idle = null;
			this._postponeIdle();
			return;
		}

		this._idleWait -= dt;
		if (this._idleWait > 0 || !Object.keys(actions).length)
			return;

		this.state.idled = nextIdleAction(Object.keys(actions), this.state.idled);
		this._idle = new IdleAction(actions[this.state.idled.at(-1)], this.api);
	}

	_canIdle() {
		return !this.busy && !this.overlays.length && !this.player.walking && this._actorsInRoom().includes(this.player) &&
			!this.room.definition.chatter?.(this.api)?.length;
	}

	_postponeIdle() {
		this._idleWait = timing.idleMin + Math.random() * (timing.idleMax - timing.idleMin);
	}

	_stopIdle() {
		if (!this._idle)
			return;

		this._idle.stop();
		this._idle = null;
		this.player.stop();
		this.skipTexts();
	}

	async _sayLines(actorId, lines) {
		for (const line of lines)
			await this.say(actorId, line);
	}

	_updateCamera(dt, snap = false) {
		const { width } = this.room,
			playerX = this.player.x;

		if (snap) {
			this.cameraX = clamp(playerX - logicalWidth / 2, 0, Math.max(0, width - logicalWidth));
			this.cameraScroll = 0;
			return;
		}

		const camera = moveCamera({ x: this.cameraX, scroll: this.cameraScroll }, playerX, width, timing.cameraSpeed * dt / 1000);
		this.cameraX = camera.x;
		this.cameraScroll = camera.scroll;
	}

	_fadeTo(level) {
		if (this.fade.level === level)
			return Promise.resolve();

		this.fade.resolve?.();
		return new Promise(resolve => {
			this.fade.target = level;
			this.fade.resolve = resolve;
		});
	}

	//new items drop into the inventory button one after another, but only while it is visible (not in a cutscene)
	_updatePickups(dt) {
		const pickup = this.pickups[0];
		if (!pickup || this.cutscenes)
			return;

		pickup.elapsed += dt;
		if (pickup.elapsed >= timing.pickup)
			this.pickups.shift();
	}

	_updateFade(dt) {
		const fade = this.fade;
		if (!fade.resolve)
			return;

		const step = dt / timing.fade;
		fade.level = fade.level < fade.target ? Math.min(fade.target, fade.level + step) : Math.max(fade.target, fade.level - step);
		if (fade.level === fade.target) {
			const resolve = fade.resolve;
			fade.resolve = null;
			resolve();
		}
	}

	async _restore(record) {
		this.closeAllOverlays();
		this._reset(new GameState(record.state));
		this._lastSave = record;
		for (const [id, data] of Object.entries(this.state.actors))
			this.actors.get(id)?.restore(data);

		this._showRoom(await this._getRoom(this.state.room));
		await this._fadeTo(0);
	}

	_reset(state) {
		this._stopIdle();
		this._lastSave = null;
		this.state = state;
		this.room = null;
		this.texts = [];
		this._timers = [];
		this._chatters = new Map();
		this.heldItem = null;
		this.pickups = [];
		this.hover = null;
		this.busy = 0;
		this._looks = 0;
		this.cutscenes = 0;
		this.fade.level = 1;
		this.fade.resolve = null;
		this.actors.forEach(actor => actor.reset());
		if (state)
			this.mode = 'play';
	}

	_showRoom(room) {
		this.room = room;
		this.state.room = room.id;
		this.hover = null;
		this.music.play(room.definition.music);
		//a room's chatter goes on with the conversation it was in, from its start
		if (!this._chatters.has(room.id))
			this._chatters.set(room.id, { topic: 0 });

		this._chatter = Object.assign(this._chatters.get(room.id), { opening: null, line: 0, wait: timing.chatterTopic, showing: null });
		this._actorsInRoom().forEach(actor => {
			actor.scale = room.scaleAt(actor.y);
		});
		this._updateCamera(0, true);
	}

	async _getRoom(id) {
		let room = this._rooms.get(id);
		if (!room) {
			const definition = this.definition.rooms[id];
			if (!definition)
				throw new Error(`Unknown room: ${id}`);

			room = await Room.load(id, definition, this.assets);
			this._rooms.set(id, room);
			//painting a room can take a few frames; the loop does not catch up on them, so the fade that follows starts from its beginning
			this._last = 0;
		}
		return room;
	}

	//(re)creates everything that depends on the render profile
	async _loadResources() {
		const items = Object.entries(this.items),
			icons = await Promise.all(items.map(async ([id, item]) => [id, await this.assets.picture(item.icon, iconWidth, iconHeight)]));

		this.itemIcons = new Map(icons);
		this.titlePicture = await this.assets.picture(this.definition.titleScreen, logicalWidth, logicalHeight);
		await Promise.all([...this.actors.values()].map(async actor => {
			actor.costume = await createCostume(actor.definition.costume, this.assets);
		}));

		this._rooms.clear();
		if (this.room)
			this.room = await this._getRoom(this.room.id);
	}

	_autosave() {
		if (this.mode === 'play' && this.room)
			this.saveGame(0).catch(error => console.error(error));
	}

	//rendering

	_render() {
		const context = this.display.begin();
		if (this.mode === 'title')
			this._renderTitle(context);
		else if (this.mode === 'play' && this.room) {
			this._renderWorld(context);
			if (!this.overlays.some(overlay => overlay.covers))
				this._renderHud(context);
		}

		this.overlays.forEach(overlay => overlay.draw(context));
		if (this.fade.level > 0) {
			//in the 64 steps of a VGA palette fade
			context.globalAlpha = Math.round(this.fade.level * 63) / 63;
			context.fillStyle = '#000';
			context.fillRect(0, 0, logicalWidth, logicalHeight);
			context.globalAlpha = 1;
		}
		if (this.paused)
			this.text.draw(context, this.t('engine.paused'), 4, 2, { color: colors.title, align: 'left' });

		this.cursor.draw(context);
		this.display.present();
	}

	_renderTitle(context) {
		const picture = this.titlePicture;
		if (picture)
			context.drawImage(picture.source, 0, 0, picture.width, picture.height);

		this.text.drawLogo(context, this.t(this.definition.name ?? ''), logicalWidth / 2, 18);
	}

	_renderWorld(context) {
		const room = this.room,
			camera = Math.round(this.cameraX),
			background = room.background;

		context.save();
		context.translate(-camera, 0);
		if (background)
			context.drawImage(background.source, 0, 0, background.width, background.height);

		const objects = room.objects
				.filter(object => object.hasVisual && object.isVisible(this.api))
				.map(object => ({ baseline: object.baselineNow(this.api), draw: () => object.draw(context, this.time, this.api) })),
			actors = this._actorsInRoom().map(actor => ({ baseline: actor.y, draw: () => actor.draw(context) }));

		[...objects, ...actors]
			.sort((a, b) => a.baseline - b.baseline)
			.forEach(drawable => drawable.draw());

		context.restore();
		this._renderTexts(context, camera);
	}

	_renderTexts(context, camera) {
		const placed = [];
		for (const line of this.texts) {
			const actor = line.actor,
				anchored = actor && actor.room === this.room.id && actor.visible,
				picture = this.text.render(line.text, { color: line.color, maxWidth: anchored ? 200 : 280 });

			let x = logicalWidth / 2, y = 8;
			if (anchored) {
				x = actor.x - camera;
				y = actor.bounds().y - picture.height - 2;
			}
			x = clamp(x, picture.width / 2 + 1, logicalWidth - picture.width / 2 - 1);
			y = clamp(y, 1, logicalHeight - picture.height - 1);
			const box = { x: Math.round(x - picture.width / 2), y: Math.round(y), width: picture.width, height: picture.height };
			//it stays where it was first shown, also when the other line is over
			line.shift = line.shift ?? textShift(box, placed);
			box.y += line.shift;
			placed.push(box);
			context.drawImage(picture.source, box.x, box.y, box.width, box.height);
		}
	}

	_renderHud(context) {
		if (this.cutscenes)
			return;

		const pointer = this.input.pointer,
			pickup = this.pickups[0];

		InventoryPanel.drawButton(context, !this.busy && pointer.inside && InventoryPanel.buttonContains(pointer.x, pointer.y),
			pickup && { icon: this.itemIcons.get(pickup.item), progress: pickup.elapsed / timing.pickup },
			this.definition.inventoryCase?.(this.api) ?? true);

		if (this.input.touch)
			drawMenuButton(context, !this.busy && pointer.inside && menuButtonContains(pointer.x, pointer.y));
		if (this.busy)
			return;

		const label = this.heldItem ? this.useLabel(this.heldItem, this.hover?.name) : this.hover && this.t(this.hover.definition.label ?? this.hover.name);
		if (label)
			this.text.draw(context, label, logicalWidth / 2, logicalHeight - 13, { color: colors.label });
	}
}
