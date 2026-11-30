import { getItemIngredients, getItemName, getItemTags, getMenuItems } from '../db_funcs/DB_public.js';
import { addIngredients, addMenuItem, addTags, editItemIngredients, editItemTags, editMenuItem, rmIngredients, rmMenuItem, rmTags } from '../db_funcs/DB_admin.js';
import express from 'express';

const MENU_ROUTER = express.Router();
export default MENU_ROUTER; // Cant use "export default const"

MENU_ROUTER.use(express.json());

MENU_ROUTER.get("/", async (req, res) => {
	res.json(await getMenuItems());
});

MENU_ROUTER.get("/tags", async (req, res) => {
	const { ItemID } = req.body;
	if(typeof(ItemID) !== "number" || !Number.isInteger(ItemID)) {
		res.status(400).send("ItemID must be an integer");
		return;
	}

	res.json(await getItemTags(ItemID));
});

MENU_ROUTER.get("/ingredients", async (req, res) => {
	const { ItemID } = req.body;
	if(typeof(ItemID) !== "number" || !Number.isInteger(ItemID)) {
		res.status(400).send("ItemID must be an integer");
		return;
	}

	res.json(await getItemIngredients(ItemID));
});

MENU_ROUTER.get("/name", async (req, res) => {
	const { ItemID } = req.body;
	if(typeof(ItemID) !== "number" || !Number.isInteger(ItemID)) {
		res.status(400).send("ItemID must be an integer");
		return;
	}

	res.json(await getItemName(ItemID));
});


MENU_ROUTER.post("/ingredients", async (req, res) => {
	const { token, ingredients } = req.body;
	if(typeof(token) !== "string") throw new TypeError("token must be a UserToken");
	if(!Array.isArray(ingredients) || !ingredients.every(entry => typeof(entry) === "string")) throw new TypeError("ingredients must be an Array[string]");

	res.send(await addIngredients({ token }, ingredients));
});

MENU_ROUTER.post("/tags", async (req, res) => {
	const { token, tags } = req.body;
	if(typeof(token) !== "string") throw new TypeError("token must be a UserToken");
	if(!Array.isArray(tags) || !tags.every(entry => typeof(entry) === "string")) throw new TypeError("tags must be an Array[string]");

	res.send(await addTags({ token }, tags));
});

MENU_ROUTER.delete("/ingredients", async (req, res) => {
	const { token, ingredients } = req.body;
	if(typeof(token) !== "string") throw new TypeError("token must be a UserToken");
	if(!Array.isArray(ingredients) || !ingredients.every(entry => typeof(entry) === "string")) throw new TypeError("ingredients must be an Array[string]");

	res.send(await rmIngredients({ token }, ingredients));
});

MENU_ROUTER.delete("/tags", async (req, res) => {
	const { token, tags } = req.body;
	if(typeof(token) !== "string") throw new TypeError("token must be a UserToken");
	if(!Array.isArray(tags) || !tags.every(entry => typeof(entry) === "string")) throw new TypeError("tags must be an Array[string]");

	res.send(await rmTags({ token }, tags));
});

MENU_ROUTER.patch("/ingredients", async (req, res) => {
	const { token, itemID, ingredients } = req.body;
	if(typeof(token) !== "string") throw new TypeError("token must be a UserToken");
	if(typeof(itemID) !== "number" || !Number.isInteger(itemID)) throw new TypeError("itemID must be an integer");
	if(!Array.isArray(ingredients) || !ingredients.every(entry => typeof(entry) === "string")) throw new TypeError("ingredients must be an Array[string]");

	res.send(await editItemIngredients({ token }, itemID, ingredients));
});

MENU_ROUTER.patch("/tags", async (req, res) => {
	const { token, itemID, tags } = req.body;
	if(typeof(token) !== "string") throw new TypeError("token must be a UserToken");
	if(typeof(itemID) !== "number" || !Number.isInteger(itemID)) throw new TypeError("itemID must be an integer");
	if(!Array.isArray(tags) || !tags.every(entry => typeof(entry) === "string")) throw new TypeError("tags must be an Array[string]");

	res.send(await editItemTags({ token }, itemID, ingredients));
});

MENU_ROUTER.post("/", async (req, res) => {
	const { token, name, price } = req.body;
	if(typeof(token) !== "string") throw new TypeError("token must be a UserToken");
	if(typeof(name) !== "string") throw new TypeError("name must be a string");
	if(typeof(price) !== "number") throw new TypeError("price must be a number");

	res.send(await addMenuItem({ token }, name, Math.round(price * 100) / 100));
});

MENU_ROUTER.delete("/", async (req, res) => {
	const { token, name, price } = req.body;
	if(typeof(token) !== "string") throw new TypeError("token must be a UserToken");
	if(typeof(name) !== "string") throw new TypeError("name must be a string");
	
	res.send(await rmMenuItem({ token }, name));
});

MENU_ROUTER.patch("/", async (req, res) => {
	const { token, name, newName, newPrice } = req.body;
	if(typeof(token) !== "string") throw new TypeError("token must be a UserToken");
	if(typeof(name) !== "string") throw new TypeError("name must be a string");
	
	res.send(await editMenuItem({ token }, name, { newName, newPrice }));
});