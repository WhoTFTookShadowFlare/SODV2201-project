import { createRef, useReducer } from "react";
import { editItemName, editItemPrice, editItemIngredients, editItemTags } from "../../../../DB";
import { MenuItem } from "../../../context/MenuContext";

export default function AdminMenuItem({ children, item }) {
	if (!MenuItem.isMenuItem(item)) throw new TypeError("MenuItemDisplay needs item to be an instance of MenuItem");

	const [_, update] = useReducer(x => x + 1, 0);

	const refInIngredient = createRef();
	const refInTag = createRef();

	return <li>
		{children} {item.name} 
	</li>
}