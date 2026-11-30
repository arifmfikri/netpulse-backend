class HttpError extends Error{constructor(status,message){super(message);this.status=status}}
function assert(ok,message,status=400){if(!ok)throw new HttpError(status,message)}
function body(req){assert(req.body&&typeof req.body==="object"&&!Array.isArray(req.body),"JSON object required");return req.body}
function string(v,label,min=1,max=100){assert(typeof v==="string"&&v.trim().length>=min&&v.trim().length<=max,label+" is invalid");return v.trim()}
function id(v){assert((typeof v==="number"||typeof v==="string")&&/^[1-9][0-9]*$/.test(String(v))&&Number.isSafeInteger(Number(v))&&Number(v)<=2147483647,"ID must be a positive integer");return Number(v)}
function page(q){const limit=q.limit===undefined?50:id(q.limit),number=q.page===undefined?1:id(q.page);assert(limit<=100&&number<=10000,"Invalid page or limit");return {limit,offset:(number-1)*limit,page:number}}
function date(v,label){assert(typeof v==="string"&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,3})?(Z|[+-]\d{2}:\d{2})$/.test(v)&&Number.isFinite(Date.parse(v)),label+" must be ISO 8601 with timezone");return new Date(v)}
function ok(res,data,status=200,message){return res.status(status).json({success:true,...(message?{message}:{}),data})}
function list(res,data,p){return res.json({success:true,data:data.slice(0,p.limit),pagination:{page:p.page,limit:p.limit,has_more:data.length>p.limit}})}
module.exports={HttpError,assert,body,string,id,page,date,ok,list};
