import CartContents from "./CartContext";
import MenuContext from "./MenuContext";


export default function AllContext({children}) {
	return <CartContents>
		<MenuContext>
			{children}
		</MenuContext>
	</CartContents>
}