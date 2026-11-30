const {HttpError}=require("../utils/http");
// Single-process limiter; proxy/distributed limiter needed for multi-instance deployments.
function rateLimit(max,ms,key=req=>req.ip){const hits=new Map();let last=0;return(req,res,next)=>{const now=Date.now();if(now-last>ms){for(const [k,v] of hits)if(v.until<=now)hits.delete(k);last=now}
 const k=key(req);let v=hits.get(k);if(!v||v.until<=now){if(hits.size>=10000)return next(new HttpError(503,"Rate limiter capacity reached"));v={count:0,until:now+ms};hits.set(k,v)}v.count++;
 if(v.count>max){res.set("Retry-After",String(Math.ceil((v.until-now)/1000)));return next(new HttpError(429,"Too many requests"))}next()}}
module.exports=rateLimit;
