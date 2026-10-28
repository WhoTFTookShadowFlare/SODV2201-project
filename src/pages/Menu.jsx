import { useState } from "react"
import { MENU_DB } from "../../DB"
import MenuItemDisplay from "../components/menu/MenuItemDisplay"

export default function Menu() {
	const [ showingIngredients, setIngredientsVisible ] = useState(false);

	return <>
		MENU
		<input type="checkbox" value={showingIngredients} onChange={() => setIngredientsVisible(!showingIngredients)} />
		<label>Show Ingredients</label>

		<ul>
			{
				MENU_DB.map((item, idx) => {
					return <MenuItemDisplay key={idx} item={item} showIngredients={showingIngredients} />
				})
			}
		</ul>
	</>
}