import { useEffect, useState } from "react";
import MenuSearch from "../../menu/MenuSearch";
import AdminMenuItem from "./AdminMenuItem";
import { useMenu } from "../../../context/MenuContext";
import AdminMenuItemEditor from "./AdminMenuItemEditor";

export default function AdminMneu() {
	const { getFilteredMenu, getMenu } = useMenu();
	const [ displayedMenuItems, setDisplayedMenuItems ] = useState([]);

	const [ selectedItem, setSelectedItem ] = useState(null);

	useEffect(() => {
		const func = async () => {
			setDisplayedMenuItems(await getMenu());
		};
		func();
	}, []);

	return <>
		<MenuSearch onQueryChange={async (query, minPrice, maxPrice) => {
			setDisplayedMenuItems(await getFilteredMenu(query, minPrice, maxPrice));
		}} />

		<ul>
			{displayedMenuItems.map((entry, idx) => {
				return <AdminMenuItem key={idx} item={entry}>
					<button onClick={() => setSelectedItem(entry)}>Edit item</button>
				</AdminMenuItem>
			})}
		</ul>

		{ selectedItem != null && <AdminMenuItemEditor item={selectedItem} editorCloseRequested={() => setSelectedItem(null)} />}
	</>
}