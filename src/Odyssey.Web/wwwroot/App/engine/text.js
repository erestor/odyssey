import { createSurface } from './canvas.js';
import { getGlyph, normalizeText } from './font.js';

export const lineHeight = 11; //2 rows for marks above capitals, 8 glyph rows and 1 row of spacing

const glyphTop = 2,
	letterSpacing = 1,
	maxCacheSize = 300,
	outlineOffsets = [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]],
	logoColors = {
		fill: ['#ffe9a0', '#ffd870', '#ffc848', '#f8b030', '#e89820', '#d08018'],
		light: '#fffbe0',
		shade: '#8a4a10',
		outline: '#1a0c04',
		shadow: 'rgba(0, 0, 0, 0.45)'
	};

export function measureText(text) {
	let width = 0;
	for (const ch of normalizeText(text))
		width += getGlyph(ch).width + letterSpacing;

	return Math.max(0, width - letterSpacing);
}

export function wrapText(text, maxWidth) {
	const lines = [];
	for (const paragraph of normalizeText(text).split('\n')) {
		let line = '';
		for (const word of paragraph.split(' ')) {
			const candidate = line ? `${line} ${word}` : word;
			if (line && measureText(candidate) > maxWidth) {
				lines.push(line);
				line = word;
			}
			else
				line = candidate;
		}
		lines.push(line);
	}
	return lines;
}

//a bitmap of rows of 0 and 1 made three times as large, with its stair-steps cut on the diagonal (the Scale3x rule),
//so that large lettering does not come out as blocks
export function smooth3(rows) {
	const at = (x, y) => rows[y]?.[x] ? 1 : 0,
		out = rows.flatMap(row => [0, 1, 2].map(() => new Array(row.length * 3).fill(0)));

	rows.forEach((row, y) => row.forEach((value, x) => {
		const a = at(x - 1, y - 1), b = at(x, y - 1), c = at(x + 1, y - 1),
			d = at(x - 1, y), e = at(x, y), f = at(x + 1, y),
			g = at(x - 1, y + 1), h = at(x, y + 1), i = at(x + 1, y + 1),
			edges = b !== h && d !== f,
			cells = !edges ? new Array(9).fill(e) : [
				d === b ? d : e,
				(d === b && e !== c) || (b === f && e !== a) ? b : e,
				b === f ? f : e,
				(d === b && e !== g) || (d === h && e !== a) ? d : e,
				e,
				(b === f && e !== i) || (h === f && e !== c) ? f : e,
				d === h ? d : e,
				(d === h && e !== i) || (h === f && e !== g) ? h : e,
				h === f ? f : e
			];

		cells.forEach((cell, index) => out[y * 3 + Math.floor(index / 3)][x * 3 + index % 3] = cell);
	}));
	return out;
}

//renders text with the bitmap font into cached pictures, outlined in the LucasArts manner
export class TextRenderer {
	constructor(renderScale) {
		this.renderScale = renderScale;
		this._cache = new Map();
	}

	render(text, { color = '#fff', outline = '#000', maxWidth = 0, align = 'center' } = {}) {
		const key = [text, color, outline, maxWidth, align].join('|');
		let picture = this._cache.get(key);
		if (!picture) {
			if (this._cache.size >= maxCacheSize)
				this._cache.clear();

			picture = this._draw(text, color, outline, maxWidth, align);
			this._cache.set(key, picture);
		}
		return picture;
	}

	//x is the center of the text unless options.align is 'left'
	draw(context, text, x, y, options = {}) {
		const picture = this.render(text, options),
			scale = options.scale ?? 1,
			width = picture.width * scale,
			left = options.align === 'left' ? x : x - Math.floor(width / 2);

		context.drawImage(picture.source, Math.round(left), Math.round(y), width, picture.height * scale);
		return picture;
	}

	//the game's name on the title screen: the font three times as large with smoothed steps, shaded from light to dark,
	//edged with a highlight above and a shade below, outlined, and with a shadow under it; x is its center
	drawLogo(context, text, x, y) {
		const key = `logo|${text}`;
		let picture = this._cache.get(key);
		if (!picture) {
			picture = this._drawLogo(normalizeText(text));
			this._cache.set(key, picture);
		}

		context.drawImage(picture.source, Math.round(x - picture.width / 2), Math.round(y), picture.width, picture.height);
		return picture;
	}

	_drawLogo(text) {
		const small = Array.from({ length: lineHeight }, () => new Array(measureText(text) + 2).fill(0));
		let left = 1;
		for (const ch of text) {
			const glyph = getGlyph(ch);
			for (const [px, py] of glyph.pixels)
				small[py + glyphTop][left + px] = 1;

			left += glyph.width + letterSpacing;
		}

		const rows = smooth3(small),
			width = rows[0].length + 4,
			height = rows.length + 5,
			{ canvas, context } = createSurface(width, height, this.renderScale),
			paint = (fill, dx, dy, when = () => true) => {
				context.fillStyle = fill;
				rows.forEach((row, py) => row.forEach((value, px) => {
					if (value && when(px, py))
						context.fillRect(px + dx, py + dy, 1, 1);
				}));
			};

		paint(logoColors.shadow, 4, 5);
		for (let dy = -2; dy <= 2; dy++) {
			for (let dx = -2; dx <= 2; dx++) {
				if (Math.abs(dx) + Math.abs(dy) < 4)
					paint(logoColors.outline, 2 + dx, 2 + dy);
			}
		}

		logoColors.fill.forEach((fill, band) => {
			const from = rows.length * band / logoColors.fill.length;
			paint(fill, 2, 2, (px, py) => py >= from);
		});
		paint(logoColors.light, 2, 2, (px, py) => !rows[py - 1]?.[px]);
		paint(logoColors.shade, 2, 2, (px, py) => !rows[py + 1]?.[px]);
		return { source: canvas, width, height };
	}

	_draw(text, color, outline, maxWidth, align) {
		const lines = maxWidth ? wrapText(text, maxWidth) : normalizeText(text).split('\n'),
			widths = lines.map(measureText),
			border = outline ? 1 : 0,
			width = Math.max(1, ...widths) + border * 2,
			height = lines.length * lineHeight + border * 2,
			{ canvas, context } = createSurface(width, height, this.renderScale);

		const paint = (fill, dx, dy) => {
			context.fillStyle = fill;
			lines.forEach((line, index) => {
				const y = border + dy + index * lineHeight + glyphTop;
				let x = border + dx + (align === 'center' ? Math.floor((width - border * 2 - widths[index]) / 2) : 0);
				for (const ch of line) {
					const glyph = getGlyph(ch);
					for (const [px, py] of glyph.pixels)
						context.fillRect(x + px, y + py, 1, 1);

					x += glyph.width + letterSpacing;
				}
			});
		};

		if (outline)
			outlineOffsets.forEach(([dx, dy]) => paint(outline, dx, dy));

		paint(color, 0, 0);
		return { source: canvas, width, height };
	}
}
