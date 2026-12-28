import { logicalHeight, logicalWidth } from './config.js';
import { pointInPolygon, rectContains, toPoints } from './geometry.js';
import { WalkArea } from './pathfinding.js';

const sideDepth = 20, //how far from the side of the room an exit at that side reaches
	bottomDepth = 12, //and from its bottom, where the floor to walk on is
	usualDepth = 3.5; //the depth of a room whose scaling gives none, that of a camera at the height of a man's eyes or a little above

//a loaded room: its definition plus the pictures and walk area built from it.
//rooms hold no game state; everything that changes lives in the game state (flags, inventory, actors).
export class Room {
	constructor(id, definition) {
		this.id = id;
		this.definition = definition;
		this.name = definition.name ?? id;
		this.isMap = !!definition.map; //a map has no player: its objects are destinations that act at once
		this.width = definition.width ?? logicalWidth;
		this.height = definition.height ?? logicalHeight;
		this.walkArea = WalkArea.fromDefinition(definition.walkArea, this.width, this.height);
		this.background = null;
		this.objects = (definition.objects ?? []).map(object => new RoomObject(object, id));
	}

	static async load(id, definition, assets) {
		const room = new Room(id, definition);
		room.background = await assets.picture(definition.background, room.width, room.height);
		await Promise.all(room.objects.map(async object => {
			object.picture = await assets.picture(object.definition.picture, object.width, object.height);
			if (object.picture && object.definition.done)
				object.donePicture = assets.greyed(object.picture);
		}));
		return room;
	}

	//scale of actors standing at y, interpolated between the top and bottom of the scaling definition
	scaleAt(y) {
		const scaling = this.definition.scaling;
		if (!scaling)
			return 1;

		const t = Math.min(1, Math.max(0, (y - scaling.top) / (scaling.bottom - scaling.top)));
		return scaling.topScale + (scaling.bottomScale - scaling.topScale) * t;
	}

	//how many pixels across the floor one pixel up or down the screen is for actors at y: the floor is seen from a low camera, so a few
	//pixels are several steps into the depth of the room, and the more of them the farther away they are. The depth of the scaling is
	//how many it is where actors have scale 1
	depthAt(y) {
		return (this.definition.scaling?.depth ?? usualDepth) / this.scaleAt(y);
	}

	entry(name) {
		const entries = this.definition.entries ?? {};
		return entries[name] ?? Object.values(entries)[0] ?? { x: this.width / 2, y: this.height - 10, dir: 'S' };
	}

	//topmost visible interactive object at the room coordinates; where there is none, the exit that takes up that side of the room
	objectAt(x, y, api) {
		for (let i = this.objects.length - 1; i >= 0; i--) {
			const object = this.objects[i];
			if (object.interactive && object.isVisible(api) && object.contains(x, y))
				return object;
		}
		return this.objects.find(object => object.interactive && object.isVisible(api) && this._isAtSide(object.definition.side, x, y)) ?? null;
	}

	_isAtSide(side, x, y) {
		return side === 'left' && x < sideDepth || side === 'right' && x >= this.width - sideDepth ||
			side === 'bottom' && y >= this.height - bottomDepth;
	}
}

export class RoomObject {
	constructor(definition, roomId) {
		this.definition = definition;
		this.id = definition.id;
		this.key = `${roomId}.${definition.id}`; //identifies the object in the game state
		this.name = definition.name ?? null;
		this.x = definition.x ?? 0;
		this.y = definition.y ?? 0;
		this.width = definition.width ?? 0;
		this.height = definition.height ?? 0;
		this.polygon = definition.polygon ? toPoints(definition.polygon) : null;
		this.baseline = definition.baseline ?? -1;
		this.picture = null;
		this.donePicture = null; //shown instead once the player is done with the object
	}

	get interactive() {
		return !!this.name;
	}

	get hasVisual() {
		return !!(this.picture || this.definition.draw);
	}

	//an object with an item disappears once it is picked up
	isVisible(api) {
		if (this.definition.item && api.state.taken[this.key])
			return false;

		return !this.definition.visible || this.definition.visible(api);
	}

	//whether nothing more is to be done with the object; it still works as before
	isDone(api) {
		return !!this.definition.done?.(api);
	}

	//something that moves nearer and farther gives its baseline as a function
	baselineNow(api) {
		return typeof this.baseline === 'function' ? this.baseline(api) : this.baseline;
	}

	contains(x, y) {
		if (this.polygon)
			return pointInPolygon({ x, y }, this.polygon);

		return rectContains(this, x, y);
	}

	draw(context, time, api) {
		const picture = this.donePicture && this.isDone(api) ? this.donePicture : this.picture;
		if (picture)
			context.drawImage(picture.source, this.x, this.y, picture.width, picture.height);

		this.definition.draw?.(context, time, api);
	}
}
