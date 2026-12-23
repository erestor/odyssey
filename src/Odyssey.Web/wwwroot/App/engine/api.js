//the object passed as 'g' to every script in the game content (room, object, item and dialog handlers)
export function createApi(game) {
	const playerId = () => game.definition.player,
		actor = id => game.actors.get(id ?? playerId());

	return {
		get state() {
			return game.state;
		},
		get room() {
			return game.room;
		},
		get player() {
			return game.player;
		},
		//milliseconds since the game started, for things that change on their own, such as a character who looks away now and then
		get time() {
			return game.time;
		},
		actor,

		flag: name => game.state.flags[name],
		setFlag: (name, value = true) => {
			game.state.flags[name] = value;
		},

		has: item => game.state.inventory.includes(item),
		give: item => game.addItem(item),
		take: item => game.removeItem(item),
		pickUp: objectId => game.pickUp(objectId),

		//say(text) for the player, say(actorId, text) for anyone else; text is the key of a line, or an array of them
		say: (...args) => args.length > 1 ? game.say(args[0], args[1]) : game.say(playerId(), args[0]),
		//stays at least so many milliseconds, for a caption over a shot that lasts
		narrate: (text, ms) => game.say(null, text, ms),
		//the text of a key in the current language, for what a room paints itself, such as a sign
		translate: key => game.t(key),

		walk: (x, y, actorId) => game.walkActor(actor(actorId), { x, y }),
		face: (target, actorId) => actor(actorId).face(target),
		//holds a pose of the actor's costume until the actor walks or gets another one, null for none
		pose: (name, actorId) => {
			actor(actorId).pose = name;
		},
		wait: ms => game.wait(ms),
		goTo: (room, entry) => game.enterRoom(room, entry),

		dialog: dialog => game.runDialog(dialog),
		//settings are { timeout } in milliseconds, after which the choice resolves -1
		choose: (options, settings) => game.choose(options, settings),
		//a full screen computer to type on; resolves { text, entered } or null when the player leaves it
		type: options => game.type(options),
		//starts a sound from the game definition's sounds and goes on at once
		sound: id => game.sounds.play(id),
		cutscene: script => game.cutscene(script),
		//the player dies or loses: shows the text with a menu to go back to the last save. Nothing after it in the script happens
		gameOver: text => game.gameOver(text),
		//ends the game and goes back to the title menu, after the credits
		quitToTitle: () => game.quitToTitle(),
		random: list => list[Math.floor(Math.random() * list.length)]
	};
}
