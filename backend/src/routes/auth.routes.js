const express=require("express");
const rateLimit=require("express-rate-limit");
const router=express.Router();

const requireAuth=require("../middleware/auth");
const {
    register,
    verifyEmail,
    resendEmailCode,
    login,
    verifyLogin,
    resendLoginCode,
    me,
}=require("../controllers/auth.controller");

const limiter=rateLimit({
    windowMs:15*60*1000,
    limit:60,
    standardHeaders:true,
    legacyHeaders:false,
    message:{success:false,code:"RATE_LIMIT",message:"Too many requests, try again in a few minutes"},
});

router.use(limiter);

router.post("/register",register);
router.post("/verify-email",verifyEmail);
router.post("/resend-email-code",resendEmailCode);
router.post("/login",login);
router.post("/verify-login",verifyLogin);
router.post("/resend-login-code",resendLoginCode);
router.get("/me",requireAuth,me);

module.exports=router;
