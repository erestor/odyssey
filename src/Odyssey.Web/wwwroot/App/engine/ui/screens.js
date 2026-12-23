import { logicalHeight, logicalWidth, renderProfiles } from '../config.js';
import { rect } from '../paint.js';
import { Menu } from './menu.js';
import { colors } from './theme.js';

const saveSlots = 8,
	checkpointsPerPage = 10,
	textSpeeds = [{ value: 'slow', name: 'engine.slow' }, { value: 'normal', name: 'engine.normal' }, { value: 'fast', name: 'engine.fast' }],
	scaleModes = [{ value: 'integer', name: 'engine.sharpPixels' }, { value: 'fit', name: 'engine.fitWindow' }, { value: 'none', name: 'engine.none' },
		{ value: '2x', name: 'engine.scale2x' }, { value: '3x', name: 'engine.scale3x' }],
	volumes = [{ value: 0, name: 'engine.off' }, { value: 0.3, name: 'engine.quiet' }, { value: 0.6, name: 'engine.normal' }, { value: 1, name: 'engine.loud' }];

export async function openTitleMenu(game) {
	const saves = await game.storage.list(),
		latest = saves.reduce((best, save) => !best || save.savedAt > best.savedAt ? save : best, null),
		t = text => game.t(text);

	game.openOverlay(new Menu(game, {
		top: 76,
		items: [
			{ label: t('engine.newGame'), action: () => game.newGame() },
			{ label: t('engine.continue'), action: () => game.loadGame(latest.slot), disabled: () => !latest },
			{ label: t('engine.loadGame'), action: () => openLoadMenu(game, saves), disabled: () => !saves.length },
			{ label: t('engine.settings'), action: () => openSettingsMenu(game) }
		]
	}));
}

//switches to the next language and rebuilds the title and settings menus in it
async function changeLanguage(game) {
	game.settings.language = next(Object.keys(game.translator.languages), id => id === game.settings.language);
	await game.applySettings();
	game.closeAllOverlays();
	await openTitleMenu(game);
	openSettingsMenu(game);
}

//the development menu of story checkpoints, split into pages that fit the screen; their names are not translated
export function openCheckpointMenu(game, checkpoints, page = 0) {
	const pageCount = Math.max(1, Math.ceil(checkpoints.length / checkpointsPerPage)),
		shown = checkpoints.slice(page * checkpointsPerPage, (page + 1) * checkpointsPerPage),
		close = () => game.closeOverlay(menu),
		turn = offset => {
			close();
			openCheckpointMenu(game, checkpoints, page + offset);
		},
		pageItems = pageCount > 1 ?
			[
				{ label: () => 'Previous', action: () => turn(-1), disabled: () => page === 0 },
				{ label: () => 'Next', action: () => turn(1), disabled: () => page === pageCount - 1 }
			] :
			[],
		menu = new Menu(game, {
			title: pageCount > 1 ? `Checkpoints ${page + 1}/${pageCount}` : 'Checkpoints',
			onCancel: close,
			items: [
				...shown.map(checkpoint => ({ label: () => checkpoint.name, action: () => game.jumpToCheckpoint(checkpoint.id) })),
				...pageItems,
				{ label: () => 'Back', action: close }
			]
		});

	menu.checkpoints = true;
	game.openOverlay(menu);
}

//the screen after the player died or lost, with the text that says how. It can be left only by one of its items
export function openGameOverMenu(game, text) {
	const menu = new Menu(game, {
		top: 138,
		backdrop: context => {
			rect(context, 0, 0, logicalWidth, logicalHeight, '#000');
			game.text.draw(context, game.t('engine.gameOver'), logicalWidth / 2, 28, { color: colors.title, scale: 3 });
			game.text.draw(context, game.t(text), logicalWidth / 2, 80, { maxWidth: 260 });
		},
		items: [
			{ label: game.t('engine.tryAgain'), action: () => game.restart() },
			{ label: game.t('engine.loadGame'), action: async () => openLoadMenu(game, await game.storage.list()) },
			{ label: game.t('engine.quitToTitle'), action: () => game.quitToTitle() }
		]
	});

	menu.covers = true;
	game.openOverlay(menu);
}

export function openPauseMenu(game) {
	openSubmenu(game, 'engine.paused', [
		//a script in progress is not saved, so a save in the middle of it could leave the story stuck
		{ label: 'engine.saveGame', action: async () => openSaveMenu(game, await game.storage.list()), disabled: () => game.busy > 0 },
		{ label: 'engine.loadGame', action: async () => openLoadMenu(game, await game.storage.list()) },
		{ label: 'engine.settings', action: () => openSettingsMenu(game) },
		{ label: 'engine.quitToTitle', action: () => game.quitToTitle() }
	], 'engine.resume', true);
}

function openSaveMenu(game, saves) {
	openSubmenu(game, 'engine.saveGame', slotNumbers(1).map(slot => ({
		label: () => slotLabel(game, slot, saves),
		action: async () => {
			await game.saveGame(slot);
			game.closeAllOverlays();
			game.say(null, game.messages.saved);
		}
	})));
}

function openLoadMenu(game, saves) {
	openSubmenu(game, 'engine.loadGame', slotNumbers(0).map(slot => ({
		label: () => slotLabel(game, slot, saves),
		action: () => game.loadGame(slot),
		disabled: () => !saves.some(save => save.slot === slot)
	})));
}

//the language is offered only when the settings are opened from the title menu, so a game in progress never mixes languages
function openSettingsMenu(game) {
	const settings = game.settings,
		t = text => game.t(text),
		change = async (name, value) => {
			settings[name] = value;
			await game.applySettings();
		},
		profiles = Object.values(renderProfiles),
		languages = game.translator.languages,
		languageItems = game.mode === 'title' && Object.keys(languages).length > 1 ?
			[{ label: () => `${t('engine.language')}: ${languages[settings.language].name}`, action: () => changeLanguage(game) }] :
			[];

	openSubmenu(game, 'engine.settings', [
		...languageItems,
		{
			label: () => `${t('engine.textSpeed')}: ${t(textSpeeds.find(speed => speed.value === settings.textSpeed)?.name ?? 'engine.normal')}`,
			action: () => change('textSpeed', next(textSpeeds, speed => speed.value === settings.textSpeed).value)
		},
		{
			label: () => `${t('engine.music')}: ${t(volumes.find(volume => volume.value === settings.music)?.name ?? 'engine.normal')}`,
			action: () => change('music', next(volumes, volume => volume.value === settings.music).value)
		},
		{
			label: () => game.t('engine.sounds', { volume: volumes.find(volume => volume.value === settings.sound)?.name ?? 'engine.normal' }),
			action: () => change('sound', next(volumes, volume => volume.value === settings.sound).value)
		},
		{
			label: () => `${t('engine.scaling')}: ${t(scaleModes.find(mode => mode.value === settings.scaleMode)?.name ?? 'engine.sharpPixels')}`,
			action: () => change('scaleMode', next(scaleModes, mode => mode.value === settings.scaleMode).value)
		},
		{
			label: () => `${t('engine.aspect')}: ${settings.aspectCorrection ? '4:3' : '16:10'}`,
			action: () => change('aspectCorrection', !settings.aspectCorrection)
		},
		{
			label: () => `${t('engine.graphics')}: ${renderProfiles[settings.profile]?.name ?? settings.profile}`,
			action: () => change('profile', next(profiles, profile => profile.id === settings.profile).id)
		},
		//iPhones cannot show a page in fullscreen
		...document.fullscreenEnabled ? [{ label: 'engine.fullscreen', action: () => game.display.toggleFullscreen() }] : []
	]);
}

//a menu that closes on Escape or right click and has a closing item (Back) at the end or, with closeFirst, at the start.
//the title and plain string labels are translated here; function labels translate their own texts
function openSubmenu(game, title, items, closeLabel = 'engine.back', closeFirst = false) {
	const close = { label: closeLabel, action: () => game.closeOverlay(menu) },
		translated = (closeFirst ? [close, ...items] : [...items, close])
			.map(item => typeof item.label === 'string' ? { ...item, label: game.t(item.label) } : item),
		menu = new Menu(game, { title: game.t(title), onCancel: close.action, items: translated });

	game.openOverlay(menu);
}

function slotNumbers(first) {
	return Array.from({ length: saveSlots - first + 1 }, (_, index) => first + index);
}

//the name of the saved room in the current language
function slotLabel(game, slot, saves) {
	const save = saves.find(record => record.slot === slot),
		room = game.definition.rooms[save?.state.room],
		name = slot === 0 ? game.t('engine.autosave') : `${slot}.`;

	return save ? `${name} ${game.t(room?.name ?? save.label)}  ${formatDate(save.savedAt)}` : `${name} ---`;
}

function formatDate(timestamp) {
	const date = new Date(timestamp),
		pad = value => String(value).padStart(2, '0');

	return `${date.getDate()}.${date.getMonth() + 1}. ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function next(list, isCurrent) {
	return list[(list.findIndex(isCurrent) + 1) % list.length];
}
