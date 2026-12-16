import POOL from './DB_Interface.js';
import jwt from 'jsonwebtoken';

const { JWT_PRIVATE } = process.env;
if(typeof(JWT_PRIVATE) !== "string") throw new TypeError(".env must define JWT_PRIVATE");

export async function getUserDetails(uid) {
	const connection = await POOL.getConnection();
	try {
		const results = await connection.query(
			`SELECT \`NameFirst\`, \`NameLast\`, \`EMail\` FROM \`Users\` WHERE \`ID\` = ?;`,
			[ uid ]
		);

		return { result: true, details: results[0][0] }
	} catch(err) {

	} finally {
		connection.release();
	}
}

export async function updateUserDetails(uid, details) {
	const connection = await POOL.getConnection();
	try {
		const { NameFirst, NameLast, EMail, Password } = details;
		
		if(typeof(NameFirst) === "string") {
			await connection.query(
				`UPDATE \`Users\` SET \`NameFirst\` = ? WHERE \`ID\` = ?;`,
				[ NameFirst, uid ]
			);
		}
		
		if(typeof(NameLast) === "string") {
			await connection.query(
				`UPDATE \`Users\` SET \`NameLast\` = ? WHERE \`ID\` = ?;`,
				[ NameLast, uid ]
			);
		}

		if(typeof(EMail) === "string") {
			await connection.query(
				`UPDATE \`Users\` SET \`EMail\` = ? WHERE \`ID\` = ?;`,
				[ EMail, uid ]
			);
		}

		if(typeof(Password) === "string") {
			const salt = bcrypt.genSaltSync(10);
			const hash = bcrypt.hashSync(Password, salt);

			await connection.query(
				`UPDATE \`Users\` SET \`Password\` = ? WHERE \`ID\` = ?;`,
				[ hash, uid ]
			);
		}

		return { result: true }
	} catch(err) {

	} finally {
		connection.release();
	}
	
}

export async function deleteUser(UsrToken) {
	if(typeof(UsrToken) !== "object") throw new TypeError("UsrToken must be an object");
	if(typeof(UsrToken["token"]) !== "string") throw new TypeError("UsrToken.token must be a string");

	const connection = await POOL.getConnection();

	try {
		const Usr = jwt.verify(UsrToken["token"], JWT_PRIVATE);
		
		await connection.query(
			`DELETE FROM \`OrderEntry\` WHERE \`OrderID\` IN (
				SELECT \`ID\` FROM \`Order\` WHERE \`UserID\` = ?
			);`,
			[ Usr.uid ]
		);

		await connection.query(
			`DELETE FROM \`Order\` WHERE \`UserID\` = ?;`,
			[ Usr.uid ]
		);

		await connection.query(
			`DELETE FROM \`Reservations\` WHERE \`UserID\` = ?;`,
			[ Usr.uid ]
		);

		await connection.query(
			`DELETE FROM \`Users\` WHERE \`ID\` = ?;`,
			[ Usr.uid ]
		);

		return { result: true };
	} catch(err) {
		console.log(err);
		return { result: false, reason: "Invalid UsrToken" };
	} finally {
		connection.release();
	}
}

export async function createUserOrder(uid) {
	const connection = await POOL.getConnection();
	try {
		const [ results ] = await connection.query(`INSERT INTO \`Order\` (UserID, Posted) VALUES (?, false);`, [ uid ]);
		return { result: true, orderID: results.insertId };
	} catch(err) {
		console.log(err);
		return { result: false, reason: "Invalid UsrToken" };
	} finally {
		connection.release();
	}

	throw new Error("Something went severly wrong...");
}

export async function cancelOrder(uid, orderID) {
	if(typeof(orderID) !== "number" || !Number.isInteger(orderID)) throw new TypeError("orderID must be an integer");

	const connection = await POOL.getConnection();
	try {
		const [ result ] = await connection.query(
			`SELECT \`ID\` FROM \`Order\` WHERE \`UserID\` = ? AND \`ID\` = ?;`,
			[ uid, orderID]
		);
		if(typeof(result[0]) === undefined) return { result: false, reason: "This is not your order" };
		await connection.query(
			`DELETE FROM \`OrderEntry\` WHERE \`OrderID\` = ?;`,
			[ orderID ]
		);
		await connection.query(
			`DELETE FROM \`Order\` WHERE \`UserID\` = ? AND \`ID\` = ?;`,
			[ uid, orderID ]
		);
		return { result: true };
	} catch(err) {
		console.log(err);
		return { result: false, reason: "Invalid UsrToken" };
	} finally {
		connection.release();
	}

	throw new Error("Something went severly wrong...");
}

export async function addItemToUserOrder(uid, orderID, itemID, count) {
	if(typeof(orderID) !== "number" || !Number.isInteger(orderID)) throw new TypeError("orderID must be an intenger");
	if(typeof(itemID) !== "number" || !Number.isInteger(itemID)) throw new TypeError("itemID must be an integer");
	if(typeof(count) !== "number" || !Number.isInteger(count)) throw new TypeError("count must be an integer");

	const connection = await POOL.getConnection();
	try {
		const [ resultOwnerCheck ] = await connection.query(
			`SELECT \`ID\` FROM \`Order\` WHERE \`UserID\` = ? AND \`ID\` = ?;`,
			[ uid, orderID ]
		);
		if(resultOwnerCheck.length === 0) return { result: false, reason: "User does not own that order" };

		const [ itemAlreadyInOrder ] = await connection.query(
			`SELECT \`Count\` FROM \`OrderEntry\` WHERE \`OrderID\` = ? AND \`ItemID\` = ?;`,
			[ orderID, itemID ]
		);
		if(itemAlreadyInOrder.length > 0) return { result: false, reason: "Item is already in the order" };

		const addItemResult = await connection.query(
			`INSERT INTO \`OrderEntry\` (\`OrderID\`, \`ItemID\`, \`Count\`) VALUES (?, ?, ?)`,
			[ orderID, itemID, count ]
		);

		return { result: true };
	} catch(err) {

		return { result: false, reason: "Invalid UsrToken" }
	} finally {
		connection.release();
	}

	throw new Error("Somethint went severely wrong...");
}

export async function editItemInUserOrder(uid, orderID, itemID, count) {
	if(typeof(orderID) !== "number" || !Number.isInteger(orderID)) throw new TypeError("orderID must be an intenger");
	if(typeof(itemID) !== "number" || !Number.isInteger(itemID)) throw new TypeError("itemID must be an integer");
	if(typeof(count) !== "number" || !Number.isInteger(count)) throw new TypeError("count must be an integer");

	const connection = await POOL.getConnection();
	try {
		const [ resultOwnerCheck ] = await connection.query(
			`SELECT \`ID\` FROM \`Order\` WHERE \`UserID\` = ? AND \`ID\` = ?;`,
			[ uid, orderID ]
		);
		if(resultOwnerCheck.length === 0) return { result: false, reason: "User does not own that order" };

		const [ itemAlreadyInOrder ] = await connection.query(
			`SELECT \`Count\` FROM \`OrderEntry\` WHERE \`OrderID\` = ? AND \`ItemID\` = ?;`,
			[ orderID, itemID ]
		);
		if(itemAlreadyInOrder.length === 0) return { result: false, reason: "Item is not in the order" };

		const editItemResult = await connection.query(
			`UPDATE \`OrderEntry\` SET \`Count\` = ? WHERE \`OrderID\` = ? AND \`ItemID\` = ?;`,
			[ count, orderID, itemID ]
		);

		return { result: true };
	} catch(err) {

		return { result: false, reason: "Invalid UsrToken" }
	} finally {
		connection.release();
	}

	throw new Error("Somethint went severely wrong...");
}

export async function getUserOrderItems(uid, orderID) {
	if(typeof(orderID) !== "number" || !Number.isInteger(orderID)) throw new TypeError("orderID must be an intenger");

	const connection = await POOL.getConnection();
	try {
		const [ resultOwnerCheck ] = await connection.query(
			`SELECT \`ID\` FROM \`Order\` WHERE \`UserID\` = ? AND \`ID\` = ?;`,
			[ uid, orderID ]
		);
		if(resultOwnerCheck.length === 0) return { result: false, reason: "User does not own that order" };

		const [ items ] = await connection.query(
			`SELECT \`OrderEntry\`.\`Count\`, \`Menu\`.\`ID\`, \`Menu\`.\`Name\`, \`Menu\`.\`Price\` FROM \`OrderEntry\`
				LEFT JOIN \`Menu\` ON \`OrderEntry\`.\`ItemID\` = \`Menu\`.\`ID\`
				WHERE OrderID = ?;`,
			[ orderID ]
		);

		return { result: true, items };
	} catch(err) {
		console.log(err);
		return { result: false, reason: "Invalid UsrToken" };
	} finally {
		connection.release();
	}

	throw new Error("Something went severly wrong...");
}

export async function removeItemFromUserOrder(uid, orderID, itemID) {
	if(typeof(orderID) !== "number" || !Number.isInteger(orderID)) throw new TypeError("orderID must be an intenger");
	if(typeof(itemID) !== "number" || !Number.isInteger(itemID)) throw new TypeError("itemID must be an integer");

	const connection = await POOL.getConnection();
	try {
		const [ resultOwnerCheck ] = await connection.query(
			`SELECT \`ID\` FROM \`Order\` WHERE \`UserID\` = ? AND \`ID\` = ?;`,
			[ uid, orderID ]
		);
		if(resultOwnerCheck.length === 0) return { result: false, reason: "User does not own that order" };

		const [ itemAlreadyInOrder ] = await connection.query(
			`SELECT \`Count\` FROM \`OrderEntry\` WHERE \`OrderID\` = ? AND \`ItemID\` = ?;`,
			[ orderID, itemID ]
		);
		if(itemAlreadyInOrder.length === 0) return { result: false, reason: "Item is not in the order" };

		const rmItemResult = await connection.query(
			`DELETE FROM \`OrderEntry\` WHERE \`orderID\` = ? AND \`itemID\` = ?;`,
			[ orderID, itemID ]
		);

		return { result: true };
	} catch(err) {

		return { result: false, reason: "Invalid UsrToken" }
	} finally {
		connection.release();
	}

	throw new Error("Somethint went severely wrong...");
}

export async function postOrder(uid, orderID) {
	if(typeof(uid) !== "number" || !Number.isInteger(uid)) throw new TypeError("uid must be a integer");
	if(typeof(orderID) !== "number" || !Number.isInteger(orderID)) throw new TypeError("orderID must be a integer");

	const connection = await POOL.getConnection();
	try {
		const [ resultOwnerCheck ] = await connection.query(
			`SELECT \`ID\` FROM \`Order\` WHERE \`UserID\` = ? AND \`ID\` = ?;`,
			[ uid, orderID ]
		);
		if(resultOwnerCheck.length === 0) return { result: false, reason: "User does not own that order" };

		const [ postResult ] = await connection.query(
			`UPDATE \`Order\` SET \`Posted\` = True WHERE \`UserID\` = ? AND \`OrderID\` = ?;`,
			[ uid, orderID ]
		);

		return { result: true };
	} catch(err) {
		return { result: false, reason: "Invalid UsrToken" }
	} finally {
		connection.release();
	}
}

export async function makeReservation(uid, Details) {
	const { NumGuests, DateTime, Event } = Details;
	if(typeof(NumGuests) !== "number" || !Number.isInteger(NumGuests) || NumGuests <= 0) throw new TypeError("NumGuests must be an integer above 0");
	if(typeof(DateTime) !== "object" || !(DateTime instanceof Date)) throw new TypeError("DateTime must be an instance of Date");
	if(typeof(Event) !== "string" && typeof(Event) !== "undefined") throw new TypeError("Event must be a string or undefined");

	const connection = await POOL.getConnection();
	try {
		const [ results ] = await connection.query(
			`INSERT INTO \`Reservations\` (UserID, NumGuests, DateTime, Event) VALUES (?, ?, ?, ?);`,
			[
				uid, NumGuests,
				DateTime.toISOString().slice(0, 19).replace('T', ' '),
				typeof(Event) === "string" ? Event : null
			]
		);
		return { result: true };
	} catch(err) {
		console.log(err);
		return { result: false, reason: "Invalid UsrToken" };
	} finally {
		connection.release();
	}

	throw new Error("Something went severly wrong...");
}

export async function getReservations(uid) {
	const connection = await POOL.getConnection();
	try {
		const [ results ] = await connection.query(
			`SELECT \`NumGuests\`, \`DateTime\`, \`Event\` FROM \`Reservations\` WHERE \`UserID\` = ?;`,
			[ uid ]
		);
		return { result: true, reservations: results };
	} catch(err) {
		console.log(err);
		return { result: false, reason: "Invalid UsrToken" };
	} finally {
		connection.release();
	}

	throw new Error("Something went severly wrong...");
}

export async function cancelReservation(uid, date) {
	if(typeof(date) !== "object" || !(date instanceof Date)) throw new TypeError("date must be an instance of Date");
	
	const connection = await POOL.getConnection();
	try {
		const [ results ] = await connection.query(
			`DELETE FROM \`Reservations\` WHERE \`UserID\` = ? AND \`DateTime\` = ?;`,
			[ uid, date.toISOString().slice(0, 19).replace('T', ' ') ]
		);
		return { result: true };
	} catch(err) {
		console.log(err);
		return { result: false, reason: "Invalid UsrToken" };
	} finally {
		connection.release();
	}

	throw new Error("Something went severly wrong...");
}

export async function editReservation(uid, date, changes) {
	if(typeof(date) !== "object" || !(date instanceof Date)) throw new TypeError("date must be an instance of Date");

	const connection = await POOL.getConnection();
	try {
		const { NewDateTime, NewNumGuests, NewEvent } = changes;

		if(typeof(NewNumGuests) === "number") {
			await connection.query(
				`UPDATE \`Reservations\` SET \`NumGuests\` = ? WHERE \`UserID\` = ? AND \`DateTime\` = ?;`,
				[
					NewNumGuests, uid,
					date.toISOString().slice(0, 19).replace('T', ' ')
				]
			);
		}

		if(typeof(NewEvent) === "string") {
			await connection.query(
				`UPDATE \`Reservations\` SET \`Event\` = ? WHERE \`UserID\` = ? AND \`DateTime\` = ?`,
				[
					NewEvent, uid,
					date.toISOString().slice(0, 19).replace('T', ' ')
				]
			);
		} else if(NewEvent === null) {
			await connection.query(
				`UPDATE \`Reservations\` SET \`Event\` = NULL WHERE \`UserID\` = ? AND \`DateTime\` = ?`,
				[
					uid,
					date.toISOString().slice(0, 19).replace('T', ' ')
				]
			);
		}

		// Keep this one last to simplify code
		if(typeof(NewDateTime) !== "undefined") {
			await connection.query(
				`UPDATE \`Reservations\` SET \`DateTime\` = ? WHERE \`UserID\` = ? AND \`DateTime\` = ?;`,
				[
					NewDateTime.toISOString().slice(0, 19).replace('T', ' '),
					uid,
					date.toISOString().slice(0, 19).replace('T', ' ')
				]
			);
		}

		return { result: true };
	} catch(err) {

		return { result: false };
	} finally {
		connection.release();
	}

	throw new Error("Something went severly wrong...");
}
