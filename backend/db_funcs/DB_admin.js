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
	if(!Array.isArray(ingredients) || ingredients.every(entry => typeof(entry) !== "string"))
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
	if(!Array.isArray(tags) || tags.every(entry => typeof(entry) !== "string"))
		throw new TypeError("ingredients must be an Array[string]");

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

