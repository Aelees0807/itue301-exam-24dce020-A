import { EventEmitter } from "node:events";

class ParcelEmitter extends EventEmitter {}

const parcelEvents = new ParcelEmitter();

export default parcelEvents;
