// Optional local-only read-only review. No credentials, environment files, database,
 // or shell commands are sent to or executed by the model.
const fs=require("node:fs");
const files=["src/middleware/authMiddleware.js","src/validators/telemetryValidator.js","src/services/telemetryService.js","src/services/incidentService.js"];
const base="http://127.0.0.1:11434";
async function review(){
 const tags=await fetch(base+"/api/tags",{signal:AbortSignal.timeout(5000)});
 if(!tags.ok)throw Error("Ollama unavailable");
 const models=(await tags.json()).models.map(x=>x.name);
 const model=process.env.OLLAMA_MODEL||models.find(x=>x.startsWith("qwen3.5:4b"));
 if(!model||!models.includes(model))throw Error("Local Qwen model not installed; no model is downloaded automatically");
 const source=files.map(f=>f+"\n"+fs.readFileSync(f,"utf8")).join("\n\n");
 const r=await fetch(base+"/api/generate",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model,stream:false,think:false,prompt:"Review this authorized local NetPulse source code for defensive correctness. List concrete issues, evidence, and regression tests. Do not execute tools or suggest attacking third-party systems.\n"+source,options:{num_predict:400,num_ctx:8192}}),signal:AbortSignal.timeout(180000)});
 if(!r.ok)throw Error("Ollama HTTP "+r.status);console.log((await r.json()).response);
}
review().catch(e=>{console.error(e.message);process.exitCode=1});
