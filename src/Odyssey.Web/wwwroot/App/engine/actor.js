import { rectContains } from './geometry.js';

const directions = ['N', 'E', 'S', 'W'],
	workReach = 16; //how far an actor leans or reaches out sideways at work

//a character in the world; position is the point between the feet, in room coordinates
export class Actor {
	constructor(id, definition) {
		this.id = id;
		this.definition = definition;
		this.name = definition.name ?? null;
		this.talkColor = definition.talkColor ?? '#fff';
		this.speed = definition.speed ?? 64;
		//the pose of what the actor is busy with while nobody talks to him; work that comes and goes is a function, see updateWork
		this.work = typeof definition.work === 'function' ? null : definition.work ?? null;
		this.costume = null;
		this.scale = 1;
		this.depth = 1; //how many pixels across the floor one pixel up or down the screen is, see depthAt in room.js
		this.talking = false;
		this._path = [];
		this._arrived = null;
		this._time = 0;
		this._walkTime = 0; //how long the walk goes on, so that it starts with its first step
		this.reset();
	}

	get walking() {
		return this._path.length > 0;
	}

	//whether the actor is where his work is
	get atWork() {
		return !!this.work && this._inWorkRoom;
	}

	get interactive() {
		return this.visible && !!this.name;
	}

	//a script that waits for the actor to arrive belongs to the game that is over, and never goes on
	reset() {
		this._arrived = null;
		this.restore(this.definition);
	}

	restore(data) {
		this.room = data.room ?? null;
		this.x = data.x ?? 0;
		this.y = data.y ?? 0;
		this.dir = data.dir ?? 'S';
		this.visible = data.visible ?? true;
		this.sitting = data.sitting ?? false;
		this.talking = false;
		this.attending = false;
		this.stop();
		this.pose = data.pose ?? null; //a pose of the costume held while standing or sitting; walking and stopping ends it
	}

	toJSON() {
		return {
			room: this.room,
			x: Math.round(this.x),
			y: Math.round(this.y),
			dir: this.dir,
			visible: this.visible,
			sitting: this.sitting,
			pose: this.pose
		};
	}

	//resolves true on arrival, false when the walk was interrupted; a sitting actor stands up to walk
	walk(path) {
		if (!this.walking)
			this._walkTime = 0;

		this._settle(false);
		this.sitting = false;
		this.pose = null;
		this._path = [...path];
		if (!this._path.length)
			return Promise.resolve(true);

		return new Promise(resolve => {
			this._arrived = resolve;
		});
	}

	stop() {
		this._path = [];
		this.pose = null;
		this._settle(false);
	}

	//target is a direction ('N', 'E', 'S', 'W') or anything with x and y
	face(target) {
		if (typeof target === 'string') {
			if (directions.includes(target))
				this.dir = target;

			return;
		}

		const dx = target.x - this.x, dy = target.y - this.y;
		if (dx || dy)
			this.dir = Math.abs(dx) >= Math.abs(dy) ? (dx < 0 ? 'W' : 'E') : (dy < 0 ? 'N' : 'S');
	}

	//an actor with work to do turns from it to whoever talks to him, and goes back to it with null
	attend(target) {
		if (!this.definition.work || !this._inWorkRoom)
			return;

		this.attending = !!target;
		this.face(target ?? this._workDir);
	}

	//looks up work that depends on the game, such as on its time; the actor turns to it when it starts and back when it ends
	updateWork(api) {
		if (typeof this.definition.work !== 'function')
			return;

		const work = this.definition.work(api);
		if (work === this.work)
			return;

		this.work = work;
		if (this._inWorkRoom && !this.attending && !this.walking)
			this.face(this._workDir);
	}

	update(dt) {
		this._time += dt;
		let step = this.speed * this.scale * dt / 1000,
			across = 1; //the part of the step that goes sideways on the screen

		while (step > 0 && this._path.length) {
			const target = this._path[0],
				remaining = Math.hypot(target.x - this.x, (target.y - this.y) * this.depth);

			this.face(target);
			if (remaining && (this.dir === 'E' || this.dir === 'W'))
				across = Math.abs(target.x - this.x) / remaining;

			if (remaining <= step) {
				this.x = target.x;
				this.y = target.y;
				this._path.shift();
				step -= remaining;
			}
			else {
				this.x += (target.x - this.x) / remaining * step;
				this.y += (target.y - this.y) / remaining * step;
				step = 0;
			}
		}

		//seen from the side the feet stay where they step, also on the way into the depth of the room, but never slower than at half the pace
		this._walkTime += dt * Math.max(0.5, across);
		if (!this._path.length && this._arrived)
			this._settle(true);
	}

	bounds() {
		const width = (this.costume?.width ?? 16) * this.scale,
			height = (this.costume?.height ?? 48) * this.scale;

		return { x: this.x - width / 2, y: this.y - height, width, height };
	}

	contains(x, y) {
		const area = this.bounds();
		if (this.atWork && !this.attending && (this.dir === 'E' || this.dir === 'W')) {
			const reach = workReach * this.scale;
			area.width += reach;
			area.x -= this.dir === 'W' ? reach : 0;
		}
		return rectContains(area, x, y);
	}

	draw(context) {
		if (!this.costume || !this.visible)
			return;

		const action = this.walking ? 'walk' : this.talking ? 'talk' : 'idle',
			working = action === 'idle' && this.atWork && !this.attending,
			pose = this.pose ?? (working ? this.work : null),
			posed = pose ? `${pose}-${action}` : action,
			animation = this.sitting ? `sit-${posed}` : posed,
			frame = this.costume.frame(animation, this.dir, this.walking ? this._walkTime : this._time, this.scale, context.getTransform?.().a),
			width = Math.round(frame.width * this.scale),
			height = Math.round(frame.height * this.scale),
			anchorX = (frame.flip ? frame.width - frame.anchorX : frame.anchorX) * this.scale,
			left = Math.round(this.x - anchorX),
			top = Math.round(this.y - frame.anchorY * this.scale);

		context.save();
		if (frame.flip) {
			context.translate(left + width, top);
			context.scale(-1, 1);
			context.drawImage(frame.source, frame.sx, frame.sy, frame.sw, frame.sh, 0, 0, width, height);
		}
		else
			context.drawImage(frame.source, frame.sx, frame.sy, frame.sw, frame.sh, left, top, width, height);

		context.restore();
	}

	get _inWorkRoom() {
		return this.room === (this.definition.workRoom ?? this.definition.room ?? null);
	}

	get _workDir() {
		return (this.work ? this.definition.workDir : null) ?? this.definition.dir ?? 'S';
	}

	_settle(arrived) {
		const resolve = this._arrived;
		this._arrived = null;
		resolve?.(arrived);
	}
}
