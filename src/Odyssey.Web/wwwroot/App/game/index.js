import actors from './actors.js';
import { hasBriefcase } from './briefcase.js';
import checkpoints from './checkpoints.js';
import andrew from './dialogs/andrew.js';
import barman from './dialogs/barman.js';
import bob from './dialogs/bob.js';
import campbell from './dialogs/campbell.js';
import dolphine from './dialogs/dolphine.js';
import fisherman from './dialogs/fisherman.js';
import fuk from './dialogs/fuk.js';
import haquel from './dialogs/haquel.js';
import ice from './dialogs/ice.js';
import irena from './dialogs/irena.js';
import kennedy from './dialogs/kennedy.js';
import keeper from './dialogs/keeper.js';
import ludwig from './dialogs/ludwig.js';
import napoleon from './dialogs/napoleon.js';
import penguin from './dialogs/penguin.js';
import peterLee from './dialogs/peter-lee.js';
import pirate from './dialogs/pirate.js';
import quarrel from './dialogs/quarrel.js';
import receptionist from './dialogs/receptionist.js';
import saleswoman from './dialogs/saleswoman.js';
import shadow from './dialogs/shadow.js';
import shopAssistant from './dialogs/shop-assistant.js';
import taxi from './dialogs/taxi.js';
import uvula from './dialogs/uvula.js';
import vlada from './dialogs/vlada.js';
import ted from './dialogs/ted.js';
import idle from './idle.js';
import items from './items.js';
import music from './music.js';
import sounds from './sounds.js';
import airport from './rooms/airport.js';
import andrewDoor from './rooms/andrew-door.js';
import andrewFlat from './rooms/andrew-flat.js';
import andrewStreet from './rooms/andrew-street.js';
import bar from './rooms/bar.js';
import basketballCourt from './rooms/basketball-court.js';
import barOutside from './rooms/bar-outside.js';
import bobInside from './rooms/bob-inside.js';
import bobShack from './rooms/bob-shack.js';
import boardroom from './rooms/boardroom.js';
import brazilAirfield from './rooms/brazil-airfield.js';
import brnoMap from './rooms/brno-map.js';
import camp from './rooms/camp.js';
import charvatska from './rooms/charvatska.js';
import cejl from './rooms/cejl.js';
import chemistry from './rooms/chemistry.js';
import chiefHouse from './rooms/chief-house.js';
import credits from './rooms/credits.js';
import dolphineHouse from './rooms/dolphine-house.js';
import elbaStudy from './rooms/elba-study.js';
import elbaTerrace from './rooms/elba-terrace.js';
import exchange from './rooms/exchange.js';
import fukBunker from './rooms/fuk-bunker.js';
import fukInside from './rooms/fuk-inside.js';
import guardRoom from './rooms/guard-room.js';
import haquelVilla from './rooms/haquel-villa.js';
import headquarters from './rooms/headquarters.js';
import house from './rooms/house.js';
import houses from './rooms/houses.js';
import huts from './rooms/huts.js';
import iceBlock from './rooms/ice-block.js';
import informatics from './rooms/informatics.js';
import irenaHouse from './rooms/irena-house.js';
import irenaRoom from './rooms/irena-room.js';
import invexEscom from './rooms/invex-escom.js';
import invexHistory from './rooms/invex-history.js';
import invexMap from './rooms/invex-map.js';
import invexScore from './rooms/invex-score.js';
import invexSgi from './rooms/invex-sgi.js';
import invexVr from './rooms/invex-vr.js';
import jungleMap from './rooms/jungle-map.js';
import lab from './rooms/lab.js';
import ludwigHouse from './rooms/ludwig-house.js';
import jumbo from './rooms/jumbo.js';
import kennedyHall from './rooms/kennedy-hall.js';
import kennedyVilla from './rooms/kennedy-villa.js';
import lair from './rooms/lair.js';
import manhattan from './rooms/manhattan.js';
import market from './rooms/market.js';
import napoleonHouse from './rooms/napoleon-house.js';
import nyAirport from './rooms/ny-airport.js';
import nyStreet from './rooms/ny-street.js';
import oldaBuilding from './rooms/olda-building.js';
import oldaDoor from './rooms/olda-door.js';
import oldaOffice from './rooms/olda-office.js';
import orion from './rooms/orion.js';
import orionOutside from './rooms/orion-outside.js';
import penguinHouse from './rooms/penguin-house.js';
import penguinInside from './rooms/penguin-inside.js';
import pirateLair from './rooms/pirate-lair.js';
import physics from './rooms/physics.js';
import pizzaWindow from './rooms/pizza-window.js';
import pragueMap from './rooms/prague-map.js';
import prisonCell from './rooms/prison-cell.js';
import river from './rooms/river.js';
import ruska from './rooms/ruska.js';
import school from './rooms/school.js';
import shadowHall from './rooms/shadow-hall.js';
import shop from './rooms/shop.js';
import schoolCorridor from './rooms/school-corridor.js';
import silverBlock from './rooms/silver-block.js';
import silverDoor from './rooms/silver-door.js';
import silverFlat from './rooms/silver-flat.js';
import square from './rooms/square.js';
import station from './rooms/station.js';
import street from './rooms/street.js';
import sunset from './rooms/sunset.js';
import trainMap from './rooms/train-map.js';
import videoBoss from './rooms/video-boss.js';
import videoBossOutside from './rooms/video-boss-outside.js';
import vision from './rooms/vision.js';
import visionOutside from './rooms/vision-outside.js';
import uvulaCave from './rooms/uvula-cave.js';
import village from './rooms/village.js';
import vladaHall from './rooms/vlada-hall.js';
import vladaHouse from './rooms/vlada-house.js';
import { paintTitle } from './title.js';
import cs from './translations/cs.js';
import en from './translations/en.js';

//the game definition: everything the engine needs to know about the story.
//the story is built in slices that follow docs/ACT1.md and docs/ACT2.md; so far the prologue, Napoleon, the dream of Elba, Ted and Silver, Dolphine, Invex,
//Ludwig, Kleinert, Haquel, Brazil, Shadow of the Beast and the Pirate, which ends Act 1, and in Act 2 Irena, Peter Lee, Penguin, Bob, Fuk, Kennedy, Uvula, Cpt. Vlada, Ice, Andrew,
//Radio and Mr. Olda, with the credits
export default {
	id: 'odyssey',
	name: 'game.name',
	player: 'hero',
	language: 'en',
	languages: {
		en: { name: 'English', strings: en },
		cs: { name: 'Čeština', strings: cs }
	},
	start: { room: 'manhattan' },
	narratorColor: '#ffe070',
	titleScreen: paintTitle,
	titleMusic: 'title',
	music,
	sounds,
	//a new item, and a key typed on a computer
	interfaceSounds: { item: 'item', key: 'key', gameOver: 'lost' },
	actors,
	items,
	inventoryCase: hasBriefcase,
	idle,
	dialogs: {
		campbell,
		saleswoman,
		napoleon,
		ted,
		quarrel,
		dolphine,
		ludwig,
		haquel,
		fisherman,
		shadow,
		shopAssistant,
		pirate,
		keeper,
		irena,
		barman,
		peterLee,
		receptionist,
		penguin,
		bob,
		fuk,
		taxi,
		kennedy,
		uvula,
		vlada,
		ice,
		andrew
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
		trainMap,
		napoleonHouse,
		elbaStudy,
		elbaTerrace,
		ruska,
		silverBlock,
		silverDoor,
		silverFlat,
		dolphineHouse,
		invexMap,
		invexScore,
		invexHistory,
		invexVr,
		invexSgi,
		invexEscom,
		cejl,
		ludwigHouse,
		street,
		square,
		school,
		schoolCorridor,
		informatics,
		chemistry,
		physics,
		haquelVilla,
		lab,
		airport,
		brazilAirfield,
		market,
		huts,
		jungleMap,
		village,
		chiefHouse,
		station,
		river,
		camp,
		shop,
		houses,
		shadowHall,
		charvatska,
		pirateLair,
		irenaHouse,
		irenaRoom,
		barOutside,
		bar,
		orionOutside,
		orion,
		penguinHouse,
		penguinInside,
		bobShack,
		bobInside,
		pizzaWindow,
		videoBossOutside,
		videoBoss,
		visionOutside,
		vision,
		fukBunker,
		fukInside,
		nyAirport,
		prisonCell,
		guardRoom,
		nyStreet,
		kennedyVilla,
		kennedyHall,
		exchange,
		uvulaCave,
		vladaHouse,
		vladaHall,
		basketballCourt,
		iceBlock,
		andrewStreet,
		andrewDoor,
		andrewFlat,
		oldaBuilding,
		oldaDoor,
		oldaOffice,
		...credits
	},
	checkpoints
};
