import { getMenu, addMenuItem, removeMenuItem } from "../../DB"
import AdminMenu from "../components/admin/menu/AdminMenu"
import AdminReservation from "../components/admin/reservations/AdminReservation"

export default function Admin() {
	return <>
		ADMIN

		<details>
			<summary>Menu</summary>
			<AdminMenu />
		</details>

		<details>
			<summary>Reservations</summary>
			<AdminReservation />
		</details>
	</>
}