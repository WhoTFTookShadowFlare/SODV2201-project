import POOL from './Pool.js';
import jwt from 'jsonwebtoken';

const { JWT_PRIVATE } = process.env;
if(typeof(JWT_PRIVATE) !== "string") throw new TypeError(".env must define JWT_PRIVATE");

let adminTypeIdx = -1;
async function setupAdminTypeIdx() {
	if(adminTypeIdx !== -1) return;

	const connection = await POOL.getConnection();
	try {
		const [ result ] = await connection.query(
			`SELECT \`ID\` FROM \`UserType\` WHERE \`Name\` = 'Admin';`
		);
		adminTypeIdx = result[0]["ID"];
	} catch(err) {
		console.log(err);
	} finally {
		connection.release();
	}
	
}
setupAdminTypeIdx();

async function isUserAdmin(uid) {
	setupAdminTypeIdx();

	const connection = await POOL.getConnection();
	try {
		const [ result ] = await connection.query(
			`SELECT \`Type\` FROM \`Users\` WHERE \`ID\` = ?;`,
			[ uid ]
		);
		return result[0]["Type"] === adminTypeIdx;
	} catch(err) {
		console.log(err);
	} finally {
		connection.release();
	}
}

export async function addIngredients(UsrToken, ingredients) {
	if(typeof(UsrToken) !== "object") throw new TypeError("UsrToken must be an object");
	if(typeof(UsrToken["token"]) !== "string") throw new TypeError("UsrToken.token must be a string");
	if(!Array.isArray(ingredients) || ingredients.every(entry => typeof(entry) !== "string"))
		throw new TypeError("tags must be an Array[string]");

	const Usr = jwt.verify(UsrToken["token"], JWT_PRIVATE);
	if(!isUserAdmin(Usr.uid)) return { result: false, reason: "Permission denied" };

	const connection = await POOL.getConnection();

	const FAILED = [];
	
	for(let idx in ingredients) {
		try {
			const result = await connection.query(
				`INSERT INTO \`FoodIngredients\` (\`Name\`) VALUES (?);`,
				[ ingredients[idx] ]
			);
		} catch(err) {
			FAILED[FAILED.length] = ingredients[idx];
		}
	}

	connection.release();
	return { result: FAILED.length === 0, failed: FAILED, reason: FAILED.length === 0 ? undefined : "Not everything was added succesfully" };
}

export async function addTags(UsrToken, tags) {
	if(typeof(UsrToken) !== "object") throw new TypeError("UsrToken must be an object");
	if(typeof(UsrToken["token"]) !== "string") throw new TypeError("UsrToken.token must be a string");
	if(!Array.isArray(tags) || tags.every(entry => typeof(entry) !== "string"))
		throw new TypeError("ingredients must be an Array[string]");

	const Usr = jwt.verify(UsrToken["token"], JWT_PRIVATE);
	if(!isUserAdmin(Usr.uid)) return { result: false, reason: "Permission denied" };

	const connection = await POOL.getConnection();

	const FAILED = [];
	
	for(let idx in tags) {
		try {
			const result = await connection.query(
				`INSERT INTO \`FoodTags\` (\`Name\`) VALUES (?);`,
				[ tags[idx] ]
			);
		} catch(err) {
			FAILED[FAILED.length] = tags[idx];
		}
	}

	connection.release();
	return { result: FAILED.length === 0, failed: FAILED, reason: FAILED.length === 0 ? undefined : "Not everything was added succesfully" };
}

export async function rmIngredients(UsrToken, ingredients) {
	if(typeof(UsrToken) !== "object") throw new TypeError("UsrToken must be an object");
	if(typeof(UsrToken["token"]) !== "string") throw new TypeError("UsrToken.token must be a string");
	if(!Array.isArray(ingredients) || !ingredients.every(entry => typeof(entry) === "string"))
		throw new TypeError("tags must be an Array[string]");

	const Usr = jwt.verify(UsrToken["token"], JWT_PRIVATE);
	if(!isUserAdmin(Usr.uid)) return { result: false, reason: "Permission denied" };

	const connection = await POOL.getConnection();

	const FAILED = [];
	
	for(let idx in ingredients) {
		try {
			const result = await connection.query(
				`DELETE FROM \`FoodIngredients\` WHERE \`Name\` = ?;`,
				[ ingredients[idx] ]
			);
		} catch(err) {
			FAILED[FAILED.length] = ingredients[idx];
		}
	}

	connection.release();
	return { result: FAILED.length === 0, failed: FAILED, reason: FAILED.length === 0 ? undefined : "Not everything was removed succesfully (is there a dish with it?)" };
}

export async function rmTags(UsrToken, tags) {
	if(typeof(UsrToken) !== "object") throw new TypeError("UsrToken must be an object");
	if(typeof(UsrToken["token"]) !== "string") throw new TypeError("UsrToken.token must be a string");
	if(!Array.isArray(tags) || !tags.every(entry => typeof(entry) === "string"))
		throw new TypeError("tags must be an Array[string]");

	const Usr = jwt.verify(UsrToken["token"], JWT_PRIVATE);
	if(!isUserAdmin(Usr.uid)) return { result: false, reason: "Permission denied" };

	const connection = await POOL.getConnection();

	const FAILED = [];
	
	for(let idx in tags) {
		try {
			const result = await connection.query(
				`DELETE FROM \`FoodTags\` WHERE \`Name\` = ?;`,
				[ tags[idx] ]
			);
		} catch(err) {
			FAILED[FAILED.length] = tags[idx];
		}
	}

	connection.release();
	return { result: FAILED.length === 0, failed: FAILED, reason: FAILED.length === 0 ? undefined : "Not everything was removed succesfully (is there a dish with it?)" };
}

export async function editItemIngredients(UsrToken, itemID, ingredients) {
	if(typeof(UsrToken) !== "object") throw new TypeError("UsrToken must be an object");
	if(typeof(UsrToken["token"]) !== "string") throw new TypeError("UsrToken.token must be a string");
	if(typeof(itemID) !== "number" || !Number.isInteger(itemID)) throw new TypeError("itemID must be an integer");
	if(!Array.isArray(ingredients) || !ingredients.every(entry => typeof(entry) === "string"))
		throw new TypeError("ingredients must be an Array[string]");

	const Usr = jwt.verify(UsrToken["token"], JWT_PRIVATE);
	if(!isUserAdmin(Usr.uid)) return { result: false, reason: "Permission denied" };

	const TO_ADD = [];
	const TO_REMOVE = [];
	ingredients.forEach(entry => {
		if(entry.startsWith('-')) TO_REMOVE[TO_REMOVE.length] = entry.substring(1);
		else TO_ADD[TO_ADD.length] = entry;
	});

	const connection = await POOL.getConnection();
	const FAILED = [];
	for(let idx in TO_ADD) {
		try {
			await connection.query(
				`INSERT INTO \`MenuItemIngredients\` (\`ItemID\`, \`IngredientID\`) VALUES
					(
						?,
						(SELECT \`ID\` FROM \`FoodIngredients\` WHERE \`Name\` = ?)
					);
				`,
				[ itemID, TO_ADD[idx] ]
			);
		} catch(err) {
			FAILED[FAILED.length] = TO_ADD[idx];
		}
	}

	for(let idx in TO_REMOVE) {
		try {
			try {
				await connection.query(
					`DELETE FROM \`MenuItemIngredients\` WHERE \`ItemID\` = ? AND
						\`IngredientID\` = (SELECT \`ID\` FROM \`FoodIngredients\` WHERE \`Name\` = ?);
					`,
					[ itemID, TO_REMOVE[idx] ]
			);
		} catch(err) {
			FAILED[FAILED.length] = TO_REMOVE[idx];
		}
		} catch(err) {
			FAILED[FAILED.length] = TO_REMOVE[idx];
		}
	}

	connection.release();
	return { result: FAILED.length === 0, failed: FAILED, reason: FAILED.length === 0 ? undefined : "Failed to apply all ingredient edits to the item (are they already listed?)" };
}

export async function editItemTags(UsrToken, itemID, tags) {
	if(typeof(UsrToken) !== "object") throw new TypeError("UsrToken must be an object");
	if(typeof(UsrToken["token"]) !== "string") throw new TypeError("UsrToken.token must be a string");
	if(typeof(itemID) !== "number" || !Number.isInteger(itemID)) throw new TypeError("itemID must be an integer");
	if(!Array.isArray(tags) || !tags.every(entry => typeof(entry) === "string"))
		throw new TypeError("ingredients must be an Array[string]");

	const Usr = jwt.verify(UsrToken["token"], JWT_PRIVATE);
	if(!isUserAdmin(Usr.uid)) return { result: false, reason: "Permission denied" };

	const TO_ADD = [];
	const TO_REMOVE = [];
	tags.forEach(entry => {
		if(entry.startsWith('-')) TO_REMOVE[TO_REMOVE.length] = entry.substring(1);
		else TO_ADD[TO_ADD.length] = entry;
	});

	const connection = await POOL.getConnection();
	const FAILED = [];
	for(let idx in TO_ADD) {
		try {
			await connection.query(
				`INSERT INTO \`MenuItemTags\` (\`ItemID\`, \`TagID\`) VALUES
					(
						?,
						(SELECT \`ID\` FROM \`FoodTags\` WHERE \`Name\` = ?)
					);
				`,
				[ itemID, TO_ADD[idx] ]
			);
		} catch(err) {
			FAILED[FAILED.length] = TO_ADD[idx];
		}
	}

	for(let idx in TO_REMOVE) {
		try {
			try {
				await connection.query(
					`DELETE FROM \`MenuItemTags\` WHERE \`ItemID\` = ? AND
						\`TagID\` = (SELECT \`ID\` FROM \`FoodTags\` WHERE \`Name\` = ?);
					`,
					[ itemID, TO_REMOVE[idx] ]
				);
		} catch(err) {
			FAILED[FAILED.length] = TO_REMOVE[idx];
		}
		} catch(err) {
			FAILED[FAILED.length] = TO_REMOVE[idx];
		}
	}

	connection.release();
	return { result: FAILED.length === 0, failed: FAILED, reason: FAILED.length === 0 ? undefined : "Failed to apply all tag edits to the item (are they already listed?)" };
}

export async function addMenuItem(UsrToken, name, price) {
	if(typeof(UsrToken) !== "object") throw new TypeError("UsrToken must be an object");
	if(typeof(UsrToken["token"]) !== "string") throw new TypeError("UsrToken.token must be a string");
	if(typeof(name) !== "string") throw new TypeError("name must be a string");
	if(typeof(price) !== "number") throw new TypeError("price must be a number");

	const Usr = jwt.verify(UsrToken["token"], JWT_PRIVATE);
	if(!isUserAdmin(Usr.uid)) return { result: false, reason: "Permission denied" };

	const connection = await POOL.getConnection();
	try {
		const [ results ] = await connection.query(
			`INSERT INTO \`Menu\` (\`Name\`, \`Price\`) VALUES (?, ?);`,
			[ name, price ]
		);
		return { result: true, itemID: results.insertId };
	} catch(err) {
		console.log(err);
		let reason = "Unknown error";
		if(name.toLocaleLowerCase() !== name) reason = "name must be lower case";
		return { result: false, reason};
	} finally {
		connection.release();
	}
}

export async function rmMenuItem(UsrToken, name) {
	if(typeof(UsrToken) !== "object") throw new TypeError("UsrToken must be an object");
	if(typeof(UsrToken["token"]) !== "string") throw new TypeError("UsrToken.token must be a string");
	if(typeof(name) !== "string") throw new TypeError("name must be a string");

	const Usr = jwt.verify(UsrToken["token"], JWT_PRIVATE);
	if(!isUserAdmin(Usr.uid)) return { result: false, reason: "Permission denied" };

	const connection = await POOL.getConnection();
	try {
		await connection.query(
			`DELETE FROM \`MenuItemIngredients\` WHERE \`ItemID\` = (SELECT \`ID\` FROM \`Menu\` WHERE \`Name\` = ?);`,
			[ name ]
		);
		await connection.query(
			`DELETE FROM \`MenuItemTags\` WHERE \`ItemID\` = (SELECT \`ID\` FROM \`Menu\` WHERE \`Name\` = ?);`,
			[ name ]
		);
		const [ results ] = await connection.query(
			`DELETE FROM \`Menu\` WHERE \`ID\` = (SELECT \`ID\` FROM \`Menu\` WHERE \`Name\` = ?);`,
			[ name ]
		);
		return { result: true };
	} catch(err) {
		console.log(err);
		return { result: false };
	} finally {
		connection.release();
	}
}

export async function editMenuItem(UsrToken, name, changes) {
	if(typeof(UsrToken) !== "object") throw new TypeError("UsrToken must be an object");
	if(typeof(UsrToken["token"]) !== "string") throw new TypeError("UsrToken.token must be a string");
	if(typeof(name) !== "string") throw new TypeError("name must be a string");

	const Usr = jwt.verify(UsrToken["token"], JWT_PRIVATE);
	if(!isUserAdmin(Usr.uid)) return { result: false, reason: "Permission denied" };

	const { newName, newPrice } = changes;

	const connection = await POOL.getConnection();
	try {
		if(typeof(newPrice) === "number") {
			await connection.query(
				`UPDATE \`Menu\` SET \`Price\` = ? WHERE \`ID\` = (SELECT \`ID\` FROM \`Menu\` WHERE \`Name\` = ?);`,
				[ Math.round(newPrice * 100) / 100, name ]
			);
		}

		if(typeof(newName) === "string") {
			await connection.query(
				`UPDATE \`Menu\` SET \`Name\` = ? WHERE \`ID\` = (SELECT \`ID\` FROM \`Menu\` WHERE \`Name\` = ?);`,
				[ newName, name ]
			);
		}
		return { result: true };
	} catch(err) {
		console.log(err);
		return { result: false };
	} finally {
		connection.release();
	}
}

export async function forceCancelReservation(UsrToken, userID, DateTime) {
	if(typeof(UsrToken) !== "object") throw new TypeError("UsrToken must be an object");
	if(typeof(UsrToken["token"]) !== "string") throw new TypeError("UsrToken.token must be a string");
	if(typeof(userID) !== "number" || !Number.isInteger(userID)) throw new TypeError("userID must be an integer");
	if(!(DateTime instanceof Date)) throw new TypeError("DateTime must be an instance of Date");

	const Usr = jwt.verify(UsrToken["token"], JWT_PRIVATE);
	if(!isUserAdmin(Usr.uid)) return { result: false, reason: "Permission denied" };

	const connection = await POOL.getConnection();
	try {
		await connection.query(
			`DELETE FROM \`Reservations\` WHERE \`UserID\` = ? AND \`DateTime\` = ?`,
			[ userID, `${DateTime.getUTCFullYear()}-${DateTime.getUTCMonth()}-${DateTime.getUTCDate()} ${DateTime.getUTCHours()}:${DateTime.getUTCMinutes()}:00` ]
		);
		return { result: true };
	} catch(err) {
		console.log(err);
		return { result: false };
	} finally {
		connection.release();
	}
}
