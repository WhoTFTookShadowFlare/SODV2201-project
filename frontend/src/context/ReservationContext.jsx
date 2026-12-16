import { createContext, useContext, useReducer } from "react";
import { useAccount } from "./AccountContext";
import API_URL from "../API_URL";

const CONTEXT = createContext(null);

export class DBReservation {
	#name = ""
	#numMembers = 1
	#datetime = null
	#event = ""

	constructor(name, numMembers, datetime, event) {
		if (typeof (name) !== "string") throw new TypeError("name must be a string");
		if (typeof (numMembers) !== "number" || !Number.isInteger(numMembers))
			throw new TypeError("numMembers must be an int");
		if (!(datetime instanceof Date)) throw new TypeError("datetime must be a Date");
		if (typeof (event) !== "string") throw new TypeError("event must be a string");

		this.#name = name
		this.#numMembers = numMembers
		this.#datetime = datetime
		this.#event = event;
	}

	get name() { return this.#name; }
	get numMembers() { return this.#numMembers; }
	get datetime() { return this.#datetime; }
	get event() { return this.#event; }

	static isReservation(obj) {
		return obj instanceof DBReservation
	}
}

export default function ReservationContext({ children }) {
	const { accountToken } = useAccount();

	const [onReservationsUpdated, updateReservations] = useReducer(x => x + 1, 0);

	const postReservation = async (numMembers, datetime, event, callbackCB) => {
		fetch(
			`${API_URL}/reservation`,
			{
				method: "POST",
				headers: {
					"Content-Type": "application/json"
				},
				body: JSON.stringify({
					token: accountToken,
					NumMembers: numMembers,
					DateTime: datetime,
					Event: event
				})
			}
		).then(res => {
			return res.json();
		}).then(callbackCB);
	};

	const getReservations = async () => {
		return await fetch(
			`${API_URL}/reservation`,
			{
				method: "QUERY",
				headers: {
					"Content-Type": "application/json"
				},
				body: JSON.stringify({
					token: accountToken
				})
			}
		).then(res => {
			return res.json();
		}).then(data => {
			return data.reservations.map(entry => {
				const dateParts = entry.DateTime.split("-");
				const jsDate = new Date(dateParts[0], dateParts[1] - 1, dateParts[2].substr(0, 2));
				return new DBReservation("", Number(entry.NumGuests), jsDate, entry.Event)
			});
		});
	};

	const cancelReservation = async (reservation, callbackCB) => {
		if (!DBReservation.isReservation(reservation)) throw new TypeError("reservation must be a DBReservation");
		if (typeof (callbackCB) !== "function") throw new TypeError("callbackCB must be a function");

		return await fetch(
			`${API_URL}/reservation`,
			{
				method: "DELETE",
				headers: {
					"Content-Type": "application/json"
				},
				body: JSON.stringify({
					token: accountToken,
					DateTime: reservation.datetime.toString()
				})
			}
		).then(res => {
			return res.json();
		}).then(callbackCB);
	};

	const editReservationGuestCount = async (reservation, numGuests, callbackCB) => {
		if (!DBReservation.isReservation(reservation)) throw new TypeError("reservation must be a DBReservation");
		if(typeof(numGuests) !== "number" || !Number.isInteger(numGuests)) throw new TypeError("numGuests must be a integer");
		if (typeof (callbackCB) !== "function") throw new TypeError("callbackCB must be a function");

		return await fetch(
			`${API_URL}/reservation`,
			{
				method: "PATCH",
				headers: {
					"Content-Type": "application/json"
				},
				body: JSON.stringify({
					token: accountToken,
					DateTime: reservation.datetime.toString(),
					NewNumGuests: numGuests
				})
			}
		).then(res => {
			return res.json();
		}).then(callbackCB);
	};

	const editReservationDate = async (reservation, date, callbackCB) => {
		if (!DBReservation.isReservation(reservation)) throw new TypeError("reservation must be a DBReservation");
		if(!(date instanceof Date)) throw new TypeError("date must be an instance of Date");
		if (typeof (callbackCB) !== "function") throw new TypeError("callbackCB must be a function");

		return await fetch(
			`${API_URL}/reservation`,
			{
				method: "PATCH",
				headers: {
					"Content-Type": "application/json"
				},
				body: JSON.stringify({
					token: accountToken,
					DateTime: reservation.datetime.toString(),
					NewDateTime: date
				})
			}
		).then(res => {
			return res.json();
		}).then(callbackCB);
	};

	const editReservationEvent = async (reservation, event, callbackCB) => {
		if (!DBReservation.isReservation(reservation)) throw new TypeError("reservation must be a DBReservation");
		if(typeof(event) !== "string") throw new TypeError("event must be a string");
		if (typeof (callbackCB) !== "function") throw new TypeError("callbackCB must be a function");

		return await fetch(
			`${API_URL}/reservation`,
			{
				method: "PATCH",
				headers: {
					"Content-Type": "application/json"
				},
				body: JSON.stringify({
					token: accountToken,
					DateTime: reservation.datetime.toString(),
					NewEvent: event
				})
			}
		).then(res => {
			return res.json();
		}).then(callbackCB);
	};

	return <CONTEXT.Provider value={{
		postReservation, getReservations, cancelReservation,
		editReservationGuestCount, editReservationDate, editReservationEvent,
		onReservationsUpdated, updateReservations
	}}>
		{children}
	</CONTEXT.Provider>
}

export function useReservation() {
	return useContext(CONTEXT);
}
