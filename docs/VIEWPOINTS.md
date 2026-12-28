# Viewpoints

A draft of where the camera stands on each screen. The screens themselves are described in [SCREENS.md](SCREENS.md).
Edit the **Viewpoint** column freely; the note says where the camera stands and why.

## Vocabulary

- **Side-on:** a flat wall with a floor strip under it, as the screens were first painted. Kept only where flatness is the point.
- **Frontal:** the camera stands in the middle of the missing fourth wall at eye height. The back wall is flat, the side walls and floor recede to one point.
- **Corner:** the camera stands in or near a corner and looks across the room, so two walls show and the floor runs diagonally.
  Outdoors it is a house front seen at three quarters.
- **Along:** the camera looks down the length of a street, corridor or hall, which recedes into the distance.
- **High:** the camera is raised (first floor, a gallery, the top of the stairs) and looks down. Much floor, little wall.
- **Low:** the camera is near the ground and looks up. The building or person looms.
- **Close-up:** a door or a desk filling the screen, without Marinel (`map: true`). Unchanged.
- **Map:** unchanged.

High and Low are meant mildly. The costumes have only side, front and back views, so a steep angle would need new sprites.

## Prologue

| Screen | File | Viewpoint | Camera and reason |
| --- | --- | --- | --- |
| Manhattan | `manhattan.js` | Side-on | From across the water, far away. A skyline is a silhouette. |
| Macrospore headquarters | `headquarters.js` | Low | From the street, looking up the tallest tower to the sign. |
| Boardroom | `boardroom.js` | High, along | Above the short end of the table, looking down its length to one vanishing point above the glass wall. The boss sits at the far head with the others by him, and the chair at the near head is seen from behind, cut by the bottom edge. |
| Pirate's lair (cutaway) | `lair.js` | Corner | The same room from the same camera as the lair in Brno (`pirate-lair.js`), painted from its picture and darkened: lit by the desk lamp, the green screens, the rack lights and the slit of the window. The Pirate sits at the desk in a swivel chair seen from behind, labelling a disk. |
| Jumbo jet | `jumbo.js` | Along | Down the aisle from the back of the cabin to the stewardess, seats and smoke on both sides, the rows of windows along both walls. |
| Sunset | `sunset.js` | Along | From behind the plane and above the clouds: it flies away into the sun and grows small, and the title appears in the sky. |

## Prague house

| Screen | File | Viewpoint | Camera and reason |
| --- | --- | --- | --- |
| Safe house | `house.js` | Frontal | Straight at the back wall under a beamed ceiling, the furniture as boxes along the three walls. The door is in the right wall, seen at an angle, and a wardrobe near the camera frames the left edge. |
| Chemistry lab | `lab.js` | High | From the top of the cellar stairs, looking down on the benches, the kiln and the burner. |

## Brno

| Screen | File | Viewpoint | Camera and reason |
| --- | --- | --- | --- |
| Brno map | `brno-map.js` | Map | |
| Train between the cities | `train-map.js` | Map | |
| Flights to Brazil and New York | `flight-map.js` | Map | |
| Napoleon's house | `napoleon-house.js` | Along | From the pavement along the house fronts, so Napoleon's door is near and large and the street runs away past the hotline booth. A wall lantern and a tree stand near the camera. |
| Minská | `street.js` | Corner, wide | A wide street that scrolls and bends in the middle, by the lamp near the camera. On the right a light angle along the shop fronts from below sign height, so signs, cornices and window rows slope down to the right: shop, pawnshop, newsstand and booth as boxes, passers-by shrinking along the pavement. On the left the wing with the Video-Boss rental runs away to the left, seen by the same camera turned that way, with a tram stop and an autumn tree on the pavement. |
| Shop | `shop.js` | Frontal | From the door: the counters across the back, the carnival masks on the wall above them. |
| Shadow's and the Pirate's houses | `houses.js` | Corner | Across the road: number 7 nearest on the left, number 9 behind it, the fronts running away to the right. A lit street lamp on the left and the nose of the red Škoda on the right are near the camera. |
| Shadow's hall | `shadow-hall.js` | Along | Down the narrow hall to the desk with the computer under the window: the door on the left, the calendar and the umbrella stand on the right. A telephone table and the dressing table under the mirror are near the camera. |
| Pirate's lair | `pirate-lair.js` | Corner | From beside the door: the racks as cabinets, the bench of computers along the right wall, the Pirate on his chair at the free-standing desk. An open carton of disks and the bed with lecture notes are near the camera. The prologue cutaway (`lair.js`) keeps its own, farther view. |
| Invex map | `invex-map.js` | Map | |
| Score stand | `invex-score.js` | Corner, wide | Pulled back and a little raised, so the stand is one of several in a larger piece of the fair, with the crowd passing between them. |
| History of computers | `invex-history.js` | Side-on | A long scrolling hall of glass cases; a flat panorama scrolls best. |
| Silicon Graphics | `invex-sgi.js` | Frontal | Centred on the supercomputer, whose screen is big and faces the camera; machine, desk and counters are boxes sized for the people by them. A rope barrier with two visitors seen from behind is near the camera. |
| Virtual reality | `invex-vr.js` | Along | Down the hopeless queue to the man in the goggles; the disk seller stands in the foreground. |
| ESCOM | `invex-escom.js` | Corner | The stage from its near left corner, its front running away to the right; the survey table, the aquarium and the counter board on the left, the crowd from behind on the right. Three onlookers are near the camera. |
| Slovanské náměstí | `square.js` | High | Across the lawn to the primary school under its red roof behind a clipped hedge, with a sandy path round the grass. The trolleybus road runs along the left edge of the park, away from the camera into the street that continues to the left of the school. |
| Grammar school | `school.js` | Corner | From the pavement to the left of the entrance: the brick porch under its concrete canopy with GYMNAZIUM on the edge, the statue of a woman who carries the near corner of the canopy on her head, the steps up to the doors deep inside, the cream wing on the left and the pink one on the right. |
| School corridor | `school-corridor.js` | Along | Down the corridor: the stairs in their recess, the glass case and chemistry on the left, informatics near the camera and physics on the right, the locked geography room at the end. |
| Chemistry, Physics | `classroom.js` | Corner | In through the door, which is in the right wall near the front of the room: the blackboard and the teacher are close on the right, the students face them from the left. |
| Informatics | `informatics.js` | Frontal, turned | From the back of the class, turned only a little: the blackboard ahead, four desks with a computer on each, their screens towards the camera, and the teacher's desk on the right under the portrait of president Havel. Kleinert and Urbánek stand in front of it. |
| Video-Boss | `video-boss.js` | Frontal | From the door: the shelves by genre across the back wall, two racks standing in the room which Marinel walks behind and between, the counter to one side, the television deep on a ceiling bracket. A third rack is near the camera. |
| Ruská | `ruska.js` | Along | From Slovanské náměstí down the narrow one-way street, laid out as in Brno: the round corner of the park on the left and the road along it leaving to the left at a right angle, the nearer corner with an apartment house on the right, Marinel comes to the wide pavement by the park, Ted stands across the road at the apartment house. |
| Silver's block of flats | `silver-block.js` | Low | From the entrance, up the face of the block; the neighbouring blocks lean to the same point. A bench and the bins stand near the camera. |
| Silver's door | `silver-door.js` | Close-up | |
| Silver's flat | `silver-flat.js` | Corner | From the corner by the door, turned to the right: the TV and the computer along the back wall, the Sierra shelf and the bookcase of games on the right one, Silver on the sofa behind the coffee table. A carton of games and a pile of magazines lie near the camera. |
| Dolphine's house | `dolphine-house.js` | Corner | Close to the shaded door wall, so that the eye in the peephole can be seen; the lit end wall on the left, chimneys on the horizon. The broken board fence, the oil drum and a hand cart with a smashed monitor stand near the camera. |
| Cejl | `cejl.js` | Corner, wide | Across a wide street with a tram line to the old Radost theatre, which stands on its own; the front is on the left, the hall of iron and glass runs away to the right. The gang waits under the lamp on our pavement. |
| Ludwig's house | `ludwig-house.js` | Corner | From the road at night: the front, the fence and the pavement run away to the right, the shaded side wall to the left. Marinel walks through the open gate up the path to the door. A parked car fills the near right. |
| Haquel's villa | `haquel-villa.js` | Corner | A slight angle from the street right of the gate: the garden wall and the villa front run away to the left, the path leads from the gate to the door. A street lamp and an autumn branch frame it. |
| Charvatská | `charvatska.js` | Along | The house with its deep gable and solid roofs near on the left, the street running on to the right up to Slovanské náměstí. |

## Brazil

| Screen | File | Viewpoint | Camera and reason |
| --- | --- | --- | --- |
| Jungle map | `jungle-map.js` | Map | |
| Airfield | `brazil-airfield.js` | High | The runway runs diagonally into the jungle, with the stones on it, the plane and the control hut beside it. |
| Market | `market.js` | Frontal | The stalls as boxes facing the camera. An awning edge with bananas, crates of fruit, a basket of mangoes and a palm trunk frame the picture. |
| Street of huts | `huts.js` | Along | The huts recede on both sides; the overturned truck lies across the foreground. |
| River | `river.js` | High | From the high bank: the river crosses diagonally, the fisherman sits below, the path leaves behind him. |
| Village | `village.js` | High | The huts in a ring round the campfire, the chief's hut at the back. |
| Chief's house | `chief-house.js` | Frontal | The round hut from its door, the hoops and rafters showing that it is round: the fireplace in the middle with the chief and his throne beside it. Gourds, a painted clay pot and a basket of maize are near the camera. |
| Research station | `station.js` | Corner | The shed at three quarters, the instruments on tables in the clearing. |
| Terrorist camp | `camp.js` | High | From the edge of the jungle: big leaves to hide behind in the foreground, the huts and the lit one behind, the pit and the bush at the back between them. |

## Elba

| Screen | File | Viewpoint | Camera and reason |
| --- | --- | --- | --- |
| Study | `elba-study.js` | Corner, close | Close to the desk, so that the paper, the candles and the disk on it can be told apart; the maps on the wall behind it, the terrace door in the other wall. |
| Terrace | `elba-terrace.js` | Frontal | Out to sea over the balustrade, the ship on the horizon, the study door at the side where Campbell watches it. The table and an urn stand near the camera. |

## Prague

| Screen | File | Viewpoint | Camera and reason |
| --- | --- | --- | --- |
| Prague map | `prague-map.js` | Map | |
| Airport | `airport.js` | Along | From the doors down the hall, which is twice as long as the screen: the wall with the booth, the bench under the windows on the runway, the board, the ticket counter standing out as a box, the baggage belt and Gate 2 runs away to the right, travellers walking along it. Two rows of waiting seats and a luggage trolley are near the camera. |
| Pizza window | `pizza-window.js` | Corner | The house front runs away to the left, the pizza window near with its tiled counter standing out as a box. A standing table with ketchup is in the near right. |
| Orion Systems, outside | `orion-outside.js` | Corner | Two glass buildings along the street, one behind the other, with the Powder Tower and the Municipal House over their low roofs. |
| Orion Systems | `orion.js` | Corner | From behind the round reception counter by the door: the staff door, the programmers' bench and the shelf of games beyond. The curve of the counter with the bell and the visitors' book is near the camera. |
| Stock exchange | `exchange.js` | Corner | The six counters as booths under striped awnings run away to the left under the board, the door in the end wall. The brass rail of the pit with three traders seen from behind is near the camera. |
| Vision, outside | `vision-outside.js` | Corner | The shop front runs away to the left, and past the corner the river, the bridge and the Castle show. A lit street lamp stands near the camera. |
| Vision | `vision.js` | Frontal, turned, high | From a raised eye, turned a little: the three labelled cabinets across the wall, the counter and the clerk on the right, the door and the shop window along the left. Two racks of big game boxes stand across the near edge. |
| Basketball court | `basketball-court.js` | High | Down the court from above the near gate, the lines running to one point, the hoop at the far end, the nerd and the ice box at the sideline. A bench with a sports bag and a ball and the gate post are near the camera. |
| Irena's house | `irena-house.js` | Corner | From the street by the gate, a little above head height: the house on the right, its front running away to the left, Irena's window over the porch. The wire fence, the gate posts with the cat, the letter box and two dustbins are near the camera. |
| Irena's room | `irena-room.js` | Corner | From inside the room, turned right: the long wall with the door, the bed under the posters, the chest of drawers with the mirror and the answering machine and the window runs away to the right; the desk reaches out under the window with Irena at her computer in profile. A chest with a teddy bear and a cassette player is in the near right corner. |
| Peter Lee's bar, outside | `bar-outside.js` | Corner | The front with its neon sign runs away to the right, the lane to the left, up to a street where the trams pass under the towers of a church. |
| Peter Lee's bar | `bar.js` | Frontal, turned, wide | A wide room that scrolls: the counter with the shelf of drinks at the left end, tables with three guests along the back wall, the door and the jukebox at the right end. A table with a check cloth, a candle and two beers stands near the camera. |
| Penguin's house | `penguin-house.js` | Frontal | The penguin shape has to read as a silhouette. |
| Penguin's house, inside | `penguin-inside.js` | High | From above inside the round belly: the door, the map, the glass case and the window on the curved wall, Penguin in the simulator seat seen from behind, the stairs on the right. The workbench with a half-built airliner is near the camera. |
| Bob's shack | `bob-shack.js` | Corner | The shack at three quarters with the smoke from the chimney. |
| Bob's shack, inside | `bob-inside.js` | Frontal | The fireplace in the middle, Bob seated at his table by the computer, seen from behind. A crate with a mug, a guitar and the basket of logs are near the camera. |
| Fuk's bunker | `fuk-bunker.js` | Low | The concrete hump and its aerial stand against the sky over the grass. |
| Fuk's bunker, inside | `fuk-inside.js` | Corner | The long wall runs away to the left: the steel door, the parts crates, the desk with the computers, the tape rack with the television, the violin and the piano. Piles of junk are near the camera: a dead television on a crate, cable and film cans, a carton of circuit boards with a robot arm. |
| Uvula's cave | `uvula-cave.js` | Along | Up the path to the mouth of the cave and the dark Uvula comes out of, the rock face running away to the left under the dusk sky; the flat stone, the sign and the skulls by the mouth. A boulder in each bottom corner and a rock overhang frame it. |
| Cpt. Vlada's house | `vlada-house.js` | Corner | From off the corner of the house, the eye raised: the sunlit gable runs away to the left, the door wall to the right along the pavement. The picket fence with a rank of gnomes and the no-entry sign are near the camera. |
| Cpt. Vlada's hall | `vlada-hall.js` | Frontal | A small hall from just inside, beside the door in the right wall: the table, the army photo under crossed sabres, the pizza boxes stacked along the wall. An army chest with a blanket and a helmet is near the camera. |
| Ice's block of flats | `ice-block.js` | Corner | The block from its corner: the sunlit front runs away to the left, the shaded gable Marinel hides by to the right, up to the third floor window. A birch and a signpost with house numbers frame it. |
| Andrew's tenement | `andrew-street.js` | Along, high | Down the lane in Malá Strana, raised enough to show the pavement and what lies on it. |
| Andrew's door | `andrew-door.js` | Close-up | |
| Andrew's flat | `andrew-flat.js` | Corner | From the near right corner, looking left. Dark, lit from the monitor in the gamer's corner, where Andrew sits in his swivel chair seen from behind once the power is back; the shoe cabinet stands by the door. Game boxes, an open pizza box and magazines with a joypad are near the camera. |
| Office building in Dejvice | `olda-building.js` | Low | Up the high-rise from in front of the door; the blocks at the sides recede and lean to the same points. |
| Mr. Olda's door | `olda-door.js` | Close-up | |
| Mr. Olda's office | `olda-office.js` | High, corner | From high in the near left corner, looking down on the carpet: Olda sits at the desk by the back wall in a chair seen from behind, the shooter on his screen, the door in the right wall. The top of a filing cabinet with binders, a plant and the cup is near the camera. |

## New York

| Screen | File | Viewpoint | Camera and reason |
| --- | --- | --- | --- |
| New York airport | `ny-airport.js` | Corner | The hall runs away to the right: the booths of passport control and the customs desks as boxes, the roped queue, the exit at the far end. A traveller with a suitcase and a luggage trolley are near the camera. |
| Prison cell | `prison-cell.js` | Corner | From inside a cell 2.5 m wide and 3 m deep: the bunk on chains along the left wall, the back wall with the window, the toilet and the basin, the bars and the cell door close on the right with the lit corridor behind. A stool with a tin mug is in the near right corner. |
| Guard room | `guard-room.js` | Corner | The sleeping guards and the table on one side, the cabinet and the cells on the other. |
| New York street | `ny-street.js` | Frontal | From the near pavement across the kerb and the road to the jail and the towers, the cab at the kerb. A mailbox, a hydrant and a steaming manhole are near the camera. |
| Kennedy's villa | `kennedy-villa.js` | Corner | A slight three quarters from right of the axis: the columned front runs away to the left, the shaded side wall to the right, the path leads up the steps to the door; the limousine parks along the drive. Two stone gate pillars with lamps and a clipped hedge frame it. |
| Kennedy's hall | `kennedy-hall.js` | Corner | Turned left: the long wall with the statue niches, the portrait, the clock and the fax runs away to the left, a tall window in the left wall. The palm in its brass pot is near the camera. |

## Progress

Repainted: every screen in the table. The screens the table leaves frontal, side-on or as close-ups (maps, doors, the pizza window, Vision's front, Penguin's and Vláďa's houses, Uvula's cave) were not touched.

## Ambient animations

The notes in `screens.txt` give some screens an animation. Each repainted screen keeps or gets it, and its viewpoint has to leave room for it.

| Screen | Animation in the notes | Today | In the new viewpoint |
| --- | --- | --- | --- |
| Manhattan | Plane, helicopter, birds | Done | The plane crosses, the helicopter hovers, birds fly past. |
| Macrospore headquarters | The sign blinks | Dropped | The sign is lit steadily, as decided later. A cloud passes over the glass, the flag moves, a cab drops off its fare at the entrance. |
| Boardroom | Computers, anything | Done | The dashboards on the side walls twitch and a warning light blinks. |
| Slovanské náměstí | (added later) A trolleybus | Done | It crosses the park along its road every twenty seconds or so, one way and then the other. |
| Ruská | (not in the notes) | Done | Cars passing down the one-way street, smoke over the roofs, somebody walking down the street, a smoking neighbour, a cat, pigeons, leaves on the wind. |
| Jumbo jet | Something in the windows, the stewardesses move | Done | A plane taxis past the windows, then clouds go by; the stewardess walks down the aisle. |
| Pirate's lair (both) | Drives blink, plus screens | Done | The drives blink on the left wall, lines come and go on the screens on the right. |
| Chemistry lab | Something boils | Done | The flame flickers under the dish and the flask beside it bubbles, on the table below the camera. |
| New York airport | People | Done | The queue at passport control shuffles forward; the customs officer reads the telex, one policeman talks into his radio, the other drums on the barrier; the lamps over the booths change, a stamp comes down, the camera pans, a bag rides through the X-ray, a cab passes outside. |
| New York street | Cars (from the dropped airport entrance) | Done | Cars pass between the taxi and the prison; the manhole steams, the traffic light changes, pigeons peck, a newspaper blows along the kerb, the cab's sign blinks. |
| Prison cell | Rat | Done | The rat runs along the wall under the bunk and sniffs at the crumbs; the bulb flickers, the light of the window creeps over the floor, the pipe drips, a snore drifts down the corridor from the guard room. |
| Guard room | Guards | Done | The guards breathe and snore; the fan turns, the dead tube flickers, the coffee drips, a prisoner waves, bubbles rise in the cooler. |
| Market | People | Done | Shoppers pass in front of the stall. |
| Street of huts | People | Done | Locals carry potatoes away down the street. |
| Kennedy's villa | Garden | Done | Clouds drift, the flag flies, the sprinkler sweeps the lawn, the lanterns glow, a butterfly visits the joystick bushes. |
| Kennedy's hall | Candles | Done | The candles and the chandelier's crystals flicker, the clock's pendulum swings, the fax's lamp blinks, dust drifts in the light of the window. |
| Uvula's cave | (not in the notes) | Done | A bat crosses the evening, a crow nods on the sign, water drips in the mouth, a candle burns among the skulls; eyes open in the dark while Uvula stays inside, and the gold glints. |
| Cpt. Vlada's house | (not in the notes) | Done | The intercom's camera sweeps the street and its lamp blinks, the flag flies, a curtain twitches, the chimney smokes, a sparrow hops along the fence. |
| Cpt. Vlada's hall | (not in the notes) | Done | The clock ticks, the top pizza box steams, a fly circles it, the telephone's lamp blinks. |
| Basketball court | (not in the notes) | Done | The players jump and reach for the ball; the cassette player beats out notes, pigeons shuffle on the wire, a leaf blows across the court, a cloud slides over the puddle. |
| Andrew's door | (not in the notes) | Done | The bulb flickers with a moth round it, the meter's wheel turns, a spider hangs on its thread, and the colours of the game leak out under the door while the power is on. |
| Andrew's flat | (not in the notes) | Done | The monitor lights the corner and the drive and the Sega show their lamps while the power is on; a fly keeps to the pizza, and the day moves at the gap in the curtains. |
| Mr. Olda's building | (not in the notes) | Done | By day screens flicker behind the glass, a cloud crosses it and the doors' sensor blinks; the sign types, the flags fly, a pigeon walks the tub; in the evening the street lamp is lit. |
| Mr. Olda's door | (not in the notes) | Done | The lift counts its floors, the card reader's lamp blinks, the strip light hums, a bubble rises in the cooler and the ficus drops a leaf. |
| Mr. Olda's office | (not in the notes) | Done | The desk lamp and the screen light the corner, windows go on and off in the city, the drive's lamp blinks and the wall clock goes. |
| Silver's flat | (not in the notes) | Done | The lamp is on, the TV runs the Sega's demo, the game on the 486 waits with its turbo light lit, and the clock goes. |
| Kleinert's funeral | (not in the notes) | Done | Drizzle falls, the candles burn in their glasses, crows sit on the cross and the wall and one moves, and a leaf comes down. |
| Andrew's tenement | Dogs and cats | Done | The dogs wag and sniff, the cat's tail flicks and it blinks; the flag flies over the castle, the gas lamp burns, a curtain stirs, pigeons walk the cornice, smoke rises from the roofs. |
| Ice's block of flats | Things poured out of the windows | Done | The third floor window stays in view above the corner. A television flickers behind a curtain, washing sways on a balcony, pigeons sit on the roof, a plastic bag crosses the pavement. |
| Peter Lee's bar | Barman | Done | The barman polishes a glass at the near end of the bar; the neon buzzes, the candles burn, the jukebox runs its lights, the fan turns and smoke hangs under it. |
| Orion Systems | Computers | Done | The programmers behind the monitors duck when Marinel comes near, the woman steps in his way, models turn on their threads. |
| Penguin's house | (not in the notes) | Done | The eyes blink, propellers and the radar turn, a cat stalks the lowest plane, an airliner crosses the sky. |
| Penguin's house, inside | (not in the notes) | Done | Penguin flies until Marinel comes in, the models sway, the clocks tick, something shakes the hatch. |
| Bob's shack | (not in the notes) | Done | Smoke, the weathervane, Bob's shadow flies in the window, a train passes, a hedgehog crosses the grass. |
| Bob's shack, inside | (not in the notes) | Done | The fire burns with sparks, the kettle steams, Bob flies his loop until somebody talks to him. |
| Pizza window | (not in the notes) | Done | The seller spins dough and loads the oven, pigeons scatter from Marinel, the awning stirs, a tram's shadow passes. |
| Minská | (not in the notes) | Done | A film plays on the television in the window and lights the pavement, a boy watches it with his nose on the glass, the neon drops a letter, the reel in the sign turns, people walk past. |
| Video-Boss | (not in the notes) | Done | The clerk turns cassettes over, feeds the rewinder and waits with his arms crossed; a film plays on the television, a strip light blinks, popcorn pops. |
| Vision, outside | (not in the notes) | Done | A boy looks at the prices and counts his coins, a tram passes in the glass, the flag stirs, the spotlight glints on the game of the month, people walk past. |
| Vision | (not in the notes) | Done | The salesman breathes on a box, polishes it and sets it straight on the counter; the demo plays by itself, the wrap of the games glints, a tram passes behind the glass door. |
| Fuk's bunker | (not in the notes) | Done | The film flickers in the gap of the door, the grass sways, the dish turns, swallows hunt, a far tram sparks on its wire. |
| Fuk's bunker, inside | (not in the notes) | Done | Fuk watches the film and makes notes without looking at the pad; the television throws its colours into the room, the Spectrum loads, a tape turns, the arm on the piano twitches, the lamp hums. |
| Stock exchange | People, the board | Done | The traders wave slips and the prices on the board change; the ticker runs under the board, slips float down over the pit, the clock goes, smoke rises from the ashtray. |
| Airport | Planes landing and taking off (from the merged exterior) | Done | Planes take off in the windows on the left of the counter and land in those on its right. |

The Cessna and the New York airport entrance are dropped screens (see [SCREENS.md](SCREENS.md)).

## Credits

The gags play on screens above and follow their viewpoints. The cemetery (`credits.js`) is **High**, over the mourners;
the end screen stays as it is.
