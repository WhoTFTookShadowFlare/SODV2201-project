import { useState } from "react"

export default function MenuSearch({ onQueryChange }) {
	if(typeof(onQueryChange) !== "function") throw new TypeError("onQueryChange must be a function");

	const [ query, setQuery ] = useState("")
	const [ minPrice, setMinPrice ] = useState(NaN)
	const [ maxPrice, setMaxPrice ] = useState(NaN)

	return <>
		<input type="text" placeholder="search" onKeyDown={(evt) => {
			if(evt.key !== "Enter") return;

			setQuery(evt.target.value);
			onQueryChange(evt.target.value, minPrice, maxPrice);
		}} />
		<input type="number" placeholder="minPrice" onChange={(evt) => {
			const numIn = Number.parseFloat(evt.target.value)
			
			setMinPrice(numIn)
			onQueryChange(query, numIn, maxPrice)
		}} />
		<input type="number" placeholder="maxPrice" onChange={(evt) => {
			const numIn = Number.parseFloat(evt.target.value)
			
			setMaxPrice(numIn)
			onQueryChange(query, minPrice, numIn)
		}} />
	</>
}