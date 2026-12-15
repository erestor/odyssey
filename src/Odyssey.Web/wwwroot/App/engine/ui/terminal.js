import { logicalHeight, logicalWidth } from '../config.js';
import { rect } from '../paint.js';
import { lineHeight } from '../text.js';

const margin = 4,
	textColor = '#c0c0c0',
	hintColor = '#808080',
	visibleLines = Math.floor((logicalHeight - margin * 2) / lineHeight) - 1;

//the text of the typed line after a key: printable characters are added up to maxLength, Backspace removes the last one
export function editLine(text, key, maxLength) {
	if (key === 'Backspace')
		return text.slice(0, -1);

	return key.length === 1 && text.length < maxLength ? text + key : text;
}

//a full screen computer the player types on, such as a DOS prompt. The lines above the prompt are shown as they are, without translation.
//resolves { text, entered: true } on Enter, { text, entered: false } as soon as the typed text matches one of stopAt
//(case-insensitive, so a story can interrupt before Enter is pressed), or null on Escape or a right click (a long press on touch screens)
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
		game.input.startTyping(text, maxLength);
	}

	//keys come from a keyboard, text events with the whole line from the keyboard of a phone (see Input)
	handle(event) {
		if (event.type === 'text' || event.type === 'key' && event.key !== 'Escape')
			this.game.sounds.play(this.game.definition.interfaceSounds?.key);

		if (event.key === 'Enter')
			this._close({ text: this.text, entered: true });
		else if (event.key === 'Escape' || (event.type === 'click' && event.button === 2))
			this._close(null);
		else if (event.type === 'key' || event.type === 'text') {
			this.text = event.type === 'text' ? event.text.slice(0, this.maxLength) : editLine(this.text, event.key, this.maxLength);
			if (this.stopAt.includes(this.text.toLowerCase()))
				this._close({ text: this.text, entered: false });
		}
	}

	//touch screens get a hint at the bottom in place of the last line
	draw(context) {
		const touch = this.game.input.touch,
			shown = this.lines.slice(-(touch ? visibleLines - 1 : visibleLines)),
			cursor = Math.floor(this.game.time / 400) % 2 ? '_' : '',
			draw = (line, index) => this.game.text.draw(context, line, margin, margin + index * lineHeight,
				{ color: textColor, align: 'left', outline: null });

		rect(context, 0, 0, logicalWidth, logicalHeight, '#000');
		shown.forEach(draw);
		draw(this.prompt + this.text + cursor, shown.length);
		if (touch)
			this.game.text.draw(context, this.game.t('Tap to type, hold to leave.'), logicalWidth / 2, logicalHeight - margin - lineHeight, { color: hintColor });
	}

	_close(result) {
		this.game.input.stopTyping();
		this.game.closeOverlay(this);
		this.resolve(result);
	}
}
