export class MenuItem {
	#name = ""
	#price = 0.0
	#ingredients = []
	#tags = []
	#id = -1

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
	get id() { return this.#id }

	set name(value) {
		if(typeof(value) !== "string") throw new TypeError("MenuItem.name must be a string")
		this.#name = value
	}

	set price(value) {
		if(typeof(value) !== "number") throw new TypeError("MenuItem.price must be a number")
		this.#price = value
	}

	set ingredients(value) {
		if(!(Array.isArray(value) && value.every((entry) => typeof(entry) === 'string'))) 
			throw new TypeError("MenuItem.ingredients must be an Array[string]")
		this.#ingredients = value.map(entry => entry.toLowerCase())
	}

	set tags(value) {
		if(!(Array.isArray(value) && value.every((entry) => typeof(entry) === 'string'))) 
			throw new TypeError("MenuItem.tags must be an Array[string]")
		this.#tags = value.map(entry => entry.toLowerCase())
	}

	set id(value) {
		if(typeof(value) !== "number") throw new TypeError("MenuItem.id must be a number")
		if(this.#id !== -1) throw new Error("ID of a MenuItem is already set")
		this.#id = value
	}

	static isMenuItem(obj) {
		return obj instanceof MenuItem
	}
}

const MENU_DB = []

function populateMenuItemDB() {
	addMenuItem(new MenuItem("Garlic Bread", 1.99, [ "Garlic", "Butter", "Bread" ], [ "simple", "chewey", "crunchy", "starter" ]))
	addMenuItem(new MenuItem("Cheesy Garlic Bread", 2.99, [ "Garlic", "Butter", "Cheddar", "Bread" ], [ "chewey", "crunchy", "starter" ]))

	addMenuItem(new MenuItem("Water", 0, [ "Water" ], [ "drink", "simple" ]))
	addMenuItem(new MenuItem("Orange Juice", 1.99, [ "Water", "Orange" ], [ "drink", "simple" ]))
	addMenuItem(new MenuItem("Milk", 0.99, [ "Milk" ], [ "drink", "simple" ]))

	addMenuItem(new MenuItem("Chocolate Cake", 5.99, [ "flour", "sugar", "egg", "chocolate", "milk" ], [ "dessert", "sweet" ]))
}
populateMenuItemDB()

export function addMenuItem(item) {
	if(!(item instanceof MenuItem)) throw new TypeError("item must be a MenuItem")

	item.id = MENU_DB.length
	MENU_DB[MENU_DB.length] = item
}

export function editMenuItem(item, changes) {
	if(!MenuItem.isMenuItem(item)) throw new TypeError("item must be a MenuItem")
	
	item.name = changes["name"] || item.name
	item.price = changes["price"] || item.price
	item.ingredients = changes["ingredients"] || item.ingredients
	item.tags = changes["tags"] || item.tags
}

export function removeMenuItem(idx) {
	MENU_DB[idx] = null
}

export function getMenu() {
	return MENU_DB.filter((entry) => entry !== null)
}

export function getFilteredMenu(query, minPrice, maxPrice) {
	if(typeof(query) !== "string") throw new TypeError("query must be a string")
	if(typeof(minPrice) !== "number") throw new TypeError("minPrice must be a number")
	if(typeof(maxPrice) !== "number") throw new TypeError("maxPrice must be a number")

	const queryEntries = query.toLowerCase().split(' ')
	return getMenu().filter(item => {
		if(!isNaN(minPrice) && item.price < minPrice) return false
		if(!isNaN(maxPrice) && item.price > maxPrice) return false
		return true
	}).filter((item) => {
		const remaining = queryEntries.slice()
		for(let idx = 0; idx < queryEntries.length; idx++) {
			const entry = queryEntries[idx]
			const inverted = entry.startsWith('-')

			if(inverted) {
				if(item.tags.includes(entry.substring(1))) continue
				if(item.ingredients.includes(entry.substring(1))) continue
				const entryIdx = remaining.indexOf(entry)
				if(entryIdx > -1) remaining.splice(entryIdx, 1)
				continue
			}

			if(item.tags.includes(entry)) {
				const entryIdx = remaining.indexOf(entry)
				if(entryIdx > -1) remaining.splice(entryIdx, 1)
			}

			if(item.ingredients.includes(entry)) {
				const entryIdx = remaining.indexOf(entry)
				if(entryIdx > -1) remaining.splice(entryIdx, 1)
			}

			if(item.name.toLowerCase().includes(entry)) {
				const entryIdx = remaining.indexOf(entry)
				if(entryIdx > -1) remaining.splice(entryIdx, 1)
			}
		}
		return remaining.length === 0
	}).sort()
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
