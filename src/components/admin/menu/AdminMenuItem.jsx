import { createRef } from "react";
import { editMenuItem, MenuItem } from "../../../../DB";


export default function AdminMenuItem({ item, onRemove, onChange }) {
	if(!MenuItem.isMenuItem(item)) throw new TypeError("item must be a MenuItem")
	if(typeof(onRemove) !== "function") throw new TypeError("onRemove must be a function")
	if(typeof(onChange) !== "function") throw new TypeError("onChange must be a function")

	const refInIngredientName = createRef()
	const refInTagName = createRef()

	const updatePrice = (evt) => {
		const newPrice = Math.round(evt.target.value * 100) / 100
		editMenuItem(item, { "price": newPrice })
	}

	return <li>
		<button onClick={onRemove}>X</button>
		{item.name} $<input defaultValue={item.price} onBlur={updatePrice} onKeyDown={(evt) => {
			if(evt.key === "Enter") updatePrice(evt)
		}} />
		<details>
			<summary>Ingredients</summary>
			<ul>
				{
					item.ingredients.map((entry, idx) => {
						return <li key={idx}>
							<button onClick={() => {
								const newIngredients = item.ingredients.slice()
								newIngredients.splice(idx, 1)
								editMenuItem(item, { "ingredients": newIngredients })
								onChange()
							}}>
								X
							</button>
							<input placeholder="Ingredient" defaultValue={entry} onKeyDown={(evt) => {
								if(evt.key !== "Enter") return
								const value = evt.target.value.toLowerCase()
								evt.target.value = value
								const newIngredients = item.ingredients.slice()
								newIngredients[idx] = value
								editMenuItem(item, { "ingredients": newIngredients })
								onChange()
							}}/>
						</li>
					})
				}
			</ul>
			<input ref={refInIngredientName} type="text" placeholder="Ingredient Name" />
			<button onClick={() => {
				const newIngredients = [ ...item.ingredients, ...refInIngredientName.current.value.split(' ') ]
				editMenuItem(item, { "ingredients": newIngredients })
				onChange()
			}}>Add Ingredient(s)</button>
		</details>
		<details>
			<summary>Tags</summary>
			<ul>
				{
					item.tags.map((entry, idx) => {
						return <li key={idx}>
							<button onClick={() => {
								const newTags = item.tags.slice()
								newTags.splice(idx, 1)
								editMenuItem(item, { "tags": newTags })
								onChange()
							}}>
								X
							</button>
							<input placeholder="Tag (simple, sour, etc.)" defaultValue={entry} onKeyDown={(evt) => {
								if(evt.key !== "Enter") return
								const value = evt.target.value.toLowerCase()
								evt.target.value = value
								const newTags = item.tags.slice()
								newTags[idx] = value
								editMenuItem(item, { "tags": newTags })
								onChange()
							}}/>
						</li>
					})
				}
			</ul>
			<input ref={refInTagName} type="text" placeholder="Tag (simple, sour, etc.)" />
			<button onClick={() => {
				const newTags = [ ...item.ingredients, ...refInTagName.current.value.split(' ') ]
				editMenuItem(item, { "tags": newTags })
				onChange()
			}}>Add Tag(s)</button>
		</details>
	</li>
}