import session from 'express-session';
import { SessionStore } from '../db_funcs/DB_Interface.js';
import jwt from 'jsonwebtoken';
import loadEnv from '../loadEnv.js';
import POOL from '../db_funcs/DB_Interface.js';

const { SESSION_SECRET, JWT_PRIVATE } = process.env;

export const SESSION = session({
	secret: SESSION_SECRET,
	store: SessionStore,
	saveUninitialized: false,
	resave: true
});

export function getUserID(token) {
	if(typeof(token) !== "string") throw TypeError("token must be a valid JWT token (string)");
	return jwt.verify(token, JWT_PRIVATE)["uid"];
}

export function isUser(req, res, next) {
	const uid = getUserID(req.body.token);
	if(typeof(uid) !== "number" && !Number.isInteger(uid)) {
		return res.status(401).send("Must be logged in");
	}
	next();
}

export async function isAdmin(req, res, next) {
	const uid = getUserID(req.body.token);
	if(typeof(uid) !== "number" || !Number.isInteger(uid)) {
		return res.status(401).send("Must be logged in");
	}

	const connection = await POOL.getConnection();
	const [ result ] = await connection.query(
		`SELECT \`ID\` FROM \`Users\` WHERE \`Type\` = (SELECT \`ID\` FROM \`UserType\` WHERE \`Name\` = 'Admin') AND \`ID\` = ?;`,
		[
			uid
		]
	);
	connection.release();
	if(typeof(result[0]) === "undefined") {
		return res.status(401).send("Missing required permissions");
	}

	next();
}