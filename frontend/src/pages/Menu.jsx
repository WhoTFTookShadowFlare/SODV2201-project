import { useContext, useState } from "react"
import { getFilteredMenu, getMenu } from "../../DB"
import MenuItemDisplay from "../components/menu/MenuItemDisplay"
import MenuSearch from "../components/menu/MenuSearch";
import { CartContext } from "../context/CartContext";
import CartContents from "../components/menu/CartContents";

export default function Menu() {
	const [ showingIngredients, setIngredientsVisible ] = useState(false)
	const [ displayedMenuItems, setDisplayedMenuItems ] = useState(getMenu())

	const { cart, setCart } = useContext(CartContext)

	return <>
		MENU
		<input type="checkbox" value={showingIngredients} onChange={() => setIngredientsVisible(!showingIngredients)} />
		<label>Show Ingredients</label>

		<MenuSearch onQueryChange={(query, minPrice, maxPrice) => {
			setDisplayedMenuItems(getFilteredMenu(query, minPrice, maxPrice))
		}} />
		<ul>
			{
				displayedMenuItems.map((item, idx) => {
					if(item === null) return <></>
					return <MenuItemDisplay key={idx} item={item} showIngredients={showingIngredients} >
						<button onClick={() => {
							setCart([...cart, item])
						}}>Add to Cart</button>
					</MenuItemDisplay>
				})
			}
		</ul>
		<CartContents showingIngredients={showingIngredients} />
	</>
}