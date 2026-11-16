import { createContext, useState } from "react";
import { MenuItem } from "../../DB";

export const CartContext = createContext()

export function Cart({children}) {
	const [ cart, _setCart ] = useState([]);

	const setCart = (value) => {
		if(!Array.isArray(value)) throw new TypeError("value of Cart must be an Array[MenuItem]")
		if(!value.every(item => item instanceof MenuItem)) throw new TypeError("value of Cart must be an Array[MenuItem]")
		_setCart(value)
	}

	return <CartContext.Provider value={{ cart, setCart }}>
		{children}
	</CartContext.Provider>
}
