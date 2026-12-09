import { editLine } from '../App/engine/ui/terminal.js';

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
});
