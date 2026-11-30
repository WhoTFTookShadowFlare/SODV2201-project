import { addItemToUserOrder, createUserOrder, editItemInUserOrder, getUserOrderItems } from '../db_funcs/DB_user.js';
import express from 'express';

const ORDER_ROUTER = express.Router();
export default ORDER_ROUTER; // Cant use "export default const"

ORDER_ROUTER.use(express.json());

ORDER_ROUTER.get("/", async (req, res) => {
	const { token, orderID } = req.body;
	if(typeof(token) !== "string") throw new TypeError("token must be a UserToken");
	if(typeof(orderID) !== "number" || !Number.isInteger(orderID)) throw new TypeError("orderID must be an integer");

	res.send(await getUserOrderItems({ token }, orderID));
});

ORDER_ROUTER.post("/", async (req, res) => {
	const { token } = req.body;
	if(typeof(token) !== "string") throw new TypeError("token must be a UserToken");

	res.send(await createUserOrder({ token }));
});

ORDER_ROUTER.delete("/", async (req, res) => {
	const { token, orderID } = req.body;
	if(typeof(token) !== "string") throw new TypeError("token must be a UserToken");
	if(typeof(orderID) !== "number" || !Number.isInteger(orderID)) throw new TypeError("orderID must be an integer");

	res.send(await cancelOrder({ token }, orderID));
});

ORDER_ROUTER.post("/addItem", async (req, res) => {
	const { token, orderID, itemID, count } = req.body;
	if(typeof(token) !== "string") throw new TypeError("token must be a UserToken");
	if(typeof(orderID) !== "number" || !Number.isInteger(orderID)) throw new TypeError("orderID must be an integer");
	if(typeof(itemID) !== "number" || !Number.isInteger(itemID)) throw new TypeError("itemID must be an integer");
	if(typeof(count) !== "number" || !Number.isInteger(count)) throw new TypeError("count must be an integer");

	res.send(await addItemToUserOrder({ token }, orderID, itemID, count));
});

ORDER_ROUTER.patch("/editItem", async (req, res) => {
	const { token, orderID, itemID, count } = req.body;
	if(typeof(token) !== "string") throw new TypeError("token must be a UserToken");
	if(typeof(orderID) !== "number" || !Number.isInteger(orderID)) throw new TypeError("orderID must be an integer");
	if(typeof(itemID) !== "number" || !Number.isInteger(itemID)) throw new TypeError("itemID must be an integer");
	if(typeof(count) !== "number" || !Number.isInteger(count)) throw new TypeError("count must be an integer");

	res.send(await editItemInUserOrder({ token }, orderID, itemID, count));
});

ORDER_ROUTER.delete("/rmItem", async (req, res) => {
	const { token, orderID, itemID, count } = req.body;
	if(typeof(token) !== "string") throw new TypeError("token must be a UserToken");
	if(typeof(orderID) !== "number" || !Number.isInteger(orderID)) throw new TypeError("orderID must be an integer");
	if(typeof(itemID) !== "number" || !Number.isInteger(itemID)) throw new TypeError("itemID must be an integer");

	res.send(await removeItemFromUserOrder({ token }, orderID, itemID));
});
