import { useState } from "react";
import { useContext } from "react";
import { createContext } from "react"
import API_URL from "../API_URL";

import axios from 'axios';

const CONTEXT = createContext(null);

export default function AccountContext({ children }) {
	const [ accountToken, _setAccountToken ] = useState(localStorage.getItem("token"));
	
	const setAccountToken = (value) => {
		localStorage.setItem("token", value);
		_setAccountToken(value);
	};

	
	const removeAccountToken = () => {
		localStorage.removeItem("token");
		_setAccountToken(null);
	}
	
	const isAdmin = async () => {
		if(accountToken === null) return false;
		return await fetch(
			`${API_URL}/user/permissions`,
			{
				method: "QUERY",
				headers: {
					"Content-Type": "application/json"
				},
				body: JSON.stringify({
					token: accountToken
				})
			}
		).then(res => {
			return res.json();
		}).then(data => {
			return data.permission;
		});
	}

	if(accountToken === "undefined") removeAccountToken();
	return <CONTEXT.Provider value={{ accountToken, setAccountToken, removeAccountToken, isAdmin }} >
		{children}
	</CONTEXT.Provider>
}

export function useAccount() {
	return useContext(CONTEXT);
}
