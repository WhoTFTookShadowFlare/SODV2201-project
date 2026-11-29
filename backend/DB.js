import loadEnv from './loadEnv.js';
import { createPool } from 'mysql2/promise';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';

const { DB_IP, DB_USER, DB_PASSWD, JWT_PRIVATE } = process.env;
if(typeof(DB_IP) !== "string") throw new TypeError(".env must define DB_IP");
if(typeof(DB_USER) !== "string") throw new TypeError(".env must define DB_USER");
if(typeof(DB_PASSWD) !== "string") throw new TypeError(".env must define DB_PASSWD");
if(typeof(JWT_PRIVATE) !== "string") throw new TypeError(".env must define JWT_PRIVATE");

const DB_PORT = isNaN(Number.parseInt(process.env.DB_PORT)) ? 3306 : Number.parseInt(process.env.DB_PORT);

const POOL = createPool({
	host: DB_IP,
	port: DB_PORT,

	user: DB_USER,
	password: DB_PASSWD,

	database: "ResterauntMGMT"
});

export async function getItemIngredients(itemID) {
	if(typeof(itemID) !== "number") throw new TypeError("itemID must be a number");
	const connection = await POOL.getConnection();
	const results = connection.query(
		`SELECT \`FoodIngredients\`.\`Name\` FROM \`Menu\`
		LEFT JOIN \`MenuItemIngredients\` ON \`Menu\`.\`ID\` = \`MenuItemIngredients\`.\`ItemID\`
		LEFT JOIN \`FoodIngredients\` ON \`MenuItemIngredients\`.\`IngredientId\` = \`FoodIngredients\`.\`ID\`
		WHERE \`Menu\`.\`ID\` = ?;`,
		[ itemID ]
	);
	connection.release();

	if((await results)[0].length > 0) return { result: true, ingredients: (await results)[0] }
	return { result: false, reason: "No item with ID" }
}

export async function getItemTags(itemID) {
	if(typeof(itemID) !== "number") throw new TypeError("itemID must be a number");
	const connection = await POOL.getConnection();
	const results = connection.query(
		`SELECT \`FoodTags\`.\`Name\` FROM \`Menu\`
		LEFT JOIN \`MenuItemTags\` ON \`Menu\`.\`ID\` = \`MenuItemTags\`.\`ItemID\`
		LEFT JOIN \`FoodTags\` ON \`MenuItemTags\`.\`TagID\` = \`FoodTags\`.\`ID\`
		WHERE \`Menu\`.\`ID\` = ?;`,
		[ itemID ]
	);
	connection.release();

	if((await results)[0].length > 0) return { result: true, tags: (await results)[0] }
	return { result: false, reason: "No item with ID" }
}

export async function getItemName(itemID) {
	if(typeof(itemID) !== "number") throw new TypeError("itemID must be a number");
	const connection = await POOL.getConnection();
	const results = connection.query(
		`SELECT \`Name\` FROM \`Menu\` WHERE ID = ?;`,
		[ itemID ]
	);
	connection.release();

	if((await results)[0].length > 0) return { result: true, name: (await results)[0][0]["Name"] }
	return { result: false, reason: "No item with ID" }
}

export async function getMenuItems() {
	const connection = await POOL.getConnection();
	const results = connection.query(
		`SELECT * FROM \`Menu\`;`,
		[ ]
	);
	connection.release();

	return (await results)[0];
}

export async function registerUser(UserData) {
	const { NameFirst, NameLast, EMail, Password } = UserData;
	if(typeof(NameFirst) !== "string") throw new TypeError("NameFirst must be a string");
	if(typeof(NameLast) !== "string") throw new TypeError("NameLast must be a string");
	if(typeof(EMail) !== "string") throw new TypeError("EMail must be a string");
	if(typeof(Password) !== "string") throw new TypeError("Password must be a string");

	const salt = bcrypt.genSaltSync(10);
	const hash = bcrypt.hashSync(Password, salt);

	const connection = await POOL.getConnection();
	try {
		const createResults = connection.query(
			`INSERT INTO \`Users\` (\`NameFirst\`, \`NameLast\`, \`EMail\`, \`Password\`, \`Type\`) VALUES
			(?, ?, ?, ?, 1)
			`,
			[ NameFirst, NameLast, EMail, hash ]
		)
		
		let token = jwt.sign({ uid: (await createResults)[0].insertId }, JWT_PRIVATE, { expiresIn: 1000 * 3600 * 24 * 7 })
		return { result: true, token };
	} catch(err) {
		console.error(err)
		return { error: "EMail already in use" };
	} finally {
		connection.release();
	}
}

export async function loginUser(AccountCredentials) {
	const { EMail, Password } = AccountCredentials;
	if(typeof(EMail) !== "string") throw new TypeError("EMail must be a string");
	if(typeof(Password) !== "string") throw new TypeError("Password must be a string");
	
	const connection = await POOL.getConnection();
	const DB_RESULT = (await connection.query(`SELECT \`Password\`, \`ID\` FROM \`Users\` WHERE \`EMail\`=?`, [ EMail ]))[0][0];
	connection.release();
	if(typeof(DB_RESULT) === "undefined") return { result: false, reason: `No account with EMail ${EMail}` };
	const PASSWD_HASH = DB_RESULT["Password"];
	
	if(!bcrypt.compareSync(Password, PASSWD_HASH)) return { error: "Incorrect password" };

	let token = jwt.sign({ uid: DB_RESULT["ID"] }, JWT_PRIVATE, { expiresIn: 1000 * 3600 * 24 * 7 });
	return { result: true, token };
}

export async function getUserDetails(UsrToken) {
	if(typeof(UsrToken) !== "object") throw new TypeError("UsrToken must be an object");
	if(typeof(UsrToken["token"]) !== "string") throw new TypeError("UsrToken.token must be a string");

	const connection = await POOL.getConnection();
	try {
		const Usr = jwt.verify(UsrToken["token"], JWT_PRIVATE);
		
		const results = await connection.query(
			`SELECT \`NameFirst\`, \`NameLast\`, \`EMail\` FROM \`Users\` WHERE \`ID\` = ?;`,
			[ Usr.uid ]
		);

		return { result: true, details: results[0][0] }
	} catch(err) {

	} finally {
		connection.release();
	}
}

export async function updateUserDetails(UsrToken, details) {
	if(typeof(UsrToken) !== "object") throw new TypeError("UsrToken must be an object");
	if(typeof(UsrToken["token"]) !== "string") throw new TypeError("UsrToken.token must be a string");

	const connection = await POOL.getConnection();
	try {

		const Usr = jwt.verify(UsrToken["token"], JWT_PRIVATE);
		const { NameFirst, NameLast, EMail, Password } = details;
		
		if(typeof(NameFirst) === "string") {
			connection.query(
				`UPDATE \`Users\` SET \`NameFirst\` = ? WHERE \`ID\` = ?;`,
				[ NameFirst, Usr.uid ]
			);
		}
		
		if(typeof(NameLast) === "string") {
			connection.query(
				`UPDATE \`Users\` SET \`NameLast\` = ? WHERE \`ID\` = ?;`,
				[ NameLast, Usr.uid ]
			);
		}

		if(typeof(EMail) === "string") {
			connection.query(
				`UPDATE \`Users\` SET \`EMail\` = ? WHERE \`ID\` = ?;`,
				[ EMail, Usr.uid ]
			);
		}

		if(typeof(Password) === "string") {
			const salt = bcrypt.genSaltSync(10);
			const hash = bcrypt.hashSync(Password, salt);

			connection.query(
				`UPDATE \`Users\` SET \`Password\` = ? WHERE \`ID\` = ?;`,
				[ hash, Usr.uid ]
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
		
		connection.query(
			`DELETE FROM \`OrderEntry\` WHERE \`OrderID\` IN (
				SELECT \`ID\` FROM \`Order\` WHERE \`UserID\` = ?
			);`,
			[ Usr.uid ]
		);

		connection.query(
			`DELETE FROM \`Order\` WHERE \`UserID\` = ?;`,
			[ Usr.uid ]
		);

		connection.query(
			`DELETE FROM \`Reservations\` WHERE \`UserID\` = ?;`,
			[ Usr.uid ]
		);

		connection.query(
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

export async function createUserOrder(UsrToken) {
	if(typeof(UsrToken) !== "object") throw new TypeError("UsrToken must be an object");
	if(typeof(UsrToken["token"]) !== "string") throw new TypeError("UsrToken.token must be a string");

	const connection = await POOL.getConnection();
	try {
		const Usr = jwt.verify(UsrToken["token"], JWT_PRIVATE);
		const [ results ] = await connection.query(`INSERT INTO \`Order\` (UserID) VALUES (?);`, [ Usr["uid"] ]);
		return { result: true, orderID: results.insertId };
	} catch(err) {
		console.log(err);
		return { result: false, reason: "Invalid UsrToken" };
	} finally {
		connection.release();
	}

	throw new Error("Something went severly wrong...");
}

export async function cancelOrder(UsrToken, orderID) {
	if(typeof(UsrToken) !== "object") throw new TypeError("UsrToken must be an object");
	if(typeof(UsrToken["token"]) !== "string") throw new TypeError("UsrToken.token must be a string");

	if(typeof(orderID) !== "number" || !Number.isInteger(orderID)) throw new TypeError("orderID must be an integer");

	const connection = await POOL.getConnection();
	try {
		const Usr = jwt.verify(UsrToken["token"], JWT_PRIVATE);
		connection.query(
			`DELETE FROM \`Order\` WHERE \`UserID\` = ? AND \`ID\` = ?;`,
			[ Usr.uid, orderID ]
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

export async function addItemToUserOrder(UsrToken, orderID, itemID, count) {
	if(typeof(UsrToken) !== "object") throw new TypeError("UsrToken must be an object");
	if(typeof(UsrToken["token"]) !== "string") throw new TypeError("UsrToken.token must be a string");

	if(typeof(orderID) !== "number" || !Number.isInteger(orderID)) throw new TypeError("orderID must be an intenger");
	if(typeof(itemID) !== "number" || !Number.isInteger(itemID)) throw new TypeError("itemID must be an integer");
	if(typeof(count) !== "number" || !Number.isInteger(count)) throw new TypeError("count must be an integer");

	const connection = await POOL.getConnection();
	try {
		const Usr = jwt.verify(UsrToken["token"], JWT_PRIVATE);
		const [ resultOwnerCheck ] = await connection.query(
			`SELECT \`ID\` FROM \`Order\` WHERE \`UserID\` = ? AND \`ID\` = ?;`,
			[ Usr["uid"], orderID ]
		);
		if(resultOwnerCheck.length === 0) return { result: false, reason: "User does not own that order" };

		const [ itemAlreadyInOrder ] = await connection.query(
			`SELECT \`Count\` FROM \`OrderEntry\` WHERE \`OrderID\` = ? AND \`ItemID\` = ?;`,
			[ orderID, itemID ]
		);
		if(itemAlreadyInOrder.length > 0) return { result: false, reason: "Item is already in the order" };

		const addItemResult = connection.query(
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

export async function editItemInUserOrder(UsrToken, orderID, itemID, count) {
	if(typeof(UsrToken) !== "object") throw new TypeError("UsrToken must be an object");
	if(typeof(UsrToken["token"]) !== "string") throw new TypeError("UsrToken.token must be a string");

	if(typeof(orderID) !== "number" || !Number.isInteger(orderID)) throw new TypeError("orderID must be an intenger");
	if(typeof(itemID) !== "number" || !Number.isInteger(itemID)) throw new TypeError("itemID must be an integer");
	if(typeof(count) !== "number" || !Number.isInteger(count)) throw new TypeError("count must be an integer");

	const connection = await POOL.getConnection();
	try {
		const Usr = jwt.verify(UsrToken["token"], JWT_PRIVATE);
		const [ resultOwnerCheck ] = await connection.query(
			`SELECT \`ID\` FROM \`Order\` WHERE \`UserID\` = ? AND \`ID\` = ?;`,
			[ Usr["uid"], orderID ]
		);
		if(resultOwnerCheck.length === 0) return { result: false, reason: "User does not own that order" };

		const [ itemAlreadyInOrder ] = await connection.query(
			`SELECT \`Count\` FROM \`OrderEntry\` WHERE \`OrderID\` = ? AND \`ItemID\` = ?;`,
			[ orderID, itemID ]
		);
		if(itemAlreadyInOrder.length === 0) return { result: false, reason: "Item is not in the order" };

		const editItemResult = connection.query(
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

export async function getUserOrderItems(UsrToken, orderID) {
	if(typeof(UsrToken) !== "object") throw new TypeError("UsrToken must be an object");
	if(typeof(UsrToken["token"]) !== "string") throw new TypeError("UsrToken.token must be a string");

	if(typeof(orderID) !== "number" || !Number.isInteger(orderID)) throw new TypeError("orderID must be an intenger");

	const connection = await POOL.getConnection();
	try {
		const Usr = jwt.verify(UsrToken["token"], JWT_PRIVATE);
		const [ resultOwnerCheck ] = await connection.query(
			`SELECT \`ID\` FROM \`Order\` WHERE \`UserID\` = ? AND \`ID\` = ?;`,
			[ Usr["uid"], orderID ]
		);
		if(resultOwnerCheck.length === 0) return { result: false, reason: "User does not own that order" };

		const [ items ] = await connection.query(
			`SELECT \`OrderEntry\`.\`Count\`, \`Menu\`.\`ID\` FROM \`OrderEntry\`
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

export async function removeItemFromUserOrder(UsrToken, orderID, itemID) {
	if(typeof(UsrToken) !== "object") throw new TypeError("UsrToken must be an object");
	if(typeof(UsrToken["token"]) !== "string") throw new TypeError("UsrToken.token must be a string");

	if(typeof(orderID) !== "number" || !Number.isInteger(orderID)) throw new TypeError("orderID must be an intenger");
	if(typeof(itemID) !== "number" || !Number.isInteger(itemID)) throw new TypeError("itemID must be an integer");

	const connection = await POOL.getConnection();
	try {
		const Usr = jwt.verify(UsrToken["token"], JWT_PRIVATE);
		const [ resultOwnerCheck ] = await connection.query(
			`SELECT \`ID\` FROM \`Order\` WHERE \`UserID\` = ? AND \`ID\` = ?;`,
			[ Usr["uid"], orderID ]
		);
		if(resultOwnerCheck.length === 0) return { result: false, reason: "User does not own that order" };

		const [ itemAlreadyInOrder ] = await connection.query(
			`SELECT \`Count\` FROM \`OrderEntry\` WHERE \`OrderID\` = ? AND \`ItemID\` = ?;`,
			[ orderID, itemID ]
		);
		if(itemAlreadyInOrder.length === 0) return { result: false, reason: "Item is not in the order" };

		const rmItemResult = connection.query(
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

export async function makeReservation(UsrToken, Details) {
	if(typeof(UsrToken) !== "object") throw new TypeError("UsrToken must be an object");
	if(typeof(UsrToken["token"]) !== "string") throw new TypeError("UsrToken.token must be a string");
	
	const { NumGuests, DateTime } = Details;
	if(typeof(NumGuests) !== "number" || !Number.isInteger(NumGuests) || NumGuests <= 0) throw new TypeError("NumGuests must be an integer above 0");
	if(typeof(DateTime) !== "object" || !(DateTime instanceof Date)) throw new TypeError("DateTime must be an instance of Date");

	const connection = await POOL.getConnection();
	try {
		const Usr = jwt.verify(UsrToken["token"], JWT_PRIVATE);
		const [ results ] = await connection.query(
			`INSERT INTO \`Reservations\` (UserID, NumGuests, DateTime) VALUES (?, ?, ?);`,
			[
				Usr["uid"], NumGuests,
				`${DateTime.getUTCFullYear()}-${DateTime.getUTCMonth()}-${DateTime.getUTCDate()} ${DateTime.getUTCHours()}:${DateTime.getUTCMinutes()}:00`
			]
		);
		return { result: true, reservationID: results.insertId };
	} catch(err) {
		console.log(err);
		return { result: false, reason: "Invalid UsrToken" };
	} finally {
		connection.release();
	}

	throw new Error("Something went severly wrong...");
}

export async function getReservations(UsrToken) {
	if(typeof(UsrToken) !== "object") throw new TypeError("UsrToken must be an object");
	if(typeof(UsrToken["token"]) !== "string") throw new TypeError("UsrToken.token must be a string");
	
	const connection = await POOL.getConnection();
	try {
		const Usr = jwt.verify(UsrToken["token"], JWT_PRIVATE);
		const [ results ] = await connection.query(
			`SELECT \`NumGuests\`, \`DateTime\` FROM \`Reservations\` WHERE \`UserID\` = ?;`,
			[ Usr.uid ]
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

export async function cancelReservation(UsrToken, date) {
	if(typeof(UsrToken) !== "object") throw new TypeError("UsrToken must be an object");
	if(typeof(UsrToken["token"]) !== "string") throw new TypeError("UsrToken.token must be a string");

	if(typeof(date) !== "object" || !(date instanceof Date)) throw new TypeError("date must be an instance of Date");
	
	const connection = await POOL.getConnection();
	try {
		const Usr = jwt.verify(UsrToken["token"], JWT_PRIVATE);
		const [ results ] = await connection.query(
			`DELETE FROM \`Reservations\` WHERE \`UserID\` = ? AND \`DateTime\` = ?;`,
			[ Usr.uid, `${date.getUTCFullYear()}-${date.getUTCMonth()}-${date.getUTCDate()} ${date.getUTCHours()}:${date.getUTCMinutes()}:00` ]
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

export async function editReservation(UsrToken, date, changes) {
	if(typeof(UsrToken) !== "object") throw new TypeError("UsrToken must be an object");
	if(typeof(UsrToken["token"]) !== "string") throw new TypeError("UsrToken.token must be a string");

	if(typeof(date) !== "object" || !(date instanceof Date)) throw new TypeError("date must be an instance of Date");

	const connection = await POOL.getConnection();
	try {
		const Usr = jwt.verify(UsrToken["token"], JWT_PRIVATE);
		const { NewDateTime, NewNumGuests } = changes;

		if(typeof(NewNumGuests) !== "undefined") {
			connection.query(
				`UPDATE \`Reservations\` SET \`NumGuests\` = ? WHERE \`UserID\` = ? AND \`DateTime\` = ?;`,
				[
					NewNumGuests, Usr.uid,
					`${date.getUTCFullYear()}-${date.getUTCMonth()}-${date.getUTCDate()} ${date.getUTCHours()}:${date.getUTCMinutes()}:00`
				]
			);
		}

		// Keep this one last to simplify code
		if(typeof(NewDateTime) !== "undefined") {
			connection.query(
				`UPDATE \`Reservations\` SET \`DateTime\` = ? WHERE \`UserID\` = ? AND \`DateTime\` = ?;`,
				[
					`${NewDateTime.getUTCFullYear()}-${NewDateTime.getUTCMonth()}-${NewDateTime.getUTCDate()} ${NewDateTime.getUTCHours()}:${NewDateTime.getUTCMinutes()}:00`,
					Usr.uid,
					`${date.getUTCFullYear()}-${date.getUTCMonth()}-${date.getUTCDate()} ${date.getUTCHours()}:${date.getUTCMinutes()}:00`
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
