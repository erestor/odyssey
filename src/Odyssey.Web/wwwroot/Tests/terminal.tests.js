import { editLine, Terminal } from '../App/engine/ui/terminal.js';

describe('terminal', () => {
	it('editLine adds a printable character', () => {
		expect(editLine('format c', ':', 40)).toBe('format c:');
	});

	it('editLine removes the last character on Backspace', () => {
		expect(editLine('dir', 'Backspace', 40)).toBe('di');
		expect(editLine('', 'Backspace', 40)).toBe('');
	});

	it('editLine ignores named keys and characters past the maximum length', () => {
		expect(editLine('dir', 'Shift', 40)).toBe('dir');
		expect(editLine('dir', 'x', 3)).toBe('dir');
	});

	describe('Terminal', () => {
		let result, closed;
		const game = { input: { startTyping() {}, stopTyping() {} }, definition: {}, sounds: { play() {} }, closeOverlay: () => { closed = true; } },
			open = options => new Terminal(game, options, value => {
				result = value;
			});

		beforeEach(() => {
			result = undefined;
			closed = false;
		});

		it('handle with a text event takes the typed line and resolves as soon as it matches a stop text', () => {
			const terminal = open({ stopAt: ['format c:'], maxLength: 12 });
			terminal.handle({ type: 'text', text: 'format' });
			expect(terminal.text).toBe('format');
			expect(closed).toBeFalse();
			terminal.handle({ type: 'text', text: 'FORMAT C:' });
			expect(result).toEqual({ text: 'FORMAT C:', entered: false });
		});

		it('handle with a text event longer than the maximum length cuts it', () => {
			const terminal = open({ maxLength: 4 });
			terminal.handle({ type: 'text', text: 'iddqd' });
			expect(terminal.text).toBe('iddq');
		});

		it('handle with a right click resolves null, as Escape does', () => {
			const terminal = open({ text: 'dir' });
			terminal.handle({ type: 'click', button: 0, x: 10, y: 10 });
			expect(closed).toBeFalse();
			terminal.handle({ type: 'click', button: 2, x: 10, y: 10 });
			expect(closed).toBeTrue();
			expect(result).toBeNull();
		});
	});
});
