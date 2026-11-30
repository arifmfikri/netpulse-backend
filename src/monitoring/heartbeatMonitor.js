const pool=require("../config/database");
const {violation}=require("../services/incidentService");
async function evaluateOffline(seconds){let count=0;await pool.tx(async c=>{
 const r=await c.query(`SELECT id,user_id FROM devices WHERE archived_at IS NULL AND status='online' AND last_seen_at < now()-make_interval(secs=>$1) FOR UPDATE SKIP LOCKED`,[seconds]);
 for(const d of r.rows){await c.query("UPDATE devices SET status='offline',updated_at=now() WHERE id=$1",[d.id]);await violation(c,d,"device_offline","critical");count++}
 });return count}
module.exports={evaluateOffline};
