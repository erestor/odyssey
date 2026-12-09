import actors from './actors.js';
import checkpoints from './checkpoints.js';
import campbell from './dialogs/campbell.js';
import napoleon from './dialogs/napoleon.js';
import items from './items.js';
import boardroom from './rooms/boardroom.js';
import brnoMap from './rooms/brno-map.js';
import elbaStudy from './rooms/elba-study.js';
import elbaTerrace from './rooms/elba-terrace.js';
import headquarters from './rooms/headquarters.js';
import house from './rooms/house.js';
import jumbo from './rooms/jumbo.js';
import lair from './rooms/lair.js';
import manhattan from './rooms/manhattan.js';
import napoleonHouse from './rooms/napoleon-house.js';
import pragueMap from './rooms/prague-map.js';
import sunset from './rooms/sunset.js';
import { paintTitle } from './title.js';
import cs from './translations/cs.js';

//the game definition: everything the engine needs to know about the story.
//the story is built in slices that follow docs/ACT1.md; so far the prologue, Napoleon and the dream of Elba
export default {
	id: 'odyssey',
	name: 'Odyssey',
	player: 'hero',
	language: 'en',
	languages: {
		en: { name: 'English' },
		cs: { name: 'Čeština', strings: cs }
	},
	start: { room: 'manhattan' },
	narratorColor: '#ffe070',
	titleScreen: paintTitle,
	actors,
	items,
	dialogs: {
		campbell,
		napoleon
	},
	rooms: {
		manhattan,
		headquarters,
		boardroom,
		lair,
		jumbo,
		sunset,
		house,
		pragueMap,
		brnoMap,
		napoleonHouse,
		elbaStudy,
		elbaTerrace
	},
	checkpoints
};
