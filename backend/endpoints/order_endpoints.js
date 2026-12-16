import { addItemToUserOrder, cancelOrder, createUserOrder, editItemInUserOrder, getUserOrderItems, postOrder, removeItemFromUserOrder } from '../db_funcs/DB_user.js';
import express from 'express';
import { getUserID, isUser } from '../middleware/Authentication.js';

const ORDER_ROUTER = express.Router();
export default ORDER_ROUTER; // Cant use "export default const"

ORDER_ROUTER.use(express.json());

ORDER_ROUTER.query("/", isUser, async (req, res) => {
	const { orderID } = req.body;
	if(typeof(orderID) !== "number" || !Number.isInteger(orderID)) throw new TypeError("orderID must be an integer");

	res.send(await getUserOrderItems(getUserID(req.body.token), orderID));
});

ORDER_ROUTER.post("/", isUser, async (req, res) => {
	res.send(await createUserOrder(getUserID(req.body.token)));
});

ORDER_ROUTER.delete("/", isUser, async (req, res) => {
	const { orderID } = req.body;
	if(typeof(orderID) !== "number" || !Number.isInteger(orderID)) throw new TypeError("orderID must be an integer");

	res.send(await cancelOrder(getUserID(req.body.token), orderID));
});

ORDER_ROUTER.post("/addItem", isUser, async (req, res) => {
	const { orderID, itemID, count } = req.body;
	if(typeof(orderID) !== "number" || !Number.isInteger(orderID)) throw new TypeError("orderID must be an integer");
	if(typeof(itemID) !== "number" || !Number.isInteger(itemID)) throw new TypeError("itemID must be an integer");
	if(typeof(count) !== "number" || !Number.isInteger(count)) throw new TypeError("count must be an integer");

	res.send(await addItemToUserOrder(getUserID(req.body.token), orderID, itemID, count));
});

ORDER_ROUTER.patch("/editItem", isUser, async (req, res) => {
	const { orderID, itemID, count } = req.body;
	if(typeof(orderID) !== "number" || !Number.isInteger(orderID)) throw new TypeError("orderID must be an integer");
	if(typeof(itemID) !== "number" || !Number.isInteger(itemID)) throw new TypeError("itemID must be an integer");
	if(typeof(count) !== "number" || !Number.isInteger(count)) throw new TypeError("count must be an integer");

	res.send(await editItemInUserOrder(getUserID(req.body.token), orderID, itemID, count));
});

ORDER_ROUTER.delete("/rmItem", isUser, async (req, res) => {
	const { orderID, itemID, count } = req.body;
	if(typeof(orderID) !== "number" || !Number.isInteger(orderID)) throw new TypeError("orderID must be an integer");
	if(typeof(itemID) !== "number" || !Number.isInteger(itemID)) throw new TypeError("itemID must be an integer");

	res.send(await removeItemFromUserOrder(getUserID(req.body.token), orderID, itemID));
});

ORDER_ROUTER.post("/pickup", isUser, async (req, res) => {
	const { orderID } = req.body;

	res.send(await postOrder(getUserID(req.body.token), orderID));
});

ORDER_ROUTER.post("/delivery", isUser, async (req, res) => {
	const { orderID } = req.body;

	res.send(await postOrder(getUserID(req.body.token), orderID));
});
