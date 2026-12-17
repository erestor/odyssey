import { rect } from '../engine/paint.js';

//Irena's own figure, a letter for each pixel: 16 wide, from the row above her head down to her hips, with her legs left to the costume
const front = [
		'.....HHHHHH.....',
		'....HHLLHHHH....',
		'...HHLLHHHHHH...',
		'...HLLHHHHHHHD..',
		'..HHLHSSSSHHHD..',
		'..HHHSSSSSSHHD..',
		'..HHSbbSSbbSHD..',
		'..HHSKKSSKKSHD..',
		'..HHSWGSSGWSHD..',
		'..HLBSSSSSSBHD..',
		'..HLSSSSsSSSHD..',
		'..HHsSrRRrSsHD..',
		'..HHDsSSSSsDHD..',
		'..HHDDsSSsDDHD..',
		'..HLHHSssSHHHD..',
		'..HLPSSSSSSPHD..',
		'..HHPPSSSSPPHD..',
		'..HHPPPPPPPPHD..',
		'..HLPPPPPPPpHD..',
		'..HHPPPPPPPpDD..',
		'...HPPPPPPPpD...',
		'..PPPPPPPPPpPp..',
		'..PP.PPPPPp.Pp..',
		'..PP.PPPPPp.Pp..',
		'..PP.TTYTTT.Pp..',
		'..PP.PPPPPp.Pp..',
		'..PPPPPPPPPpPp..',
		'..SSPPPPPPPpSs..',
		'..SSPPPPPPPpSs..',
		'..S.PPPPPPPp.s..',
		'....JJJJJJJJ....',
		'....JJJJJJJJ....'
	],
	side = [
		'.....HHHHH......',
		'....HHLLHHH.....',
		'...HHLLLHHHH....',
		'...HHLLHHHHHH...',
		'..HHHLHHHSSHH...',
		'..HHHHHHSSSSH...',
		'..HHHHHHSSbbS...',
		'..HHLHHSSSKKS...',
		'..HHLHHSSSWGS...',
		'..HHLHHSSSSSSS..',
		'..HHLHHsBBSSS...',
		'..HHHHHYSSSSR...',
		'..HHHHHDSSSSS...',
		'..DHHHHDDsSS....',
		'..DHLHHHsS......',
		'..DHLHHPSSS.....',
		'..DHLHPPPSS.....',
		'..DHHHPPPPPP....',
		'..DHHHPPPPPPP...',
		'..DHHHPPPPPPP...',
		'...DHHPPPPPPp...',
		'...DHHPPPPPp....',
		'....DHPPPPp.....',
		'.....DPPPPp.....',
		'.....TTTTTY.....',
		'.....PPPPPp.....',
		'.....PPPPPPp....',
		'....PPPPPPPp....',
		'....PPPPPPPp....',
		'....PPPPPPPp....',
		'....JJJJJJJJ....',
		'....JJJJJJJJ....'
	],
	//from behind she is her long hair over the same blouse
	back = front.map((row, index) => index < 20 ? row.replace(/[^.HLD]/g, 'H') : row.replace('Y', 'T')),
	colors = {
		H: '#a03a1a', L: '#d4703c', D: '#70240f', S: '#f8d0ac', s: '#dca480', B: '#f4b09c', b: '#c88458', K: '#40201c', W: '#ffffff',
		G: '#2c8c64', R: '#d04058', r: '#ec9c90', M: '#801c30', P: '#8c4cb0', p: '#683088', T: '#4c2068', Y: '#f0c850', J: '#40588c'
	};

//the same in the dim room behind her window, as seen from the street
export const dimmed = {
	H: '#7c3420', L: '#985030', D: '#582014', S: '#d8a884', s: '#b88468', B: '#d09078', b: '#a86c4c', K: '#30181c', W: '#e0d8d0',
	G: '#305c48', R: '#a84050', r: '#c07c70', M: '#70202c', P: '#6c4088', p: '#50286c', T: '#3c1c50', Y: '#c09840', J: '#344870'
};

//her head and body from the row above the head, so many rows of them
export function paintIrena(context, facing, talking = false, palette = colors, rows = front.length) {
	const figure = { S: front, E: side, N: back }[facing];
	for (const [row, dots] of figure.slice(0, rows).entries()) {
		for (let x = 0; x < dots.length; x++) {
			if (dots[x] !== '.')
				rect(context, x, row - 1, 1, 1, palette[dots[x]]);
		}
	}

	if (!talking || facing === 'N')
		return;

	rect(context, facing === 'S' ? 7 : 11, 10, 2, 1, palette.M);
	if (facing === 'E')
		rect(context, 11, 11, 2, 1, palette.R);
}

//worn as the hat of her costume, it replaces the whole placeholder figure above the legs
export function irenaGear(context, facing, talking) {
	context.clearRect(0, -5, 16, facing === 'E' ? 34 : 36);
	paintIrena(context, facing, talking);
	if (facing !== 'E') {
		rect(context, 8, 32, 1, 6, '#304870');
		return;
	}

	//an arm with the hand in her lap
	rect(context, 7, 16, 3, 8, colors.p);
	rect(context, 8, 16, 2, 8, colors.P);
	rect(context, 8, 24, 4, 2, colors.P);
	rect(context, 12, 24, 2, 2, colors.S);
}

//at her computer: she types, stops to think with a finger on her chin, and pencils the next step into her map
export const typing = {
	side: true,
	body: true,
	frames: 48,
	fps: 6,
	paint: (context, index) => {
		const thinks = index > 27 && index < 37,
			draws = index > 36;

		paintIrena(context, 'E');
		rect(context, 7, 16, 3, 6, colors.p);
		rect(context, 8, 16, 2, 6, colors.P);
		if (thinks) {
			//the eyes go up to the ceiling
			rect(context, 10, 7, 1, 1, colors.G);
			rect(context, 11, 7, 1, 1, colors.W);
			rect(context, 8, 21, 5, 2, colors.P);
			rect(context, 12, 15, 2, 7, colors.P);
			rect(context, 13, 15, 1, 7, colors.p);
			rect(context, 12, 12, 2, 3, colors.S);
			return;
		}

		rect(context, 8, 20, 8, 2, colors.P);
		rect(context, 8, 22, 8, 1, colors.p);
		if (draws) {
			const stroke = index % 4;
			rect(context, 10, 7, 2, 1, colors.s);
			rect(context, 16 + stroke % 2, 21, 2, 2, colors.S);
			rect(context, 18 + stroke % 2, 19, 1, 3, '#e8b030');
			rect(context, 18 + stroke % 2, 22, 1, 1, '#282828');
			return;
		}

		const rests = index > 12 && index < 16;
		rect(context, 16, 20 + (rests ? 0 : index % 2), 3, 2, colors.S);
		if (!rests)
			rect(context, 17, 21 - index % 2, 3, 1, colors.s);

		//now and then she blinks
		if (index === 14)
			rect(context, 10, 7, 2, 1, colors.S);
	}
};
