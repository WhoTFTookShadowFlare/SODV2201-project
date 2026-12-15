import { useEffect } from "react";
import { MenuItem } from "../../../context/MenuContext";
import { useState } from "react";
import { useAdminMenu } from "../../../context/AdminMenuContext";
import { useReducer } from "react";
import { createRef } from "react";


export default function AdminMenuItemEditor({item, editorCloseRequested}) {
	if(!MenuItem.isMenuItem(item)) throw new TypeError("item must be a MenuItem");
	if(typeof(editorCloseRequested) !== "function") throw new TypeError("editorCloseRequested must be a function");

	const [ onUpdate, update ] = useReducer(x => x++, 0);

	const [ ingredients, setIngredients ] = useState([]);
	const [ tags, setTags ] = useState([]);

	const { editItemIngredients } = useAdminMenu();

	const refInIngredientName = createRef();

	useEffect(() => {
		const func = async () => {
			setIngredients(await item.ingredients);
		};
		func();
	}, [ item, onUpdate ]);

	useEffect(() => {
		const func = async () => {
			setTags(await item.tags);
		};
		func();
	}, [ item, onUpdate ]);

	return <div>
		<button onClick={editorCloseRequested}>X</button>{item.name}
		<details>
			<summary>Ingredients</summary>
			<ul>
				{
					ingredients.map((entry, idx) => <li key={idx}>
						<button onClick={() => editItemIngredients(item, [ `-${entry}` ], () => update())}>X</button>
						{entry}
					</li>)
				}
			</ul>
			<button onClick={() => {
				editItemIngredients(item, [ refInIngredientName.current.value ], () => {
					update();
					refInIngredientName.current.value = "";
				});
				}}
			>+</button>
			<input ref={refInIngredientName} />
		</details>
		<details>
			<summary>Tags</summary>
			<ul>
				{
					tags.map((entry, idx) => <li key={idx}>{entry}</li>)
				}
			</ul>
		</details>
	</div>
}