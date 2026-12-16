import { cancelReservation, editReservation, getReservations, makeReservation } from '../db_funcs/DB_user.js';
import { forceCancelReservation, forceFetchReservation } from '../db_funcs/DB_admin.js';
import express from 'express';
import { getUserID, isAdmin, isUser } from '../middleware/Authentication.js';

const RESERVATION_ROUTER = express.Router();
export default RESERVATION_ROUTER; // Cant use "export default const"

RESERVATION_ROUTER.use(express.json());

RESERVATION_ROUTER.post("/", isUser, async (req, res) => {
	const { NumGuests, DateTime, Event } = req.body;
	if(typeof(NumGuests) !== "number" || !Number.isInteger(NumGuests) || NumGuests <= 0) throw new TypeError("orderID must be an integer above 0");
	if(typeof(DateTime) !== "string") throw new TypeError("DateTime must be a valid Date string");
	if(typeof(Event) !== "string" && typeof(Event) !== "undefined") throw new TypeError("Event must be a string or undefined");

	res.send(await makeReservation(getUserID(req.body.token), { NumGuests, DateTime: new Date(DateTime), Event }));
});

RESERVATION_ROUTER.query("/", isUser, async (req, res) => {
	res.send(await getReservations(getUserID(req.body.token)));
});

RESERVATION_ROUTER.delete("/", isUser, async (req, res) => {
	const { DateTime } = req.body;
	if(typeof(DateTime) !== "string") throw new TypeError("DateTime must be a valid Date string");
	
	res.send(await cancelReservation(getUserID(req.body.token), new Date(DateTime)));
});

RESERVATION_ROUTER.patch("/", isUser, async (req, res) => {
	const { DateTime, NewDateTime, NewNumGuests, NewEvent } = req.body;
	if(typeof(DateTime) !== "string") throw new TypeError("DateTime must be a valid Date string");
	if(typeof(NewDateTime) !== "string" && typeof(NewDateTime) !== "undefined") throw new TypeError("NewDateTime must be a string or undefined");
	if((typeof(NewNumGuests) !== "number" && !Number.isInteger(NewNumGuests)) && typeof(NewNumGuests) !== "undefined")
		throw new TypeError("NewNumGuests must be an integer or undefined");
	if(typeof(NewEvent) !== "string" && typeof(NewEvent) !== "undefined" && NewEvent !== null)
		throw new TypeError("Event must be a string, null or undefined");
	
	res.send(await editReservation(getUserID(req.body.token), new Date(DateTime), {
		NewDateTime: typeof(NewDateTime) === "undefined" ? undefined : new Date(NewDateTime),
		NewNumGuests, NewEvent
	}));
});

RESERVATION_ROUTER.query("/force", isAdmin, async (req, res) => {
	const { userID } = req.body;
	if(typeof(userID) !== "number" || !Number.isInteger("userID must be an integer"));
	
	res.send(await forceFetchReservation(getUserID(req.body.token), userID));
});

RESERVATION_ROUTER.delete("/force", isAdmin, async (req, res) => {
	const { userID, DateTime } = req.body;
	if(typeof(userID) !== "number" || !Number.isInteger("userID must be an integer"));
	if(typeof(DateTime) !== "string") throw new TypeError("DateTime must be a valid Date string");
	
	res.send(await forceCancelReservation(getUserID(req.body.token), userID, new Date(DateTime)));
});
