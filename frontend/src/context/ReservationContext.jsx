import { createContext, useContext } from "react";

const CONTEXT = createContext(null);

export class DBReservation {
	#id = -1
	#name = ""
	#numMembers = 1
	#datetime = null
	#event = ""

	constructor(id, name, numMembers, datetime, event) {
		if(typeof(id) !== "number" || !Number.isInteger(id)) throw new TypeError("id must be a integer");
		if(typeof(name) !== "string") throw new TypeError("name must be a string");
		if(typeof(numMembers) !== "number" && !Number.isInteger(numMembers));
			throw new TypeError("numMembers must be an int");
		if(!(datetime instanceof Date)) throw new TypeError("datetime must be a Date");
		if(typeof(event) !== "string") throw new TypeError("event must be a string");

		this.#id = id;
		this.#name = name
		this.#numMembers = numMembers
		this.#datetime = datetime
		this.#event = event;
	}

	get id() { return this.#id; }
	get name() { return this.#name; }
	get numMembers() { return this.#numMembers; }
	get datetime() { return this.#datetime; }
	get event() { return this.#event; }

	static isReservation(obj) {
		return obj instanceof DBReservation
	}
}

export default function ReservationContext({children}) {

	return <CONTEXT.Provider value={{}}>
		{children}
	</CONTEXT.Provider>
}

export function useReservation() {
	return useContext(CONTEXT);
}
