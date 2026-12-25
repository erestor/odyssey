import { ellipse, paintDots, polygon, rect, track } from '../engine/paint.js';

//the pictures of the inventory items, 24x16 logical pixels each. The light comes from the upper left, and every picture gets a dark outline,
//so it stands out from the slot as well as from any room when it is carried as the cursor. The outermost pixels are left to the outline.
const width = 24,
	height = 16,
	outline = '#0c0814',
	down = [0, 1],
	across = [1, 0],
	aslant = [0.5, 0.5],
	//ramps from the light to the shadow
	paper = ['#fffaec', '#f4ead0', '#e4d6b4', '#c8b890'],
	white = ['#ffffff', '#f0f0ec', '#dcdce0', '#b4b4c4'],
	wax = ['#f48c78', '#d83830', '#b01c20', '#701018'],
	gold = ['#fff4b0', '#f0cc50', '#c89428', '#8a5c18'],
	steel = ['#f4f8ff', '#c0c8d8', '#8890a4', '#50566c'],
	wood = ['#d8a868', '#b07c40', '#845428', '#563418'],
	black = ['#6c6c7c', '#44444f', '#2c2c36', '#1a1a22'],
	money = ['#d0e4b4', '#a8c890', '#80a470', '#587c50'],
	glass = ['#f0fcff', '#b8d4dc', '#90b0bc', '#64848f'],
	ink = '#4c4c88',
	pencil = '#4a4a50',
	letters = {
		C: ['###', '#..', '#..', '#..', '###'],
		H: ['#.#', '#.#', '###', '#.#', '#.#'],
		K: ['#.#', '#.#', '##.', '#.#', '#.#'],
		L: ['#..', '#..', '#..', '#..', '###'],
		M: ['#...#', '##.##', '#.#.#', '#...#', '#...#'],
		N: ['#..#', '##.#', '#.##', '#..#', '#..#'],
		Z: ['###', '..#', '.#.', '#..', '###'],
		a: ['...', '...', '.##', '#.#', '###'],
		i: ['#', '.', '#', '#', '#'],
		l: ['#', '#', '#', '#', '#'],
		n: ['...', '...', '##.', '#.#', '#.#'],
		u: ['...', '...', '#.#', '#.#', '###']
	};

export default {
	letter: icon(c => {
		paintSheet(c);
		//the two folds, the lines of the Emperor's hand and his broken seal
		line(c, '#d8c8a4', 4, 6, 19, 4);
		line(c, '#fffdf4', 4, 7, 19, 5);
		line(c, '#d0c09c', 5, 10, 20, 8);
		line(c, ink, 6, 4, 11, 3);
		line(c, ink, 7, 8, 17, 6);
		line(c, ink, 8, 12, 14, 11);
		ball(c, 18, 11, 2, 2, wax);
		rect(c, 18, 10, 1, 1, wax[3]);
	}),
	priceList: icon(c => {
		paintEnvelope(c, paper);
		rect(c, 4, 12, 4, 1, '#3868b0');
		ball(c, 12, 9, 3, 3, wax);
		rect(c, 11, 9, 2, 1, wax[3]);
	}),
	reviewCopy: icon(c => {
		paintBox(c, ['#3c3058', '#241c3c', '#161028', '#0e0a1c'], '#4c4468');
		//the dark force under its title, and the golden seal
		rect(c, 6, 4, 10, 2, '#d83830');
		rect(c, 7, 4, 3, 1, '#ff9c80');
		rect(c, 10, 5, 1, 1, '#701018');
		ball(c, 11, 10, 4, 3, ['#ffffff', '#d8a8ff', '#8c50d0', '#4c2888']);
		line(c, '#b080f0', 6, 11, 8, 12);
		line(c, '#b080f0', 13, 7, 15, 8);
		ball(c, 15, 13, 2, 2, gold);
	}),
	wallet: icon(c => {
		//the notes that look out of it
		shaded(c, money, across, m => polygon(m, [5, 2, 17, 1, 18, 6, 5, 6]));
		rect(c, 7, 3, 9, 1, '#587c50');
		shaded(c, ['#a86c40', '#84502c', '#66391f', '#472412'], aslant, m => {
			rect(m, 3, 5, 18, 9);
			rect(m, 4, 4, 16, 1);
		});
		rect(c, 4, 5, 16, 1, '#c88c58');
		for (let x = 4; x < 20; x += 2)
			rect(c, x, 12, 1, 1, '#c08850');

		panel(c, ['#8c5834', '#5c3018'], down, 15, 7, 6, 4);
		ball(c, 17, 9, 1, 1, gold);
	}),
	paper: icon(c => {
		shaded(c, paper, aslant, m => polygon(m, [5, 1, 19, 1, 19, 11, 15, 15, 5, 15]));
		//a faint wreath in the paper, and the corner that curls up
		for (const [x, y] of [[10, 5], [9, 7], [10, 9], [13, 5], [14, 7], [13, 9]])
			rect(c, x, y, 1, 1, '#d8c8a0');

		rect(c, 11, 10, 2, 1, '#d8c8a0');
		polygon(c, [15, 11, 19, 11, 15, 15], '#a89468');
		polygon(c, [14, 10, 18, 11, 15, 14], '#fffdf4');
	}),
	wax: icon(c => {
		ball(c, 7, 11, 5, 3, wax);
		ball(c, 17, 11, 4, 3, wax);
		ball(c, 12, 9, 7, 5, wax);
		rect(c, 8, 6, 3, 1, '#ffd0c0');
		rect(c, 7, 7, 1, 2, '#ffb4a0');
		line(c, wax[3], 13, 12, 17, 10);
	}),
	forgedLetter: icon(c => {
		paintSheet(c);
		paintHand(c);
	}),
	sealedLetter: icon(c => {
		paintEnvelope(c, ['#fff4f0', '#f4e0d8', '#e4c8c0', '#c4a09c']);
		line(c, '#7c4c98', 5, 12, 8, 11);
		ball(c, 12, 8, 3, 3, wax);
		//the button of the coat left its four holes in the wax
		for (const [x, y] of [[11, 7], [12, 8]])
			rect(c, x, y, 1, 1, wax[3]);
	}),

	floppy: icon(c => {
		paintDisk(c, black);
		rect(c, 9, 10, 6, 1, ink);
		rect(c, 9, 12, 4, 1, ink);
	}),
	floppies: icon(c => {
		//the disks in their box
		for (const [i, color] of ['#50505c', '#3868b0', '#50505c', '#b03838'].entries()) {
			rect(c, 5 + i * 3, 2, 9, 5, color);
			rect(c, 8 + i * 3, 2, 4, 3, i % 2 ? '#e8ecf4' : '#b0b8c8');
			rect(c, 5 + i * 3, 2, 1, 5, '#1a1a22');
		}
		panel(c, ['#70a8f0', '#3c78d0', '#2858a4', '#183c78'], aslant, 3, 6, 18, 9);
		rect(c, 3, 6, 18, 1, '#a0c8ff');
		rect(c, 6, 9, 12, 4, '#f0f0ec');
		rect(c, 7, 10, 2, 2, '#d83830');
		rect(c, 10, 10, 7, 1, '#3868b0');
		rect(c, 10, 12, 5, 1, '#8890a4');
	}),
	ticket: icon(c => {
		panel(c, paper, aslant, 2, 3, 20, 11);
		rect(c, 2, 3, 20, 2, '#d83830');
		rect(c, 4, 3, 6, 1, '#ffb0a0');
		for (let y = 5; y < 14; y += 2)
			rect(c, 16, y, 1, 1, '#907c58');

		//the boxes ticked in the survey, and the number on the stub
		for (const y of [6, 9, 12]) {
			rect(c, 4, y, 2, 2, '#907c58');
			rect(c, 7, y, y === 9 ? 5 : 7, 1, ink);
		}
		rect(c, 4, 6, 1, 1, '#ffffff');
		rect(c, 5, 9, 1, 1, '#ffffff');
		rect(c, 18, 7, 1, 5, '#a02020');
		rect(c, 20, 7, 1, 5, '#a02020');
	}),
	idCard: icon(c => {
		panel(c, ['#f0f8ff', '#d4e4f4', '#b8cce4', '#94acc8'], aslant, 2, 2, 20, 12);
		rect(c, 2, 2, 20, 2, '#3868b0');
		rect(c, 13, 2, 7, 1, '#a8c8f0');
		//a man twice the size of Marinel
		rect(c, 4, 5, 8, 8, '#7890a8');
		rect(c, 5, 6, 6, 5, '#e0a880');
		rect(c, 5, 5, 6, 1, '#4a2c1c');
		rect(c, 10, 7, 1, 4, '#b87c58');
		rect(c, 6, 7, 1, 1, '#2c1c18');
		rect(c, 9, 7, 1, 1, '#2c1c18');
		rect(c, 7, 9, 3, 1, '#4a2c1c');
		rect(c, 4, 11, 8, 2, '#704030');
		rect(c, 14, 5, 6, 1, '#303050');
		rect(c, 14, 7, 4, 1, ink);
		rect(c, 14, 9, 6, 1, ink);
		line(c, '#2c2c80', 14, 12, 16, 11, 19, 12);
	}),
	deed: icon(c => {
		panel(c, paper, aslant, 3, 1, 18, 13);
		//the ornamental border, the heading and the seal on its ribbons
		for (let x = 4; x < 20; x += 2) {
			rect(c, x, 2, 1, 1, '#b08030');
			rect(c, x, 12, 1, 1, '#b08030');
		}
		for (let y = 4; y < 12; y += 2) {
			rect(c, 4, y, 1, 1, '#b08030');
			rect(c, 19, y, 1, 1, '#b08030');
		}
		rect(c, 8, 4, 8, 1, '#28284c');
		rect(c, 6, 6, 12, 1, ink);
		rect(c, 6, 8, 9, 1, ink);
		rect(c, 6, 10, 6, 1, ink);
		rect(c, 14, 12, 2, 3, '#b01c20');
		rect(c, 17, 12, 2, 3, '#d83830');
		ball(c, 16, 10, 3, 3, wax);
	}),
	renderDisk: icon(c => {
		paintDisk(c, ['#80b4f8', '#4880d8', '#2c5cac', '#183c78']);
		//the most beautiful woman at Invex
		rect(c, 8, 9, 8, 5, '#a8dcf0');
		paintDots(c, ['.hhhh.', 'hhffhh', 'hfefeh', 'hfffrh', 'h.pp.h'], 9, 9,
			{ h: '#c86c20', f: '#ffd8b8', e: '#28284c', r: '#d83830', p: '#b060c0' });
	}),

	waterPistol: icon(c => {
		const plastic = ['#c0ffb0', '#60d060', '#389c40', '#1c6428'];
		shaded(c, plastic, down, m => {
			polygon(m, [5, 9, 11, 9, 9, 15, 4, 15]);
		});
		shaded(c, plastic, down, m => {
			rect(m, 4, 4, 14, 6);
			rect(m, 3, 5, 1, 4);
			rect(m, 6, 3, 5, 1);
		});
		//the water inside, the plug, the trigger in its guard and the nozzle
		rect(c, 6, 6, 8, 2, '#80e0e8');
		rect(c, 6, 5, 6, 1, '#e8fff0');
		rect(c, 3, 4, 2, 2, '#f08030');
		line(c, plastic[2], 10, 12, 13, 12, 14, 10);
		rect(c, 11, 10, 1, 2, '#f08030');
		panel(c, ['#f8a860', '#c05818'], down, 18, 5, 3, 3);
		rect(c, 21, 6, 1, 1, '#a0e8ff');
		for (let y = 11; y < 14; y++)
			rect(c, 6, y, 2, 1, y % 2 ? plastic[3] : plastic[1]);
	}),
	receipt: icon(c => {
		panel(c, white, aslant, 6, 1, 12, 12);
		for (let x = 6; x < 18; x += 2)
			rect(c, x, 13, 1, 1, '#dcdce0');

		rect(c, 8, 2, 8, 1, '#28284c');
		for (const y of [4, 6, 8]) {
			rect(c, 7, y, 5, 1, '#8088a8');
			rect(c, 14, y, 3, 1, '#8088a8');
		}
		//paid, ten years in advance
		rect(c, 7, 10, 7, 3, '#d83830');
		rect(c, 8, 11, 5, 1, '#ffd8d0');
		line(c, '#2c2c80', 14, 12, 15, 10, 16, 12);
	}),
	chipCard: icon(c => {
		shaded(c, ['#fff0a0', '#e8d050', '#ccb038', '#a08424'], aslant, m => {
			rect(m, 2, 3, 20, 10);
			rect(m, 3, 2, 18, 12);
		});
		//the chip with its contacts
		panel(c, ['#ffffff', '#e0d8b8', '#a89458'], aslant, 5, 5, 6, 5);
		rect(c, 5, 7, 6, 1, '#6c5420');
		rect(c, 7, 5, 1, 5, '#6c5420');
		rect(c, 9, 5, 1, 5, '#6c5420');
		rect(c, 13, 4, 7, 2, '#a04820');
		rect(c, 14, 7, 5, 1, '#806414');
		rect(c, 4, 12, 12, 1, '#806414');
		rect(c, 18, 11, 2, 2, '#a04820');
	}),
	leaf: icon(c => paintLeaf(c)),
	brazilTicket: icon(c => {
		paintTicket(c, ['#60d080', '#30a058', '#187840'], '#f8d840');
		rect(c, 5, 11, 1, 1, '#3868b0');
	}),
	cash: icon(c => {
		//crumpled notes fanned out
		paintNote(c, [3, 6, 16, 2, 19, 8, 6, 13]);
		paintNote(c, [4, 5, 20, 5, 20, 12, 4, 13]);
		paintPortrait(c, 12, 9);
		line(c, money[3], 7, 6, 8, 9, 7, 12);
		line(c, money[0], 17, 6, 16, 9, 18, 11);
		//a bit of leaf that came with them
		rect(c, 18, 3, 3, 2, '#b86c28');
		rect(c, 20, 2, 1, 1, '#e09c48');
	}),
	coin: icon(c => {
		ball(c, 13, 9, 7, 6, ['#8a5c18', '#7a4c10']);
		ball(c, 12, 8, 7, 6, gold);
		ellipse(c, 12, 8, 5, 4, '#c89428');
		ball(c, 12, 8, 5, 4, ['#f8dc70', '#e8c048', '#d0a030']);
		//the lion of the crown
		paintDots(c, ['.##..', '####.', '.##.#', '.####', '#..#.'], 10, 6, '#8a5c18');
		rect(c, 7, 4, 2, 1, '#ffffff');
	}),

	lithiumSulphate: icon(jar(['#ffffff', '#f4e8ec', '#d8c4cc'], 'Li', '#c02850')),
	copperSulphate: icon(c => {
		jar(['#90d0ff', '#3c88e0', '#1c50a0'], 'Cu', '#1c50a0')(c);
		//blue crystals over the label
		rect(c, 8, 6, 2, 1, '#d0f0ff');
		rect(c, 12, 5, 2, 2, '#60b0ff');
	}),
	tableSalt: icon(jar(['#ffffff', '#f0f0f0', '#ccd0d8'], 'Na', '#3868b0')),
	potassiumChloride: icon(jar(['#ffffff', '#ece0f8', '#c4b0dc'], 'K', '#7840a8')),
	zinc: icon(c => {
		jar(['#d0d8e4', '#9098a8', '#5c6474'], 'Zn', '#50566c')(c);
		//shavings that curl up
		line(c, '#f4f8ff', 8, 5, 9, 6, 10, 5);
		line(c, '#c0c8d8', 13, 6, 14, 5, 15, 6);
	}),
	sulphuricAcid: icon(c => {
		shaded(c, glass, across, m => {
			rect(m, 10, 2, 4, 5);
			polygon(m, [10, 6, 14, 6, 19, 13, 19, 15, 5, 15, 5, 13]);
		});
		shaded(c, ['#fff8a0', '#ecd850', '#c0a020', '#887010'], across, m => polygon(m, [9, 9, 15, 9, 18, 13, 18, 14, 6, 14, 6, 13]));
		rect(c, 8, 9, 8, 1, '#fffcd0');
		rect(c, 9, 1, 6, 1, '#f0fcff');
		rect(c, 10, 3, 1, 4, '#ffffff');
		//bubbles, and the sign that says what it does to fingers
		rect(c, 8, 12, 1, 1, '#fffcd0');
		rect(c, 16, 11, 1, 1, '#fffcd0');
		polygon(c, [12, 9, 16, 14, 8, 14], '#d83830');
		rect(c, 11, 12, 2, 1, '#ffffff');
		rect(c, 11, 13, 2, 1, '#ffffff');
	}),
	ammoniumChloride: icon(jar(['#ffffff', '#f4f0dc', '#d4ccac'], 'NH', '#a07818')),
	carbonRod: icon(c => {
		shaded(c, ['#8c8c9c', '#4c4c5a', '#24242e'], down, m => polygon(m, [2, 10, 18, 3, 20, 6, 4, 13]));
		line(c, '#c0c0d0', 4, 9, 17, 4);
		line(c, '#101018', 5, 12, 19, 6);
		//its brass cap and the plus pole
		polygon(c, [17, 3, 20, 2, 22, 5, 19, 7], gold[1]);
		line(c, gold[3], 20, 6, 21, 5);
		rect(c, 18, 3, 2, 1, gold[0]);
		rect(c, 4, 3, 5, 1, '#d83830');
		rect(c, 6, 1, 1, 5, '#d83830');
	}),
	manganeseDioxide: icon(jar(['#5c5458', '#302c30', '#181418'], 'Mn', '#38343c')),
	fee: icon(c => {
		//one miserable note and small change
		paintNote(c, [2, 3, 18, 2, 19, 10, 3, 11]);
		paintPortrait(c, 10, 7);
		ball(c, 19, 11, 3, 3, ['#ffd8a8', '#d08850', '#985428', '#6c3818']);
		rect(c, 18, 10, 2, 2, '#985428');
		ellipse(c, 14, 12, 4, 3, outline);
		ball(c, 14, 12, 3, 3, steel);
		rect(c, 13, 11, 2, 2, steel[2]);
	}),
	potatoes: icon(c => {
		const skin = ['#f0cc88', '#cc9c54', '#a47434', '#6c4818'];
		ball(c, 8, 5, 4, 3, skin);
		ball(c, 15, 5, 5, 3, skin);
		ball(c, 5, 11, 4, 3, skin);
		ball(c, 18, 11, 4, 3, skin);
		ball(c, 12, 11, 5, 4, skin);
		for (const [x, y] of [[8, 5], [16, 5], [5, 11], [10, 12], [13, 10], [19, 11], [14, 13]])
			rect(c, x, y, 1, 1, '#583810');
	}),
	fish: icon(c => {
		const scales = ['#e8f4fc', '#a8c4d4', '#6c90a8', '#3c5c78'];
		shaded(c, scales, down, m => {
			ellipse(m, 9, 8, 8, 4);
			polygon(m, [15, 8, 21, 3, 20, 8, 22, 13]);
			polygon(m, [7, 5, 10, 2, 13, 5]);
		});
		//the belly, the scales, the gill, the fins and the eye
		rect(c, 5, 10, 8, 1, '#f4e0d0');
		for (const [x, y] of [[8, 6], [10, 6], [12, 6], [9, 8], [11, 8], [13, 8], [8, 9], [10, 9]])
			rect(c, x, y, 1, 1, '#4c7490');

		line(c, '#3c5c78', 6, 6, 7, 8, 6, 10);
		polygon(c, [9, 11, 13, 11, 11, 14], '#d08858');
		line(c, '#3c5c78', 18, 7, 20, 5);
		line(c, '#3c5c78', 18, 9, 20, 11);
		rect(c, 3, 6, 2, 2, '#ffffff');
		rect(c, 3, 7, 1, 1, '#101018');
		rect(c, 1, 9, 2, 1, '#3c5c78');
	}),
	ordinaryWood: icon(c => paintLogs(c, wood, '#ecc890', '#a87840')),
	rareWood: icon(c => {
		paintLogs(c, ['#f08060', '#c04430', '#8c2820', '#541418'], '#ffc0a0', '#c84834');
		//a leaf still on it
		polygon(c, [15, 3, 19, 1, 20, 3, 17, 5], '#58b048');
		rect(c, 17, 3, 2, 1, '#b0e890');
	}),
	rod: icon(c => {
		//the cork handle, the bending rod, the reel, and the float on its line
		line(c, '#d8a868', 6, 10, 13, 5, 19, 2);
		line(c, '#845428', 7, 11, 13, 6, 19, 3);
		shaded(c, ['#f0c890', '#c89458', '#906030'], down, m => track(m, [[3, 13], [6, 11]], '#fff', 3));
		ball(c, 9, 12, 2, 2, steel);
		rect(c, 10, 13, 2, 1, '#2c2c36');
		line(c, '#d0e0f0', 20, 2, 20, 9);
		rect(c, 19, 9, 3, 2, '#f04030');
		rect(c, 19, 11, 3, 2, '#ffffff');
		rect(c, 21, 10, 1, 3, '#a8a8b8');
		rect(c, 20, 13, 1, 1, '#c0c8d8');
	}),
	magazine: icon(c => {
		for (const x of [9, 13]) {
			rect(c, x, 1, 3, 3, '#e8b848');
			rect(c, x, 1, 1, 3, '#fff0a0');
			rect(c, x + 1, 1, 1, 1, '#c87840');
		}
		shaded(c, black, across, m => polygon(m, [8, 4, 17, 4, 16, 9, 14, 15, 5, 15, 7, 9]));
		rect(c, 8, 4, 9, 1, '#8c8c9c');
		line(c, '#141418', 11, 6, 10, 10, 8, 14);
		line(c, '#141418', 14, 6, 13, 10, 11, 14);
		//the fish has bitten it
		for (const [x, y] of [[9, 7], [8, 9], [9, 11]])
			rect(c, x, y, 1, 1, '#d8dce8');
	}),
	launcher: icon(paintLauncher),
	loadedLauncher: icon(c => {
		shaded(c, black, across, m => polygon(m, [11, 9, 15, 9, 14, 15, 10, 15]));
		rect(c, 11, 11, 3, 1, '#e8b848');
		rect(c, 11, 13, 3, 1, '#e8b848');
		paintLauncher(c);
	}),
	pencils: icon(c => {
		for (const [i, colors] of [['#ffe880', '#f0b828', '#b07810'], ['#ffa090', '#d83830', '#881820'], ['#a0d0ff', '#3c78d0', '#1c4080'],
			['#b0f0a0', '#48a848', '#206028']].entries()) {
			const x = 2 + (i % 2), y = 1 + i * 3 + (i > 1 ? 1 : 0);
			panel(c, colors, down, x + 3, y, 12, 3);
			panel(c, ['#ffc0c0', '#c06878'], down, x, y, 2, 3);
			rect(c, x + 2, y, 1, 3, '#c0c8d8');
			polygon(c, [x + 15, y, x + 19, y + 1, x + 19, y + 2, x + 15, y + 3], '#f4d0a0');
			rect(c, x + 18, y + 1, 1, 1, '#2c2c36');
		}
	}),

	tearGas: icon(c => {
		shaded(c, ['#ff9080', '#d83830', '#a01c20', '#601018'], across, m => {
			rect(m, 7, 5, 9, 10);
			rect(m, 8, 4, 7, 1);
		});
		rect(c, 8, 5, 1, 9, '#ffc8b8');
		//the nozzle, the lever and a hazard label
		panel(c, steel, across, 9, 2, 5, 2);
		line(c, '#8890a4', 14, 2, 17, 3, 17, 7);
		panel(c, ['#fff080', '#e8c020'], across, 7, 7, 9, 5);
		paintDots(c, ['.###.', '#.#.#', '#####', '.#.#.'], 9, 8, '#1a1a22');
		rect(c, 7, 13, 9, 1, '#f0f0ec');
		rect(c, 4, 2, 3, 1, '#e8f0e0');
		rect(c, 3, 3, 2, 1, '#b8ccb0');
	}),
	badge: icon(paintBadge),
	softwareBadge: icon(c => {
		paintBadge(c);
		rect(c, 3, 9, 18, 5, '#c8b890');
		rect(c, 3, 9, 18, 4, '#fffaec');
		//software, in the neatest capitals
		for (const [x, y, w, h] of [[4, 10, 2, 1], [5, 11, 1, 1], [7, 10, 1, 2], [9, 10, 2, 1], [9, 11, 1, 1], [12, 10, 1, 2], [14, 10, 1, 2],
			[16, 10, 1, 2], [18, 10, 2, 1], [18, 11, 1, 1]])
			rect(c, x, y, w, h, pencil);
	}),
	leafNote: icon(c => {
		paintLeaf(c, false);
		paintWriting(c, 7, 5, 9);
		paintWriting(c, 5, 8, 13);
		paintWriting(c, 8, 11, 7);
	}),
	newspaper: icon(c => {
		panel(c, ['#a8a48c', '#8c8870'], down, 4, 3, 18, 12);
		panel(c, ['#fcf8e8', '#ece8d4', '#d8d4bc', '#bcb8a0'], aslant, 2, 1, 18, 13);
		rect(c, 4, 2, 14, 2, '#1c1c28');
		rect(c, 6, 3, 1, 1, '#ece8d4');
		rect(c, 11, 2, 1, 1, '#ece8d4');
		rect(c, 3, 5, 16, 1, '#8c8870');
		//a photo with somebody in it, the columns, and the advert in its frame
		rect(c, 4, 7, 6, 5, '#8890a0');
		rect(c, 6, 8, 2, 2, '#e0e0e0');
		rect(c, 5, 10, 4, 2, '#30303c');
		for (const y of [7, 9])
			rect(c, 12, y, 6, 1, '#80806c');

		rect(c, 12, 11, 6, 2, '#d83830');
		rect(c, 13, 11, 4, 1, '#ffe0d0');
		rect(c, 4, 13, 5, 1, '#80806c');
		rect(c, 2, 8, 1, 1, '#a8a48c');
	}),
	mask: icon(c => {
		const skin = ['#c0e8ff', '#78b4e8', '#4880c0', '#285490'];
		//the strings, the head with its fin, the beak and the pale jaw
		line(c, '#e8e0d0', 1, 5, 4, 7);
		line(c, '#e8e0d0', 1, 13, 4, 10);
		shaded(c, skin, down, m => {
			polygon(m, [7, 4, 7, 1, 12, 3]);
			ellipse(m, 10, 8, 7, 6);
			polygon(m, [14, 6, 22, 9, 22, 11, 14, 12]);
		});
		polygon(c, [8, 12, 14, 10, 22, 11, 20, 13, 13, 14, 9, 14], '#e8f4fc');
		line(c, '#285490', 14, 10, 21, 10);
		rect(c, 7, 4, 4, 1, '#f0fcff');
		ellipse(c, 11, 8, 2, 2, '#e8f4fc');
		rect(c, 10, 7, 2, 2, '#0c0814');
		rect(c, 16, 7, 2, 1, '#c0e8ff');
	}),
	bayonet: icon(c => {
		shaded(c, ['#ffffff', '#c0c8d8', '#78809a'], down, m => polygon(m, [8, 9, 20, 1, 22, 1, 21, 4, 10, 11]));
		line(c, '#50566c', 10, 10, 20, 3);
		line(c, '#ffffff', 9, 8, 19, 2);
		//the guard, the ring for the barrel and the riveted handle
		shaded(c, ['#b07c40', '#845428', '#482c14'], down, m => polygon(m, [2, 13, 7, 9, 10, 12, 5, 15, 3, 15]));
		rect(c, 5, 12, 1, 1, gold[0]);
		rect(c, 7, 11, 1, 1, gold[0]);
		line(c, steel[2], 7, 7, 11, 13);
		line(c, steel[0], 7, 7, 9, 9);
	}),

	cheque: icon(c => {
		panel(c, ['#fff8e0', '#e8f0d8', '#cce0c8', '#a4c0a8'], aslant, 1, 3, 22, 11);
		for (let x = 2; x < 22; x += 3)
			rect(c, x, 4, 1, 1, '#98b8a0');

		rect(c, 3, 5, 7, 1, '#286048');
		rect(c, 3, 7, 10, 1, '#80a088');
		rect(c, 15, 5, 6, 3, '#fffdf4');
		rect(c, 16, 6, 4, 1, '#28284c');
		rect(c, 3, 12, 6, 1, '#604838');
		//the flourish, and the half that is a footprint
		line(c, '#2c2ca0', 3, 10, 6, 9, 8, 11, 11, 8, 13, 11);
		ellipse(c, 17, 11, 2, 2, '#6c5040');
		for (const [x, y] of [[20, 9], [20, 11], [19, 13]])
			rect(c, x, y, 1, 1, '#6c5040');
	}),
	strikeCaptainBox: icon(paintStrikeCaptain),
	sequelBox: icon(c => {
		paintStrikeCaptain(c);
		//the pencilled II and the new year
		rect(c, 13, 3, 3, 4, '#fffaec');
		rect(c, 13, 3, 1, 4, pencil);
		rect(c, 15, 3, 1, 4, pencil);
		rect(c, 6, 13, 4, 1, '#fffaec');
		rect(c, 9, 13, 1, 1, pencil);
	}),
	recommendation: icon(paintRecommendation),
	filledRecommendation: icon(c => {
		paintRecommendation(c);
		paintWriting(c, 4, 10, 9);
	}),
	registrationCard: icon(paintRegistration),
	filledCard: icon(c => {
		paintRegistration(c);
		//contrail, a letter in each box
		for (let x = 4; x < 20; x += 2)
			rect(c, x, 10, 1, 2, '#1c1c50');
	}),
	invitation: icon(c => {
		//the card half out of its blue envelope
		panel(c, ['#90b8f0', '#5888d0', '#3860a4', '#204078'], aslant, 2, 6, 20, 9);
		panel(c, ['#ffffff', '#fff4e0', '#f0dcc0'], aslant, 4, 1, 16, 10);
		rect(c, 5, 2, 14, 1, gold[2]);
		rect(c, 7, 4, 10, 1, '#28284c');
		rect(c, 6, 6, 12, 1, '#8890a4');
		//the ghost of Spectral Software
		paintDots(c, ['.##.', '#o#o', '####', '#.#.'], 10, 7, { '#': '#d83830', o: '#ffffff' });
		polygon(c, [2, 9, 12, 13, 22, 9, 22, 15, 2, 15], '#4c7cc4');
		line(c, '#a8ccff', 2, 9, 12, 13, 21, 9);
		line(c, '#204078', 3, 14, 20, 14);
	}),
	film: icon(c => {
		//the cassette half out of its neon case
		panel(c, black, aslant, 10, 2, 12, 12);
		ball(c, 18, 8, 3, 3, white);
		rect(c, 17, 7, 2, 2, '#1a1a22');
		rect(c, 20, 3, 1, 10, '#6c6c7c');
		panel(c, ['#301860', '#58207c', '#a02c88', '#f05890'], down, 2, 1, 12, 14);
		rect(c, 2, 1, 1, 14, '#8060c0');
		//the title, the towers with their windows and the rain
		rect(c, 4, 3, 8, 1, '#60ffe8');
		rect(c, 5, 5, 6, 1, '#ff80d0');
		for (const [x, y] of [[4, 9], [7, 7], [10, 10]]) {
			rect(c, x, y, 3, 14 - y, '#180c30');
			rect(c, x + 1, y + 1, 1, 1, '#ffe060');
			rect(c, x, y + 3, 1, 1, '#60ffe8');
		}
		for (const [x, y] of [[4, 6], [12, 7], [6, 8], [12, 4]])
			rect(c, x, y, 1, 2, '#a8d8ff');
	}),
	cassette: icon(c => {
		panel(c, black, aslant, 2, 2, 20, 12);
		panel(c, paper, aslant, 4, 3, 16, 8);
		rect(c, 4, 8, 16, 1, '#f08030');
		rect(c, 4, 9, 16, 1, '#d83830');
		paintWriting(c, 6, 4, 11);
		//the window with both reels, one fuller than the other
		rect(c, 7, 6, 10, 4, '#1a1a22');
		rect(c, 8, 7, 3, 2, '#f0f0ec');
		rect(c, 9, 7, 1, 1, '#1a1a22');
		rect(c, 11, 6, 2, 4, '#5c3c2c');
		rect(c, 14, 7, 2, 2, '#f0f0ec');
		polygon(c, [6, 12, 18, 12, 19, 14, 5, 14], '#50505c');
		for (const x of [8, 12, 15])
			rect(c, x, 13, 1, 1, '#0c0814');
		for (const [x, y] of [[3, 3], [20, 3], [3, 12], [20, 12]])
			rect(c, x, y, 1, 1, '#a8a8b8');
	}),
	jacket: icon(c => {
		const tweed = ['#b89c6c', '#947848', '#705830', '#4c3a1c'];
		shaded(c, tweed, across, m => {
			polygon(m, [8, 1, 16, 1, 18, 3, 18, 15, 6, 15, 6, 3]);
			polygon(m, [7, 2, 3, 5, 2, 13, 5, 13, 7, 7]);
			polygon(m, [17, 2, 21, 5, 22, 13, 19, 13, 17, 7]);
		});
		for (let y = 3; y < 15; y += 2) {
			for (let x = 7 + y % 4; x < 18; x += 4)
				rect(c, x, y, 1, 1, '#d0b480');
		}
		//the shirt between the lapels, the buttons, the pocket and the leather elbows
		polygon(c, [9, 1, 15, 1, 12, 9], '#f0f0ec');
		rect(c, 12, 2, 1, 5, '#a02828');
		line(c, tweed[3], 9, 2, 11, 8);
		line(c, tweed[3], 15, 2, 12, 8);
		rect(c, 12, 9, 1, 6, tweed[3]);
		rect(c, 11, 10, 1, 1, '#e8c890');
		rect(c, 11, 12, 1, 1, '#e8c890');
		rect(c, 14, 11, 3, 1, tweed[3]);
		rect(c, 3, 8, 2, 3, '#7c3c1c');
		rect(c, 20, 8, 1, 3, '#7c3c1c');
		line(c, '#2c2010', 6, 6, 6, 13);
		line(c, '#2c2010', 18, 6, 18, 13);
	}),
	orderForm: icon(c => {
		//the carbon copy under it, the letterhead and the boxes filled in
		panel(c, ['#ffd0dc', '#e09cb4'], down, 6, 2, 15, 13);
		panel(c, white, aslant, 4, 1, 15, 13);
		rect(c, 5, 2, 13, 2, '#3868b0');
		rect(c, 6, 2, 5, 1, '#ffffff');
		for (const y of [5, 8, 11]) {
			rect(c, 6, y, 11, 2, '#b8c8dc');
			rect(c, 7, y, 9, 1, '#ffffff');
		}
		rect(c, 7, 5, 6, 1, '#2c2c80');
		rect(c, 7, 8, 8, 1, '#2c2c80');
	}),
	nyTicket: icon(c => {
		paintTicket(c, ['#80a8e8', '#3c64b0', '#203c78'], '#ffffff');
		rect(c, 2, 11, 6, 1, '#d83830');
	}),
	file: icon(c => {
		shaded(c, ['#e8ecf4', '#a0a8b8', '#60687c'], down, m => polygon(m, [2, 7, 4, 5, 15, 5, 15, 10, 4, 10, 2, 8]));
		for (let x = 4; x < 14; x += 2)
			line(c, '#50566c', x, 9, x + 2, 6);

		rect(c, 15, 7, 2, 1, steel[2]);
		shaded(c, wood, down, m => {
			rect(m, 17, 5, 5, 5);
			rect(m, 16, 6, 1, 3);
		});
		rect(c, 16, 5, 1, 5, gold[1]);
		//what is left of the bread
		ball(c, 5, 12, 3, 2, ['#ffe0a0', '#d8a050', '#a06828']);
		rect(c, 9, 13, 2, 1, '#d8a050');
		rect(c, 13, 12, 1, 1, '#ffe0a0');
	}),
	colaCan: icon(paintCola),

	savings: icon(c => {
		paintBundle(c, 3, 3);
		//a feather of the pillow
		line(c, '#ffffff', 15, 3, 20, 1);
		line(c, '#d8e0f0', 16, 4, 20, 2);
	}),
	shares: icon(c => {
		panel(c, paper, aslant, 2, 1, 20, 14);
		rect(c, 3, 2, 18, 1, '#388050');
		rect(c, 3, 13, 18, 1, '#388050');
		rect(c, 3, 2, 1, 12, '#388050');
		rect(c, 20, 2, 1, 12, '#388050');
		for (const [x, y] of [[4, 3], [19, 3], [4, 12], [19, 12]])
			rect(c, x, y, 1, 1, '#80c090');

		rect(c, 8, 4, 8, 2, '#205838');
		rect(c, 9, 4, 6, 1, '#f4ead0');
		//the curve that everybody hopes for, and a seal
		line(c, '#d83830', 5, 11, 8, 9, 10, 10, 13, 7);
		rect(c, 12, 7, 2, 1, '#d83830');
		rect(c, 6, 7, 4, 1, '#a0987c');
		ball(c, 17, 10, 2, 2, gold);
		rect(c, 10, 12, 4, 1, '#a0987c');
	}),
	fortune: icon(c => {
		paintBundle(c, 5, 1);
		paintBundle(c, 1, 6);
		paintBundle(c, 8, 7);
	}),
	gold: icon(c => {
		paintBar(c, 7, 1);
		paintBar(c, 1, 8);
		paintBar(c, 12, 8);
		rect(c, 5, 3, 1, 3, '#ffffff');
		rect(c, 4, 4, 3, 1, '#ffffff');
	}),
	diamond: icon(c => {
		polygon(c, [7, 2, 17, 2, 21, 6, 12, 15, 3, 6], '#90d8f8');
		polygon(c, [3, 6, 9, 6, 12, 15], '#c8f0ff');
		polygon(c, [15, 6, 21, 6, 12, 15], '#4898d0');
		polygon(c, [7, 2, 10, 2, 9, 6, 3, 6], '#ffffff');
		polygon(c, [10, 2, 14, 2, 15, 6, 9, 6], '#d8f8ff');
		polygon(c, [14, 2, 17, 2, 21, 6, 15, 6], '#70b8e8');
		line(c, '#f0fcff', 9, 6, 11, 13);
		line(c, '#3078b0', 4, 6, 19, 6);
		rect(c, 11, 8, 2, 2, '#e8fcff');
		//it sparkles
		rect(c, 20, 1, 1, 3, '#ffffff');
		rect(c, 19, 2, 3, 1, '#ffffff');
	}),
	iceTray: icon(c => paintTray(c, ['#5890b0', '#40708c'])),
	pizza: icon(c => {
		//the open lid, and the pizza in its box
		shaded(c, ['#ffffff', '#f0ece0', '#d0c8b4'], down, m => polygon(m, [5, 1, 19, 1, 21, 6, 3, 6]));
		rect(c, 8, 3, 8, 1, '#d83830');
		rect(c, 10, 2, 4, 1, '#389848');
		shaded(c, ['#e8d8b0', '#b89868', '#80623c'], down, m => polygon(m, [3, 6, 21, 6, 23, 13, 22, 15, 2, 15, 1, 13]));
		ellipse(c, 12, 10, 9, 4, '#a05c20');
		ellipse(c, 12, 10, 8, 3, '#e8a838');
		rect(c, 7, 8, 8, 1, '#ffd868');
		for (const [x, y] of [[7, 9], [12, 8], [16, 10], [10, 11]]) {
			rect(c, x, y, 2, 1, '#e04030');
			rect(c, x, y + 1, 2, 1, '#a02020');
		}
		for (const [x, y] of [[10, 9], [15, 8], [14, 11], [6, 11]])
			rect(c, x, y, 1, 1, '#389848');

		line(c, '#b87828', 12, 7, 12, 12);
		line(c, '#b87828', 5, 10, 18, 10);
		rect(c, 2, 14, 20, 1, '#c8a878');
	}),
	pepsi: icon(c => {
		paintCan(c, ['#80b8ff', '#3070e0', '#1c48a0', '#102860']);
		paintDots(c, ['.wwww.', 'wrrrrw', 'wrrrww', 'wwwbbw', 'wbbbbw', '.wwww.'], 9, 6, { w: '#ffffff', r: '#e83838', b: '#1c48a0' });
		//cold from the ice box
		for (const [x, y] of [[8, 5], [15, 7], [8, 12], [14, 13]])
			rect(c, x, y, 1, 1, '#d0f0ff');
	}),
	filledCan: icon(c => {
		paintCola(c);
		//the open can is full to the brim, and a drop of what is in it gives it away
		rect(c, 10, 1, 4, 1, '#d8a878');
		rect(c, 11, 0, 1, 1, '#fff0d8');
		rect(c, 14, 0, 1, 1, '#fff0d8');
		rect(c, 16, 3, 1, 3, '#6c3818');
		ball(c, 19, 13, 2, 1, ['#9c5c30', '#5c2c10']);
	}),

	bottle: icon(c => paintBottle(c, false)),
	waterBottle: icon(c => paintBottle(c, true)),
	waterTray: icon(c => paintTray(c, ['#a0e0ff', '#3c90e0'])),
	iceCubes: icon(c => paintTray(c, ['#ffffff', '#b8e4f8'], true)),
	key: icon(c => {
		const rust = ['#f0b878', '#c07c40', '#8c5024', '#583014'];
		shaded(c, rust, down, m => {
			ellipse(m, 6, 8, 5, 5);
			rect(m, 10, 7, 12, 3);
			rect(m, 16, 10, 2, 3);
			rect(m, 19, 10, 3, 4);
		});
		hole(c, 4, 6, 4, 4);
		rect(c, 11, 7, 10, 1, '#ffd8a0');
		rect(c, 11, 6, 1, 5, rust[2]);
		rect(c, 13, 6, 1, 5, rust[2]);
		for (const [x, y] of [[2, 9], [8, 11], [15, 8], [18, 9], [20, 11]])
			rect(c, x, y, 1, 1, '#a03c18');
	}),
	deadReceiver: icon(c => {
		paintReceiver(c, '#3c2c28', '#4c4438');
		//the crack in the dial, soot and a wisp of smoke
		line(c, '#e8e8f0', 14, 6, 16, 8, 15, 9);
		rect(c, 4, 12, 5, 1, '#1a1a22');
		rect(c, 9, 2, 1, 2, '#a8a8b0');
		rect(c, 10, 1, 1, 1, '#c8c8d0');
	}),
	receiver: icon(c => {
		paintReceiver(c, '#3c2c28', '#a89868');
		//the empty place for the battery, with its loose wires
		rect(c, 13, 11, 7, 3, '#0c0814');
		line(c, '#e04030', 14, 13, 15, 12);
		line(c, '#d8a040', 17, 12, 18, 13);
	}),
	copperWire: icon(c => {
		const copper = ['#ffd8a8', '#f09c58', '#c0682c', '#783814'];
		for (let i = 0; i < 4; i++) {
			const x = 6 + i * 3;
			line(c, copper[2], x + 2, 2, x + 3, 5, x + 3, 9, x + 2, 12, x, 13);
			line(c, copper[1], x, 13, x - 2, 10, x - 2, 5, x, 2);
			line(c, copper[0], x - 2, 5, x - 1, 3);
			rect(c, x, 1, 2, 1, copper[0]);
		}
		line(c, copper[1], 1, 14, 5, 13);
		line(c, copper[2], 18, 10, 22, 7);
		rect(c, 22, 6, 1, 1, copper[0]);
	}),
	battery: icon(c => {
		//a sausage of zinc tied with tape, the carbon rod for its plus pole and the copper wires
		shaded(c, ['#f0f4fc', '#b0b8c8', '#788094', '#484e60'], down, m => {
			rect(m, 3, 4, 15, 9);
			rect(m, 2, 5, 17, 7);
		});
		panel(c, ['#60606c', '#24242e'], down, 19, 7, 2, 3);
		rect(c, 21, 7, 1, 3, gold[1]);
		for (const x of [5, 14])
			panel(c, ['#ffe070', '#d8a020', '#8c5c10'], down, x, 4, 2, 9);
		//the lightning on its label
		rect(c, 7, 5, 7, 7, '#fff080');
		paintDots(c, ['..##', '.##.', '####', '.##.', '##..'], 9, 6, '#24242e');
		line(c, '#f09c58', 21, 6, 22, 3, 19, 1, 17, 2);
		line(c, '#c0682c', 2, 12, 1, 14, 6, 14);
	}),
	workingReceiver: icon(c => {
		paintReceiver(c, '#60ff70', '#ffe890');
		rect(c, 14, 6, 1, 3, '#d83830');
		//the waves from the aerial
		line(c, '#a0f0ff', 14, 1, 13, 2, 14, 3);
		line(c, '#a0f0ff', 22, 1, 22, 3);
	})
};

//a painter that collects the dots of the picture first, so that the outline can go round whatever was painted
function icon(paint) {
	return context => {
		const picture = canvasOfDots();
		paint(picture);
		for (const [x, y] of cells()) {
			const color = picture.at(x, y) ??
				(picture.at(x - 1, y) || picture.at(x + 1, y) || picture.at(x, y - 1) || picture.at(x, y + 1) ? outline : null);

			if (color)
				rect(context, x, y, 1, 1, color);
		}
	};
}

//takes the place of a canvas context for the helpers of paint.js, which only fill rectangles, in solid colors or, for a mask, in none
function canvasOfDots() {
	const dots = new Map(),
		inside = (x, y) => x >= 0 && y >= 0 && x < width && y < height;

	return {
		fillStyle: '#ffffff',
		at: (x, y) => inside(x, y) ? dots.get(y * width + x) : undefined,
		fillRect(left, top, wide, tall) {
			for (let y = top; y < top + tall; y++) {
				for (let x = left; x < left + wide; x++) {
					if (inside(x, y))
						dots.set(y * width + x, this.fillStyle ?? '#ffffff');
				}
			}
		},
		clearRect(left, top, wide, tall) {
			for (let y = top; y < top + tall; y++) {
				for (let x = left; x < left + wide; x++)
					dots.delete(y * width + x);
			}
		}
	};
}

function cells() {
	return Array.from({ length: width * height }, (_, i) => [i % width, Math.floor(i / width)]);
}

//fills the shape with the colors running along the direction, from its light side to its dark one
function shaded(c, colors, [right, under], shape) {
	const mask = canvasOfDots();
	shape(mask);
	const filled = cells().filter(([x, y]) => mask.at(x, y)),
		xs = filled.map(([x]) => x),
		ys = filled.map(([, y]) => y),
		left = Math.min(...xs),
		top = Math.min(...ys),
		wide = Math.max(...xs) - left + 1,
		tall = Math.max(...ys) - top + 1;

	for (const [x, y] of filled) {
		const part = (x - left + 0.5) / wide * right + (y - top + 0.5) / tall * under;
		rect(c, x, y, 1, 1, colors[Math.min(colors.length - 1, Math.floor(part * colors.length))]);
	}
}

function panel(c, colors, direction, x, y, wide, tall) {
	shaded(c, colors, direction, m => rect(m, x, y, wide, tall));
}

//a round thing, brightest where it faces the light
function ball(c, cx, cy, rx, ry, colors) {
	const mask = canvasOfDots();
	ellipse(mask, cx, cy, rx, ry);
	for (const [x, y] of cells().filter(([x, y]) => mask.at(x, y))) {
		const far = Math.hypot((x + 0.5 - cx) / rx + 0.35, (y + 0.5 - cy) / ry + 0.45) / 1.5;
		rect(c, x, y, 1, 1, colors[Math.min(colors.length - 1, Math.floor(far * colors.length))]);
	}
}

function hole(c, x, y, wide, tall) {
	c.clearRect(x + 1, y, wide - 2, tall);
	c.clearRect(x, y + 1, wide, tall - 2);
}

function line(c, color, ...flat) {
	track(c, Array.from({ length: flat.length / 2 }, (_, i) => flat.slice(i * 2, i * 2 + 2)), color, 1);
}

//a sheet of paper lying askew
function paintSheet(c) {
	shaded(c, paper, aslant, m => polygon(m, [2, 3, 19, 1, 22, 13, 5, 15]));
}

//the lady's hand, in violet ink with a flourish
function paintHand(c) {
	line(c, '#7c4c98', 5, 5, 8, 4);
	line(c, '#7c4c98', 6, 7, 9, 6, 11, 7, 17, 5);
	line(c, '#7c4c98', 7, 9, 13, 8, 15, 9, 18, 8);
	line(c, '#7c4c98', 7, 12, 10, 11);
	line(c, '#b080c8', 13, 12, 15, 10, 16, 12, 19, 11);
}

function paintWriting(c, x, y, wide) {
	for (let i = 0; i < wide; i++) {
		if (i % 4 !== 3)
			rect(c, x + i, y + (i % 2), 1, 1, '#38343c');
	}
}

function paintEnvelope(c, colors) {
	panel(c, colors, aslant, 2, 2, 20, 12);
	line(c, colors[3], 2, 13, 9, 8);
	line(c, colors[3], 21, 13, 14, 8);
	polygon(c, [2, 2, 22, 2, 12, 10], colors[0]);
	line(c, '#907c60', 2, 2, 12, 9, 21, 2);
}

//a box of a game seen a little from the right
function paintBox(c, colors, side) {
	polygon(c, [17, 2, 20, 1, 20, 13, 17, 15], side);
	panel(c, colors, aslant, 5, 2, 12, 13);
	rect(c, 5, 2, 12, 1, colors[0]);
	rect(c, 16, 3, 1, 12, colors[3]);
}

function paintStrikeCaptain(c) {
	paintBox(c, ['#2c60b8', '#5898e0', '#a0ccf0', '#f0c890'], '#1c3c78');
	rect(c, 6, 4, 6, 1, '#ffe060');
	rect(c, 6, 5, 6, 1, '#e08020');
	//the fighter climbing out of the clouds
	rect(c, 6, 11, 5, 1, '#ffffff');
	rect(c, 11, 12, 5, 1, '#ffffff');
	polygon(c, [7, 11, 13, 7, 15, 7, 14, 9, 9, 12], '#50586c');
	polygon(c, [9, 7, 11, 7, 13, 11, 12, 11], '#30384c');
	rect(c, 13, 7, 1, 1, '#c0f0ff');
	rect(c, 6, 12, 2, 1, '#f08030');
}

function paintDisk(c, colors) {
	shaded(c, colors, aslant, m => polygon(m, [5, 1, 18, 1, 19, 2, 19, 15, 5, 15]));
	rect(c, 5, 1, 1, 13, colors[0]);
	//the metal shutter with its slot, the label and the hole
	panel(c, steel, across, 8, 1, 8, 5);
	rect(c, 12, 2, 2, 3, '#24242e');
	panel(c, white, aslant, 7, 8, 10, 6);
	rect(c, 7, 8, 10, 1, '#d83830');
	rect(c, 17, 13, 1, 1, '#0c0814');
}

//without its smaller veins there is room to write on it
function paintLeaf(c, veins = true) {
	shaded(c, ['#f8c060', '#d88830', '#a85c20', '#6c3414'], aslant, m =>
		polygon(m, [2, 8, 5, 6, 6, 3, 9, 4, 12, 1, 14, 4, 18, 3, 18, 6, 21, 8, 18, 10, 18, 13, 14, 12, 11, 15, 9, 12, 5, 13, 5, 10]));
	line(c, '#6c3414', 1, 10, 4, 8);
	line(c, '#ffe090', 7, 5, 9, 5);
	if (!veins)
		return;

	line(c, '#6c3414', 4, 8, 19, 8);
	line(c, '#7c4018', 8, 8, 11, 4);
	line(c, '#7c4018', 12, 8, 15, 5);
	line(c, '#7c4018', 8, 8, 10, 12);
	line(c, '#7c4018', 12, 8, 15, 11);
}

//a plane ticket: the airline's band with its plane, a perforated stub and the flight
function paintTicket(c, band, plane) {
	panel(c, white, aslant, 1, 3, 22, 11);
	panel(c, band, down, 1, 3, 7, 11);
	paintPlane(c, 2, 5, plane);
	rect(c, 9, 4, 8, 1, band[1]);
	rect(c, 9, 6, 3, 2, '#28284c');
	rect(c, 13, 7, 1, 1, '#d83830');
	rect(c, 15, 6, 2, 2, '#28284c');
	rect(c, 9, 10, 7, 1, '#8890a4');
	rect(c, 9, 12, 5, 1, '#8890a4');
	for (let y = 4; y < 14; y += 2)
		rect(c, 18, y, 1, 1, '#68708c');
	for (const y of [5, 6, 8, 10, 11])
		rect(c, 20, y, 2, 1, '#28284c');
}

function paintPlane(c, x, y, color) {
	paintDots(c, ['..#..', '..#..', '#####', '..#..', '.###.'], x, y, color);
}

function paintNote(c, flat) {
	shaded(c, money, aslant, m => polygon(m, flat));
	const [x1, y1, x2, y2, x3, y3, x4, y4] = flat;
	line(c, money[3], x1 + 1, y1 + 1, x2 - 2, y2 + 1, x3 - 2, y3 - 2, x4 + 1, y4 - 2, x1 + 1, y1 + 1);
}

function paintPortrait(c, x, y) {
	ellipse(c, x, y, 3, 3, '#e8f4d0');
	rect(c, x - 1, y - 2, 2, 3, '#587c50');
	rect(c, x - 2, y + 1, 4, 1, '#3c5c38');
}

//a bundle of notes in its paper band
function paintBundle(c, x, y) {
	shaded(c, ['#d0e4b4', '#587c50', '#a8c890', '#3c5c38'], down, m => polygon(m, [x, y + 5, x + 14, y + 5, x + 14, y + 8, x, y + 8]));
	panel(c, money, aslant, x, y, 14, 5);
	rect(c, x + 1, y + 1, 12, 1, money[3]);
	rect(c, x + 2, y + 3, 2, 1, money[3]);
	rect(c, x + 11, y + 3, 2, 1, money[3]);
	panel(c, ['#fff4d0', '#e8a838', '#a06820'], down, x + 5, y, 4, 8);
}

function paintBar(c, x, y) {
	polygon(c, [x + 2, y, x + 8, y, x + 10, y + 2, x, y + 2], gold[0]);
	shaded(c, gold.slice(1), across, m => polygon(m, [x, y + 2, x + 10, y + 2, x + 10, y + 6, x, y + 6]));
	rect(c, x + 3, y + 3, 4, 2, gold[3]);
	rect(c, x + 3, y + 3, 4, 1, gold[1]);
	rect(c, x, y + 2, 1, 4, gold[0]);
}

//a jar from the lab, with what is in it and its formula on the label
function jar(powder, formula, color) {
	return c => {
		shaded(c, glass, across, m => {
			rect(m, 6, 4, 12, 11);
			rect(m, 7, 3, 10, 1);
		});
		shaded(c, powder, across, m => {
			rect(m, 7, 6, 10, 8);
			rect(m, 9, 5, 5, 1);
		});
		rect(c, 7, 4, 1, 10, '#ffffff');
		panel(c, ['#d8a868', '#a87440', '#684020'], across, 7, 1, 10, 2);
		const wide = [...formula].reduce((sum, letter) => sum + letters[letter][0].length + 1, -1);
		let x = 12 - Math.floor(wide / 2);
		rect(c, 7, 7, 10, 7, '#fffaec');
		rect(c, 16, 7, 1, 7, '#c8b890');
		for (const letter of formula) {
			paintDots(c, letters[letter], x, 8, color);
			x += letters[letter][0].length + 1;
		}
	};
}

function paintLogs(c, bark, cut, ring) {
	for (const [x, y] of [[5, 2], [2, 8]]) {
		panel(c, bark, down, x + 2, y, 15, 6);
		line(c, bark[3], x + 7, y + 2, x + 11, y + 2);
		line(c, bark[3], x + 11, y + 4, x + 15, y + 4);
		line(c, bark[0], x + 8, y + 1, x + 15, y + 1);
		ellipse(c, x + 2, y + 3, 3, 3, cut);
		ellipse(c, x + 2, y + 3, 2, 2, ring);
		rect(c, x + 1, y + 2, 2, 2, cut);
	}
	rect(c, 14, 7, 5, 1, bark[3]);
}

function paintLauncher(c) {
	const metal = ['#b8c8a0', '#80946c', '#566848', '#343f2c'];
	//the wooden stock and grip, the body, the wide barrel and the sight
	shaded(c, wood, down, m => {
		polygon(m, [1, 5, 6, 4, 6, 8, 3, 11, 1, 11]);
		polygon(m, [7, 9, 10, 9, 9, 14, 6, 14]);
	});
	shaded(c, metal, down, m => {
		rect(m, 5, 4, 12, 5);
		rect(m, 16, 5, 6, 3);
		rect(m, 20, 4, 2, 5);
	});
	rect(c, 6, 4, 10, 1, '#dce8c8');
	rect(c, 8, 2, 5, 1, '#50566c');
	rect(c, 9, 3, 1, 1, '#50566c');
	rect(c, 12, 2, 1, 1, '#a0e8ff');
	rect(c, 11, 6, 4, 1, '#20281c');
	rect(c, 7, 6, 1, 1, '#d83830');
	line(c, metal[3], 10, 11, 11, 11, 11, 9);
}

function paintBadge(c) {
	//a shield with a star
	shaded(c, gold, aslant, m => polygon(m, [4, 3, 8, 3, 12, 1, 16, 3, 20, 3, 20, 9, 16, 13, 12, 15, 8, 13, 4, 9]));
	shaded(c, ['#4878c8', '#2c509c', '#1c3470'], aslant, m => polygon(m, [6, 5, 12, 3, 18, 5, 18, 9, 15, 12, 12, 13, 9, 12, 6, 9]));
	paintDots(c, ['...#...', '#######', '.#####.', '..###..', '.#...#.'], 9, 5, gold[1]);
	rect(c, 12, 5, 1, 3, gold[0]);
	rect(c, 5, 4, 3, 1, '#ffffff');
}

function paintRecommendation(c) {
	panel(c, paper, aslant, 2, 2, 20, 12);
	rect(c, 4, 4, 8, 1, '#28284c');
	rect(c, 4, 6, 7, 1, '#a0987c');
	rect(c, 4, 12, 9, 1, '#a0987c');
	//the stamp with its penguin
	rect(c, 14, 3, 7, 9, '#5888d0');
	rect(c, 15, 4, 5, 7, '#d0e8ff');
	paintDots(c, ['.###.', '.#o#.', '##ww#', '##ww#', '.#ww#', '.o.o.'], 15, 4, { '#': '#1a1a22', w: '#ffffff', o: '#f0a020' });
}

function paintRegistration(c) {
	panel(c, ['#f0f8ff', '#d8e8f8', '#bcd4ec', '#94b0d0'], aslant, 1, 2, 22, 12);
	panel(c, ['#3868b0', '#80b4e8'], down, 2, 3, 20, 4);
	paintPlane(c, 15, 2, '#ffffff');
	rect(c, 9, 5, 5, 1, '#d0e8ff');
	rect(c, 3, 4, 5, 1, '#ffe060');
	rect(c, 3, 8, 8, 1, '#687c9c');
	//the boxes for the password
	rect(c, 3, 9, 17, 4, '#687c9c');
	for (let x = 4; x < 20; x += 2)
		rect(c, x, 10, 1, 2, '#ffffff');
}

function paintCan(c, colors) {
	panel(c, colors, across, 7, 3, 10, 11);
	shaded(c, steel, across, m => {
		rect(m, 8, 1, 8, 2);
		rect(m, 8, 14, 8, 1);
	});
	rect(c, 11, 1, 3, 1, '#50566c');
	rect(c, 8, 4, 1, 9, '#ffffff');
}

function paintCola(c) {
	paintCan(c, ['#ff8878', '#e02c2c', '#a81420', '#680c18']);
	//the white wave
	line(c, '#ffffff', 7, 10, 10, 8, 13, 9, 16, 7);
	line(c, '#f0d8d8', 7, 11, 10, 9, 13, 10, 16, 8);
	rect(c, 10, 5, 5, 1, '#ffd8d0');
}

function paintTray(c, [light, dark], frozen = false) {
	shaded(c, ['#d8f4ff', '#90c8e4', '#5c98b8', '#346880'], down, m => polygon(m, [4, 3, 20, 3, 23, 12, 22, 14, 2, 14, 1, 12]));
	for (const [row, y] of [4, 8].entries()) {
		for (let i = 0; i < 4; i++) {
			const x = row ? 3 + i * 5 : 5 + i * 4,
				wide = row ? 4 : 3;

			rect(c, x, y, wide, 3, dark);
			rect(c, x, y + (frozen ? 0 : 1), wide - 1, frozen ? 2 : 1, light);
			if (frozen)
				rect(c, x, y, 1, 1, '#d8f4ff');
		}
	}
	rect(c, 4, 3, 16, 1, '#f0fcff');
}

//lying on its side, with the reflection of a window
function paintBottle(c, full) {
	const green = ['#d0f8d0', '#80c890', '#4c9868', '#286044'];
	shaded(c, green, down, m => {
		rect(m, 2, 4, 12, 9);
		rect(m, 1, 5, 14, 7);
		polygon(m, [14, 5, 18, 7, 18, 10, 14, 12]);
		rect(m, 17, 7, 4, 3);
	});
	if (full) {
		shaded(c, ['#c0ecff', '#60b0f0', '#2c70c0'], down, m => {
			rect(m, 2, 7, 13, 5);
			rect(m, 14, 8, 5, 2);
		});
		rect(c, 2, 7, 13, 1, '#f0fcff');
		for (const [x, y] of [[4, 9], [12, 10], [15, 9]])
			rect(c, x, y, 1, 1, '#ffffff');
	}
	rect(c, 3, 5, 9, 1, '#f4fff4');
	panel(c, paper, down, 6, 6, 5, 6);
	rect(c, 7, 8, 3, 1, '#389848');
	rect(c, 7, 10, 3, 1, '#a0987c');
	if (full)
		panel(c, ['#f08070', '#a02020'], down, 20, 6, 2, 5);
	else
		rect(c, 20, 6, 1, 5, green[1]);
}

//a wooden radio: the cloth of the speaker, the dial, the knobs, the lamp and the aerial
function paintReceiver(c, lamp, dial) {
	line(c, '#c0c8d8', 17, 3, 20, 1);
	shaded(c, ['#c88c50', '#965c30', '#6c3c1c', '#442410'], aslant, m => {
		rect(m, 2, 4, 20, 11);
		rect(m, 3, 3, 18, 1);
	});
	rect(c, 3, 4, 18, 1, '#e8b070');
	rect(c, 3, 6, 9, 7, '#2c1c14');
	for (let y = 6; y < 13; y++) {
		for (let x = 3 + y % 2; x < 12; x += 2)
			rect(c, x, y, 1, 1, '#c0a070');
	}
	rect(c, 13, 6, 6, 3, dial);
	rect(c, 13, 8, 1, 1, '#1a1a22');
	rect(c, 15, 8, 1, 1, '#1a1a22');
	rect(c, 17, 8, 1, 1, '#1a1a22');
	rect(c, 20, 6, 1, 2, lamp);
	ball(c, 15, 12, 2, 2, gold);
	ball(c, 19, 12, 2, 2, gold);
}
