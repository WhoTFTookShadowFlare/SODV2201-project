import { useEffect, useState } from "react"
import MenuItemDisplay from "../components/menu/MenuItemDisplay"
import MenuSearch from "../components/menu/MenuSearch";
import { useCart } from "../context/CartContext";
import CartContents from "../components/menu/CartContents";
import { useMenu } from "../context/MenuContext";
import MenuItemDetails from "../components/menu/MenuItemDetails";

export default function Menu() {
	const [ showingDetails, setShowingDetails ] = useState(null);
	const { getFilteredMenu, getMenu } = useMenu();
	const [ displayedMenuItems, setDisplayedMenuItems ] = useState([]);
	const [ orderID, setOrderID ] = useState(null);
	const { createOrder, cancelOrder, addItemToCart, updateCart, removeItemFromCart, changeItemCount, postOrder } = useCart();

	useEffect(() => {
		const func = async () => {
			setDisplayedMenuItems(await getMenu());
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
						{orderID !== null && <button onClick={() => {
							addItemToCart(orderID, item.id, () => {
								updateCart();
							});
						}}>Add to Cart</button>}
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
		{orderID === null && <>
			<button onClick={async () => {
				setOrderID(await createOrder());
			}}>Create new order</button>
		</>}
		{orderID !== null && <>
			<button onClick={async () => {
				if(confirm("Are you sure you want to empty your cart?")) {
					cancelOrder(orderID, () => {
						setOrderID(null);
					});
				}
			}}>Cancel</button>
			<CartContents orderID={orderID} onItemRemoved={(item) => {
				removeItemFromCart(orderID, item.id, () => {
					updateCart();
				});
			}} onItemCountChanged={(item, count) => {
				changeItemCount(orderID, item.id, count);
			}} onPostOrder={(forPickup) => {
				postOrder(orderID, forPickup, () => {
					setOrderID(null);
				})
			}}/>
		</>}
	</>
}