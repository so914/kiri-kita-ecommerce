const jwt=require("jsonwebtoken");
const User=require("../model/user.model");
const {fail}=require("../utils/respond");
const {roleOf}=require("../utils/admin");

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
        if(roleOf(user)==="admin"&&user.role!=="admin"){
            user.role="admin";
            await user.save();
        }
        req.user=user;
        next();
    }
    catch(error){
        fail(res,401,"SESSION_EXPIRED");
    }
}

function allowRoles(...roles){
    return function roleAuthorization(req,res,next){
        if(!roles.includes(roleOf(req.user))){
            return fail(res,403,"ROLE_FORBIDDEN");
        }
        next();
    };
}

function requireRoles(...roles){
    return [requireAuth,allowRoles(...roles)];
}

module.exports=requireAuth;
module.exports.allowRoles=allowRoles;
module.exports.requireRoles=requireRoles;
module.exports.requireAdmin=requireRoles("admin");
