import loadEnv from '../loadEnv.js';
import { createPool } from 'mysql2/promise';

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

	database: "ResterauntMGMT"
});
export default POOL;
