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

	const getFilteredMenu = async (query, minPrice, maxPrice) => {
		if (typeof (query) !== "string") throw new TypeError("query must be a string");
		if (typeof (minPrice) !== "number") throw new TypeError("minPrice must be a number");
		if (typeof (maxPrice) !== "number") throw new TypeError("maxPrice must be a number");

		const queryEntries = query.toLowerCase().split(' ')
		let queryString = `minPrice=${minPrice}&maxPrice=${maxPrice}`;
		for(let idx in queryEntries) {
			queryString += `&query=${queryEntries[idx]}`
		}
		console.log(`${API_URL}/menu?${queryString}`);
		return await fetch(
			`${API_URL}/menu?${queryString}`,
			{
				method: "GET"
			}
		).then(res => {
			return res.json();
		}).then(raw => {
			return raw.map(value => {
				return new MenuItem(value.ID, value.Name, Number.parseFloat(value.Price))
			})
		});
	}

	return <CONTEXT.Provider value={{ fetchMenu, getMenu, getFilteredMenu }}>
		{children}
	</CONTEXT.Provider>
}

export function useMenu() {
	return useContext(CONTEXT);
}
