import express, { json } from 'express';
import cors from 'cors';
import loadEnv from './loadEnv.js';
import MENU_ROUTER from './menu_endpoints.js'

const { PORT } = process.env;

if(typeof(PORT) !== "string") throw new TypeError(".env must define PORT");

const PORT_NUMBER = Number.parseInt(PORT);
if(isNaN(PORT_NUMBER)) throw new EvalError(".env PORT must be a valid integer");

const APP = express();
APP.use(cors(), json());

APP.use('/menu', MENU_ROUTER);

APP.listen(PORT_NUMBER, async (err) => {
	if(err !== undefined) throw err;
	console.log(`Started server on http://localhost:${PORT_NUMBER}`);
});
