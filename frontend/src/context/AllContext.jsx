import AccountContext from "./AccountContext";
import AdminMenuContext from "./AdminMenuContext";
import AdminReservationContext from "./AdminReservationContext";
import CartContents from "./CartContext";
import MenuContext from "./MenuContext";
import ReservationContext from "./ReservationContext";


export default function AllContext({ children }) {
	return <AccountContext>
		<AdminReservationContext>
			<ReservationContext>
				<CartContents>
					<MenuContext>
						<AdminMenuContext>
							{children}
						</AdminMenuContext>
					</MenuContext>
				</CartContents>
			</ReservationContext>
		</AdminReservationContext>
	</AccountContext>
}