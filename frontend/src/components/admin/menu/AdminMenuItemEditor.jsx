import { useEffect } from "react";
import { MenuItem } from "../../../context/MenuContext";
import { useState } from "react";
import { useAdminMenu } from "../../../context/AdminMenuContext";
import { useReducer } from "react";
import { createRef } from "react";

export default function AdminMenuItemEditor({ item, editorCloseRequested }) {
	if (!MenuItem.isMenuItem(item)) throw new TypeError("item must be a MenuItem");
	if (typeof (editorCloseRequested) !== "function") throw new TypeError("editorCloseRequested must be a function");

	const [ingredients, setIngredients] = useState([]);
	const [tags, setTags] = useState([]);

	const { editItemIngredients, editItemTags, changeItemName, changeItemPrice } = useAdminMenu();

	const refInIngredientName = createRef();
	const refInTagName = createRef();

	const refInName = createRef();
	const refInPrice = createRef();

	useEffect(() => {
		const func = async () => {
			setIngredients(await item.ingredients);
		};
		func();
	}, [item]);

	useEffect(() => {
		const func = async () => {
			setTags(await item.tags);
		};
		func();
	}, [item]);

	return <div>
		<button onClick={editorCloseRequested}>X</button>
		<input ref={refInName} defaultValue={item.name} onKeyDown={(evt) => {
			if(evt.key !== "Enter") return;
			changeItemName(item, refInName.current.value, () => {});
			changeItemPrice(item, Number(refInPrice.current.value), () => {});
		}}/>
		$<input ref={refInPrice} defaultValue={item.price} onKeyDown={(evt) => {
			if(evt.key !== "Enter") return;
			changeItemName(item, refInName.current.value, () => {});
			changeItemPrice(item, Number(refInPrice.current.value), () => {});
		}} />
		<button onClick={() => {
			changeItemName(item, refInName.current.value, () => {});
			changeItemPrice(item, Number(refInPrice.current.value), () => {});
		}}>Save name & price</button>
		<details>
			<summary>Ingredients</summary>
			<ul>
				{
					ingredients.map((entry, idx) => <li key={idx}>
						<button onClick={() => editItemIngredients(item, [`-${entry}`], async () => {
							setIngredients(await item.ingredients);
						})}>X</button>
						{entry}
					</li>)
				}
			</ul>
			<button onClick={() => {
				editItemIngredients(item, [refInIngredientName.current.value], async () => {
					refInIngredientName.current.value = "";
					setIngredients(await item.ingredients);
				});
			}}
			>+</button>
			<input ref={refInIngredientName} onKeyDown={(evt) => {
					if (evt.key !== "Enter") return;
					editItemIngredients(item, [refInIngredientName.current.value], async () => {
						refInIngredientName.current.value = "";
						setIngredients(await item.ingredients);
					});
				}}/>
		</details>
		<details>
			<summary>Tags</summary>
			<ul>
				{
					tags.map((entry, idx) => <li key={idx}>
						<button onClick={() => editItemTags(item, [`-${entry}`], async () => {
							setTags(await item.tags);
						})}>X</button>
						{entry}
					</li>)
				}
			</ul>
			<button onClick={() => {
				editItemTags(item, [refInTagName.current.value], async () => {
					refInTagName.current.value = "";
					setTags(await item.tags);
				});
			}}
			>+</button>
			<input ref={refInTagName} onKeyDown={(evt) => {
					if (evt.key !== "Enter") return;
					editItemTags(item, [refInTagName.current.value], async () => {
						refInTagName.current.value = "";
						setTags(await item.tags);
					});
				}}/>
		</details>
	</div>
}