const {HttpError}=require("../utils/http");
const notFound=(req,res)=>res.status(404).json({success:false,message:"Endpoint tidak ditemukan"});
function errorHandler(err,req,res,next){if(res.headersSent)return next(err);let status=500,message="Internal server error";
 if(err instanceof HttpError){status=err.status;message=err.message}
 else if(err.type==="entity.parse.failed"){status=400;message="Format JSON tidak valid"}
 else if(err.type==="entity.too.large"){status=413;message="Request terlalu besar"}
 else if(err.code==="23505"){status=409;message="Resource already exists"}
 if(status>=500)console.error(JSON.stringify({level:"error",event:"request_failed",request_id:req.requestId,code:err.code||err.name}));
 res.status(status).json({success:false,message})}
module.exports={notFound,errorHandler};
