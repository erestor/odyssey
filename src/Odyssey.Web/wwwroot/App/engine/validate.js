import { logicalHeight, logicalWidth } from './config.js';
import { toPoints } from './geometry.js';
import { engineTranslations } from './i18n.js';
import { trackProblems } from './music.js';
import { WalkArea } from './pathfinding.js';
import { soundProblems } from './sound.js';

//checks the references in a game definition that the engine cannot check while playing:
//a typo in a room, entry, item, dialog node or object id would otherwise fail silently. Returns a list of problems.
export function validateGame(definition) {
	const problems = [],
		rooms = definition.rooms ?? {},
		music = definition.music ?? {},
		sounds = definition.sounds ?? {},
		items = definition.items ?? {},
		actors = definition.actors ?? {},
		report = (where, message) => problems.push(`${where}: ${message}`),
		checkItem = (where, id) => {
			if (!items[id])
				report(where, `unknown item '${id}'`);
		},
		checkSound = (where, id) => {
			if (id && !sounds[id])
				report(where, `unknown sound '${id}'`);
		},
		checkUseItem = (where, useItem) => Object.keys(useItem ?? {}).filter(id => id !== 'default').forEach(id => checkItem(`${where} useItem`, id)),
		checkEntry = (where, room, entry) => {
			if (!rooms[room])
				report(where, `unknown room '${room}'`);
			else if (entry && !rooms[room].entries?.[entry])
				report(where, `unknown entry '${entry}' in room '${room}'`);
		};

	if (!actors[definition.player])
		report('game', `unknown player actor '${definition.player}'`);

	checkEntry('game start', definition.start?.room, definition.start?.entry);
	if (definition.titleMusic && !music[definition.titleMusic])
		report('game', `unknown title music '${definition.titleMusic}'`);

	for (const [id, track] of Object.entries(music))
		trackProblems(track).forEach(problem => report(`music '${id}'`, problem));

	for (const [id, recipe] of Object.entries(sounds))
		soundProblems(recipe).forEach(problem => report(`sound '${id}'`, problem));

	Object.values(definition.interfaceSounds ?? {}).forEach(id => checkSound('game interfaceSounds', id));
	const targets = new Set(Object.keys(actors));
	for (const [roomId, room] of Object.entries(rooms)) {
		const where = `room '${roomId}'`,
			walkArea = WalkArea.fromDefinition(room.walkArea, room.width ?? logicalWidth, room.height ?? logicalHeight),
			ids = new Set(),
			checkWalkable = (place, point) => {
				if (!walkArea.contains(point))
					report(where, `${place} (${point.x}, ${point.y}) is outside the walk area`);
			};

		if (room.map && (room.width ?? logicalWidth) > logicalWidth)
			report(where, 'a map cannot scroll, it must not be wider than the screen');

		//in a game with music every room names its music, so that a new room is not left silent by mistake
		if (definition.music && room.music === undefined)
			report(where, 'no music (music: null is silence)');
		else if (room.music && !music[room.music])
			report(where, `unknown music '${room.music}'`);

		for (const [name, entry] of Object.entries(room.entries ?? {})) {
			checkWalkable(`entry '${name}'`, entry);
			checkSound(`${where} entry '${name}'`, entry.sound);
		}

		for (const object of room.objects ?? []) {
			const objectName = `object '${object.id ?? object.name}'`,
				objectWhere = `${where} ${objectName}`;

			if (object.id) {
				if (ids.has(object.id))
					report(where, `duplicate object id '${object.id}'`);

				ids.add(object.id);
				targets.add(object.id);
			}
			else if (object.item)
				report(objectWhere, 'an object with an item needs an id');

			if (object.polygon && toPoints(object.polygon).length < 3)
				report(objectWhere, 'polygon needs at least 3 points');

			if (object.side && !['left', 'right', 'bottom'].includes(object.side))
				report(objectWhere, `unknown side '${object.side}'`);

			if (object.item)
				checkItem(objectWhere, object.item);

			if (object.exit) {
				checkEntry(`${objectWhere} exit`, object.exit.room, object.exit.entry);
				checkSound(`${objectWhere} exit`, object.exit.sound);
			}

			if (object.walkTo)
				checkWalkable(`${objectName} walkTo`, object.walkTo);

			checkUseItem(objectWhere, object.useItem);
		}
	}

	for (const [actorId, actor] of Object.entries(actors)) {
		if (actor.room && !rooms[actor.room])
			report(`actor '${actorId}'`, `unknown room '${actor.room}'`);

		checkUseItem(`actor '${actorId}'`, actor.useItem);
	}

	for (const [itemId, item] of Object.entries(items)) {
		Object.keys(item.combine ?? {}).forEach(id => checkItem(`item '${itemId}' combine`, id));
		Object.keys(item.useOn ?? {}).filter(id => !targets.has(id)).forEach(id => report(`item '${itemId}' useOn`, `unknown object or actor '${id}'`));
	}

	for (const [dialogId, dialog] of Object.entries(definition.dialogs ?? {}))
		validateDialog(dialog, `dialog '${dialogId}'`, report);

	Object.entries(definition.idle ?? {})
		.filter(([, action]) => typeof action !== 'function')
		.forEach(([id]) => report(`idle action '${id}'`, 'must be a script'));

	const checkpointIds = new Set();
	for (const checkpoint of definition.checkpoints ?? []) {
		const where = `checkpoint '${checkpoint.id}'`;
		if (checkpointIds.has(checkpoint.id))
			report('game', `duplicate checkpoint id '${checkpoint.id}'`);

		checkpointIds.add(checkpoint.id);
		if (typeof checkpoint.apply !== 'function' || typeof checkpoint.done !== 'function')
			report(where, 'needs apply and done functions');

		checkEntry(where, checkpoint.room, checkpoint.entry);
	}

	validateTranslations(definition, report);
	return problems;
}

//every language must have the texts of the names and dialog options, and the same keys as the source language.
//keys used inside scripts cannot be found here; the tests check those, and a missing text is reported in the console while playing
function validateTranslations(definition, report) {
	const source = definition.language ?? 'en',
		languages = definition.languages;

	if (!languages)
		return;

	if (!languages[source])
		report('game', `the source language '${source}' is not in languages`);

	const sourceStrings = languages[source]?.strings ?? {},
		keys = [...new Set([...staticTexts(definition), ...Object.keys(sourceStrings)])];

	Object.entries(languages).forEach(([id, language]) => {
		const where = `language '${id}'`,
			strings = { ...engineTranslations[id], ...language.strings };

		keys.filter(key => strings[key] === undefined).forEach(key => report(where, `missing text of '${key}'`));
		Object.keys(language.strings ?? {})
			.filter(key => sourceStrings[key] === undefined)
			.forEach(key => report(where, `'${key}' is not in the source language`));

		Object.entries(language.strings ?? {})
			.filter(([, entry]) => typeof entry !== 'string' && typeof entry?.text !== 'string')
			.forEach(([key]) => report(where, `text of '${key}' must be a text or { text, ...forms }`));
	});
}

//the keys of names, pick up texts, dialog options and messages of the game definition
function staticTexts(definition) {
	const texts = new Set(),
		add = text => [text ?? []].flat().forEach(item => texts.add(item));

	add(definition.name);
	Object.values(definition.messages ?? {}).forEach(add);
	for (const room of Object.values(definition.rooms ?? {})) {
		add(room.name);
		(room.objects ?? []).forEach(object => {
			add(object.name);
			add(object.label);
			add(object.pickUpText);
		});
	}
	Object.values(definition.actors ?? {}).forEach(actor => add(actor.name));
	Object.values(definition.items ?? {}).forEach(item => add(item.name));
	Object.values(definition.dialogs ?? {})
		.flatMap(dialog => Object.values(dialog.nodes ?? {}))
		.forEach(node => (node.options ?? []).forEach(option => add(option.text)));

	return [...texts];
}

function validateDialog(dialog, where, report) {
	const nodes = dialog.nodes ?? {},
		ids = new Set();

	if (!nodes[dialog.start ?? 'root'])
		report(where, `missing start node '${dialog.start ?? 'root'}'`);

	for (const [nodeId, node] of Object.entries(nodes)) {
		for (const option of node.options ?? []) {
			if (!option.id)
				report(`${where} node '${nodeId}'`, `option '${option.text}' needs an id`);
			else if (ids.has(option.id))
				report(where, `duplicate option id '${option.id}'`);

			ids.add(option.id);
			if (option.goto && !nodes[option.goto])
				report(`${where} option '${option.id}'`, `unknown node '${option.goto}'`);
		}
	}
}
