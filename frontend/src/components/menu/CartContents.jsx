import { useEffect, useState } from "react";
import { useCart } from "../../context/CartContext"
import MenuItemDisplay from "./MenuItemDisplay"

export default function CartContents({ orderID, onItemRemoved, onItemCountChanged, onPostOrder }) {
	if(typeof(orderID) !== "number" || !Number.isInteger(orderID)) throw new TypeError('orderID must be a integer');
	if(typeof(onItemRemoved) !== "function") throw new TypeError("onItemRemoved must be a function");
	if(typeof(onItemCountChanged) !== "function") throw new TypeError("onItemCountChanged must be a function");
	if(typeof(onPostOrder) !== "function") throw new TypeError("onPostOrder must be a function");

	const { getOrderContents, onCartUpdate } = useCart();

	const [ cart, setCart ] = useState([]);

	useEffect(() => {
		const func = async () => {
			setCart(await getOrderContents(orderID));
		};
		func();
	}, [ onCartUpdate ])
	console.log(cart);

	if(cart === undefined) return <></>
	return <ul>
		{cart.length > 0 && <>
			{cart.map((item, idx) => {
				if(item === null) return <></>
				return <MenuItemDisplay key={idx} item={item.item}>
					<button onClick={() => {
						onItemRemoved(item.item);
					}}>X</button>
					<input type="number" defaultValue={item.count} min={1} onChange={(evt) => {
						onItemCountChanged(item.item, Number(evt.target.value));
					}} />
				</MenuItemDisplay>
			})}
			<button onClick={() => {
				alert("Your food will be available for pickup soon")
				onPostOrder(true);
			}}>Pickup</button>
			<button onClick={() => {
				alert("Your food will arrive soon")
				onPostOrder(false);
			}}>Delivery</button>
			</>
		}
		{cart.length === 0 &&
			<>Nothing is in the cart right now</>
		}
	</ul>
}