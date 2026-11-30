require("dotenv").config({quiet:true});
function config() {
 const e=process.env;
 const ttl=e.JWT_EXPIRES_IN || "15m";
 if(!/^[1-9][0-9]*(s|m|h|d)$/.test(ttl)) throw Error("JWT_EXPIRES_IN must include s/m/h/d");
 if(!e.JWT_SECRET || Buffer.byteLength(e.JWT_SECRET)<32) throw Error("JWT_SECRET must be at least 32 bytes");
 for(const k of ["DB_HOST","DB_NAME","DB_USER","DB_PASSWORD"]) if(!e[k]) throw Error(k+" is required");
 const int=(k,def,min,max)=>{const x=Number(e[k]||def);if(!Number.isSafeInteger(x)||x<min||x>max)throw Error("Invalid "+k);return x};
 return {secret:e.JWT_SECRET,ttl,port:int("PORT",3000,1,65535),host:e.HOST||"127.0.0.1",
 heartbeatSeconds:int("HEARTBEAT_TIMEOUT_SECONDS",120,5,86400),workerSeconds:int("MONITOR_INTERVAL_SECONDS",15,1,3600),
 corsOrigins:(e.CORS_ORIGINS||"").split(",").map(s=>s.trim()).filter(Boolean)};
}
module.exports={config};
