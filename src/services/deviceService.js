const pool=require("../config/database");
const {randomBytes}=require("node:crypto");
const {hashToken}=require("../middleware/authMiddleware");
const {assert}=require("../utils/http");
const fields="id,user_id,name,device_type,location,status,last_seen_at,archived_at,created_at,updated_at";
const token=()=> "npd_"+randomBytes(32).toString("hex");
async function own(c,id,userId,lock=false){const r=await c.query("SELECT "+fields+" FROM devices WHERE id=$1 AND user_id=$2 AND archived_at IS NULL"+(lock?" FOR UPDATE":""),[id,userId]);assert(r.rowCount===1,"Device tidak ditemukan",404);return r.rows[0]}
async function lockDevice(c,d){const r=await c.query("SELECT "+fields+" FROM devices WHERE id=$1 AND token_hash=$2 AND archived_at IS NULL FOR UPDATE",[d.id,d.hash]);assert(r.rowCount===1,"Invalid device credential",401);return r.rows[0]}
async function create(user,b){const t=token();const r=await pool.query("INSERT INTO devices(user_id,name,device_type,location,token_hash) VALUES($1,$2,$3,$4,$5) RETURNING "+fields,[user.id,b.name,b.device_type,b.location,hashToken(t)]);return {...r.rows[0],device_token:t}}
async function rotate(user,id){const t=token();const r=await pool.query("UPDATE devices SET token_hash=$1,updated_at=now() WHERE id=$2 AND user_id=$3 AND archived_at IS NULL RETURNING "+fields,[hashToken(t),id,user.id]);assert(r.rowCount,"Device tidak ditemukan",404);return {...r.rows[0],device_token:t}}
module.exports={fields,own,lockDevice,create,rotate};
