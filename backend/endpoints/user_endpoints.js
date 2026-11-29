import { deleteUser, getUserDetails, loginUser, registerUser, updateUserDetails } from '../DB.js';
import express, { json } from 'express';

const USER_ROUTER = express.Router();
export default USER_ROUTER; // Cant use "export default const"

USER_ROUTER.use(json());

USER_ROUTER.post("/register", async (req, res) => {
	const { NameFirst, NameLast, EMail, Password } = req.body;
	if(typeof(NameFirst) !== "string") throw new TypeError("NameFirst must be a string");
	if(typeof(NameLast) !== "string") throw new TypeError("NameLast must be a string");
	if(typeof(EMail) !== "string") throw new TypeError("EMail must be a string");
	if(typeof(Password) !== "string") throw new TypeError("Password must be a string");

	res.json(await registerUser({ NameFirst, NameLast, EMail, Password }));
});

USER_ROUTER.get("/login", async (req, res) => {
	const { EMail, Password } = req.body;
	if(typeof(EMail) !== "string") throw new TypeError("EMail must be a string");
	if(typeof(Password) !== "string") throw new TypeError("Password must be a string");

	res.json(await loginUser({ EMail, Password }));
});

USER_ROUTER.delete("/delete", async (req, res) => {
	const { token } = req.body;
	if(typeof(token) !== "string") throw new TypeError("token must be a UserToken");

	res.json(await deleteUser({ token }));
});

USER_ROUTER.get("/details", async (req, res) => {
	const { token } = req.body;
	if(typeof(token) !== "string") throw new TypeError("token must be a UserToken");

	res.send(await getUserDetails({ token }));
});

USER_ROUTER.patch("/details", async (req, res) => {
	const { token, NameFirst, NameLast, EMail, Password } = req.body;
	if(typeof(token) !== "string") throw new TypeError("token must be a UserToken");

	res.send(await updateUserDetails({ token }, { NameFirst, NameLast, EMail, Password }));
});
