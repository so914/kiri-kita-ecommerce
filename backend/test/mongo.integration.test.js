const assert=require("node:assert/strict");
const test=require("node:test");
const mongoose=require("mongoose");
const Product=require("../src/model/products.model");
const NewsletterSubscriber=require("../src/model/newsletterSubscriber.model");

const mongoUrl=process.env.MONGODB_TEST_URL;

test("MongoDB persists and reads a product and newsletter subscription",{skip:!mongoUrl?"Set MONGODB_TEST_URL to an isolated test database":false},async()=>{
    const databaseName=new URL(mongoUrl).pathname.slice(1);
    assert.ok(databaseName,"MONGODB_TEST_URL must include a database name");
    assert.match(databaseName,/test/i,"Refusing to run database integration test unless the database name contains 'test'");
    await mongoose.connect(mongoUrl,{serverSelectionTimeoutMS:5000});
    const suffix=`${Date.now()}-${Math.random().toString(16).slice(2)}`;
    const email=`mongo-test-${suffix}@example.invalid`;
    const productId=new mongoose.Types.ObjectId();
    try{
        await Product.create({_id:productId,name:"Mongo integration item",description:"test",price:2500,category:"test",stock:3,isavail:true});
        await NewsletterSubscriber.create({email,consentedAt:new Date()});
        const [product,subscriber]=await Promise.all([
            Product.findById(productId).lean(),
            NewsletterSubscriber.findOne({email}).lean(),
        ]);
        assert.equal(product.name,"Mongo integration item");
        assert.equal(subscriber.email,email);
        await assert.rejects(NewsletterSubscriber.create({email,consentedAt:new Date()}),(error)=>error.code===11000);
    }finally{
        await Promise.all([
            Product.deleteOne({_id:productId}),
            NewsletterSubscriber.deleteOne({email}),
        ]);
        await mongoose.disconnect();
    }
});
