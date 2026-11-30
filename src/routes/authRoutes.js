const router=require("express").Router();
const {register,login,me}=require("../controllers/authController");
const {validateRegister,validateLogin}=require("../validators/authValidator");
const auth=require("../middleware/authMiddleware");
const rate=require("../middleware/rateLimit");
router.post("/register",rate(30,60000),validateRegister,register);
router.post("/login",rate(40,60000),validateLogin,login);
router.get("/me",auth,me);
module.exports=router;
