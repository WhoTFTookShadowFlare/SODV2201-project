import { Link } from "react-router-dom"

export default function Navbar() {
	return <nav>
		<Link to={"/"}>HOME</Link>
		<Link to={"/menu"}>MENU</Link>
		<Link to={"/reserve"}>RESERVATIONS</Link>
		<Link to={"/admin"}>ADMIN</Link>
	</nav>
}