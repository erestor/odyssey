//story checkpoints for testing in Development (F9 lists them, F10 completes the part in progress, ?checkpoint=id starts at one).
//each applies what its part of the story leaves behind, as if the player had played it, and done tells whether the story got there.
//apply may only use the state part of the script api: state, flag, setFlag, has, give and take.
export default [
	{
		id: 'arrival',
		name: 'Prologue: arrival in Prague',
		room: 'house',
		entry: 'door',
		done: g => g.flag('briefed'),
		apply: g => {
			g.setFlag('sawLair');
			g.setFlag('briefed');
			g.give('letter');
			g.give('briefcase');
			g.give('wallet');
		}
	},
	{
		id: 'napoleon',
		name: 'Act 1: Napoleon',
		room: 'napoleonHouse',
		entry: 'street',
		done: g => g.flag('tired'),
		apply: g => {
			g.setFlag('readLetter');
			g.setFlag('metNapoleon');
			g.setFlag('tired');
			g.state.visited.napoleonHouse = true;
		}
	},
	{
		id: 'elba',
		name: 'Act 1: dream of Elba',
		room: 'house',
		entry: 'bed',
		done: g => g.flag('dreamDone'),
		apply: g => {
			g.setFlag('campbellGone');
			g.setFlag('dreamDone');
		}
	}
];
