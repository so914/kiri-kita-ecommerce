const jwt=require("jsonwebtoken");
const User=require("../model/user.model");
const {fail}=require("../utils/respond");
const {isAdmin}=require("../utils/admin");

async function requireAuth(req,res,next){
    const header=req.headers.authorization||"";
    const token=header.startsWith("Bearer ")?header.slice(7):"";

    if(!token){
        return fail(res,401,"AUTH_REQUIRED");
    }

    try{
        const payload=jwt.verify(token,process.env.JWT_SECRET);
        if(payload.purpose!=="access"){
            return fail(res,401,"SESSION_INVALID");
        }
        const user=await User.findById(payload.id);
        if(!user||!user.isVerified){
            return fail(res,401,"SESSION_INVALID");
        }
        req.user=user;
        next();
    }
    catch(error){
        fail(res,401,"SESSION_EXPIRED");
    }
}

function adminOnly(req,res,next){
    if(!isAdmin(req.user)){
        return fail(res,403,"FORBIDDEN");
    }
    next();
}

module.exports=requireAuth;
module.exports.requireAdmin=[requireAuth,adminOnly];
