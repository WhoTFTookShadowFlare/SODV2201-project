import { createRef, useReducer } from "react";
import { editItemName, editItemPrice, editItemIngredients, editItemTags } from "../../../../DB";
import { MenuItem } from "../../../context/MenuContext";

export default function AdminMenuItem({ item }) {
	if (!MenuItem.isMenuItem(item)) throw new TypeError("MenuItemDisplay needs item to be an instance of MenuItem");

	const [_, update] = useReducer(x => x + 1, 0);

	const refInIngredient = createRef();
	const refInTag = createRef();

	return <li>
		<button>Edit Details</button> {item.name} 
	</li>

	// return <li>
	// 	{children}
	// 	<input defaultValue={item.name} /> $<input defaultValue={item.price} />
	// 	<details>
	// 		<summary>Ingredients</summary>
	// 		<ul>
	// 			{
	// 				item.ingredients.map((ingredient, idx) => {
	// 					return <li key={idx}><button onClick={() => {
	// 						console.log("test");
	// 						editItemIngredients(item, [`-${ingredient}`]);
	// 						update();
	// 					}}>X</button><>{ingredient}</>
	// 					</li>
	// 				})
	// 			}
	// 			<button onClick={() => {
	// 				editItemIngredients(item, [refInIngredient.current.value]);
	// 				update();
	// 			}}>+</button>
	// 			<input ref={refInIngredient} onKeyDown={(evt) => {
	// 				if (evt.key === "Enter") {
	// 					editItemIngredients(item, [refInIngredient.current.value]);
	// 					refInIngredient.current.value = "";
	// 				}
	// 				update();
	// 			}} />
	// 		</ul>
	// 	</details>
	// 	<details>
	// 		<summary>Tags</summary>
	// 		<ul>
	// 			{
	// 				item.tags.map((tag, idx) => {
	// 					return <li key={idx}><button onClick={() => {
	// 						editItemTags(item, [`-${tag}`]);
	// 						update();
	// 					}}>X</button><>{tag}</>
	// 					</li>
	// 				})
	// 			}
	// 			<button onClick={() => {
	// 				editItemTags(item, [refInTag.current.value]);
	// 				update();
	// 			}}>+</button>
	// 			<input ref={refInTag} onKeyDown={(evt) => {
	// 				if (evt.key === "Enter") {
	// 					editItemTags(item, [refInTag.current.value]);
	// 					refInTag.current.value = "";
	// 				}
	// 				update();
	// 			}} />
	// 		</ul>
	// 	</details>
	// </li>
}