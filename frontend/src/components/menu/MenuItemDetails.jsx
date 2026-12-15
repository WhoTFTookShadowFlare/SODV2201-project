import { useEffect, useState } from "react"
import { MenuItem } from "../../context/MenuContext";


export default function MenuItemDetails({ item, closeDetails }) {
	const [ ingredients, setIngredients ] = useState([]);
	const [ tags, setTags ] = useState([]);

	if(typeof(closeDetails) !== "function") throw new TypeError("closeDetails must be a function");
	if(!MenuItem.isMenuItem(item)) throw new TypeError("item must be a MenuItem");

	useEffect(() => {
		const func = async () => {
			setIngredients(await item.ingredients);
		};
		func();
	}, [ item ]);

	
	useEffect(() => {
		const func = async () => {
			setTags(await item.tags);
		};
		func();
	}, [ item ]);

	return <div>
		<button onClick={closeDetails}>X</button>
		<details open>
			<summary>Ingredients</summary>
			<ul>
				{ ingredients.map((entry, idx) => <li key={idx}>{entry}</li>)}
			</ul>
		</details>
		<details>
			<summary>Tags</summary>
			<ul>
				{ tags.map((entry, idx) => <li key={idx}>{entry}</li>)}
			</ul>
		</details>
	</div>
}