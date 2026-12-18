const assert=require("node:assert/strict");
const test=require("node:test");
const NewsletterSubscriber=require("../src/model/newsletterSubscriber.model");
const Product=require("../src/model/products.model");
const Review=require("../src/model/review.model");
const Order=require("../src/model/orders.model");
const User=require("../src/model/user.model");
const {subscribe}=require("../src/controllers/newsletter.controller");
const {createOrder,saveReview}=require("../src/controllers/store.controller");
const {updateOrder}=require("../src/controllers/orders.controller");
const {createUser}=require("../src/controllers/user.controller");
const {mockResponse}=require("../test-support/helpers");

test("newsletter normalizes email and performs idempotent upsert with consent",async()=>{
    const original=NewsletterSubscriber.updateOne;
    let args;
    NewsletterSubscriber.updateOne=async(...values)=>{args=values;return {upsertedCount:1};};
    try{
        const res=mockResponse();
        await subscribe({body:{email:"  BUYER@Example.com ",consent:true}},res);
        assert.equal(res.statusCode,200);
        assert.deepEqual(res.body,{success:true});
        assert.equal(args[0].email,"buyer@example.com");
        assert.equal(args[1].$setOnInsert.email,"buyer@example.com");
        assert.equal(args[2].upsert,true);
        assert.ok(args[1].$setOnInsert.consentedAt instanceof Date);
    }finally{NewsletterSubscriber.updateOne=original;}
});

test("newsletter rejects malformed email and missing consent before persistence",async()=>{
    const res=mockResponse();
    await subscribe({body:{email:"bad",consent:true}},res);
    assert.equal(res.statusCode,400);
    assert.equal(res.body.code,"NEWSLETTER_EMAIL_INVALID");
    const second=mockResponse();
    await subscribe({body:{email:"person@example.com",consent:"true"}},second);
    assert.equal(second.statusCode,400);
    assert.equal(second.body.code,"NEWSLETTER_CONSENT_REQUIRED");
});

test("order creation validates cart, payment and shipping before database access",async()=>{
    const res=mockResponse();
    await createOrder({body:{items:[],paymentMethod:"COD"}},res);
    assert.equal(res.statusCode,400);
    assert.equal(res.body.code,"CART_EMPTY");
    const badPayment=mockResponse();
    await createOrder({body:{items:[{product:"507f1f77bcf86cd799439011",quantity:1}],paymentMethod:"card"}},badPayment);
    assert.equal(badPayment.body.code,"PAYMENT_INVALID");
    const badAddress=mockResponse();
    await createOrder({body:{items:[{product:"507f1f77bcf86cd799439011",quantity:1}],paymentMethod:"COD",shippingAddress:{}}},badAddress);
    assert.equal(badAddress.body.code,"ADDRESS_REQUIRED");
});

test("order creation rejects malformed cart lines without querying products",async()=>{
    const res=mockResponse();
    await createOrder({body:{items:[{product:"not-an-object-id",quantity:1}],paymentMethod:"COD",shippingAddress:{recipient:"A",address:"B",city:"C",state:"D",pincode:"E",phone:"F"}}},res);
    assert.equal(res.statusCode,400);
    assert.equal(res.body.code,"CART_INVALID");
});

test("review validates rating and comment lengths before database access",async()=>{
    const original=Product.findOne;
    let queried=false;
    Product.findOne=async()=>{queried=true;return null;};
    try{
        const invalid=mockResponse();
        await saveReview({params:{id:"507f1f77bcf86cd799439011"},body:{rating:6},user:{_id:"507f1f77bcf86cd799439012"}},invalid);
        assert.equal(invalid.statusCode,400);
        assert.equal(invalid.body.code,"RATING_RANGE");
        const tooLong=mockResponse();
        await saveReview({params:{id:"507f1f77bcf86cd799439011"},body:{rating:5,comment:"x".repeat(1001)},user:{_id:"507f1f77bcf86cd799439012"}},tooLong);
        assert.equal(tooLong.body.code,"COMMENT_TOO_LONG");
        assert.equal(queried,false);
    }finally{Product.findOne=original;}
});

test("duplicate review operation is configured as an upsert for one user and product",async()=>{
    const originalFind=Product.findOne;
    const originalUpdate=Review.findOneAndUpdate;
    let filter,update,options;
    Product.findOne=async()=>({_id:"507f1f77bcf86cd799439011"});
    Review.findOneAndUpdate=async(...args)=>{[filter,update,options]=args;};
    try{
        const res=mockResponse();
        await saveReview({params:{id:"507f1f77bcf86cd799439011"},body:{rating:"4",comment:"  Nice  "},user:{_id:"507f1f77bcf86cd799439012"}},res);
        assert.equal(res.statusCode,200);
        assert.deepEqual(filter,{product:"507f1f77bcf86cd799439011",user:"507f1f77bcf86cd799439012"});
        assert.deepEqual(update,{rating:4,comment:"Nice"});
        assert.equal(options.upsert,true);
        assert.equal(options.runValidators,true);
    }finally{Product.findOne=originalFind;Review.findOneAndUpdate=originalUpdate;}
});

test("administrator can provision only one of the three defined roles",async()=>{
    const original=User.create;
    let created;
    User.create=async(data)=>{created=data;return {...data,_id:"new-user",toObject(){return {...data,_id:"new-user"};}};};
    try{
        const res=mockResponse();
        await createUser({body:{name:"Support",email:"agent@example.com",role:"agent"}},res);
        assert.equal(res.statusCode,201);
        assert.equal(created.role,"agent");
        assert.equal(res.body.data.role,"agent");
        const invalid=mockResponse();
        await createUser({body:{name:"Root",email:"root@example.com",role:"superadmin"}},invalid);
        assert.equal(invalid.statusCode,400);
        assert.equal(invalid.body.code,"ROLE_INVALID");
    }finally{User.create=original;}
});

test("agents can advance fulfillment status but cannot edit payment or skip statuses",async()=>{
    const original=Order.findById;
    let saves=0;
    const order={
        _id:"507f1f77bcf86cd799439013",status:"pending",user:null,
        async save(){saves++;},
        async populate(){return this;},
        set(path,value){this[path]=value;},
    };
    Order.findById=async()=>order;
    try{
        const skip=mockResponse();
        await updateOrder({params:{id:order._id},body:{status:"delivered"},user:{role:"agent"}},skip);
        assert.equal(skip.statusCode,403);
        const paymentEdit=mockResponse();
        await updateOrder({params:{id:order._id},body:{status:"confirmed",paymentStatus:"paid"},user:{role:"agent"}},paymentEdit);
        assert.equal(paymentEdit.statusCode,403);
        assert.equal(saves,0);
        const valid=mockResponse();
        await updateOrder({params:{id:order._id},body:{status:"confirmed"},user:{role:"agent"}},valid);
        assert.equal(valid.statusCode,200);
        assert.equal(order.status,"confirmed");
        assert.equal(saves,1);
    }finally{Order.findById=original;}
});
