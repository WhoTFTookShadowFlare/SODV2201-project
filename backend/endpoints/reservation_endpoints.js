import { cancelReservation, editReservation, getReservations, makeReservation } from '../db_funcs/DB_user.js';
import { forceCancelReservation } from '../db_funcs/DB_admin.js';
import express from 'express';

const RESERVATION_ROUTER = express.Router();
export default RESERVATION_ROUTER; // Cant use "export default const"

RESERVATION_ROUTER.use(express.json());

RESERVATION_ROUTER.post("/", async (req, res) => {
	const { token, NumGuests, DateTime, Event } = req.body;
	if(typeof(token) !== "string") throw new TypeError("token must be a UserToken");
	if(typeof(NumGuests) !== "number" || !Number.isInteger(NumGuests) || NumGuests <= 0) throw new TypeError("orderID must be an integer above 0");
	if(typeof(DateTime) !== "string") throw new TypeError("DateTime must be a valid Date string");
	if(typeof(Event) !== "string" && typeof(Event) !== "undefined") throw new TypeError("Event must be a string or undefined");

	res.send(await makeReservation({ token }, { NumGuests, DateTime: new Date(DateTime), Event }))
});

RESERVATION_ROUTER.get("/", async (req, res) => {
	const { token } = req.body;
	if(typeof(token) !== "string") throw new TypeError("token must be a UserToken");
	
	res.send(await getReservations({ token }));
});

RESERVATION_ROUTER.delete("/", async (req, res) => {
	const { token, DateTime } = req.body;
	if(typeof(token) !== "string") throw new TypeError("token must be a UserToken");
	if(typeof(DateTime) !== "string") throw new TypeError("DateTime must be a valid Date string");
	
	res.send(await cancelReservation({ token }, new Date(DateTime)));
});

RESERVATION_ROUTER.patch("/", async (req, res) => {
	const { token, DateTime, NewDateTime, NewNumGuests, NewEvent } = req.body;
	if(typeof(token) !== "string") throw new TypeError("token must be a UserToken");
	if(typeof(DateTime) !== "string") throw new TypeError("DateTime must be a valid Date string");
	if(typeof(NewEvent) !== "string" && typeof(NewEvent) !== "undefined" && NewEvent !== null)
		throw new TypeError("Event must be a string, null or undefined");
	
	res.send(await editReservation({ token }, new Date(DateTime), {
		NewDateTime: typeof(NewDateTime) === "undefined" ? undefined : new Date(NewDateTime),
		NewNumGuests, NewEvent
	}));
});


RESERVATION_ROUTER.delete("/force", async (req, res) => {
	const { token, userID, DateTime } = req.body;
	if(typeof(token) !== "string") throw new TypeError("token must be a UserToken");
	if(typeof(userID) !== "number" || !Number.isInteger("userID must be an integer"));
	if(typeof(DateTime) !== "string") throw new TypeError("DateTime must be a valid Date string");
	
	res.send(await forceCancelReservation({ token }, userID, new Date(DateTime)));
});
