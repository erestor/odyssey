import { Actor } from '../App/engine/actor.js';

describe('Actor', () => {
	const create = () => new Actor('hero', { room: 'hall', x: 0, y: 100, speed: 60 });

	it('walk resolves true on arrival', async () => {
		const actor = create(), arrived = actor.walk([{ x: 30, y: 100 }]);
		actor.update(1000);
		expect(await arrived).toBeTrue();
		expect(actor.x).toBe(30);
		expect(actor.walking).toBeFalse();
	});

	it('walk resolves false when interrupted by stop or another walk', async () => {
		const actor = create(),
			first = actor.walk([{ x: 300, y: 100 }]),
			second = actor.walk([{ x: 0, y: 150 }]);

		expect(await first).toBeFalse();
		actor.stop();
		expect(await second).toBeFalse();
	});

	it('walk makes a sitting actor stand up', () => {
		const actor = create();
		actor.restore({ x: 0, y: 100, sitting: true });
		actor.walk([{ x: 30, y: 100 }]);
		expect(actor.sitting).toBeFalse();
	});

	it('walk and stop end a pose', () => {
		const actor = create();
		actor.pose = 'phone';
		actor.walk([{ x: 30, y: 100 }]);
		expect(actor.pose).toBeNull();
		actor.pose = 'phone';
		actor.stop();
		expect(actor.pose).toBeNull();
	});

	it('attend turns an actor with work to the target and back', () => {
		const actor = new Actor('engineer', { x: 50, y: 100, dir: 'W', work: 'hammer' });
		actor.attend({ x: 90, y: 100 });
		expect(actor.attending).toBeTrue();
		expect(actor.dir).toBe('E');
		actor.attend(null);
		expect(actor.attending).toBeFalse();
		expect(actor.dir).toBe('W');
	});

	it('updateWork starts and ends work that depends on the game, but not while somebody talks to the actor', () => {
		const actor = new Actor('colonel', { x: 50, y: 100, dir: 'W', workDir: 'E', work: g => g.time > 5 ? 'spyglass' : null });
		actor.updateWork({ time: 0 });
		expect([actor.atWork, actor.dir]).toEqual([false, 'W']);
		actor.updateWork({ time: 6 });
		expect([actor.atWork, actor.dir]).toEqual([true, 'E']);

		actor.attend({ x: 0, y: 100 });
		actor.updateWork({ time: 0 });
		actor.updateWork({ time: 6 });
		expect([actor.attending, actor.dir]).toEqual([true, 'W']);
		actor.attend(null);
		expect(actor.dir).toBe('E');
	});

	it('attend leaves an actor without work as he is', () => {
		const actor = create();
		actor.attend({ x: -50, y: 100 });
		expect(actor.attending).toBeFalse();
		expect(actor.dir).toBe('S');
	});

	it('draw shows the work only while nobody talks to the actor', () => {
		const actor = new Actor('engineer', { x: 50, y: 100, dir: 'W', work: 'hammer' }), shown = [];
		actor.costume = {
			frame: animation => {
				shown.push(animation);
				return { width: 16, height: 48, anchorX: 8, anchorY: 48 };
			}
		};
		const context = { save: () => {}, restore: () => {}, drawImage: () => {} };
		actor.draw(context);
		actor.attend({ x: 90, y: 100 });
		actor.draw(context);
		actor.attend(null);
		actor.talking = true;
		actor.draw(context);
		expect(shown).toEqual(['hammer-idle', 'idle', 'talk']);
	});

	it('draw asks for the frame in the size it is shown in and starts each walk from its beginning', () => {
		const actor = create(), asked = [];
		actor.costume = {
			frame: (animation, dir, time, scale, resolution) => {
				asked.push([animation, time, scale, resolution]);
				return { width: 16, height: 48, anchorX: 8, anchorY: 48 };
			}
		};
		const context = { save: () => {}, restore: () => {}, drawImage: () => {}, getTransform: () => ({ a: 2 }) };
		actor.scale = 0.5;
		actor.update(300);
		actor.walk([{ x: 500, y: 100 }]);
		actor.draw(context);
		actor.update(100);
		actor.walk([{ x: 600, y: 100 }]);
		actor.draw(context);
		expect(asked).toEqual([['walk', 0, 0.5, 2], ['walk', 100, 0.5, 2]]);
	});

	it('attend does nothing away from the place of work', () => {
		const actor = new Actor('dundy', { room: 'camp', x: 50, y: 100, work: 'reading' });
		actor.restore({ room: 'airfield', x: 50, y: 100, dir: 'S' });
		expect(actor.atWork).toBeFalse();
		actor.attend({ x: 90, y: 100 });
		expect(actor.dir).toBe('S');
	});

	it('atWork is true only in the room of the work when it is not where the actor starts', () => {
		const actor = new Actor('officer', { room: 'houses', work: 'counting', workRoom: 'lair' });
		expect(actor.atWork).toBeFalse();
		actor.room = 'lair';
		expect(actor.atWork).toBeTrue();
	});

	it('contains reaches out to what the actor works on', () => {
		const actor = new Actor('engineer', { x: 50, y: 100, dir: 'W', work: 'hammer' });
		expect(actor.contains(30, 80)).toBeTrue();
		expect(actor.contains(70, 80)).toBeFalse();
		actor.attend({ x: 90, y: 100 });
		expect(actor.contains(30, 80)).toBeFalse();
	});

	it('walk with an empty path resolves true at once', async () => {
		expect(await create().walk([])).toBeTrue();
	});

	it('update moves by speed times scale and follows all waypoints', () => {
		const actor = create();
		actor.scale = 0.5;
		actor.walk([{ x: 20, y: 100 }, { x: 20, y: 140 }]);
		actor.update(1000);
		expect(actor.x).toBe(20);
		expect(actor.y).toBe(110);
		expect(actor.dir).toBe('S');
	});

	it('update into the depth of the room is slower on the screen', () => {
		const actor = create();
		actor.depth = 3;
		actor.walk([{ x: 0, y: 160 }]);
		actor.update(1000);
		expect(actor.y).toBe(120);
	});

	it('update at an angle into the depth of the room keeps the pace of the steps', () => {
		const actor = create();
		actor.depth = 3;
		actor.walk([{ x: 400, y: 200 }]);
		actor.update(1000);
		expect(actor.x).toBeCloseTo(48);
		expect(actor.y).toBeCloseTo(112);
		expect(actor._walkTime).toBe(1000);
	});

	it('face turns towards the larger difference of a point', () => {
		const actor = create();
		actor.face({ x: -10, y: 105 });
		expect(actor.dir).toBe('W');
		actor.face({ x: 2, y: 50 });
		expect(actor.dir).toBe('N');
	});

	it('reset leaves whoever waits for a walk waiting', async () => {
		const actor = create(), done = jasmine.createSpy('done');
		actor.walk([{ x: 300, y: 100 }]).then(done);
		actor.reset();
		await Promise.resolve();
		expect(done).not.toHaveBeenCalled();
	});

	it('face ignores unknown directions', () => {
		const actor = create();
		actor.face('E');
		actor.face('up');
		expect(actor.dir).toBe('E');
	});

	it('toJSON round trips through restore with whole pixel positions', () => {
		const actor = create();
		actor.restore({ room: 'cave', x: 10.6, y: 20.2, dir: 'W', visible: false, sitting: true, pose: 'phone' });
		expect(actor.toJSON()).toEqual({ room: 'cave', x: 11, y: 20, dir: 'W', visible: false, sitting: true, pose: 'phone' });
	});

	it('contains uses the costume size and scale above the feet', () => {
		const actor = create();
		actor.restore({ x: 100, y: 100 });
		actor.scale = 0.5;
		expect(actor.contains(100, 90)).toBeTrue();
		expect(actor.contains(100, 70)).toBeFalse();
		expect(actor.contains(105, 90)).toBeFalse();
	});
});
