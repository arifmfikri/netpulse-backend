const {config}=require("./config/env");
const pool=require("./config/database");
const {evaluateOffline}=require("./monitoring/heartbeatMonitor");
async function main(){const c=config();await pool.query("SELECT 1 FROM schema_migrations LIMIT 1");const app=require("./app");let busy=false;
 const tick=async()=>{if(busy)return;busy=true;try{await evaluateOffline(c.heartbeatSeconds)}catch(e){console.error(JSON.stringify({event:"monitor_error",code:e.code||e.name}))}finally{busy=false}};
 const server=app.listen(c.port,c.host,()=>console.log("NetPulse API running on http://"+c.host+":"+c.port));
 const timer=setInterval(tick,c.workerSeconds*1000);timer.unref();
 const stop=()=>{clearInterval(timer);server.close(async()=>{await pool.end();process.exit(0)});setTimeout(()=>process.exit(1),10000).unref()};
 process.once("SIGINT",stop);process.once("SIGTERM",stop);server.on("error",e=>{console.error(e.code);stop()});
 await tick();
}
main().catch(async e=>{console.error("Startup failed:",e.message);await pool.end();process.exitCode=1});
