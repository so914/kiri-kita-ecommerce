const assert=require("node:assert/strict");
const {test}=require("node:test");
const {
    PaymentError,
    normalizeMomoPhone,
    validateMomoPayment,
    validateStripeSession,
    validateXafOrder,
}=require("../src/services/payment.service");

function validOrder(){
    return {
        _id:"order-123",
        currency:"XAF",
        totalAmount:2500,
        products:[{price:1250,quantity:2}],
    };
}

test("normalizes an international MTN phone number",()=>{
    assert.equal(normalizeMomoPhone("+242 06 000-0000"),"242060000000");
});

test("rejects malformed MTN phone numbers",()=>{
    assert.throws(()=>normalizeMomoPhone("abc"),{code:"PAYMENT_PHONE_INVALID"});
});

test("accepts XAF orders only when the integer total matches the line items",()=>{
    assert.doesNotThrow(()=>validateXafOrder(validOrder()));
    assert.throws(()=>validateXafOrder({...validOrder(),totalAmount:2500.5}),{code:"PAYMENT_AMOUNT_INVALID"});
    assert.throws(()=>validateXafOrder({...validOrder(),totalAmount:3000}),{code:"PAYMENT_AMOUNT_INVALID"});
});

test("validates the Stripe session amount, currency, and order reference",()=>{
    const order=validOrder();
    const session={
        currency:"xaf",
        amount_total:2500,
        metadata:{orderId:order._id},
        client_reference_id:order._id,
    };
    assert.doesNotThrow(()=>validateStripeSession(order,session));
    assert.throws(
        ()=>validateStripeSession(order,{...session,amount_total:2499}),
        (error)=>error instanceof PaymentError&&error.code==="PAYMENT_VERIFICATION_FAILED"
    );
});

test("validates MTN's confirmed amount, currency, and order reference",()=>{
    const order=validOrder();
    const payment={amount:"2500",currency:"XAF",externalId:order._id};
    assert.doesNotThrow(()=>validateMomoPayment(order,payment));
    assert.throws(
        ()=>validateMomoPayment(order,{...payment,currency:"EUR"}),
        (error)=>error instanceof PaymentError&&error.code==="PAYMENT_VERIFICATION_FAILED"
    );
});
