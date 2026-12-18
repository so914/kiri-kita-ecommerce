const bcrypt=require("bcryptjs");
const jwt=require("jsonwebtoken");
const crypto=require("crypto");
const User=require("../model/user.model");
const {
    sendVerificationMail,
    sendLoginCodeMail,
    sendWelcomeMail,
    notify,
}=require("../utils/mailer");
const {fail,pickLanguage}=require("../utils/respond");
const {isAdmin,roleOf}=require("../utils/admin");

const CODE_MINUTES=10;
const RESEND_SECONDS=60;
const MAX_ATTEMPTS=5;
const dummyHash=bcrypt.hashSync("dummy-password",10);

function newCode(){
    const code=String(crypto.randomInt(100000,1000000));
    return {
        code,
        hash:hashCode(code),
        expires:new Date(Date.now()+CODE_MINUTES*60*1000),
    };
}

function hashCode(code){
    return crypto.createHash("sha256").update(String(code)).digest("hex");
}

function canResend(expires){
    if(!expires){
        return true;
    }
    const sentAt=expires.getTime()-CODE_MINUTES*60*1000;
    return Date.now()-sentAt>=RESEND_SECONDS*1000;
}

function publicUser(user){
    const role=roleOf(user);
    return {id:user._id,name:user.name,email:user.email,phone:user.phone,role,isAdmin:isAdmin(user)};
}

function cleanEmail(value){
    return String(value||"").trim().toLowerCase();
}

function isValidEmail(email){
    const at=email.indexOf("@");
    return email.length<=254&&at>0&&at===email.lastIndexOf("@")&&at<email.length-3
        &&email.indexOf(".",at+2)>at+1&&email[email.length-1]!==".";
}

async function issueEmailCode(user){
    const c=newCode();
    user.emailCode=c.hash;
    user.emailCodeExpires=c.expires;
    user.emailCodeAttempts=0;
    await user.save();
    await sendVerificationMail(user,c.code);
}

async function issueLoginCode(user){
    const c=newCode();
    user.loginCode=c.hash;
    user.loginCodeExpires=c.expires;
    user.loginCodeAttempts=0;
    await user.save();
    await sendLoginCodeMail(user,c.code);
}

function pendingToken(user){
    return jwt.sign({id:user._id,purpose:"2fa"},process.env.JWT_SECRET,{expiresIn:"10m"});
}

function accessToken(user){
    return jwt.sign({id:user._id,purpose:"access"},process.env.JWT_SECRET,{expiresIn:roleOf(user)==="client"?"7d":"8h"});
}

async function register(req,res){
    try{
        const name=String(req.body.name||"").trim();
        const email=cleanEmail(req.body.email);
        const password=String(req.body.password||"");
        const phone=String(req.body.phone||"").trim();

        if(!name||!email||!password){
            return fail(res,400,"REQUIRED_FIELDS");
        }
        if(!isValidEmail(email)||email!==email.trim()||email.includes(" ")||email.includes("\t")||email.includes("\n")||email.includes("\r")){
            return fail(res,400,"INVALID_EMAIL");
        }
        if(password.length<8){
            return fail(res,400,"PASSWORD_SHORT");
        }

        let user=await User.findOne({email});
        if(user&&user.isVerified){
            return fail(res,409,"EMAIL_EXISTS");
        }
        if(!user){
            user=new User({email});
        }

        user.name=name;
        user.phone=phone;
        user.language=pickLanguage(req.body.language,user.language);
        user.password=await bcrypt.hash(password,10);
        await issueEmailCode(user);

        res.status(201).json({
            success:true,
            email:user.email,
        });
    }
    catch(error){
        console.log(error);
        fail(res,500,"REGISTER_FAILED");
    }
}

async function verifyEmail(req,res){
    try{
        const email=cleanEmail(req.body.email);
        const code=String(req.body.code||"").trim();

        const user=await User.findOne({email}).select("+emailCode +emailCodeExpires +emailCodeAttempts");
        if(!user||user.isVerified||!user.emailCode){
            return fail(res,400,"CODE_INVALID");
        }
        if(user.emailCodeExpires<new Date()){
            return fail(res,400,"CODE_EXPIRED");
        }
        if(user.emailCodeAttempts>=MAX_ATTEMPTS){
            return fail(res,429,"TOO_MANY_ATTEMPTS");
        }
        if(hashCode(code)!==user.emailCode){
            user.emailCodeAttempts+=1;
            await user.save();
            return fail(res,400,"CODE_WRONG");
        }

        user.isVerified=true;
        user.emailCode=undefined;
        user.emailCodeExpires=undefined;
        user.emailCodeAttempts=0;
        await user.save();

        notify(sendWelcomeMail(user));

        res.status(200).json({success:true});
    }
    catch(error){
        console.log(error);
        fail(res,500,"VERIFY_FAILED");
    }
}

async function resendEmailCode(req,res){
    try{
        const email=cleanEmail(req.body.email);
        const user=await User.findOne({email}).select("+emailCodeExpires");

        if(user&&!user.isVerified){
            if(!canResend(user.emailCodeExpires)){
                return fail(res,429,"RESEND_WAIT");
            }
            await issueEmailCode(user);
        }

        res.status(200).json({success:true});
    }
    catch(error){
        console.log(error);
        fail(res,500,"SEND_FAILED");
    }
}

async function login(req,res){
    try{
        const email=cleanEmail(req.body.email);
        const password=String(req.body.password||"");

        const user=await User.findOne({email}).select("+password +emailCodeExpires");
        const passwordOk=await bcrypt.compare(password,user&&user.password?user.password:dummyHash);

        if(!user||!user.password||!passwordOk){
            return fail(res,401,"BAD_CREDENTIALS");
        }

        user.language=pickLanguage(req.body.language,user.language);

        if(!user.isVerified){
            if(canResend(user.emailCodeExpires)){
                await issueEmailCode(user);
            }
            return fail(res,403,"EMAIL_NOT_VERIFIED",{needsVerification:true,email:user.email});
        }

        await issueLoginCode(user);

        res.status(200).json({
            success:true,
            twoFactorRequired:true,
            pendingToken:pendingToken(user),
            email:user.email,
        });
    }
    catch(error){
        console.log(error);
        fail(res,500,"LOGIN_FAILED");
    }
}

function readPending(token){
    try{
        const payload=jwt.verify(String(token||""),process.env.JWT_SECRET);
        return payload.purpose==="2fa"?payload.id:null;
    }
    catch(error){
        return null;
    }
}

async function verifyLogin(req,res){
    try{
        const id=readPending(req.body.pendingToken);
        const code=String(req.body.code||"").trim();
        if(!id){
            return fail(res,401,"LOGIN_SESSION_EXPIRED");
        }

        const user=await User.findById(id).select("+loginCode +loginCodeExpires +loginCodeAttempts");
        if(!user||!user.isVerified||!user.loginCode){
            return fail(res,400,"CODE_INVALID");
        }
        if(user.loginCodeExpires<new Date()){
            return fail(res,400,"CODE_EXPIRED");
        }
        if(user.loginCodeAttempts>=MAX_ATTEMPTS){
            return fail(res,429,"TOO_MANY_ATTEMPTS");
        }
        if(hashCode(code)!==user.loginCode){
            user.loginCodeAttempts+=1;
            await user.save();
            return fail(res,400,"CODE_WRONG");
        }

        user.loginCode=undefined;
        user.loginCodeExpires=undefined;
        user.loginCodeAttempts=0;
        await user.save();

        res.status(200).json({
            success:true,
            token:accessToken(user),
            user:publicUser(user),
        });
    }
    catch(error){
        console.log(error);
        fail(res,500,"LOGIN_FAILED");
    }
}

async function resendLoginCode(req,res){
    try{
        const id=readPending(req.body.pendingToken);
        if(!id){
            return fail(res,401,"LOGIN_SESSION_EXPIRED");
        }

        const user=await User.findById(id).select("+loginCodeExpires");
        if(!user||!user.isVerified){
            return fail(res,401,"LOGIN_SESSION_EXPIRED");
        }
        if(!canResend(user.loginCodeExpires)){
            return fail(res,429,"RESEND_WAIT");
        }

        await issueLoginCode(user);

        res.status(200).json({success:true});
    }
    catch(error){
        console.log(error);
        fail(res,500,"SEND_FAILED");
    }
}

async function me(req,res){
    res.status(200).json({success:true,user:publicUser(req.user)});
}

module.exports={
    register,
    verifyEmail,
    resendEmailCode,
    login,
    verifyLogin,
    resendLoginCode,
    me,
};
