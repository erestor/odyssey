import actors from './actors.js';
import checkpoints from './checkpoints.js';
import campbell from './dialogs/campbell.js';
import dolphine from './dialogs/dolphine.js';
import napoleon from './dialogs/napoleon.js';
import quarrel from './dialogs/quarrel.js';
import ted from './dialogs/ted.js';
import items from './items.js';
import boardroom from './rooms/boardroom.js';
import brnoMap from './rooms/brno-map.js';
import dolphineDoor from './rooms/dolphine-door.js';
import dolphineHouse from './rooms/dolphine-house.js';
import elbaStudy from './rooms/elba-study.js';
import elbaTerrace from './rooms/elba-terrace.js';
import headquarters from './rooms/headquarters.js';
import house from './rooms/house.js';
import invexEscom from './rooms/invex-escom.js';
import invexHistory from './rooms/invex-history.js';
import invexMap from './rooms/invex-map.js';
import invexScore from './rooms/invex-score.js';
import invexSgi from './rooms/invex-sgi.js';
import invexVr from './rooms/invex-vr.js';
import jumbo from './rooms/jumbo.js';
import lair from './rooms/lair.js';
import manhattan from './rooms/manhattan.js';
import napoleonHouse from './rooms/napoleon-house.js';
import pragueMap from './rooms/prague-map.js';
import ruska from './rooms/ruska.js';
import silverBlock from './rooms/silver-block.js';
import silverDoor from './rooms/silver-door.js';
import silverFlat from './rooms/silver-flat.js';
import sunset from './rooms/sunset.js';
import { paintTitle } from './title.js';
import cs from './translations/cs.js';

//the game definition: everything the engine needs to know about the story.
//the story is built in slices that follow docs/ACT1.md; so far the prologue, Napoleon, the dream of Elba, Ted and Silver, Dolphine and Invex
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
		napoleon,
		ted,
		quarrel,
		dolphine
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
		elbaTerrace,
		ruska,
		silverBlock,
		silverDoor,
		silverFlat,
		dolphineHouse,
		dolphineDoor,
		invexMap,
		invexScore,
		invexHistory,
		invexVr,
		invexSgi,
		invexEscom
	},
	checkpoints
};
