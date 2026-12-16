import { createRef } from "react";
import API_URL from "../API_URL";
import { useAccount } from "../context/AccountContext";
import { useNavigate, useNavigation } from "react-router-dom";

export default function Login() {
	const refInEmail = createRef();
	const refInPassword = createRef();

	const navigate = useNavigate();

	const { setAccountToken } = useAccount();

	return <>
		<input ref={refInEmail} type="email" placeholder="email"/>
		<input ref={refInPassword} type="password" placeholder="password"/>
		<button onClick={() => {
			fetch(
				`${API_URL}/user/login`,
				{
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({
						"EMail": refInEmail.current.value,
						"Password": refInPassword.current.value
					})
				}
			).then(res => {
				return res.json();
			}).then(data => {
				if(data.result) {
					setAccountToken(data.token);
					navigate("/");
					return;
				}
				console.log(data);
			});
		}}>Login</button>
	</>
}
