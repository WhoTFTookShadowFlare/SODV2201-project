import { loginUser, registerUser } from '../db_funcs/DB_public.js';
import { deleteUser, getUserDetails, updateUserDetails } from '../db_funcs/DB_user.js';
import express from 'express';
import { getUserID, isAdmin, isUser, SESSION } from '../middleware/Authentication.js';
import { isUserAdmin } from '../db_funcs/DB_admin.js';

const USER_ROUTER = express.Router();
export default USER_ROUTER; // Cant use "export default const"

USER_ROUTER.use(SESSION);
USER_ROUTER.use(express.json());

USER_ROUTER.post("/register", async (req, res) => {
	const { NameFirst, NameLast, EMail, Password } = req.body;
	if(typeof(NameFirst) !== "string") throw new TypeError("NameFirst must be a string");
	if(typeof(NameLast) !== "string") throw new TypeError("NameLast must be a string");
	if(typeof(EMail) !== "string") throw new TypeError("EMail must be a string");
	if(typeof(Password) !== "string") throw new TypeError("Password must be a string");

	const registerResult = await registerUser({ NameFirst, NameLast, EMail, Password })
	if(!registerResult.result) {
		return res.status(400).json(registerResult);
	}

	req.session.user = registerResult.token;
	res.status(200).json({ result: true, token: registerResult.token });
});

USER_ROUTER.post("/login", async (req, res) => {
	const { EMail, Password } = req.body;
	if(typeof(EMail) !== "string") throw new TypeError("EMail must be a string");
	if(typeof(Password) !== "string") throw new TypeError("Password must be a string");

	const loginResult = await loginUser({ EMail, Password });
	if(!loginResult.result) {
		return res.status(400).json(loginResult);
	}

	req.session.user = loginResult.token;
	res.status(200).json({ result: true, token: loginResult.token });
});

USER_ROUTER.delete("/delete", async (req, res) => {
	const { token } = req.body;
	if(typeof(token) !== "string") throw new TypeError("token must be a UserToken");

	res.json(await deleteUser({ token }));
});

USER_ROUTER.query("/details", isUser, async (req, res) => {
	res.send(await getUserDetails(getUserID(req.body.token)));
});

USER_ROUTER.patch("/details", isUser, async (req, res) => {
	const { NameFirst, NameLast, EMail, Password } = req.body;
	if(typeof(NameFirst) !== "string" && typeof(NameFirst) !== "undefined") throw new TypeError("NameFirst must be a string or undefined");
	if(typeof(NameLast) !== "string" && typeof(NameLast) !== "undefined") throw new TypeError("NameLast must be a string or undefined");
	if(typeof(EMail) !== "string" && typeof(EMail) !== "undefined") throw new TypeError("EMail must be a string or undefined");
	if(typeof(Password) !== "string" && typeof(Password) !== "undefined") throw new TypeError("Password must be a string or undefined");

	res.send(await updateUserDetails(getUserID(req.body.token), { NameFirst, NameLast, EMail, Password }));
});

USER_ROUTER.query("/permissions", isUser, async (req, res) => {
	res.send({ result: true, permission: await isUserAdmin(getUserID(req.body.token)) });
});
