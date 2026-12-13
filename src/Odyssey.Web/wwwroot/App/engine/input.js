const longPressMs = 450,
	dragDistance = 10, //CSS pixels a finger may wander before a press becomes a drag
	preventedKeys = [' ', 'Escape', 'ArrowUp', 'ArrowDown', 'Enter', 'Tab', 'F9', 'F10'];

//one finger on the screen: a tap is a left click, holding the finger still is a right click as soon as it is held long enough,
//and a drag only moves the pointer, so the hover label names what is under the finger, until the finger lifts and clicks there
export class TouchGesture {
	constructor() {
		this.press = null;
	}

	down(x, y, time) {
		this.press = { x, y, time, dragged: false, held: false };
	}

	move(x, y) {
		const press = this.press;
		if (press && Math.hypot(x - press.x, y - press.y) > dragDistance)
			press.dragged = true;
	}

	//returns 2 (the right button) once, when the finger has been held still long enough
	hold(time) {
		const press = this.press;
		if (!press || press.dragged || press.held || time - press.time < longPressMs)
			return null;

		press.held = true;
		return 2;
	}

	//returns the button the lifted finger clicks, or null when the held finger has clicked already
	up(time) {
		const button = this.hold(time) ?? (this.press && !this.press.held ? 0 : null);
		this.press = null;
		return button;
	}

	cancel() {
		this.press = null;
	}
}

//collects mouse, touch and keyboard input as a queue of events the game consumes once per update (see TouchGesture for touch).
//While typing, a hidden text field brings up the keyboard of phones and tablets and sends the typed line as text events
export class Input {
	constructor(display) {
		this.display = display;
		this.pointer = { x: 0, y: 0, inside: false };
		//whether the player plays by touch, which shows the menu button and the hints for touch screens
		this.touch = matchMedia('(pointer: coarse)').matches;
		this.typing = false;
		this._events = [];
		this._gesture = new TouchGesture();
		this._field = createTextField(display.container);

		const canvas = display.canvas;
		canvas.addEventListener('pointermove', event => this._move(event));
		canvas.addEventListener('pointerdown', event => this._down(event));
		canvas.addEventListener('pointerup', event => this._up(event));
		canvas.addEventListener('pointercancel', () => this._gesture.cancel());
		canvas.addEventListener('pointerleave', () => {
			this.pointer.inside = false;
		});
		canvas.addEventListener('contextmenu', event => event.preventDefault());
		window.addEventListener('keydown', event => this._key(event));
		this._field.addEventListener('input', () => {
			if (this.typing)
				this._events.push({ type: 'text', text: this._field.value });
		});
	}

	poll() {
		const button = this._gesture.hold(performance.now());
		if (button !== null)
			this._click(button);

		const events = this._events;
		this._events = [];
		return events;
	}

	//phones show their keyboard only when the field gets the focus during a tap, so every tap while typing focuses it again
	startTyping(text, maxLength) {
		this.typing = true;
		this._field.value = text;
		this._field.maxLength = maxLength;
		if (this.touch)
			this._field.focus();
	}

	stopTyping() {
		this.typing = false;
		this._field.blur();
	}

	_move(event) {
		const point = this.display.toLogical(event.clientX, event.clientY);
		this.pointer.x = point.x;
		this.pointer.y = point.y;
		this.pointer.inside = true;
		if (event.pointerType === 'touch')
			this._gesture.move(event.clientX, event.clientY);
		else if (event.pointerType === 'mouse')
			this.touch = false;
	}

	_down(event) {
		event.preventDefault();
		this._move(event);
		this.touch = event.pointerType === 'touch';
		if (this.touch)
			this._gesture.down(event.clientX, event.clientY, event.timeStamp);
		else if (event.button === 0 || event.button === 2)
			this._click(event.button);
	}

	_up(event) {
		if (event.pointerType !== 'touch')
			return;

		this._move(event);
		const button = this._gesture.up(event.timeStamp);
		if (button !== null)
			this._click(button);

		if (this.typing)
			this._field.focus();
	}

	_click(button) {
		this._events.push({ type: 'click', button, x: this.pointer.x, y: this.pointer.y });
	}

	_key(event) {
		if (event.ctrlKey || event.metaKey || event.altKey)
			return;

		//the text field types characters and deletes them by itself
		if (event.target === this._field && (event.key.length === 1 || event.key === 'Backspace' || event.key === 'Unidentified'))
			return;

		if (preventedKeys.includes(event.key))
			event.preventDefault();

		//a held key would skip several lines of speech at once
		if (event.repeat)
			return;

		this._events.push({ type: 'key', key: event.key });
	}
}

function createTextField(container) {
	const field = document.createElement('input');
	field.className = 'keyboard';
	field.type = 'text';
	field.autocomplete = 'off';
	field.spellcheck = false;
	field.tabIndex = -1;
	field.setAttribute('autocapitalize', 'off');
	field.setAttribute('autocorrect', 'off');
	field.setAttribute('enterkeyhint', 'done');
	container.appendChild(field);
	return field;
}
