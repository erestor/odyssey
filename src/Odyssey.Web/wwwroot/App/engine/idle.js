//something the player's character does on his own while the player does nothing. It runs beside the game without blocking it,
//so it can be stopped anywhere: once it is, the calls its script awaits never return and the script goes no further
export class IdleAction {
	constructor(script, api) {
		this.running = true;
		this._run(script, api);
	}

	stop() {
		this.running = false;
	}

	async _run(script, api) {
		try {
			await script(this._stoppable(api));
		}
		catch (error) {
			console.error(error);
		}
		this.running = false;
	}

	//the script api whose calls that take time go no further after a stop
	_stoppable(api) {
		const stoppable = call => async (...args) => {
				const result = await call(...args);
				return this.running ? result : new Promise(() => {});
			},
			say = stoppable(api.say);

		return Object.assign(Object.create(api), {
			//line after line, so a stop leaves out the lines that are left
			say: async (...args) => {
				for (const line of [args.at(-1)].flat())
					await say(...args.slice(0, -1), line);
			},
			narrate: stoppable(api.narrate),
			walk: stoppable(api.walk),
			wait: stoppable(api.wait)
		});
	}
}
