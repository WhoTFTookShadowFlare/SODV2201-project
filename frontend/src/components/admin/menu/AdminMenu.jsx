import { useEffect, useState } from "react";
import MenuSearch from "../../menu/MenuSearch";
import AdminMenuItem from "./AdminMenuItem";
import { useMenu } from "../../../context/MenuContext";

export default function AdminMneu() {
	const { getMenu, getFilteredMenu, fetchMenu } = useMenu();
	const [ displayedMenuItems, setDisplayedMenuItems ] = useState([]);

	useEffect(() => {
		const func = async () => {
			setDisplayedMenuItems(await fetchMenu());
		};
		func();
	})

	return <>
		<MenuSearch onQueryChange={(query, minPrice, maxPrice) => {
			setDisplayedMenuItems(getFilteredMenu(query, minPrice, maxPrice))
		}} />

		<ul>
			{displayedMenuItems.map((entry, idx) => {
				return <></>
				// return <AdminMenuItem key={idx} item={entry}></AdminMenuItem>
			})}
		</ul>
	</>
}