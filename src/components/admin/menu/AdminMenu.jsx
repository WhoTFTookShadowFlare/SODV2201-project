import { useState } from "react";
import MenuSearch from "../../menu/MenuSearch";
import { getFilteredMenu, getMenu, removeMenuItem } from "../../../../DB";
import AdminMenuItem from "./AdminMenuItem";
import AddMenuItem from "./AddMenuItem";

export default function AdminMenu() {
	const [ displayedMenuItems, setDisplayedMenuItems ] = useState(getMenu())
	const [ query, setQuery ] = useState("")
	const [ minPrice, setMinPrice ] = useState(NaN)
	const [ maxPrice, setMaxPrice ] = useState(NaN)

	const updateMenuList = () => {
		setDisplayedMenuItems(getFilteredMenu(query, minPrice, maxPrice))
	}

	return <>
		<MenuSearch onQueryChange={(query, minPrice, maxPrice) => {
			setQuery(query)
			setMinPrice(minPrice)
			setMaxPrice(maxPrice)

			updateMenuList()
		}} />
		<ul>
			{
				displayedMenuItems.map((item, idx) => {
					if(item === null) return;
					return <AdminMenuItem key={idx} item={item} onRemove={() => {
						removeMenuItem(idx)
						updateMenuList()
					}} onChange={() => {
						updateMenuList()
					}} />
				})
			}
		</ul>
		<AddMenuItem onItemAdded={updateMenuList}/>
	</>
}