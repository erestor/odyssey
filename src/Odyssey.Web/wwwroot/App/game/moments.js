//something that is only seen and passes by itself, such as a burst of feathers: when it began, and in which game, as another one may be
//loaded meanwhile. Only the picture depends on it, so it is not saved
export function moment() {
	let began = 0,
		game = null;

	return {
		start: g => {
			began = g.time;
			game = g.state;
		},
		stop: () => {
			game = null;
		},
		//how many milliseconds ago it began, -1 when it did not
		since: g => game === g.state ? g.time - began : -1
	};
}
