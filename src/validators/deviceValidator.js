const {body,string,assert}=require("../utils/http");
function validate(req,res,next){const b=body(req);assert(b.status===undefined,"Device status is managed by heartbeat");req.body={name:string(b.name,"Name",2,100),device_type:string(b.device_type,"Device type",2,64),location:b.location==null?null:string(b.location,"Location",1,200)};next()}
module.exports={validateCreateDevice:validate,validateUpdateDevice:validate};
