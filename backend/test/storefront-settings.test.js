const assert=require("node:assert/strict");
const test=require("node:test");
const StorefrontSettings=require("../src/model/storefrontSettings.model");
const {addInspirationMedia}=require("../src/controllers/storefrontSettings.controller");
const {mockResponse}=require("../test-support/helpers");

test("inspiration upload ignores request values that only imitate a files array",async()=>{
    const res=mockResponse();
    await addInspirationMedia({files:{length:"1",0:{filename:"forged.jpg",mimetype:"image/jpeg"}}},res);
    assert.equal(res.statusCode,400);
    assert.equal(res.body.code,"INSPIRATION_MEDIA_REQUIRED");
});

test("inspiration upload rejects malformed file metadata before persistence",async()=>{
    const original=StorefrontSettings.findOne;
    let queried=false;
    StorefrontSettings.findOne=async()=>{queried=true;return null;};
    try{
        const res=mockResponse();
        await addInspirationMedia({files:[{filename:"forged.jpg",mimetype:{startsWith:()=>true}}]},res);
        assert.equal(res.statusCode,400);
        assert.equal(res.body.code,"INSPIRATION_MEDIA_INVALID");
        assert.equal(queried,false);
    }finally{StorefrontSettings.findOne=original;}
});

test("inspiration upload refuses a non-array stored gallery instead of coercing its length",async()=>{
    const original=StorefrontSettings.findOne;
    let saved=false;
    StorefrontSettings.findOne=async()=>({inspirationMedia:{length:"0"},save:async()=>{saved=true;}});
    try{
        const res=mockResponse();
        await addInspirationMedia({files:[{filename:"not-present.jpg",mimetype:"image/jpeg"}]},res);
        assert.equal(res.statusCode,500);
        assert.equal(res.body.code,"STOREFRONT_SETTINGS_SAVE_FAILED");
        assert.equal(saved,false);
    }finally{StorefrontSettings.findOne=original;}
});

test("inspiration upload enforces the gallery capacity using validated arrays",async()=>{
    const original=StorefrontSettings.findOne;
    const settings={inspirationMedia:Array.from({length:12},()=>({type:"image",path:"/uploads/existing.jpg"})),save:async()=>{throw new Error("should not save");}};
    StorefrontSettings.findOne=async()=>settings;
    try{
        const res=mockResponse();
        await addInspirationMedia({files:[{filename:"not-present.jpg",mimetype:"image/jpeg"}]},res);
        assert.equal(res.statusCode,400);
        assert.equal(res.body.code,"INSPIRATION_MEDIA_LIMIT");
    }finally{StorefrontSettings.findOne=original;}
});
