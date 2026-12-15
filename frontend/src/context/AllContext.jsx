import AdminMenuContext from "./AdminMenuContext";
import CartContents from "./CartContext";
import MenuContext from "./MenuContext";


export default function AllContext({children}) {
	return <CartContents>
		<MenuContext>
			<AdminMenuContext>
				{children}
			</AdminMenuContext>
		</MenuContext>
	</CartContents>
}