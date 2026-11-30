const pool=require("../src/config/database");
const {config}=require("../src/config/env");
const fs=require("node:fs");
const path=require("node:path");
async function migrate(){
 await pool.tx(async c=>{
  await c.query("SELECT pg_advisory_xact_lock(882017)");
  await c.query("CREATE TABLE IF NOT EXISTS schema_migrations (name text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())");
  const dir=path.join(__dirname,"../database/migrations");
  for(const f of fs.readdirSync(dir).filter(f=>f.endsWith(".sql")).sort()){
   if((await c.query("SELECT 1 FROM schema_migrations WHERE name=$1",[f])).rowCount)continue;
   // Do not silently adopt unknown legacy tables; require reviewed migration.
   const legacy=await c.query("SELECT to_regclass('public.users') AS users, to_regclass('public.devices') AS devices, to_regclass('public.telemetry') AS telemetry, to_regclass('public.incidents') AS incidents");
   if(f==="001_initial.sql"&&Object.values(legacy.rows[0]).some(Boolean))throw Error("Legacy schema detected. Use a fresh database or reviewed migration; no changes applied.");
   await c.query(fs.readFileSync(path.join(dir,f),"utf8"));
   await c.query("INSERT INTO schema_migrations(name) VALUES($1)",[f]);
  }
 });
}
if(require.main===module){Promise.resolve().then(config).then(migrate).then(()=>console.log("Migrations complete")).catch(e=>{console.error(e.message);process.exitCode=1}).finally(()=>pool.end());}
module.exports=migrate;
