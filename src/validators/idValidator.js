const {id}=require("../utils/http");
module.exports=(req,res,next)=>{req.params.id=id(req.params.id);next()};
