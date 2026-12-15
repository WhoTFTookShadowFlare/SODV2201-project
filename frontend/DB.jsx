import API_URL from "./src/API_URL"
import { MenuItem } from "./src/context/MenuContext"

export function addMenuItem(item) {
	if(!(item instanceof MenuItem)) throw new TypeError("item must be a MenuItem")

	item.id = MENU_DB.length
	MENU_DB[MENU_DB.length] = item
}

export function editItemName(item, newName) {
	if(!MenuItem.isMenuItem(item)) throw new TypeError("item must be a MenuItem");
	if(typeof(newName) !== "string") throw new TypeError("newName must be a string");

	item.name = newName;
}

export function editItemPrice(item, newPrice) {
	if(!MenuItem.isMenuItem(item)) throw new TypeError("item must be a MenuItem");
	if(typeof(newPrice) !== "number") throw new TypeError("newPrice must be a number");

	item.price = newPrice;
}

export function editItemIngredients(item, changes, resultCB) {
	if(!MenuItem.isMenuItem(item)) throw new TypeError("item must be a MenuItem");
	if(!Array.isArray(changes) || !changes.every(entry => typeof(entry) === "string")) throw new TypeError("changes must be an Array[string]");

	const netCall = fetch(
		`${API_URL}/menu/ingredients`,
		{
			method: "PATCH",
			body: JSON.stringify({
				itemID: item.id,
				ingredients: changes
			})
		}
	).then(res => {
		return res.json();
	});

	if(typeof(resultCB) === "function") netCall.then(resultCB);

	// This will be linked to the API end point
	// const TO_ADD = [];
	// const TO_REMOVE = [];
	// changes.forEach(entry => {
	// 	if(entry.startsWith('-')) TO_REMOVE[TO_REMOVE.length] = entry.substring(1);
	// 	else TO_ADD[TO_ADD.length] = entry;
	// });

	// TO_ADD.forEach(ingredient => {
	// 	if(!item.ingredients.includes(ingredient)) {
	// 		const NEW_INGREDIENTS = item.ingredients;
	// 		NEW_INGREDIENTS[NEW_INGREDIENTS.length] = ingredient;
	// 		item.ingredients = NEW_INGREDIENTS;
	// 	}
	// });

	// TO_REMOVE.forEach(ingredient => {
	// 	const idx = item.ingredients.indexOf(ingredient);
	// 	if(idx === -1) return;
	// 	item.ingredients = [ ...item.ingredients.slice(0, idx), ...item.ingredients.slice(idx + 1) ]
	// 	console.log(item.ingredients);
	// });
}

export function editItemTags(item, changes) {
	if(!MenuItem.isMenuItem(item)) throw new TypeError("item must be a MenuItem");
	if(!Array.isArray(changes) || !changes.every(entry => typeof(entry) === "string")) throw new TypeError("changes must be an Array[string]");

}

export function removeMenuItem(idx) {
	MENU_DB[idx] = null
}

export class DBReservation {
	#name = ""
	#numMembers = 1
	#datetime = null
	#id = -1

	constructor(name, numMembers, datetime) {
		if(typeof(name) !== "string") throw new TypeError("name must be a string")
		if(typeof(numMembers) !== "number" && !Number.isInteger(numMembers))
			throw new TypeError("numMembers must be an int")
		if(!(datetime instanceof Date)) throw new TypeError("datetime must be a Date")

		this.#name = name
		this.#numMembers = numMembers
		this.#datetime = datetime
	}

	get name() { return this.#name }
	get numMembers() { return this.#numMembers }
	get datetime() { return this.#datetime }
	get id() { return this.#id }

	set id(value) {

	}

	static isReservation(obj) {
		return obj instanceof DBReservation
	}
}

const RESERVATION_DB = []

export function postReservation(reservation) {
	if(!DBReservation.isReservation(reservation)) throw new TypeError("reservation must be a Reservation")
	if(reservation.datetime < new Date()) throw new Error("Reservation date cannot be before now")
	
	alert("Reservation made successfully")
	reservation.id = RESERVATION_DB.length
	RESERVATION_DB[RESERVATION_DB.length] = reservation
}

export function getReservations() {
	return RESERVATION_DB.filter(value => value !== null)
}

export function getFutureReservations() {
	const currentDate = new Date()
	currentDate.setHours(0, 0, 0, 0)
	return getReservations().filter((reserve) => {
		return reserve.datetime > currentDate
	})
}

export function getReservationsByDate(date) {
	if(!(date instanceof Date)) throw new TypeError("date must be a Date")
	
	return getReservations().filter((reserve) => {
		return reserve.datetime.getYear() == date.getYear() &&
			reserve.datetime.getMonth() == date.getMonth() &&
			reserve.datetime.getDate() == date.getDate()
	})
}

export function removeReservation(id) {
	RESERVATION_DB[idx] = null
}
