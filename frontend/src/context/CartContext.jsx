import { createContext, useContext, useState } from "react";
import { MenuItem } from "./MenuContext";

const CONTEXT = createContext(null);

export default function CartContents({ children }) {
	const [ cart, _setCart ] = useState([]);

	const setCart = (contents) => {
		if(!Array.isArray(contents) || !contents.every(entry => entry instanceof MenuItem))
			throw new TypeError("Cart contents must be an Array[MenuItem]");
		_setCart(contents);
	};

	return <CONTEXT.Provider value={{ cart, setCart }}>
		{children}
	</CONTEXT.Provider>
}

export function useCart() {
	return useContext(CONTEXT);
}
