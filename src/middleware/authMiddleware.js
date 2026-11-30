const jwt=require("jsonwebtoken");
const {config}=require("../config/env");
const {assert}=require("../utils/http");
const pool=require("../config/database");
const {createHash}=require("node:crypto");
function token(req){const h=req.get("authorization");assert(typeof h==="string"&&/^Bearer [^\s]+$/i.test(h),"Bearer token required",401);return h.slice(7)}
async function authenticateToken(req,res,next){const t=token(req);let claims;try{claims=jwt.verify(t,config().secret,{algorithms:["HS256"],issuer:"netpulse",audience:"netpulse-user"});}catch{assert(false,"Invalid or expired token",401)}
 assert(Number.isInteger(claims.id),"Invalid token",401);
 const r=await pool.query("SELECT id,name,email,role FROM users WHERE id=$1",[claims.id]);assert(r.rowCount===1,"Account unavailable",401);req.user=r.rows[0];next()}
function hashToken(t){return createHash("sha256").update(t).digest("hex")}
async function authenticateDevice(req,res,next){const t=token(req);assert(/^npd_[a-f0-9]{64}$/.test(t),"Device credential required",401);const hash=hashToken(t);
 const r=await pool.query("SELECT id,user_id FROM devices WHERE token_hash=$1 AND archived_at IS NULL",[hash]);assert(r.rowCount===1,"Invalid device credential",401);req.device={...r.rows[0],hash};next()}
module.exports=authenticateToken;module.exports.authenticateDevice=authenticateDevice;module.exports.hashToken=hashToken;
