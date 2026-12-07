export class MenuItem {
	#name = ""
	#price = 0.0
	#ingredients = []

	constructor(name, price, ingredients) {
		if(typeof(name) !== "string") throw new TypeError("name must be a string")
		if(typeof(price) !== "number") throw new TypeError("price must be a number")
		if(
			!Array.isArray(ingredients) ||
			!ingredients.every((ingredient) => { return typeof(ingredient) === "string"})
		) throw new TypeError("ingredients must be an Array[string]")

		this.#name = name
		this.#price = price
		this.#ingredients = ingredients
	}

	get name() { return this.#name }
	get price() { return this.#price }
	get ingredients() { return this.#ingredients.slice() }

	static isMenuItem(obj) {
		return obj instanceof MenuItem
	}
}

export const MENU_DB = [
	new MenuItem("Garlic Bread", 1.99, [ "Garlic", "Butter", "Bread" ])
]