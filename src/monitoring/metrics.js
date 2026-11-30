const {assert}=require("../utils/http");
const metrics=Object.freeze({temperature:{unit:"C",min:-100,max:200},humidity:{unit:"%",min:0,max:100},cpu_usage:{unit:"%",min:0,max:100},latency:{unit:"ms",min:0,max:3600000},packet_loss:{unit:"%",min:0,max:100}});
function metric(name){assert(typeof name==="string"&&Object.hasOwn(metrics,name),"Unsupported metric_type");return metrics[name]}
function value(name,v){const m=metric(name);assert(typeof v==="number"&&Number.isFinite(v)&&v>=m.min&&v<=m.max,"Invalid metric value");return v}
module.exports={metrics,metric,value};
