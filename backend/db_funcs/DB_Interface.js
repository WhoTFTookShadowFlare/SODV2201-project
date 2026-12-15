import MySQLStore from 'express-mysql-session';
import loadEnv from '../loadEnv.js';
import { createPool } from 'mysql2/promise';
import session from 'express-session';

const { DB_IP, DB_USER, DB_PASSWD } = process.env;
if(typeof(DB_IP) !== "string") throw new TypeError(".env must define DB_IP");
if(typeof(DB_USER) !== "string") throw new TypeError(".env must define DB_USER");
if(typeof(DB_PASSWD) !== "string") throw new TypeError(".env must define DB_PASSWD");

const DB_PORT = isNaN(Number.parseInt(process.env.DB_PORT)) ? 3306 : Number.parseInt(process.env.DB_PORT);

const POOL = createPool({
	host: DB_IP,
	port: DB_PORT,

	user: DB_USER,
	password: DB_PASSWD,

	allowPublicKeyRetrieval: true,
	namedPlaceholders: true,

	database: "ResterauntMGMT"
});
export default POOL;

export const SessionStore = new (MySQLStore(session))({
	createDatabaseTable: false,
	schema: {
		tableName: "Sessions",
		columnNames: {
			data: "Data",
			expires: "Expires",
			session_id: "SessionID"
		}
	}
}, POOL);
