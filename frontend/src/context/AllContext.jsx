import AccountContext from "./AccountContext";
import AdminMenuContext from "./AdminMenuContext";
import CartContents from "./CartContext";
import MenuContext from "./MenuContext";


export default function AllContext({ children }) {
	return <AccountContext>
		<CartContents>
			<MenuContext>
				<AdminMenuContext>
					{children}
				</AdminMenuContext>
			</MenuContext>
		</CartContents>
	</AccountContext>
}