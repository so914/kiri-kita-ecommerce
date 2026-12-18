const assert=require("node:assert/strict");
const test=require("node:test");
const {Readable}=require("node:stream");
const jwt=require("jsonwebtoken");
const User=require("../src/model/user.model");
const app=require("../src/app");

function request(path,{method="GET",body,headers={}}={}){
    return new Promise((resolve,reject)=>{
        const payload=body===undefined?null:JSON.stringify(body);
        const req=Readable.from(payload===null?[]:[payload]);
        Object.assign(req,{
            method,url:path,
            headers:{...(payload===null?{}:{"content-type":"application/json","content-length":Buffer.byteLength(payload)}),...headers},
            socket:{remoteAddress:"127.0.0.1"},
        });
        const res={
            headers:{},
            setHeader(name,value){this.headers[name.toLowerCase()]=value;},
            getHeader(name){return this.headers[name.toLowerCase()];},
            status(code){this.statusCode=code;return this;},
            json(value){this.body=value;resolve({status:this.statusCode||200,body:value,headers:this.headers});},
            end(){resolve({status:this.statusCode||200,body:this.body,headers:this.headers});},
        };
        app.handle(req,res,(error)=>error?reject(error):resolve({status:404,body:null,headers:res.headers}));
    });
}

test("Express app exposes health response and CORS middleware",async()=>{
    const response=await request("/");
    assert.equal(response.status,200);
    assert.equal(response.headers["access-control-allow-origin"],"*");
    assert.deepEqual(response.body,{success:true,message:"API running"});
});

test("Express newsletter route validates request fields without MongoDB",async()=>{
    const invalid=await request("/store/newsletter",{method:"POST",body:{email:"nope",consent:true}});
    assert.equal(invalid.status,400);
    assert.equal(invalid.body.code,"NEWSLETTER_EMAIL_INVALID");
    const noConsent=await request("/store/newsletter",{method:"POST",body:{email:"ok@example.com",consent:false}});
    assert.equal(noConsent.status,400);
    assert.equal(noConsent.body.code,"NEWSLETTER_CONSENT_REQUIRED");
});

test("Express middleware protects customer and admin endpoints",async()=>{
    const customer=await request("/store/orders");
    assert.equal(customer.status,401);
    assert.equal(customer.body.code,"AUTH_REQUIRED");
    const admin=await request("/products");
    assert.equal(admin.status,401);
    assert.equal(admin.body.code,"AUTH_REQUIRED");
});

test("role permissions allow staff access and block agent account or write operations",async()=>{
    const originalFindById=User.findById;
    const previousSecret=process.env.JWT_SECRET;
    process.env.JWT_SECRET="role-test-secret";
    const agentId="507f1f77bcf86cd799439012";
    User.findById=async()=>({_id:agentId,email:"agent@example.com",role:"agent",isVerified:true});
    try{
        const token=jwt.sign({id:agentId,purpose:"access"},process.env.JWT_SECRET);
        const headers={authorization:`Bearer ${token}`};
        const users=await request("/users",{headers});
        assert.equal(users.status,403);
        assert.equal(users.body.code,"ROLE_FORBIDDEN");
        const createOrder=await request("/orders",{method:"POST",body:{},headers});
        assert.equal(createOrder.status,403);
        assert.equal(createOrder.body.code,"ROLE_FORBIDDEN");
    }finally{
        User.findById=originalFindById;
        if(previousSecret===undefined)delete process.env.JWT_SECRET;
        else process.env.JWT_SECRET=previousSecret;
    }
});
