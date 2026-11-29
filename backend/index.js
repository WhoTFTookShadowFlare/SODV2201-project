import express, { json } from 'express';
import cors from 'cors';
import loadEnv from './loadEnv.js';
import { addItemToUserOrder, cancelReservation, createUserOrder, deleteUser, getMenuItems, getReservations, getUserOrderItems, loginUser, makeReservation, registerUser } from './DB.js';

const { PORT } = process.env;

if(typeof(PORT) !== "string") throw new TypeError(".env must define PORT");

const PORT_NUMBER = Number.parseInt(PORT);
if(isNaN(PORT_NUMBER)) throw new EvalError(".env PORT must be a valid integer");

const APP = express();
APP.use(cors(), json());

APP.listen(PORT_NUMBER, async (err) => {
	if(err !== undefined) throw err;
	console.log(`Started server on http://localhost:${PORT_NUMBER}`);

	console.log(await getMenuItems());

	// const UsrToken = await registerUser({ "NameFirst": "John", "NameLast": "Example", "EMail": "john@example.com", "Password": "testPassword" });
	const UsrToken = await loginUser({ "EMail": "john@example.com", "Password": "testPassword" });
	// console.log(await makeReservation(UsrToken, { NumGuests: 5, DateTime: new Date(2027, 5, 5, 17, 0, 0, 0) }));
	console.log(await getReservations(UsrToken));
	console.log(await cancelReservation(UsrToken, new Date(2027, 5, 5, 17, 0, 0, 0)));
	console.log(await getReservations(UsrToken));
});
