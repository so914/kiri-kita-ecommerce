const assert=require("node:assert/strict");
const test=require("node:test");
const Product=require("../src/model/products.model");
const {
    getActivePromotion,
    getProductPrice,
    withActivePromotion,
}=require("../src/utils/promotions");
const {fail,pickLanguage,languages}=require("../src/utils/respond");
const {
    revenuePipeline,statusPipeline,topProductsPipeline,customersPipeline,
}=require("../src/utils/statsPipelines");
const {isAdmin}=require("../src/utils/admin");
const {mockResponse}=require("../test-support/helpers");

const now=new Date("2026-11-24T12:00:00.000Z");
const active={price:1000,promotion:{discountPercent:25,startsAt:"2026-11-24T11:00:00Z",endsAt:"2026-11-24T13:00:00Z"}};

test("promotion applies within its half-open time interval and rounds XAF",()=>{
    assert.equal(getActivePromotion(active,now).promotionalPrice,750);
    assert.equal(getProductPrice({...active,price:105},now),79);
    assert.equal(getProductPrice(active,new Date("2026-11-24T11:00:00Z")),750);
    assert.equal(getProductPrice(active,new Date("2026-11-24T13:00:00Z")),1000);
});

test("public product shape hides expired promotions and reports active prices",()=>{
    const visible=withActivePromotion(active,now);
    assert.equal(visible.promotionalPrice,750);
    assert.equal(Object.hasOwn(visible,"promotion"),true);
    assert.equal(withActivePromotion(active,new Date("2026-11-24T14:00:00Z")).promotion,null);
});

test("product schema rejects invalid prices and invalid promotion periods",async()=>{
    const base={name:"Item",description:"Description",price:100,category:"other",stock:1,isavail:true};
    const fractional=new Product({...base,price:1.5});
    await assert.rejects(fractional.validate(),(e)=>Boolean(e.errors.price));
    const reversed=new Product({...base,promotion:{discountPercent:10,startsAt:"2026-11-24T13:00:00Z",endsAt:"2026-11-24T11:00:00Z"}});
    await assert.rejects(reversed.validate(),(e)=>Boolean(e.errors.promotion));
    for(const discountPercent of [0,100,10.5]){
        const item=new Product({...base,promotion:{discountPercent,startsAt:"2026-11-24T11:00:00Z",endsAt:"2026-11-24T13:00:00Z"}});
        await assert.rejects(item.validate(),(e)=>Boolean(e.errors["promotion.discountPercent"]));
    }
});

test("language selection uses only supported languages and otherwise keeps fallback",()=>{
    assert.deepEqual(languages,["fr","en","ja","zh"]);
    assert.equal(pickLanguage("fr","en"),"fr");
    assert.equal(pickLanguage("xx","ja"),"ja");
});

test("fail returns a stable JSON error payload",()=>{
    const res=mockResponse();
    fail(res,400,"CART_EMPTY",{detail:"empty"});
    assert.equal(res.statusCode,400);
    assert.deepEqual(res.body,{success:false,code:"CART_EMPTY",message:"Your cart is empty",detail:"empty"});
});

test("admin identity is derived from configured admin email",()=>{
    const previous=process.env.ADMIN_EMAIL;
    process.env.ADMIN_EMAIL="Owner@Example.com";
    try{
        assert.equal(isAdmin({email:"owner@example.com"}),true);
        assert.equal(isAdmin({email:"Owner@Example.com"}),true);
    }finally{
        if(previous===undefined)delete process.env.ADMIN_EMAIL;
        else process.env.ADMIN_EMAIL=previous;
    }
});

test("statistics pipelines apply expected inclusion and ranking rules",()=>{
    const since=new Date("2026-01-01T00:00:00Z");
    assert.deepEqual(revenuePipeline(since,"UTC")[0].$match,{createdAt:{$gte:since},status:{$ne:"cancelled"},currency:"XAF"});
    assert.deepEqual(statusPipeline(since)[0].$match,{createdAt:{$gte:since}});
    assert.deepEqual(topProductsPipeline(since).at(-1),{$limit:5});
    assert.deepEqual(customersPipeline(since,"UTC")[0].$match,{createdAt:{$gte:since},isVerified:true});
});
