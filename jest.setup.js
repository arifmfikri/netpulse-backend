require("dotenv").config({quiet:true});
const testDb=process.env.NETPULSE_TEST_DB;
if(!testDb||!/^netpulse_[a-z0-9_]*test$/.test(testDb)||testDb===process.env.DB_NAME)throw Error("Set isolated NETPULSE_TEST_DB (e.g. netpulse_test), never development DB");
process.env.DB_NAME=testDb;
const pool=require("./src/config/database");
const migrate=require("./scripts/migrate");
beforeAll(async()=>{await migrate();await pool.query("TRUNCATE incident_events,incidents,monitoring_rules,telemetry,devices,users RESTART IDENTITY CASCADE")});
afterAll(async()=>{await pool.end()});
