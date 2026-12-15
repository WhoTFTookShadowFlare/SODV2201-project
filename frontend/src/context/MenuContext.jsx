import { createContext, useContext, useState } from "react";
import API_URL from "../API_URL";

export class MenuItem {
	#name = ""
	#price = 0.0
	#id = -1

	constructor(id, name, price) {
		if (typeof (id) !== "number" || !Number.isInteger(id)) throw new TypeError("id must be an integer");
		if (typeof (name) !== "string") throw new TypeError("name must be a string");
		if (typeof (price) !== "number") throw new TypeError("price must be a number");

		this.#id = id;
		this.#name = name
		this.#price = price;
	}

	get id() { return this.#id }
	get name() { return this.#name }
	get price() { return this.#price }

	get ingredients() {
		return fetch(
			`${API_URL}/menu/ingredients?ItemID=${this.#id}`,
			{
				method: "GET"
			}
		).then(res => {
			return res.json();
		}).then(raw => {
			return raw.ingredients.map(entry => entry.Name);
		});
	}

	get tags() {
		return fetch(
			`${API_URL}/menu/tags?ItemID=${this.#id}`,
			{
				method: "GET"
			}
		).then(res => {
			return res.json();
		}).then(raw => {
			return raw.tags.map(entry => entry.Name);
		});
	}

	set name(value) {
		if (typeof (value) !== "string") throw new TypeError("MenuItem.name must be a string")
		this.#name = value
	}

	set price(value) {
		if (typeof (value) !== "number") throw new TypeError("MenuItem.price must be a number")
		this.#price = Math.round(value * 100) / 100
	}

	static isMenuItem(obj) {
		return obj instanceof MenuItem
	}
}

const CONTEXT = createContext(null);

export default function MenuContext({ children }) {
	const [menu, _setMenu] = useState([]);

	const setMenu = (items) => {
		if (!Array.isArray(items) || !items.every(item => MenuItem.isMenuItem(item)))
			throw new TypeError("items must be an Array[MenuItem]");

		_setMenu(items);
	}

	const fetchMenu = async () => {
		return await fetch(
			`${API_URL}/menu`,
			{
				method: "GET"
			}
		).then(res => {
			return res.json()
		}).then(data => {
			const values = data.map(value => {
				return new MenuItem(value.ID, value.Name, Number.parseFloat(value.Price));
			});
			setMenu(values);
			return values
		});
	}

	const getMenu = () => {
		return menu.filter((entry) => entry !== null)
	}

	const getFilteredMenu = (query, minPrice, maxPrice) => {
		if (typeof (query) !== "string") throw new TypeError("query must be a string")
		if (typeof (minPrice) !== "number") throw new TypeError("minPrice must be a number")
		if (typeof (maxPrice) !== "number") throw new TypeError("maxPrice must be a number")

		const queryEntries = query.toLowerCase().split(' ')
		return getMenu().filter(item => {
			if (!isNaN(minPrice) && item.price < minPrice) return false
			if (!isNaN(maxPrice) && item.price > maxPrice) return false
			return true
		}).filter((item) => {
			const remaining = queryEntries.slice()
			for (let idx = 0; idx < queryEntries.length; idx++) {
				const entry = queryEntries[idx]
				const inverted = entry.startsWith('-')

				if (inverted) {
					if (item.tags.includes(entry.substring(1))) continue
					if (item.ingredients.includes(entry.substring(1))) continue
					const entryIdx = remaining.indexOf(entry)
					if (entryIdx > -1) remaining.splice(entryIdx, 1)
					continue
				}

				if (item.tags.includes(entry)) {
					const entryIdx = remaining.indexOf(entry)
					if (entryIdx > -1) remaining.splice(entryIdx, 1)
				}

				if (item.ingredients.includes(entry)) {
					const entryIdx = remaining.indexOf(entry)
					if (entryIdx > -1) remaining.splice(entryIdx, 1)
				}

				if (item.name.toLowerCase().includes(entry)) {
					const entryIdx = remaining.indexOf(entry)
					if (entryIdx > -1) remaining.splice(entryIdx, 1)
				}
			}
			return remaining.length === 0
		}).sort()
	}

	return <CONTEXT.Provider value={{ fetchMenu, getMenu, getFilteredMenu }}>
		{children}
	</CONTEXT.Provider>
}

export function useMenu() {
	return useContext(CONTEXT);
}
