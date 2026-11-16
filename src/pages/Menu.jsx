import { useContext, useState } from "react"
import { getMenu } from "../../DB"
import MenuItemDisplay from "../components/menu/MenuItemDisplay"
import MenuSearch from "../components/menu/MenuSearch";
import { CartContext } from "../context/CartContext";

export default function Menu() {
	const [ showingIngredients, setIngredientsVisible ] = useState(false)
	const [ displayedMenuItems, setDisplayedMenuItems ] = useState(getMenu())

	const { cart, setCart } = useContext(CartContext)

	const filterItems = (query, minPrice, maxPrice) => {
		if(typeof(query) !== "string") throw new TypeError("query must be a string")
		if(typeof(minPrice) !== "number") throw new TypeError("minPrice must be a number")
		if(typeof(maxPrice) !== "number") throw new TypeError("maxPrice must be a number")

		const queryEntries = query.toLowerCase().split(' ')
		setDisplayedMenuItems(getMenu().filter(item => {
			if(!isNaN(minPrice) && item.price < minPrice) return false
			if(!isNaN(maxPrice) && item.price > maxPrice) return false
			return true
		}).filter((item) => {
			const remaining = queryEntries.slice()
			for(let idx = 0; idx < queryEntries.length; idx++) {
				const entry = queryEntries[idx]
				const inverted = entry.startsWith('-')

				if(inverted) {
					if(item.tags.includes(entry.substring(1))) continue
					if(item.ingredients.includes(entry.substring(1))) continue
					const entryIdx = remaining.indexOf(entry)
					if(entryIdx > -1) remaining.splice(entryIdx, 1)
					continue
				}

				if(item.tags.includes(entry)) {
					const entryIdx = remaining.indexOf(entry)
					if(entryIdx > -1) remaining.splice(entryIdx, 1)
				}

				if(item.ingredients.includes(entry)) {
					const entryIdx = remaining.indexOf(entry)
					if(entryIdx > -1) remaining.splice(entryIdx, 1)
				}

				if(item.name.toLowerCase().includes(entry)) {
					const entryIdx = remaining.indexOf(entry)
					if(entryIdx > -1) remaining.splice(entryIdx, 1)
				}
			}
			return remaining.length === 0
		}).sort())
	}

	return <>
		MENU
		<input type="checkbox" value={showingIngredients} onChange={() => setIngredientsVisible(!showingIngredients)} />
		<label>Show Ingredients</label>

		<MenuSearch onQueryChange={filterItems} />

		<ul>
			{
				displayedMenuItems.map((item, idx) => {
					return <MenuItemDisplay key={idx} item={item} showIngredients={showingIngredients} onAddedToCart={() => {
						setCart([...cart, item])
					}} />
				})
			}
		</ul>
	</>
}