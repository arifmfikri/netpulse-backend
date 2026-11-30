const pool=require("../config/database");
const {own}=require("../services/deviceService");
const {ingest,heartbeat}=require("../services/telemetryService");
const {metric}=require("../monitoring/metrics");
const {page,date,assert,ok,list}=require("../utils/http");
async function createTelemetry(req,res){const result=await ingest(req.device,req.body);ok(res,result.row,result.replayed?200:201,result.replayed?"Existing event":"Telemetry berhasil disimpan")}
async function heartbeatDevice(req,res){ok(res,await heartbeat(req.device))}
async function getDeviceTelemetry(req,res){const p=page(req.query);const m=req.query.metric_type??null;if(m!==null)metric(m);const start=req.query.from===undefined?null:date(req.query.from,"from"),end=req.query.to===undefined?null:date(req.query.to,"to");assert(!start||!end||start<=end,"Invalid date range");
 await own(pool,req.params.id,req.user.id);
 const r=await pool.query(`SELECT t.* FROM telemetry t JOIN devices d ON d.id=t.device_id WHERE t.device_id=$1 AND d.user_id=$2 AND ($3::text IS NULL OR t.metric_type=$3) AND ($4::timestamptz IS NULL OR t.recorded_at >= $4) AND ($5::timestamptz IS NULL OR t.recorded_at <= $5) ORDER BY t.recorded_at DESC,t.id DESC LIMIT $6 OFFSET $7`,[req.params.id,req.user.id,m,start,end,p.limit+1,p.offset]);list(res,r.rows,p)}
async function latest(req,res){await own(pool,req.params.id,req.user.id);const r=await pool.query("SELECT DISTINCT ON (t.metric_type) t.* FROM telemetry t JOIN devices d ON d.id=t.device_id WHERE t.device_id=$1 AND d.user_id=$2 ORDER BY t.metric_type,t.recorded_at DESC,t.id DESC",[req.params.id,req.user.id]);ok(res,r.rows)}
module.exports={createTelemetry,heartbeatDevice,getDeviceTelemetry,latest};
