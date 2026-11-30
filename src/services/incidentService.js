async function event(c,id,action,actor=null,note=null){await c.query("INSERT INTO incident_events(incident_id,action,actor_id,note) VALUES($1,$2,$3,$4)",[id,action,actor,note])}
async function violation(c,device,type,severity,observed=null,threshold=null){
 const r=await c.query(`INSERT INTO incidents(user_id,device_id,incident_type,severity,observed_value,threshold) VALUES($1,$2,$3,$4,$5,$6)
 ON CONFLICT(device_id,incident_type) WHERE status IN ('open','acknowledged') DO UPDATE SET
 last_detected_at=now(),occurrence_count=incidents.occurrence_count+1,observed_value=EXCLUDED.observed_value,threshold=EXCLUDED.threshold,severity=EXCLUDED.severity,recovered_at=NULL
 RETURNING id,occurrence_count`,[device.user_id,device.id,type,severity,observed,threshold]);
 if(r.rows[0].occurrence_count===1)await event(c,r.rows[0].id,"opened");return r.rows[0].id}
async function recover(c,deviceId,type){const r=await c.query("UPDATE incidents SET recovered_at=now() WHERE device_id=$1 AND incident_type=$2 AND status IN ('open','acknowledged') AND recovered_at IS NULL RETURNING id",[deviceId,type]);for(const x of r.rows)await event(c,x.id,"recovered")}
module.exports={event,violation,recover};
