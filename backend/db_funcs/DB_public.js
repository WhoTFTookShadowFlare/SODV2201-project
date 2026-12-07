import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import POOL from './DB_Interface.js';

const { JWT_PRIVATE } = process.env;
if(typeof(JWT_PRIVATE) !== "string") throw new TypeError(".env must define JWT_PRIVATE");

export async function getItemIngredients(itemID) {
	if(typeof(itemID) !== "number") throw new TypeError("itemID must be a number");
	const connection = await POOL.getConnection();
	const results = await connection.query(
		`SELECT \`FoodIngredients\`.\`Name\` FROM \`Menu\`
		LEFT JOIN \`MenuItemIngredients\` ON \`Menu\`.\`ID\` = \`MenuItemIngredients\`.\`ItemID\`
		LEFT JOIN \`FoodIngredients\` ON \`MenuItemIngredients\`.\`IngredientId\` = \`FoodIngredients\`.\`ID\`
		WHERE \`Menu\`.\`ID\` = ?;`,
		[ itemID ]
	);
	connection.release();

	if(results[0].length > 0) return { result: true, ingredients: results[0] }
	return { result: false, reason: "No item with ID" }
}

export async function getItemTags(itemID) {
	if(typeof(itemID) !== "number") throw new TypeError("itemID must be a number");
	const connection = await POOL.getConnection();
	const results = await connection.query(
		`SELECT \`FoodTags\`.\`Name\` FROM \`Menu\`
		LEFT JOIN \`MenuItemTags\` ON \`Menu\`.\`ID\` = \`MenuItemTags\`.\`ItemID\`
		LEFT JOIN \`FoodTags\` ON \`MenuItemTags\`.\`TagID\` = \`FoodTags\`.\`ID\`
		WHERE \`Menu\`.\`ID\` = ?;`,
		[ itemID ]
	);
	connection.release();

	if((await results)[0].length > 0) return { result: true, tags: results[0] }
	return { result: false, reason: "No item with ID" }
}

export async function getItemName(itemID) {
	if(typeof(itemID) !== "number") throw new TypeError("itemID must be a number");
	const connection = await POOL.getConnection();
	const results = await connection.query(
		`SELECT \`Name\` FROM \`Menu\` WHERE ID = ?;`,
		[ itemID ]
	);
	connection.release();

	if(results[0].length > 0) return { result: true, name: results[0][0]["Name"] }
	return { result: false, reason: "No item with ID" }
}

export async function getMenuItems() {
	const connection = await POOL.getConnection();
	const results = await connection.query(
		`SELECT * FROM \`Menu\`;`,
		[ ]
	);
	connection.release();

	return results[0];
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
		const createResults = await connection.query(
			`INSERT INTO \`Users\` (\`NameFirst\`, \`NameLast\`, \`EMail\`, \`Password\`, \`Type\`) VALUES
			(?, ?, ?, ?, 1)
			`,
			[ NameFirst, NameLast, EMail, hash ]
		)
		
		let token = jwt.sign({ uid: createResults[0].insertId }, JWT_PRIVATE, { expiresIn: 1000 * 3600 * 24 * 7 })
		return { result: true, token };
	} catch(err) {
		console.error(err)
		return { result: false, error: "EMail already in use" };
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
	
	if(!bcrypt.compareSync(Password, PASSWD_HASH)) return { result: false, error: "Incorrect password" };

	let token = jwt.sign({ uid: DB_RESULT["ID"] }, JWT_PRIVATE, { expiresIn: 1000 * 3600 * 24 * 7 });
	return { result: true, token };
}
