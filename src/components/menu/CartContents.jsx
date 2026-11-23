import { useContext } from "react"
import { CartContext } from "../../context/CartContext"
import MenuItemDisplay from "./MenuItemDisplay"

export default function CartContents({ showingIngredients }) {
	if(typeof(showingIngredients) !== "boolean") throw new TypeError("showingIngredients must be a bool")
	const { cart, setCart } = useContext(CartContext)

	return <ul>
		{cart.length > 0 && <>
			{cart.map((item, idx) => {
				if(item === null) return <></>
				return <MenuItemDisplay key={idx} item={item} showIngredients={showingIngredients}>
					<button onClick={() => {
						setCart([ ...cart.slice(0, idx), ...cart.slice(idx + 1) ])
					}}>X</button>
				</MenuItemDisplay>
			})}
			<button onClick={() => {
				if(confirm("Are you sure you want to empty your cart?")) setCart([])
			}}>Cancel</button>
			<button onClick={() => {
				alert("Your food will be available for pickup soon")
				setCart([])
			}}>Pickup</button>
			<button onClick={() => {
				alert("Your food will arrive soon")
				setCart([])
			}}>Delivery</button>
			</>
		}
		{cart.length === 0 &&
			<>Nothing is in the cart right now</>
		}
	</ul>
}