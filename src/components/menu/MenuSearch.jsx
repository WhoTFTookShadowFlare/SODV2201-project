import { useState } from "react"

export default function MenuSearch({ onQueryChange }) {
	if(typeof(onQueryChange) !== "function") throw new TypeError("onQueryChange must be a function");

	const [ query, setQuery ] = useState("")

	return <>
		<input type="text" placeholder="search" onKeyDown={(evt) => {
			if(evt.key !== "Enter") return;

			setQuery(evt.target.value)
			onQueryChange(evt.target.value)
		}} />
	</>
}