import { useEffect, useState } from "react"
import MenuItemDisplay from "../components/menu/MenuItemDisplay"
import MenuSearch from "../components/menu/MenuSearch";
import { useCart } from "../context/CartContext";
import CartContents from "../components/menu/CartContents";
import { useMenu } from "../context/MenuContext";
import MenuItemDetails from "../components/menu/MenuItemDetails";

export default function Menu() {
	const [ showingDetails, setShowingDetails ] = useState(null);
	const { fetchMenu, getFilteredMenu, getMenu } = useMenu();
	const [ displayedMenuItems, setDisplayedMenuItems ] = useState([]);
	const { cart, setCart } = useCart();

	useEffect(() => {
		const func = async () => {
			setDisplayedMenuItems(await fetchMenu());
		}
		func();
	}, []);

	return <>
		MENU
		<label>Show Ingredients</label>

		<MenuSearch onQueryChange={async (query, minPrice, maxPrice) => {
			setDisplayedMenuItems(await getFilteredMenu(query, minPrice, maxPrice))
		}} />
		<ul>
			{
				displayedMenuItems.map((item, idx) => {
					if(item === null) return <></>
					return <MenuItemDisplay key={idx} item={item} >
						<button onClick={() => {
							setCart([...cart, item]);
						}}>Add to Cart</button>
						<button onClick={() => {
							setShowingDetails(item);
						}}>Show details</button>
					</MenuItemDisplay>
				})
			}
		</ul>
		{
			showingDetails !== null && <MenuItemDetails item={showingDetails} closeDetails={() => {
				setShowingDetails(null);
			}} />
		}
		<CartContents />
	</>
}