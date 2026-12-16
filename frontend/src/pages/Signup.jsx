import { createRef } from "react";
import API_URL from "../API_URL";
import { useAccount } from "../context/AccountContext";
import { useNavigate } from "react-router-dom";

export default function Signup() {
	const refInEmail = createRef();
	const refInPassword = createRef();
	const refInNameFirst = createRef();
	const refInNameLast = createRef();

	const { setAccountToken } = useAccount();

	const navigate = useNavigate();

	return <>
		<input ref={refInEmail} type="email" placeholder="email"/>
		<input ref={refInPassword} type="password" placeholder="password"/>
		<input ref={refInNameFirst} type="text" placeholder="First name"/>
		<input ref={refInNameLast} type="text" placeholder="Last name"/>
		<button onClick={() => {
			fetch(
				`${API_URL}/user/register`,
				{
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({
						"EMail": refInEmail.current.value,
						"Password": refInPassword.current.value,
						"NameFirst": refInNameFirst.current.value,
						"NameLast": refInNameLast.current.value
					})
				}
			).then(res => {
				return res.json();
			}).then(data => {
				setAccountToken(data.token);
				navigate("/");
			});
		}}>Signup</button>
	</>
}
