import { getMenu, addMenuItem, removeMenuItem } from "../../DB"
import AdminMenu from "../components/admin/AdminMenu"

export default function Admin() {
	return <>
		ADMIN

		<details>
			<summary>
				Menu
			</summary>
			<AdminMenu />
		</details>
	</>
}