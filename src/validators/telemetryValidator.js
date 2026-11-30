const {assert,body,id,date,string}=require("../utils/http");
const {metric,value}=require("../monitoring/metrics");
function validateCreateTelemetry(req,res,next){const b=body(req);const m=metric(b.metric_type);value(b.metric_type,b.value);assert(b.unit===undefined||b.unit===m.unit,"Invalid unit for metric");const t=b.recorded_at===undefined?new Date():date(b.recorded_at,"recorded_at");assert(t.getTime()<=Date.now()+60000,"recorded_at too far in future");req.body={device_id:b.device_id===undefined?undefined:id(b.device_id),metric_type:b.metric_type,value:b.value,unit:m.unit,recorded_at:t,event_id:b.event_id===undefined?null:string(b.event_id,"event_id",1,100),timestampSupplied:b.recorded_at!==undefined};next()}
module.exports={validateCreateTelemetry};
