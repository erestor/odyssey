# Authoring game content

Everything that makes up the story lives in `src/Odyssey.Web/wwwroot/App/game`. The engine reads it as plain JavaScript objects,
and anything that happens in the game is an `async` script that receives the script api as `g`.

All coordinates are logical pixels: the screen is 320x200, rooms may be wider (or taller) and scroll.
A wide room starts to scroll when the player comes near a side of the screen, and goes on until he is near the other one.
Polygons are flat coordinate lists `[x1, y1, x2, y2, ...]`.

References between content (rooms, entries, items, object ids, dialog nodes) are checked by `engine/validate.js`.
Problems are logged as warnings in the browser console when the game starts, and the `game content` spec in the test runner fails on them.

## Game definition (`index.js`)

```js
export default {
	id: 'odyssey',              //also the name of the IndexedDB database with save games
	name: 'game.name',          //drawn on the title screen; texts are given by their keys, see Texts
	player: 'hero',             //actor id of the player
	language: 'en',             //the language that has every text
	languages: { en: { name: 'English', strings: en }, cs: { name: 'Čeština', strings: cs } },   //see Texts
	start: { room: 'beach', entry: 'start' },
	narratorColor: '#ffe070',   //color of g.narrate() text
	titleScreen: painter,       //title backdrop, a painter function or an image path
	inventoryCase: g => true,   //whether the inventory button is his briefcase or, while he does not have it, his pocket; optional
	titleMusic: 'title',        //the track played on the title screen, see Music
	music,                      //the tracks, keyed by id, see Music
	sounds,                     //the sound effects, keyed by id, see Sounds
	interfaceSounds: { item: 'item', key: 'key', gameOver: 'lost' },   //sounds of a new item, of typing on a computer and of the game over screen
	actors, items,
	idle,                       //optional scripts the player's character does on his own, see Idle actions
	dialogs: { hermit },        //keys are dialog ids for g.dialog('hermit')
	rooms: { beach, cave, map },   //keys are room ids
	checkpoints,                //optional story checkpoints for testing, see Checkpoints
	messages: {}                //optional overrides of default replies, see engine/game.js
};
```

## Rooms (`rooms/*.js`)

```js
export default {
	name: 'rooms.beach',                   //shown in save slots
	music: 'sea',                          //the track played here, see Music; null for silence
	width: 480,                            //default 320; wider rooms scroll with the player
	background: 'rooms/beach/bg.png',      //image path under wwwroot/Assets, or a painter (context, width, height) => {}
	walkArea: { outer: [...], holes: [[...], [...]] },   //or just a flat polygon; omitted = the whole room
	scaling: { top: 148, topScale: 0.8, bottom: 199, bottomScale: 1.05 },   //actors get smaller towards the top
	entries: { start: { x: 60, y: 176, dir: 'E' } },     //where the player appears; g.goTo(room, entry). sitting: true seats him
	beforeEnter: (g, { from }) => {},                        //before the room is seen, to put its actors in their places
	onEnter: async (g, { firstVisit, entry, from }) => {},   //from is the room the player came from
	onLeave: async g => {},
	onUpdate: g => {},                                      //every step while no script runs, for actors who react to the player
	stay: g => g.flag('watched') ? g => g.say('...') : null,   //while it gives a script the player does not walk, see below
	chatter: g => [[['kleinert', '...'], ['urbanek', '...']], ...],   //talk among the actors while the player is free, a null actor for a narrated line; null for none
	objects: [...]
};
```

The `chatter` goes on while the player looks at something. Any other script stops it, and the line it cut comes again afterwards. When a script
changes what `chatter` returns, the new conversation starts from its beginning.

While `stay` returns a script, the player stays where he is: a click on the floor runs that script instead, and the handlers of objects and actors
run without walking to them. Only an exit still makes him walk. The terrorist camp (`camp.js`) keeps him hidden this way while the guard is up.

Actors walk at one speed across the floor, so on the screen they are slower towards the camera and away from it than sideways, and the slower the
farther away they are. `scaling` may have a `depth`: how many pixels across the floor one pixel down the screen is for an actor at scale 1. It is
the distance of the camera from the screen divided by its height above the floor; `view.scaling` of `camera` fills it in. Without it the depth is 3.5,
which suits a camera at the height of a man's eyes. Give a smaller one to a room seen from high up or with a wide angle, such as `jumbo.js`.

### Objects

Objects are everything in a room that can be seen or used. An object with a `name` is interactive.

```js
{
	id: 'campfire',                        //needed by objects with an item and by useOn of items
	name: 'beach.campfire',                //hover label; omit for scenery such as walk-behind layers
	label: 'beach.campfireStillWarm',      //optional: a longer hover label, shown instead of the name while no item is held
	x: 186, y: 148, width: 28, height: 22, //hit rectangle and picture position
	polygon: [...],                        //hit area instead of the rectangle
	side: 'left',                          //for an exit: also takes up this side of the room (left, right or bottom) where nothing else is
	picture: 'rooms/beach/fire.png',       //static picture drawn at x, y (painter or image path)
	draw: (context, time, g) => {},        //animated drawing every frame, in room coordinates
	baseline: 168,                         //actors standing above this y are drawn behind the object; g => y for one that moves
	visible: g => !g.flag('fireOut'),      //hidden objects are neither drawn nor interactive
	walkTo: { x: 176, y: 176, dir: 'E' },  //where the player stands to use it; default is the clicked point, false: he stays, see below
	look: async g => {},                   //right click
	interact: async g => {},               //left click
	useItem: { torch: async g => {}, default: async g => {} },   //left click while holding an item
	exit: { room: 'cave', entry: 'fromBeach' }                    //left click goes to another room when there is no interact
}
```

An object that is picked up names its item. Left click (when there is no `interact`) puts the item in the inventory,
removes the object from the room for good and says `pickUpText`. A custom `interact` can still pick it up with `await g.pickUp('driftwood')`,
for example only after a condition is met.

```js
{
	id: 'driftwood',
	name: 'beach.driftwood',
	x: 116, y: 182, width: 26, height: 8,
	picture: paintDriftwood,
	item: 'driftwood',
	pickUpText: 'beach.mightComeInHandy'    //optional; a line or an array of them
}
```

With `walkTo: false` the player does not move before the handler runs, and the handler walks him itself. Handlers get the definition of the
object and the clicked point after `g`: `interact: async (g, definition, point) => {}`. The road in `ruska.js` uses both, to let the player
step off the walk area where he was told to.

Without a handler the player answers with a random default reply (`look`, `interact`, `useItem` in `engine/game.js`).

### Maps

A map is a room with `map: true`, from which the player travels between locations. The player is not shown on a map
and does not walk there: a left click on a destination runs its handler at once, and a click elsewhere does nothing.
Destinations are ordinary objects, usually with an `exit` to the room where the player arrives in that location.
A map is one screen (320x200) and needs no walk area, scaling or entries.

```js
export default {
	name: 'rooms.seaChart',
	map: true,
	background: paintChart,
	objects: [
		{ id: 'island', name: 'seaChart.island', polygon: [...], exit: { room: 'beach', entry: 'start' } },
		{ id: 'lighthouse', name: 'seaChart.lighthouse', polygon: [...], visible: g => g.flag('heardOfLighthouse'), exit: { ... } }
	]
};
```

The first screen of a location leads back with an object such as `exit: { room: 'map' }` (no entry is needed),
with a `side`, so that it is easy to find: the whole side of the screen leads to the map, except where another object or a character is.
Any script can return to the map with `await g.goTo('map')`. Use `visible` to reveal destinations as the story goes on.

Give a destination `done: g => g.flag('foundTreasure')` to grey it out once the story needs nothing more from it. It is only a hint: the picture
is shown in grey and the place can still be visited. Hold it back until everything needed there is over, as a place should not come back to life
within an act, and leave out the places which only lead on. What is only optional (small talk, scenery) does not count.
The label is up to the map; those painted by `paintLabels` in `game/maps.js` turn grey too.

Several maps are just several map rooms.

## Actors (`actors.js`)

```js
hermit: {
	name: 'actors.hermit',       //makes the actor interactive; the player has no name
	talkColor: '#a0e8ff',
	room: 'beach', x: 238, y: 172, dir: 'W',
	sitting: true,               //sits instead of standing, until he walks
	speed: 64,                   //pixels per second across the screen at scale 1; the engine slows walks into the depth, see Rooms
	costume: { colors: { hair: '#e0e0e0', shirt: '#6a7a3a', beard: '#c0c0c0' } },   //placeholder figure; beard is optional
	look, interact, useItem      //same as objects
}
```

The figure is drawn in code (`engine/figure.js`) at the size it is shown in. Besides `colors` a costume has a `style`, all of it optional:

```js
costume: {
	colors: { shirt: '#5a5a62', shirtShade: '#40404a', pants: '#3a3a42', hair: '#c8c8c8', tie: '#8a2020' },
	style: { build: 'large', hair: 'receding', top: 'jacket' }
}
```

- `build`: `man` (default), `woman`, `large` or `child`, or an object with measures of its own (see `builds` in `figure.js`)
- `hair`: short by default, `tousled`, `receding`, `bald`, `bob`, `long` or `bun`; `moustache: true` adds a moustache
- `top`: `shirt` (default), `tee`, `open` (a checked shirt over a T-shirt), `sweater`, `blouse`, `uniform`, `jacket`, `coat` or `robe`
- `skirt: true` wears a skirt in the color of `pants`, `shorts: true` leaves the legs bare below the knees, `rolled: true` has light cuffs, `arms: false` leaves the arms to the hat
- more colors for the clothes: `inner` (what is under a jacket or an open shirt), `tie`, `belt`, `buckle`, `trim` (a print or shoulder straps), `check`, `legs`

The feet of a walking figure stay where they step at the usual `speed` of 64.

The placeholder figure can hold poses, such as looking at a phone: `costume: { colors, poses: { phone } }`. A pose is `{ frames, fps, side, body, paint }`,
and its `paint(context, index, colors, talking)` adds the arms and what they hold to the figure, which faces the camera without arms (see `poses.js`).
With `side: true` the figure stands sideways instead, and with `body: true` the pose paints all of it above the legs, for a bent back.
There are 16 pixels of room on both sides of the figure. `hat` in a pose replaces the hat of the costume, `null` takes it off.
Poses and hats paint on a grid of 16x48 pixels that is fitted to the build of the figure. Next to rectangles, its context has `limb(points, width, color)`
for an arm and `shape(points, color)` for a rounded shape.
A pose that only moves the hands gives `hands: [one, other]` instead of painting the arms: the places of the hands in the units of the figure, which is
54 tall with its middle at 8 and its head from the row 0 to 12, or a function of the frame that returns them. `null` leaves an arm as it is.
The first is the nearer hand of a figure from the side, and the left one on the screen of a figure that faces the camera. `paint(brush, index)` then paints
over the hands and `under(brush, index)` behind them, `lean` bows the body in radians, and `away: true` turns the back to the camera.
`g.pose('phone')` starts it and `g.pose(null)` or walking ends it. With a sprite sheet a pose is an animation named `phone-idle-S`, and `phone-talk-S` while talking.

`work: 'hammer'` on an actor names the pose of what he is busy with. In his room he holds it from the moment the player comes in, turns to the player while
they talk, and then goes back to it. `workRoom: 'pirateLair'` beside it names the room of the work when the actor starts somewhere else.
`work` may also be a function of `g` that returns the name of the pose, or `null` while there is nothing to do; the actor turns to `workDir` for it and back to
his `dir` afterwards (Colonel Campbell and his spyglass).

It can also wear a hat: `costume: { colors, hat }`, where `hat(context, facing, talking, step)` paints it on the head, and anything else
over the clothes (see `hats.js`).

A character with a look of his own replaces whole pieces of the figure with `parts: { behind, torso, head }`, each a painter `(brush, facing, state)`,
and keeps its legs, arms and movement. Irena (`irena.js`) and Penguin (`penguin.js`) are drawn that way.

People who only belong to a picture (crowds, passers-by, neighbours in their windows, faces on posters) are the same figures, painted by
`paintPerson(context, x, feetY, tall, look, state)` of `people.js`. Never paint them from rectangles. Keep each `look` in a constant, as its frames are cached
with it. `low` in the state hides what is below a sill or a counter, `walk` takes `strolled(time)`
or, better, `walked(pixels, tall)`, which keeps the feet where they step, and `tint` lays a color over somebody far away or in the dark.
Somebody 54 tall looks natural at 45 to 65 pixels per second across the screen (Marinel walks at 64), and slower only with a load or while pacing.

A sprite sheet costume replaces the placeholder once art exists:

```js
costume: {
	sheet: 'actors/hermit.png', frameWidth: 24, frameHeight: 52,
	animations: {
		'idle-S': { frames: [0] }, 'walk-S': { frames: [1, 2, 3, 4], fps: 8 },
		'idle-E': { frames: [5] }, 'walk-E': { frames: [6, 7, 8, 9], fps: 8 },
		'idle-N': { frames: [10] }, 'walk-N': { frames: [11, 12, 13, 14], fps: 8 },
		'talk-S': { frames: [0, 15], fps: 6 }, 'talk-E': { frames: [5, 16], fps: 6 }
	}
}
```

West uses east mirrored unless `-W` animations exist. Frames are numbered left to right, top to bottom.

## Items (`items.js`)

```js
rag: {
	name: 'items.rag',
	icon: 'items/rag.png',              //24x16 picture or painter
	look: async g => {},                //right click in the inventory
	combine: { driftwood: async g => {} },   //either item of the pair may define it
	useOn: { campfire: async g => {} }       //fallback when the object has no useItem handler for this item
}
```

## Dialogs (`dialogs/*.js`)

```js
export default {
	id: 'hermit',                 //progress is saved under this id
	start: 'root',                //default 'root'
	nodes: {
		root: {
			options: [
				{
					id: 'who',
					text: 'hermit.whoAreYou',            //Who are you? (the player says it unless say: false)
					once: true,                          //disappears after being chosen
					when: g => g.flag('metHermit'),      //shown only when true
					run: async g => g.say('hermit', 'hermit.nobody'),   //Nobody.
					goto: 'other',                       //switch to another node
					end: true                            //leave the dialog
				}
			]
		}
	}
};
```

Register dialogs under `dialogs` in `index.js` and start one from a script with `await g.dialog('hermit')`.
Option ids must be unique within a dialog, because the progress of `once` options is saved by id.
Small talk is asked `once`. A question stays only while its answer helps to solve a puzzle, so that the player can hear the hint again.

## Idle actions (`idle.js`)

When the player does nothing for a while (40 to 80 seconds, `idleMin` and `idleMax` in `engine/config.js`), his character starts one
of the idle actions on his own:

```js
export default {
	yawn: async g => {
		g.face('S');
		await g.say(['It must be late.', 'Or early.']);
	}
};
```

The action is picked at random, every one with the same chance, and none comes again before all the others have had their turn; the save game
remembers which have. An action with variants, such as what a phone shows, is still one action and picks the variant itself with `g.random`.
Unlike other scripts an idle action does not block the player: a click, opening the inventory or Escape stops it wherever it is,
and what the script would do after its current `say`, `narrate`, `walk` or `wait` never happens. Therefore it must not change the story state,
open a choice or a dialog, or leave the room. The space bar only skips the current line, and moving the mouse does not interrupt it.

Idle actions do not start on maps, where the player's character is not shown, and in a room with `chatter` going on. They can start in
any other room and at any point of the story, so their texts must fit everywhere.

Marinel thinks aloud about supernovae, Moore's law and the like, or does something, from holding his breath to looking at his mobile phone.
New lines need their text in every catalog;
`Tests/idle.tests.js` plays every action and fails on a line without one. The story takes place in October 1994, so Marinel must not know anything newer.
The phone is the one deliberate anachronism.

## Losing the game

The player can die, or lose in another way, by a wrong action. It is rare, there only to take away the certainty that nothing can happen:

| Where | Wrong action | Warning before it |
|---|---|---|
| Ruská (Act 1) | stepping onto the road a second time | the first step: a bus just misses Marinel, who says that the next one would kill him |
| Silver's flat (Act 1) | taking a game from the Sierra shelf a second time | Silver: the shelf hangs on one nail; the look at the shelf says so too |
| River in Brazil (Act 1) | asking the fisherman about the terrorists and Dundy | he does not like it when people ask about his work; the question is offered only after he has said so |
| New York airport (Act 2) | joking about a bomb to the customs officer | the sign over the checks, which the officer mentions |

A script ends the game with `g.gameOver`, usually as the last line of a cutscene:

```js
g.sound('shelfFalls');
await g.narrate('silverFlat.boxComesOutSoDoes'); //The box comes out. So does the nail.
await g.gameOver('silverFlat.killedByFortyOneSierra'); //Killed by forty-one Sierra games. In a LucasArts game this would never have happened.
```

The screen fades to black and shows the text under "Game over", with three choices: try again, load a game, or quit to the title.
"Try again" goes back to the last save in the game being played: the autosave, made whenever the player has entered a room, or a later save
of the player's own, or the save game just loaded. Everything that happened since is undone, so a script may change flags and
actors for the last scene as it likes (`shelfFell`).

Rules for a new one:

- **Warn first.** The player must be able to see it coming, from a line, a look or a sign.
- **Only on a choice of the player.** Never in an idle action, by chance, or in a first visit scene.
- **In a room the player walked into.** The autosave comes after the `onEnter` of the room, so a death during `onEnter` goes back to the room before,
  and one right after a `g.goTo` in the same script goes back to the middle of that script, which does not go on.
- **No dead ends.** A mistake ends the game at once. The player must never go on playing a game that can no longer be won.
- Add it to the table above and to `Tests/game-over.tests.js`. In a walkthrough test `over` holds the text of the screen, or `null` when the last
  action did not end the game.

## Checkpoints (`checkpoints.js`)

These are a tool for testing. What the player returns to after losing is the last save, see Losing the game.


Checkpoints let the author jump ahead in the story while testing, as if the player had played everything before.
They work only when the app runs in Development, where the host marks the game container with `data-dev`:

- **F9** opens a menu of the checkpoints. Choosing one jumps there.
- **F10** completes the part of the story in progress: it jumps to the first checkpoint that is not done yet.
- **`?checkpoint=id`** in the address starts the game at that checkpoint, so a reload returns to the scene being worked on.

```js
export default [
	{
		id: 'napoleon',                     //used by ?checkpoint=napoleon
		name: 'Act 1: dream of Elba',       //the part of the story that starts here, shown in the menu, not translated
		room: 'napoleonHouse',              //where the player stands after a jump
		entry: 'street',
		done: g => g.flag('tired'),         //whether the story has reached this checkpoint
		apply: g => {                       //what this part of the story leaves behind
			g.setFlag('metNapoleon');
			g.setFlag('tired');
		}
	}
];
```

A jump starts a new game and applies every checkpoint up to the chosen one in order, so each checkpoint only describes its own part.
A checkpoint is named after the part of the story that starts there, the part its walkthrough test plays (see below), not the one its `apply` completes.
`apply` may only use the state part of the script api: `state`, `flag`, `setFlag`, `has`, `give` and `take`.
The rooms of the applied checkpoints count as visited, so their first-visit scenes do not play.
The content test applies all checkpoints in order and fails when one is not `done` afterwards or gives an unknown item,
so a checkpoint that no longer matches the scripts is caught.

### Walkthrough tests

Each part of the story between two checkpoints has a walkthrough test (`Tests/act*.tests.js`) that plays it through the real scripts
and ends when the next checkpoint is `done`. `Tests/walkthrough.js` runs the content without a screen: texts, walks and waits finish at once,
and every action checks that the player could really do it.

```js
const w = await Walkthrough.at('topEditors');      //a new game jumped to the checkpoint
await w.goTo('vladaHouse', 'map');                 //travel that is not the point of the test
await w.answer('vladaHouse.freeTastingPizzaWithCola').interact('intercom');
await w.use('pepsi', 'vlada');                     //the target must be clickable in the current room, the item in the inventory
expect(w.said).toContain('vladaHall.pepsiCanPepsi');
expect(w.reached('iceAndrew')).toBeTrue();
```

`answer` gives the next choices, dialog options and typing in order (`null` lets a timed choice run out); an answer left unused fails the action.
`answer`, `said`, `choices` and `over` work with the keys of the texts, and a key without an English text fails the action.
`said` holds the lines spoken during the last action, and a default reply shows as `'[look]'`, `'[interact]'`, `'[useItem]'` or `'[combine]'`.
`over` holds the text of the game over screen when the last action ended the game, see Losing the game.
`choices` holds the options offered during the last action, `canClick(id)` tells whether something can be clicked in the current room,
and `Walkthrough.start(...answers)` starts a new game with the answers for its opening scenes.
A new story slice adds its checkpoint and its walkthrough.

## Texts (`translations/*.js`)

Content never contains the text itself, only its key; every language has a catalog that maps the keys to its texts (`en.js`, `cs.js`).
The engine looks the text up when it shows it: speech and narration, dialog options, hover labels, item names, room names in save slots
and the game name. A text missing in the chosen language is shown in the source language (`language`, English by default).

```js
//rooms/beach.js
look: g => g.say('beach.smallCheerfulCampfire') //A small, cheerful campfire.

//translations/en.js
'beach.campfire': 'Campfire',
'beach.smallCheerfulCampfire': 'A small, cheerful campfire.',
'beach.sign': 'Sign'

//translations/cs.js
'beach.campfire': 'Táborák',
'beach.smallCheerfulCampfire': 'Malý, veselý táborák.',
'beach.sign': { text: 'Cedule', acc: 'Ceduli' }      //other grammatical forms of a name
```

- A key is the file or the character the text belongs to and, after a dot, the id of the object or the first few words of the line in camelCase.
  Names of rooms, actors and items are `rooms.<id>`, `actors.<id>` and `items.<id>`.
- To reword a line, change it in the catalogs; its key stays. To add one, add the key to the script and to every catalog.
- After spoken and narrated lines, looks and dialog options, the English text follows as a comment at the end of the line, several texts of
  one line separated by ` | `. It may exceed the line length limit. The comment is only for the reader, so update it when the English text changes.
- The same line in two places usually has two keys, so each can be reworded alone. Use one key in both places to keep them the same.
- Lettering painted into the pictures, the lines of the terminal and the names of checkpoints are not looked up, they are written as they are.

The player picks the language in Settings opened from the main menu; the Settings of the pause menu do not offer it. The first time the game starts,
it uses the browser's language when the game has it. The engine's own texts (menus, default replies) are in
`engine/translations`, under keys that start with `engine.`. A new language of the engine gets a catalog there, registered in `engine/i18n.js`.

Templates such as `'Use {item} with {target}'` fill in names; a placeholder may ask for a form, so the Czech catalog has it
as `'Použij {item.acc} na {target.acc}'` and a name with an `acc` form uses it there. Give names that form when their accusative
differs from the name (most feminine and animate masculine nouns, adjectives).

The content check reports names, pick up texts, dialog options and messages that have no text, and keys that are not in all the catalogs.
A wrong key inside a script cannot be found that way; the tests fail on it, as they do on a text no longer used, so write keys out
as whole literals in single quotes. The browser console reports a wrong key as
`missing en text: '...'` when it is shown.

## Script api (`g`)

| Call | Meaning |
| --- | --- |
| `await g.say(text)` / `await g.say('hermit', text)` | speech above the actor's head; text is the key of a line (see Texts) or an array of them |
| `await g.narrate(text, ms)` | narration at the top of the screen; with `ms` it stays at least so long, for a caption over a longer shot |
| `g.translate(key)` | the text of the key in the current language, for what a room paints itself, such as a sign |
| `await g.walk(x, y, actorId)` | walk along the walk area; actor defaults to the player |
| `g.face('N' \| 'E' \| 'S' \| 'W' \| actor, actorId)` | turn an actor |
| `g.pose(name, actorId)` | hold a pose of the actor's costume until the actor walks; `null` ends it, see Actors |
| `await g.wait(ms)` | pause the script (stops while the game is paused) |
| `g.flag(name)`, `g.setFlag(name, value = true)` | saved story state |
| `g.has(item)`, `g.give(item)`, `g.take(item)` | inventory; a new item drops into the inventory button |
| `await g.pickUp(objectId)` | pick up an object of the current room that has an `item` |
| `await g.goTo(roomId, entry)` | fade to another room, or to a map with `g.goTo('map')`; right after a line it first waits until 1.8 seconds have passed since it ended. The first `g.say` in the new room, in its `onEnter` or later in the same script, waits until the room has been shown for 1.8 seconds; `g.narrate` does not wait |
| `await g.dialog('hermit')`, `await g.choose(texts, { timeout, shuffle })` | dialog tree by id, or a single choice returning the index; with a timeout in milliseconds it returns -1 when the time runs out first, and a shrinking bar shows the time left. `{ shuffle: true }` shows the texts in random order and still returns the original index; give it to every choice with a right answer, so the answer is never in a fixed place. A number shuffles only that many first texts, so an exit such as "Never mind." stays last |
| `await g.type({ lines, prompt, text, stopAt })` | a full screen computer to type on, such as a DOS prompt; resolves `{ text, entered }` on Enter, `{ text, entered: false }` as soon as the text matches one of `stopAt`, or `null` on a right click (a long press on touch screens). Its lines are shown untranslated |
| `await g.cutscene(async g => {})` | hides the cursor and inventory button while it runs |
| `g.actor(id)`, `g.player`, `g.room`, `g.state` | direct access when needed |
| `g.time` | milliseconds since the game started, for things that change on their own |
| `g.random(list)` | random element |
| `g.sound('rustle')` | start a sound effect and go on at once, see Sounds |
| `await g.gameOver(text)` | the player dies or loses: shows the text on the game over screen, see Losing the game. Nothing after it in the script happens |
| `g.quitToTitle()` | ends the game and goes back to the title menu, after the credits |

The player cannot click while a script runs; a click or the space bar skips the current line of speech.

## Music (`music.js`)

The music is synthesized in the browser by `engine/music.js`, ambient in the style of the orchestral adventure scores of the mid 90s:
slow chords on pads, a choir, glassy bells and the noises of the place, all in a long reverb. Each track is a recipe:

```js
sea: {
	root: 39,                              //MIDI note of the bass (39 is E flat 2)
	chordLength: 10,                       //seconds per chord
	chords: [[0, 4, 7, 11, 2], [5, 9, 0, 4, 11]],   //semitones above the root, the first one is the bass; played in order and repeated
	pad: { gain: 0.9, brightness: 1000, wave: 'sawtooth' },   //held chords; brightness is the filter in Hz, wave defaults to sawtooth
	choir: { gain: 0.7, vowel: 'a' },      //the top three notes sung on a vowel: a, e, o or u
	bells: { gain: 0.5, rate: 4 },         //glassy bells on notes of the chord, rate per minute on average
	arpeggio: { gain: 0.5, step: 0.25 },   //plucked notes up and down the chord, one every step seconds
	pulse: { gain: 0.8, every: 1 },        //a low thump on the bass every so many seconds
	drips: { gain: 0.6, rate: 14 },        //drops of water, rate per minute
	drone: { gain: 0.8 },                  //the root held for as long as the track plays
	noise: { kind: 'sea', gain: 0.8 },     //wind, sea, rain, city, crowd, insects, jet or vents; a list plays several
	reverb: 0.7                            //how much goes to the reverb, 0 to 1
}
```

For a place with a band, a track can have a written tune instead, with a short chord for every bar:

```js
bar: {
	root: 43,
	chordLength: 1.04,                     //one bar
	swing: 0.25,                           //how late every second step comes, as a part of the step
	chords: [[0, 3, 7, 9], [7, 11, 2, 5]], //the third note is the fifth of the chord, for the bass
	melody: { gain: 0.8, lines: ['. 3 2 3 7 - 3 .', '. 2 1 2 7 - 5 2'] },   //one line for each chord, in semitones above the root two octaves up
	bassline: { gain: 0.8, line: 'x - . . x - . .' },   //the bass and the fifth of the chord in turns
	keys: { gain: 0.7, line: '. . x . . . x .' },       //the chord on an electric piano
	brushes: { gain: 0.7, line: 'x . X x x . X x' },    //x is a cymbal, X a snare drum
	reverb: 0.15
}
```

A line divides its chord into equal steps separated by spaces: `.` is a rest, `-` holds the note before it, anything else starts a note.
A clarinet plays the melody with a saxophone below it, and every second time through the chords a steel drum plays it alone.

Every layer but the chords is optional. A track with only a drone and noises needs no chords and is just the sound of the place. A room
names its track with `music`; moving to a room with another track fades over to it in three seconds, and a room with the same track lets
it play on. In a game with music every room must name one (or `null` for silence), which `validateGame` checks along with the recipes.
Browsers start sound only after the first click or key press, and the volume is a setting (off, quiet, normal, loud).

## Sounds (`sounds.js`)

Sound effects are synthesized by `engine/sound.js` from recipes as well. `g.sound('rustle')` starts one and the script goes on at once,
so it usually stands right before the line that tells what happens:

```js
g.sound('rustle');
await g.narrate('camp.bulletsIntoBush'); //Marinel throws the bullets into the bush. It rustles.
```

A door sounds for whoever arrives by an entry with a `sound`, on both sides: `entries: { door: { x: 40, y: 182, dir: 'E', sound: 'door' } }`.
An exit can have one too, for leaving to a map or a close-up without entries: `exit: { room: 'map', sound: 'door' }`.
`interfaceSounds: { item, key, gameOver }` of the game definition names the sounds of a new item, which gives way to a sound already playing,
of a key typed on a computer, and of the game over screen.

A recipe is a list of layers that sound together:

```js
pitFall: {
	gain: 0.55,                            //volume of the whole sound
	reverb: 0.4,                           //how much goes to the reverb, 0 to 1
	layers: [
		{ wave: 'sine', pitch: [1300, 260], at: 0.2, length: 1, gain: 0.45, hold: true },
		{ noise: 'lowpass', pitch: [600, 60], at: 1.25, length: 0.4, gain: 1.8 }
	]
}
```

| Layer | |
|---|---|
| `wave` | `sine`, `square`, `sawtooth` or `triangle`; or instead of it: |
| `noise` | white noise through a `lowpass`, `bandpass` or `highpass` filter; `q` makes the filter sharper |
| `pitch` | in Hz, of the wave or of the filter; a list glides through its pitches |
| `at`, `length` | start and length in seconds |
| `gain`, `attack`, `hold` | volume, seconds it takes to rise, and whether it holds to the end instead of dying away |
| `lowpass` | dulls the layer above this frequency in Hz, for a sound behind a door or from a small speaker |
| `fm: { ratio, depth }` | makes a wave metallic or glassy, for bells, coins and glass |
| `tremolo: { rate, depth }` | makes the volume tremble, for creaks, motors and growls |
| `times`, `every`, `vary` | repeats the layer every so many seconds, each time a little different by up to the part `vary` |

`validateGame` checks the recipes and the sounds of entries and exits; the walkthrough tests fail on a `g.sound` that does not exist.

## Painting placeholder art

`engine/paint.js` has crisp, dithered primitives for placeholder art: `rect`, `dither`, `gradient`, `polygon`, `ellipse`, `track`, `speckle`,
and `paintDots` for a picture given by rows of characters. `fade` makes a color transparent and `clipped` paints only inside the given areas.

For the look of 256-colour VGA backgrounds, `blend` paints a smooth gradient through a `ramp` of many shades instead of the Bayer pattern,
`glow` lights the area round the sun or a lamp, and `finish`, called at the end of a background painter, tints the lights and the shadows
towards the colors of the light, darkens the edges (`vignette`), and rounds the picture to the VGA palette with at most `colors` colors
(see `manhattan.js` and `headquarters.js`).
Painters receive a context that draws in logical pixels. Use whole numbers for coordinates.
