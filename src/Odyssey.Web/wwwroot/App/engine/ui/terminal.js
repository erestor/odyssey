import { logicalHeight, logicalWidth } from '../config.js';
import { rect } from '../paint.js';
import { lineHeight } from '../text.js';

const margin = 4,
	textColor = '#c0c0c0',
	visibleLines = Math.floor((logicalHeight - margin * 2) / lineHeight) - 1;

//the text of the typed line after a key: printable characters are added up to maxLength, Backspace removes the last one
export function editLine(text, key, maxLength) {
	if (key === 'Backspace')
		return text.slice(0, -1);

	return key.length === 1 && text.length < maxLength ? text + key : text;
}

//a full screen computer the player types on, such as a DOS prompt. The lines above the prompt are shown as they are, without translation.
//resolves { text, entered: true } on Enter, { text, entered: false } as soon as the typed text matches one of stopAt
//(case-insensitive, so a story can interrupt before Enter is pressed), or null on Escape
export class Terminal {
	constructor(game, { lines = [], prompt = '', text = '', stopAt = [], maxLength = 40 }, resolve) {
		this.game = game;
		this.lines = lines;
		this.prompt = prompt;
		this.text = text;
		this.stopAt = stopAt.map(stop => stop.toLowerCase());
		this.maxLength = maxLength;
		this.resolve = resolve;
		this.pauses = true;
		this.covers = true;
	}

	handle(event) {
		if (event.type !== 'key')
			return;

		if (event.key === 'Enter')
			this._close({ text: this.text, entered: true });
		else if (event.key === 'Escape')
			this._close(null);
		else {
			this.text = editLine(this.text, event.key, this.maxLength);
			if (this.stopAt.includes(this.text.toLowerCase()))
				this._close({ text: this.text, entered: false });
		}
	}

	draw(context) {
		const shown = this.lines.slice(-visibleLines),
			cursor = Math.floor(this.game.time / 400) % 2 ? '_' : '',
			draw = (line, index) => this.game.text.draw(context, line, margin, margin + index * lineHeight,
				{ color: textColor, align: 'left', outline: null });

		rect(context, 0, 0, logicalWidth, logicalHeight, '#000');
		shown.forEach(draw);
		draw(this.prompt + this.text + cursor, shown.length);
	}

	_close(result) {
		this.game.closeOverlay(this);
		this.resolve(result);
	}
}
