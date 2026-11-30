const bcrypt=require("bcrypt");
const jwt=require("jsonwebtoken");
const pool=require("../config/database");
const {config}=require("../config/env");
const {assert,ok}=require("../utils/http");
const dummyHash=bcrypt.hashSync("netpulse-placeholder-password",10);
async function register(req,res){const {name,email,password}=req.body;const hash=await bcrypt.hash(password,10);
 const r=await pool.query("INSERT INTO users(name,email,password_hash) VALUES($1,$2,$3) RETURNING id,name,email,role,created_at",[name,email,hash]);ok(res,r.rows[0],201,"Register berhasil")}
async function login(req,res){const {email,password}=req.body;const r=await pool.query("SELECT id,name,email,role,password_hash FROM users WHERE email=$1",[email]);const u=r.rows[0];const match=await bcrypt.compare(password,u?.password_hash||dummyHash);assert(u&&match,"Email atau password salah",401);
 const {secret,ttl}=config();const token=jwt.sign({id:u.id},secret,{algorithm:"HS256",issuer:"netpulse",audience:"netpulse-user",expiresIn:ttl});const {password_hash,...user}=u;ok(res,{token,user},200,"Login berhasil")}
function me(req,res){ok(res,req.user)}
module.exports={register,login,me};
