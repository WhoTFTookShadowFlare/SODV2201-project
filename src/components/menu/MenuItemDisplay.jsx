import { MenuItem } from "../../../DB";


export default function MenuItemDisplay({ item, showIngredients, onAddedToCart }) {
	if(!MenuItem.isMenuItem(item)) throw new TypeError("MenuItemDisplay needs item to be an instance of MenuItem")
	if(!(typeof(showIngredients) === "undefined" || typeof(showIngredients) === "boolean"))
		throw new TypeError("showIngredients should be either undefined or boolean")
	const ingredientsVisible = showIngredients || false
	if(typeof(onAddedToCart) !== "function") throw new TypeError("onAddedToCard should be a function")

	return <li>
		<button onClick={() => onAddedToCart() }>Add to Cart</button>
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