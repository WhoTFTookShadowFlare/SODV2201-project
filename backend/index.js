import express from 'express';
import loadEnv from './loadEnv.js';
import MENU_ROUTER from './endpoints/menu_endpoints.js';
import USER_ROUTER from './endpoints/user_endpoints.js';
import ORDER_ROUTER from './endpoints/order_endpoints.js';
import RESERVATION_ROUTER from './endpoints/reservation_endpoints.js';
import cors from 'cors';
import { SESSION } from './middleware/Authentication.js';

const { PORT } = process.env;

if(typeof(PORT) !== "string") throw new TypeError(".env must define PORT");

const PORT_NUMBER = Number.parseInt(PORT);
if(isNaN(PORT_NUMBER)) throw new EvalError(".env PORT must be a valid integer");

const APP = express();

APP.use(cors({
	origin: "*"
}));
APP.use(express.json());
APP.use(SESSION);

APP.use((err, req, res, next) => {
	console.error(err);
	if(err instanceof TypeError) res.status(400);
	else res.status(500);
	res.send(err);
});

APP.use('/menu', MENU_ROUTER);
APP.use('/user', USER_ROUTER);
APP.use('/order', ORDER_ROUTER);
APP.use('/reservation', RESERVATION_ROUTER);

APP.listen(PORT_NUMBER, async (err) => {
	if(err !== undefined) throw err;
	console.log(`Started server on http://localhost:${PORT_NUMBER}`);
});
