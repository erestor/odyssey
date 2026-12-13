import { TouchGesture } from '../App/engine/input.js';

describe('touch gesture', () => {
	it('up after a short tap clicks the left button', () => {
		const gesture = new TouchGesture();
		gesture.down(100, 100, 0);
		expect(gesture.hold(200)).toBeNull();
		expect(gesture.up(200)).toBe(0);
	});

	it('hold with the finger kept still clicks the right button once, and lifting it then clicks nothing', () => {
		const gesture = new TouchGesture();
		gesture.down(100, 100, 0);
		gesture.move(104, 103);
		expect(gesture.hold(400)).toBeNull();
		expect(gesture.hold(500)).toBe(2);
		expect(gesture.hold(600)).toBeNull();
		expect(gesture.up(700)).toBeNull();
	});

	it('up after a long press that was not polled yet clicks the right button', () => {
		const gesture = new TouchGesture();
		gesture.down(100, 100, 0);
		expect(gesture.up(500)).toBe(2);
	});

	it('up after a drag clicks the left button however long the drag took', () => {
		const gesture = new TouchGesture();
		gesture.down(100, 100, 0);
		gesture.move(140, 100);
		gesture.move(100, 100);
		expect(gesture.hold(1000)).toBeNull();
		expect(gesture.up(1200)).toBe(0);
	});

	it('up without a press or after a cancel clicks nothing', () => {
		const gesture = new TouchGesture();
		expect(gesture.up(0)).toBeNull();
		gesture.down(100, 100, 0);
		gesture.cancel();
		expect(gesture.up(100)).toBeNull();
	});
});
