const assert=require("node:assert/strict");
const test=require("node:test");
const User=require("../src/model/user.model");
const {roleOf}=require("../src/utils/admin");
const {allowRoles}=require("../src/middleware/auth");
const {mockResponse}=require("../test-support/helpers");

test("user schema accepts the three supported roles and defaults to client",async()=>{
    for(const role of ["admin","agent","client"]){
        const user=new User({name:"Person",email:`${role}@example.com`,role});
        await user.validate();
        assert.equal(user.role,role);
    }
    const defaultUser=new User({name:"Default",email:"default@example.com"});
    assert.equal(defaultUser.role,"client");
    const invalid=new User({name:"Invalid",email:"invalid@example.com",role:"superadmin"});
    await assert.rejects(invalid.validate(),(error)=>Boolean(error.errors.role));
});

test("role resolver defaults missing legacy roles to client and honors stored staff roles",()=>{
    const previous=process.env.ADMIN_EMAIL;
    process.env.ADMIN_EMAIL="bootstrap@example.com";
    try{
        assert.equal(roleOf({email:"bootstrap@example.com"}),"admin");
        assert.equal(roleOf({email:"other@example.com"}),"client");
        assert.equal(roleOf({email:"agent@example.com",role:"agent"}),"agent");
        assert.equal(roleOf({email:"admin2@example.com",role:"admin"}),"admin");
    }finally{
        if(previous===undefined)delete process.env.ADMIN_EMAIL;
        else process.env.ADMIN_EMAIL=previous;
    }
});

test("role middleware allows configured roles and rejects all others",()=>{
    const guard=allowRoles("admin","agent");
    let passed=false;
    guard({user:{role:"agent"}},{},()=>{passed=true;});
    assert.equal(passed,true);
    const res=mockResponse();
    guard({user:{role:"client"}},res,()=>{passed=true;});
    assert.equal(res.statusCode,403);
    assert.equal(res.body.code,"ROLE_FORBIDDEN");
});
