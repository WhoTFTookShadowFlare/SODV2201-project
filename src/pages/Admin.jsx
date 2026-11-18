import { getMenu, addMenuItem, removeMenuItem } from "../../DB"
import AdminMenu from "../components/admin/menu/AdminMenu"

export default function Admin() {
	return <>
		ADMIN

		<details>
			<summary>Menu</summary>
			<AdminMenu />
		</details>

		<details>
			<summary>Reservations</summary>

		</details>
	</>
}