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

	return <CONTEXT.Provider value={{ editItemIngredients, editItemTags }}>
		{children}
	</CONTEXT.Provider>
}

export function useAdminMenu() {
	return useContext(CONTEXT);
}
