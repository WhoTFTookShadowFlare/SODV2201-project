import express, { json } from 'express';
import cors from 'cors';
import loadEnv from './loadEnv.js';
import { getIngredients, getTags, loginUser, registerUser } from './DB.js';

const { PORT } = process.env;


if(typeof(PORT) !== "string") throw new TypeError(".env must define PORT");

const PORT_NUMBER = Number.parseInt(PORT);
if(isNaN(PORT_NUMBER)) throw new EvalError(".env PORT must be a valid integer");

const APP = express();
APP.use(cors(), json());

APP.listen(PORT_NUMBER, async (err) => {
	if(err !== undefined) throw err;
	console.log(`Started server on http://localhost:${PORT_NUMBER}`);

	// console.log(await registerUser({ "NameFirst": "John", "NameLast": "Example", "EMail": "john@example.com", "Password": "testPassword" }));
	console.log(await loginUser({ "EMail": "john@example.com", "Password": "testPassword" }));
});
