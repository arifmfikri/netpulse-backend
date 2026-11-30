const pool=require("../config/database");
const {lockDevice}=require("./deviceService");
const {violation,recover}=require("./incidentService");
const {assert}=require("../utils/http");
async function markSeen(c,d){await c.query("UPDATE devices SET last_seen_at=now(),status='online',updated_at=now() WHERE id=$1",[d.id]);await recover(c,d.id,"device_offline")}
async function ingest(identity,b){return pool.tx(async c=>{const d=await lockDevice(c,identity);assert(b.device_id===undefined||b.device_id===d.id,"Device credential mismatch",403);
 if(b.event_id){const prior=(await c.query("SELECT * FROM telemetry WHERE device_id=$1 AND event_id=$2",[d.id,b.event_id])).rows[0];if(prior){assert(prior.metric_type===b.metric_type&&Number(prior.value)===b.value&&prior.unit===b.unit&&(!b.timestampSupplied||+prior.recorded_at===+b.recorded_at),"Event ID reused with different payload",409);return {row:prior,replayed:true}}}
 const latest=(await c.query("SELECT recorded_at FROM telemetry WHERE device_id=$1 AND metric_type=$2 ORDER BY recorded_at DESC,id DESC LIMIT 1",[d.id,b.metric_type])).rows[0];
 const row=(await c.query("INSERT INTO telemetry(device_id,metric_type,value,unit,recorded_at,event_id) VALUES($1,$2,$3,$4,$5,$6) RETURNING *",[d.id,b.metric_type,b.value,b.unit,b.recorded_at,b.event_id])).rows[0];
 await markSeen(c,d);
 if(!latest||+b.recorded_at>=+latest.recorded_at){const rule=(await c.query("SELECT * FROM monitoring_rules WHERE device_id=$1 AND metric_type=$2 AND enabled",[d.id,b.metric_type])).rows[0];if(rule){if(rule.comparator==="gt"?b.value>rule.threshold:b.value<rule.threshold){await violation(c,d,"threshold:"+b.metric_type,rule.severity,b.value,rule.threshold)}else await recover(c,d.id,"threshold:"+b.metric_type)}}
 return {row,replayed:false}})}
async function heartbeat(identity){return pool.tx(async c=>{const d=await lockDevice(c,identity);await markSeen(c,d);return {device_id:d.id,status:"online"}})}
module.exports={ingest,heartbeat};
