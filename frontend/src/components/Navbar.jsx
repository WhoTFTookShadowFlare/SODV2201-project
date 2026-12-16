import { Link, useNavigate } from "react-router-dom"
import { useAccount } from "../context/AccountContext"
import { useEffect } from "react";
import { useState } from "react";

export default function Navbar() {
	const { isAdmin, accountToken, removeAccountToken } = useAccount();
	const [ hasAdminPerm, setAdminPerm ] = useState(false);

	const navigate = useNavigate();

	useEffect(() => {
		const func = async () => {
			if(accountToken === null) {
				setAdminPerm(false);
				return;
			}
			setAdminPerm(await isAdmin());
		};
		func();
	}, [ accountToken ]);

	return <nav>
		<Link to={"/"}>HOME</Link>
		<Link to={"/menu"}>MENU</Link>
		{accountToken !== null && <Link to={"/reserve"}>RESERVATIONS</Link>}
		{hasAdminPerm && <Link to={"/admin"}>ADMIN</Link>}
		{accountToken === null && <>
			<Link to={"/login"}>Login</Link>
			<Link to={"/signup"}>Signup</Link>
		</>}
		{accountToken !== null && <>
			<button onClick={() => {
				removeAccountToken();
				navigate("/");
			}}>Log out</button>
		</>}
	</nav>
}