import { useContext } from "react";
import { createContext } from "react";
import API_URL from "../API_URL";
import { useAccount } from "./AccountContext";
import { MenuItem } from "./MenuContext";

const CONTEXT = createContext(null);

export default function AdminMenuContext({ children }) {
	const { accountToken } = useAccount();

	const editItemIngredients = async (item, changes, completeCB) => {
		if(!MenuItem.isMenuItem(item)) throw new TypeError("item must be a MenuItem");
		if(typeof(completeCB) !== "function") throw new TypeError("completeCB must be a function");
		
		fetch(
			`${API_URL}/menu/ingredients`,
			{
				method: "PATCH",
				headers: {
					"Content-Type": "application/json"
				},
				body: JSON.stringify({
					token: accountToken,
					itemID: item.id,
					ingredients: changes
				})
			}
		).then(res => {
			return
		}).then(completeCB);
	};

	const editItemTags = async (item, changes, completeCB) => {
		if(!MenuItem.isMenuItem(item)) throw new TypeError("item must be a MenuItem");
		if(typeof(completeCB) !== "function") throw new TypeError("completeCB must be a function");

		fetch(
			`${API_URL}/menu/tags`,
			{
				method: "PATCH",
				headers: {
					"Content-Type": "application/json"
				},
				body: JSON.stringify({
					token: accountToken,
					itemID: item.id,
					tags: changes
				})
			}
		).then(res => {
			return
		}).then(completeCB);
	}

	const deleteItem = async(item, completeCB) => {
		if(!MenuItem.isMenuItem(item)) throw new TypeError("item must be a MenuItem");
		if(typeof(completeCB) !== "function") throw new TypeError("completeCB must be a function");

		fetch(
			`${API_URL}/menu`,
			{
				method: "DELETE",
				headers: {
					"Content-Type": "application/json"
				},
				body: JSON.stringify({
					token: accountToken,
					itemID: item.id
				})
			}
		).then(res => {
			return
		}).then(completeCB);
	}

	const addItem = async (name, price, completeCB) => {
		if(typeof(name) !== "string") throw new TypeError("name must be a string");
		if(typeof(price) !== "number") throw new TypeError("price must be a number");
		if(typeof(completeCB) !== "function") throw new TypeError("completeCB must be a function");

		fetch(
			`${API_URL}/menu`,
			{
				method: "POST",
				headers: {
					"Content-Type": "application/json"
				},
				body: JSON.stringify({
					token: accountToken,
					name,
					price
				})
			}
		).then(res => {
			return
		}).then(completeCB);
	}

	const changeItemName = async(item, name, completeCB) => {
		if(!MenuItem.isMenuItem(item)) throw new TypeError("item must be a MenuItem");
		if(typeof(name) !== "string") throw new TypeError("name must be a string");
		if(typeof(completeCB) !== "function") throw new TypeError("completeCB must be a function");

		fetch(
			`${API_URL}/menu`,
			{
				method: "PATCH",
				headers: {
					"Content-Type": "application/json"
				},
				body: JSON.stringify({
					token: accountToken,
					itemID: item.id,
					newName: name
				})
			}
		).then(res => {
			return
		}).then(completeCB);
	};

	const changeItemPrice = async(item, price, completeCB) => {
		if(!MenuItem.isMenuItem(item)) throw new TypeError("item must be a MenuItem");
		if(typeof(price) !== "number") throw new TypeError("price must be a number");
		if(typeof(completeCB) !== "function") throw new TypeError("completeCB must be a function");
		
		fetch(
			`${API_URL}/menu`,
			{
				method: "PATCH",
				headers: {
					"Content-Type": "application/json"
				},
				body: JSON.stringify({
					token: accountToken,
					itemID: item.id,
					newPrice: price
				})
			}
		).then(res => {
			return
		}).then(completeCB);
	}

	return <CONTEXT.Provider value={{ editItemIngredients, editItemTags, deleteItem, addItem, changeItemName, changeItemPrice }}>
		{children}
	</CONTEXT.Provider>
}

export function useAdminMenu() {
	return useContext(CONTEXT);
}
