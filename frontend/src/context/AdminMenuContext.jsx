import { useContext } from "react";
import { createContext } from "react";
import API_URL from "../API_URL";

const CONTEXT = createContext(null);

export default function AdminMenuContext({ children }) {
	const editItemIngredients = async (item, changes, completeCB) => {
		fetch(
			`${API_URL}/menu/ingredients`,
			{
				method: "PATCH",
				body: JSON.stringify({
					itemID: item.ID,
					ingredients: changes
				})
			}
		).then(res => {
			return
		}).then(completeCB);
	};

	return <CONTEXT.Provider value={{ editItemIngredients }}>
		{children}
	</CONTEXT.Provider>
}

export function useAdminMenu() {
	return useContext(CONTEXT);
}
