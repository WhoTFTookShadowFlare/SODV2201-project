import { MenuItem } from "../../../DB";


export default function MenuItemDisplay({ item, showIngredients, children }) {
	if(!MenuItem.isMenuItem(item)) throw new TypeError("MenuItemDisplay needs item to be an instance of MenuItem")
	if(!(typeof(showIngredients) === "undefined" || typeof(showIngredients) === "boolean"))
		throw new TypeError("showIngredients should be either undefined or boolean")
	const ingredientsVisible = showIngredients || false

	return <li>
		{children}
		{item.name} ${item.price}
		{ingredientsVisible && <div>
			<ul>
				{
					item.ingredients.map((ingredient, idx) => {
						return <li key={idx}>{ingredient}</li>
					})
				}
			</ul>
		</div>}
	</li>
}