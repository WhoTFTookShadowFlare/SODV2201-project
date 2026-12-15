import { MenuItem } from "../../context/MenuContext"

export default function MenuItemDisplay({ item, children }) {
	if(!MenuItem.isMenuItem(item)) throw new TypeError("MenuItemDisplay needs item to be an instance of MenuItem")
	if(!(typeof(showIngredients) === "undefined" || typeof(showIngredients) === "boolean"))
		throw new TypeError("showIngredients should be either undefined or boolean")

	return <li>
		{children}
		{item.name} ${item.price}
	</li>
}