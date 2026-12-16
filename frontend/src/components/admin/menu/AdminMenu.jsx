import { createRef, useEffect, useState } from "react";
import MenuSearch from "../../menu/MenuSearch";
import AdminMenuItem from "./AdminMenuItem";
import { useMenu } from "../../../context/MenuContext";
import AdminMenuItemEditor from "./AdminMenuItemEditor";
import { useAdminMenu } from "../../../context/AdminMenuContext";

export default function AdminMneu() {
	const { getFilteredMenu, getMenu } = useMenu();
	const [ displayedMenuItems, setDisplayedMenuItems ] = useState([]);

	const [ query, setQuery ] = useState("");
	const [ minPrice, setMinPrice ] = useState(NaN);
	const [ maxPrice, setMaxPrice ] = useState(NaN);

	const [ selectedItem, setSelectedItem ] = useState(null);

	const { deleteItem, addItem } = useAdminMenu();

	const refInItemName = createRef();
	const refInItemPrice = createRef();

	useEffect(() => {
		const func = async () => {
			setDisplayedMenuItems(await getMenu());
		};
		func();
	}, []);

	return <>
		<MenuSearch onQueryChange={async (query, minPrice, maxPrice) => {
			setDisplayedMenuItems(await getFilteredMenu(query, minPrice, maxPrice));
			setQuery(query);
			setMinPrice(minPrice);
			setMaxPrice(maxPrice);
		}} />

		<ul>
			{displayedMenuItems.map((entry, idx) => {
				return <AdminMenuItem key={idx} item={entry}>
					<button onClick={async () => {
						deleteItem(entry, async () => {
							setDisplayedMenuItems(await getFilteredMenu(query, minPrice, maxPrice));
						});
					}}>Remove Item</button>
					<button onClick={() => setSelectedItem(entry)}>Edit item</button>
				</AdminMenuItem>
			})}
		</ul>

		<input ref={refInItemName} type="text" placeholder="Item name" onKeyDown={(evt) => {
			if(evt.key !== "Enter") return;
			if(isNaN(Number(refInItemPrice.current.value))) return;
			addItem(refInItemName.current.value, Number(refInItemPrice.current.value), async () => {
				refInItemName.current.value = "";
				refInItemPrice.current.value = 0;
				setDisplayedMenuItems(await getFilteredMenu(query, minPrice, maxPrice));
			});
			}}/>
		<input ref={refInItemPrice} type="number" min={0} defaultValue={0.0} onKeyDown={(evt) => {
			if(evt.key !== "Enter") return;
			if(isNaN(Number(refInItemPrice.current.value))) return;
			addItem(refInItemName.current.value, Number(refInItemPrice.current.value), async () => {
				refInItemName.current.value = "";
				refInItemPrice.current.value = 0;
				setDisplayedMenuItems(await getFilteredMenu(query, minPrice, maxPrice));
			});
			}}/>
		<button onClick={() => {
			if(isNaN(Number(refInItemPrice.current.value))) return;
			addItem(refInItemName.current.value, Number(refInItemPrice.current.value), async () => {
				refInItemName.current.value = "";
				refInItemPrice.current.value = 0;
				setDisplayedMenuItems(await getFilteredMenu(query, minPrice, maxPrice));
			});
		}}>+</button>
		{ selectedItem != null && <AdminMenuItemEditor item={selectedItem} editorCloseRequested={() => setSelectedItem(null)} />}
	</>
}