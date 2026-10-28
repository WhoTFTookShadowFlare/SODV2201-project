import { useState } from "react"
import { MENU_DB } from "../../DB"
import MenuItemDisplay from "../components/menu/MenuItemDisplay"
import MenuSearch from "../components/menu/MenuSearch";

export default function Menu() {
	const [ showingIngredients, setIngredientsVisible ] = useState(false)
	const [ displayedMenuItems, setDisplayedMenuItems ] = useState(MENU_DB)

	const filterItems = (query) => {
		if(typeof(query) !== "string") throw new TypeError("query must be a string")

		const queryEntries = query.toLowerCase().split(' ')
		console.log(queryEntries)
		setDisplayedMenuItems(MENU_DB.filter((item) => {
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
		}))
	}

	return <>
		MENU
		<input type="checkbox" value={showingIngredients} onChange={() => setIngredientsVisible(!showingIngredients)} />
		<label>Show Ingredients</label>

		<MenuSearch onQueryChange={filterItems} />

		<ul>
			{
				displayedMenuItems.map((item, idx) => {
					return <MenuItemDisplay key={idx} item={item} showIngredients={showingIngredients} />
				})
			}
		</ul>
	</>
}