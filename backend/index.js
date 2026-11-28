import express, { json } from 'express'
import cors from 'cors'

process.loadEnvFile(".env")
const { PORT, DB_USER, DB_PASSWD } = process.env;

if(typeof(PORT) !== "string") throw new TypeError(".env must define PORT")
if(typeof(DB_USER) !== "string") throw new TypeError(".env must define DB_USER")
if(typeof(DB_PASSWD) !== "string") throw new TypeError(".env must define DB_PASSWD")

const PORT_NUMBER = Number.parseInt(PORT)
if(isNaN(PORT_NUMBER)) throw new EvalError(".env PORT must be a valid integer")

const APP = express()
APP.use(cors(), json())

APP.listen(PORT_NUMBER, (err) => {
	if(err !== undefined) throw err
	console.log(`Started server on http://localhost:${PORT_NUMBER}`)
});
