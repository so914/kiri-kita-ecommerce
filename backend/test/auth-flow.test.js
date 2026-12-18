const assert=require("node:assert/strict");
const test=require("node:test");
const bcrypt=require("bcryptjs");
const jwt=require("jsonwebtoken");
const User=require("../src/model/user.model");
const mailer=require("../src/utils/mailer");
const {mockResponse}=require("../test-support/helpers");

test("registration, email verification, login and 2FA complete as one flow",async()=>{
    const originals={
        findOne:User.findOne,findById:User.findById,
        sendVerificationMail:mailer.sendVerificationMail,
        sendLoginCodeMail:mailer.sendLoginCodeMail,
        sendWelcomeMail:mailer.sendWelcomeMail,
        notify:mailer.notify,
        secret:process.env.JWT_SECRET,
    };
    const records=new Map();
    const sent={verification:[],login:[],welcome:0};
    process.env.JWT_SECRET="unit-test-secret-only";
    User.findOne=({email})=>{
        const user=records.get(email)||null;
        return {select:async()=>user,then(resolve){return Promise.resolve(user).then(resolve);}};
    };
    User.findById=(id)=>({select:async()=>[...records.values()].find((user)=>String(user._id)===String(id))||null});
    mailer.sendVerificationMail=async(_user,code)=>{sent.verification.push(code);};
    mailer.sendLoginCodeMail=async(_user,code)=>{sent.login.push(code);};
    mailer.sendWelcomeMail=async()=>{sent.welcome+=1;};
    mailer.notify=(promise)=>promise;
    const originalSave=User.prototype.save;
    User.prototype.save=async function(){records.set(this.email,this);return this;};

    try{
        const auth=require("../src/controllers/auth.controller");
        const register=mockResponse();
        await auth.register({body:{name:" Test Buyer ",email:"BUYER@example.com",password:"correct-horse-42",phone:"123",language:"fr",role:"admin"}},register);
        assert.equal(register.statusCode,201);
        assert.equal(register.body.email,"buyer@example.com");
        const user=records.get("buyer@example.com");
        assert.ok(user);
        assert.equal(user.name,"Test Buyer");
        assert.equal(user.role,"client","Public registration must ignore requested staff roles");
        assert.equal(await bcrypt.compare("correct-horse-42",user.password),true);
        assert.notEqual(user.emailCode,sent.verification[0]);

        const verify=mockResponse();
        await auth.verifyEmail({body:{email:"buyer@example.com",code:sent.verification[0]}},verify);
        assert.equal(verify.statusCode,200);
        assert.equal(user.isVerified,true);
        assert.equal(sent.welcome,1);

        const login=mockResponse();
        await auth.login({body:{email:"buyer@example.com",password:"correct-horse-42"}},login);
        assert.equal(login.statusCode,200);
        assert.equal(login.body.twoFactorRequired,true);
        assert.ok(login.body.pendingToken);
        assert.notEqual(user.loginCode,sent.login[0]);

        const wrongCode=mockResponse();
        await auth.verifyLogin({body:{pendingToken:login.body.pendingToken,code:"000000"}},wrongCode);
        assert.equal(wrongCode.statusCode,400);
        assert.equal(wrongCode.body.code,"CODE_WRONG");
        assert.equal(user.loginCodeAttempts,1);

        const secondFactor=mockResponse();
        await auth.verifyLogin({body:{pendingToken:login.body.pendingToken,code:sent.login[0]}},secondFactor);
        assert.equal(secondFactor.statusCode,200);
        assert.equal(secondFactor.body.success,true);
        assert.equal(secondFactor.body.user.email,"buyer@example.com");
        assert.equal(user.loginCode,undefined);
        assert.equal(jwt.verify(secondFactor.body.token,process.env.JWT_SECRET).purpose,"access");
    }finally{
        User.findOne=originals.findOne;
        User.findById=originals.findById;
        User.prototype.save=originalSave;
        mailer.sendVerificationMail=originals.sendVerificationMail;
        mailer.sendLoginCodeMail=originals.sendLoginCodeMail;
        mailer.sendWelcomeMail=originals.sendWelcomeMail;
        mailer.notify=originals.notify;
        if(originals.secret===undefined)delete process.env.JWT_SECRET;
        else process.env.JWT_SECRET=originals.secret;
    }
});
