import { getFilteredMenu, getItemIngredients, getItemBasicInfo, getItemTags, getMenuItems, getPriceFilteredMenu } from '../db_funcs/DB_public.js';
import { addIngredients, addMenuItem, addTags, editItemIngredients, editItemTags, editMenuItem, rmIngredients, rmMenuItem, rmTags } from '../db_funcs/DB_admin.js';
import express from 'express';
import { getUserID, isAdmin, isUser } from '../middleware/Authentication.js';

const MENU_ROUTER = express.Router();
export default MENU_ROUTER; // Cant use "export default const"

MENU_ROUTER.use(express.json());

MENU_ROUTER.get("/", async (req, res) => {
	const { query, minPrice, maxPrice } = req.query;
	if(typeof(query) === "string")
		return res.json(await getFilteredMenu([ query ], Number(minPrice), Number(maxPrice)));
	if(Array.isArray(query))
		return res.json(await getFilteredMenu(query, Number(minPrice), Number(maxPrice)));
	return res.json(await getPriceFilteredMenu(Number(minPrice) || 0, Number(maxPrice) || Number.MAX_VALUE));
});

MENU_ROUTER.get("/tags", async (req, res) => {
	const ItemID = parseInt(req.query.ItemID);
	if(typeof(ItemID) !== "number" || !Number.isInteger(ItemID)) {
		res.status(400).send("ItemID must be an integer");
		return;
	}

	res.json(await getItemTags(ItemID));
});

MENU_ROUTER.get("/ingredients", async (req, res) => {
	const ItemID = parseInt(req.query.ItemID);
	if(typeof(ItemID) !== "number" || !Number.isInteger(ItemID)) {
		res.status(400).send("ItemID must be an integer");
		return;
	}

	res.json(await getItemIngredients(ItemID));
});

MENU_ROUTER.get("/info", async (req, res) => {
	const ItemID = parseInt(req.query.ItemID);
	if(typeof(ItemID) !== "number" || !Number.isInteger(ItemID)) {
		res.status(400).send("ItemID must be an integer");
		return;
	}

	res.json(await getItemBasicInfo(ItemID));
});


MENU_ROUTER.post("/ingredients", isAdmin, async (req, res) => {
	const { ingredients } = req.body;
	if(!Array.isArray(ingredients) || !ingredients.every(entry => typeof(entry) === "string")) throw new TypeError("ingredients must be an Array[string]");

	res.send(await addIngredients(getUserID(req.session.user), ingredients));
});

MENU_ROUTER.post("/tags", isAdmin, async (req, res) => {
	const { tags } = req.body;
	if(!Array.isArray(tags) || !tags.every(entry => typeof(entry) === "string")) throw new TypeError("tags must be an Array[string]");

	res.send(await addTags(getUserID(req.session.user), tags));
});

MENU_ROUTER.delete("/ingredients", isAdmin, async (req, res) => {
	const { ingredients } = req.body;
	if(!Array.isArray(ingredients) || !ingredients.every(entry => typeof(entry) === "string")) throw new TypeError("ingredients must be an Array[string]");

	res.send(await rmIngredients(getUserID(req.session.user), ingredients));
});

MENU_ROUTER.delete("/tags", isAdmin, async (req, res) => {
	const { tags } = req.body;
	if(!Array.isArray(tags) || !tags.every(entry => typeof(entry) === "string")) throw new TypeError("tags must be an Array[string]");

	res.send(await rmTags(getUserID(req.session.user), tags));
});

MENU_ROUTER.patch("/ingredients", isAdmin, async (req, res) => {
	const { itemID, ingredients } = req.body;
	if(typeof(itemID) !== "number" || !Number.isInteger(itemID)) throw new TypeError("itemID must be an integer");
	if(!Array.isArray(ingredients) || !ingredients.every(entry => typeof(entry) === "string")) throw new TypeError("ingredients must be an Array[string]");

	res.send(await editItemIngredients(getUserID(req.body.token), itemID, ingredients));
});

MENU_ROUTER.patch("/tags", isAdmin, async (req, res) => {
	const { itemID, tags } = req.body;
	if(typeof(itemID) !== "number" || !Number.isInteger(itemID)) throw new TypeError("itemID must be an integer");
	if(!Array.isArray(tags) || !tags.every(entry => typeof(entry) === "string")) throw new TypeError("tags must be an Array[string]");

	res.send(await editItemTags(getUserID(req.body.token), itemID, tags));
});

MENU_ROUTER.post("/", isAdmin, async (req, res) => {
	const { name, price } = req.body;
	if(typeof(name) !== "string") throw new TypeError("name must be a string");
	if(typeof(price) !== "number") throw new TypeError("price must be a number");

	res.send(await addMenuItem(getUserID(req.body.token), name, Math.round(price * 100) / 100));
});

MENU_ROUTER.delete("/", isAdmin, async (req, res) => {
	const { itemID } = req.body;
	if(typeof(itemID) !== "number" || !Number.isInteger(itemID)) throw new TypeError("itemID must be a string");
	
	res.send(await rmMenuItem(getUserID(req.body.token), itemID));
});

MENU_ROUTER.patch("/", isAdmin, async (req, res) => {
	const { itemID, newName, newPrice } = req.body;
	if(typeof(itemID) !== "number" || !Number.isInteger(itemID)) throw new TypeError("itemID must be a integer");
	if(typeof(newName) !== "string" && typeof(newName) !== "undefined") throw new TypeError("newName must be a string or undefined");
	if(typeof(newPrice) !== "number" && typeof(newPrice) !== "undefined") throw new TypeError("newPrice must be a string or undefined");
	
	res.send(await editMenuItem(getUserID(req.body.token), itemID, { newName, newPrice }));
});