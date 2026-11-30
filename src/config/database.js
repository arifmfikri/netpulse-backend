require("dotenv").config({quiet:true});
const {Pool}=require("pg");
const pool=new Pool({host:process.env.DB_HOST,port:Number(process.env.DB_PORT||5432),
 database:process.env.DB_NAME,user:process.env.DB_USER,password:process.env.DB_PASSWORD,
 max:10,connectionTimeoutMillis:5000,idleTimeoutMillis:10000,statement_timeout:10000});
pool.on("error",err=>console.error(JSON.stringify({level:"error",event:"db_pool",code:err.code})));
async function tx(fn){const client=await pool.connect();try{await client.query("BEGIN");const result=await fn(client);await client.query("COMMIT");return result}catch(err){await client.query("ROLLBACK").catch(()=>{});throw err}finally{client.release()}}
pool.tx=tx;
module.exports=pool;
