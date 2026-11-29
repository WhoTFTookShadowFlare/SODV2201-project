import { getItemIngredients, getItemName, getItemTags, getMenuItems } from '../DB.js';
import express, { json } from 'express';

const MENU_ROUTER = express.Router();
export default MENU_ROUTER; // Cant use "export default const"

MENU_ROUTER.use(json());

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
