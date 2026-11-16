export class MenuItem {
	#name = ""
	#price = 0.0
	#ingredients = []
	#tags = []

	constructor(name, price, ingredients, tags) {
		if(typeof(name) !== "string") throw new TypeError("name must be a string")
		if(typeof(price) !== "number") throw new TypeError("price must be a number")
		if(
			!Array.isArray(ingredients) ||
			!ingredients.every((ingredient) => { return typeof(ingredient) === "string"})
		) throw new TypeError("ingredients must be an Array[string]")
		if(
			!Array.isArray(tags) ||
			!tags.every((tag) => { return typeof(tag) === "string"})
		) throw new TypeError("tags must be an Array[string]")

		this.#name = name
		this.#price = price
		this.#ingredients = ingredients.map((entry) => entry.toLowerCase().trim())
		this.#tags = tags.map((entry) => entry.toLowerCase().trim())
	}

	get name() { return this.#name }
	get price() { return this.#price }
	get ingredients() { return this.#ingredients.slice() }
	get tags() { return this.#tags.slice() }

	static isMenuItem(obj) {
		return obj instanceof MenuItem
	}
}

const MENU_DB = [
	new MenuItem("Garlic Bread", 1.99, [ "Garlic", "Butter", "Bread" ], [ "simple", "chewey", "crunchy", "starter" ]),
	new MenuItem("Cheesy Garlic Bread", 2.99, [ "Garlic", "Butter", "Cheddar", "Bread" ], [ "chewey", "crunchy", "starter" ]),

	new MenuItem("Water", 0, [ "Water" ], [ "drink", "simple" ]),
	new MenuItem("Orange Juice", 1.99, [ "Water", "Orange" ], [ "drink", "simple" ]),
	new MenuItem("Milk", 0.99, [ "Milk" ], [ "drink", "simple" ]),

	new MenuItem("Chocolate Cake", 5.99, [ "flour", "sugar", "egg", "chocolate", "milk" ], [ "dessert", "sweet" ])
]

export function addMenuItem(item) {
	if(!(item instanceof MenuItem)) throw new TypeError("item must be a MenuItem")
	MENU_DB[MENU_DB.length] = item
}

export function removeMenuItem(idx) {
	MENU_DB.splice(idx, 1)
}

export function getMenu() {
	return MENU_DB.slice()
}

export class DBReservation {
	#name = ""
	#numMembers = 1
	#datetime = null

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
}

export function postReservation(reservation) {
	if(!(reservation instanceof DBReservation)) throw new TypeError("reservation must be a Reservation")
	if(reservation.datetime < new Date()) throw new Error("Reservation date cannot be before now")
	
	alert("Reservation made successfully")
	console.log(reservation)
}
