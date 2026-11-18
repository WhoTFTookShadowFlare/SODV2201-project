import { createRef, useState } from "react"
import { addMenuItem, MenuItem } from "../../../../DB"

export default function AddMenuItem({ onItemAdded }) {
	if(typeof(onItemAdded) !== "function") throw new TypeError("onItemAdded must be a function")

	const [ name, setName ] = useState("")
	const [ price, setPrice ] = useState(0)
	const [ ingredients, _setIngredients ] = useState([])
	const [ tags, _setTags ] = useState([])

	const refInName = createRef();
	const refInPrice = createRef();
	const refInIngredients = createRef();
	const refInTags = createRef();

	const setIngredients = (value) => {
		if(Array.isArray(value) && !value.every(ent => typeof(ent) === "string")) throw new TypeError("ingredients must be a Array[string]")
		_setIngredients(value.map(ent => ent.toLowerCase().trim()).filter(entry => entry !== ""));
	}

	const setTags = (value) => {
		if(Array.isArray(value) && !value.every(ent => typeof(ent) === "string")) throw new TypeError("tags must be a Array[string]")
		_setTags(value.map(ent => ent.toLowerCase().trim()).filter(entry => entry !== ""));
	}

	return <>
		<input type="text" onChange={(evt) => setName(evt.target.value)} placeholder="Name" ref={refInName} />
		<input type="number" onKeyDown={(evt) => {
			if(evt.code === "Enter") {
				let value = Math.round(Number.parseFloat(evt.target.value) * 100) / 100
				setPrice(value)
				evt.target.value = value
			}
		}} onBlur={(evt) => {
			let value = Math.round(Number.parseFloat(evt.target.value) * 100) / 100
			setPrice(value)
			evt.target.value = value
		}} placeholder="Price" ref={refInPrice} />
		<input type="text" onChange={(evt) => setIngredients(evt.target.value.split(' '))} placeholder="Ingredients" ref={refInIngredients} />
		<input type="text" onChange={(evt) => setTags(evt.target.value.split(' '))} placeholder="Tags (simple, sour, etc.)" ref={refInTags} />
		<button onClick={() => {
			addMenuItem(new MenuItem(name, price, ingredients, tags))
			refInName.current.value = ""
			refInPrice.current.value = ""
			refInIngredients.current.value = ""
			refInTags.current.value = ""
			onItemAdded()
		}}>Add item</button>
	</>
}