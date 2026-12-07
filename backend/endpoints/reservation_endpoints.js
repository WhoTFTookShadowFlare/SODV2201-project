import { cancelReservation, editReservation, getReservations, makeReservation } from '../db_funcs/DB_user.js';
import { forceCancelReservation } from '../db_funcs/DB_admin.js';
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

	res.send(await makeReservation(getUserID(req.session.user), { NumGuests, DateTime: new Date(DateTime), Event }));
});

RESERVATION_ROUTER.get("/", isUser, async (req, res) => {
	res.send(await getReservations(getUserID(req.session.user)));
});

RESERVATION_ROUTER.delete("/", isUser, async (req, res) => {
	const { DateTime } = req.body;
	if(typeof(DateTime) !== "string") throw new TypeError("DateTime must be a valid Date string");
	
	res.send(await cancelReservation(getUserID(req.session.user), new Date(DateTime)));
});

RESERVATION_ROUTER.patch("/", isUser, async (req, res) => {
	const { DateTime, NewDateTime, NewNumGuests, NewEvent } = req.body;
	if(typeof(DateTime) !== "string") throw new TypeError("DateTime must be a valid Date string");
	if(typeof(NewDateTime) !== "string" && typeof(NewDateTime) !== "undefined") throw new TypeError("NewDateTime must be a string or undefined");
	if((typeof(NewNumGuests) !== "number" && !Number.isInteger(NewNumGuests)) && typeof(NewNumGuests) !== "undefined")
		throw new TypeError("NewNumGuests must be an integer or undefined");
	if(typeof(NewEvent) !== "string" && typeof(NewEvent) !== "undefined" && NewEvent !== null)
		throw new TypeError("Event must be a string, null or undefined");
	
	res.send(await editReservation(getUserID(req.session.user), new Date(DateTime), {
		NewDateTime: typeof(NewDateTime) === "undefined" ? undefined : new Date(NewDateTime),
		NewNumGuests, NewEvent
	}));
});


RESERVATION_ROUTER.delete("/force", isAdmin, async (req, res) => {
	const { userID, DateTime } = req.body;
	if(typeof(userID) !== "number" || !Number.isInteger("userID must be an integer"));
	if(typeof(DateTime) !== "string") throw new TypeError("DateTime must be a valid Date string");
	
	res.send(await forceCancelReservation(getUserID(req.session.user), userID, new Date(DateTime)));
});
