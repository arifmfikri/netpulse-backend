// Runs only against localhost by default; no secrets persisted or logged.
const {randomUUID}=require("node:crypto");
const base=process.env.NETPULSE_URL||"http://127.0.0.1:3000";
const token=process.env.DEVICE_TOKEN;
if(!token)throw Error("Set DEVICE_TOKEN");
const interval=Number(process.env.SIM_INTERVAL_MS||2000);
if(!Number.isFinite(interval)||interval<1000)throw Error("SIM_INTERVAL_MS must be >=1000");
async function run(){for(const value of [25,28,39,42,41,29,26]){const r=await fetch(base+"/api/telemetry",{method:"POST",headers:{Authorization:"Bearer "+token,"Content-Type":"application/json"},body:JSON.stringify({metric_type:"temperature",unit:"C",value,event_id:randomUUID()})});if(!r.ok)throw Error("Telemetry failed: "+r.status);console.log("Temperature",value,"HTTP",r.status);await new Promise(r=>setTimeout(r,interval))}}
run().catch(e=>{console.error(e.message);process.exitCode=1});
