const crypto=require("node:crypto");
const Stripe=require("stripe");
const Product=require("../model/products.model");
const Order=require("../model/orders.model");
const {
    sendOrderConfirmationMail,
    sendNewOrderAdminMail,
    notify,
}=require("../utils/mailer");

const CURRENCY="XAF";
const stripeTestKeyPrefix="sk_test_";
let momoToken;
let momoTokenExpiresAt=0;

class PaymentError extends Error{
    constructor(code,status=502){
        super(code);
        this.code=code;
        this.status=status;
    }
}

function getStripeClient(){
    const key=process.env.STRIPE_SECRET_KEY;
    if(!key||!key.startsWith(stripeTestKeyPrefix)){
        throw new PaymentError("PAYMENT_STRIPE_NOT_CONFIGURED",503);
    }
    return new Stripe(key);
}

function getStripeWebhookSecret(){
    const secret=process.env.STRIPE_WEBHOOK_SECRET;
    if(!secret){
        throw new PaymentError("PAYMENT_STRIPE_NOT_CONFIGURED",503);
    }
    return secret;
}

function momoConfig(){
    const baseUrl=process.env.MTN_MOMO_BASE_URL||"https://sandbox.momodeveloper.mtn.com";
    let callbackUrl;
    if(process.env.MTN_MOMO_CALLBACK_URL){
        try{
            callbackUrl=new URL(process.env.MTN_MOMO_CALLBACK_URL);
        }
        catch{
            throw new PaymentError("PAYMENT_MOMO_NOT_CONFIGURED",503);
        }
        if(callbackUrl.protocol!=="https:"){
            throw new PaymentError("PAYMENT_MOMO_NOT_CONFIGURED",503);
        }
    }
    let url;
    try{
        url=new URL(baseUrl);
    }
    catch{
        throw new PaymentError("PAYMENT_MOMO_NOT_CONFIGURED",503);
    }

    if(url.protocol!=="https:"||!url.hostname.includes("sandbox")
        ||!process.env.MTN_MOMO_SUBSCRIPTION_KEY
        ||!process.env.MTN_MOMO_API_USER
        ||!process.env.MTN_MOMO_API_KEY){
        throw new PaymentError("PAYMENT_MOMO_NOT_CONFIGURED",503);
    }

    return {
        baseUrl:url.toString().replace(/\/$/,""),
        subscriptionKey:process.env.MTN_MOMO_SUBSCRIPTION_KEY,
        apiUser:process.env.MTN_MOMO_API_USER,
        apiKey:process.env.MTN_MOMO_API_KEY,
        callbackUrl:callbackUrl?.toString(),
    };
}

async function readProviderResponse(response){
    const text=await response.text();
    if(!text){
        return null;
    }
    try{
        return JSON.parse(text);
    }
    catch{
        return {message:text};
    }
}

async function getMomoAccessToken(config){
    if(momoToken&&Date.now()<momoTokenExpiresAt-30000){
        return momoToken;
    }

    let response;
    try{
        response=await fetch(`${config.baseUrl}/collection/token/`,{
            method:"POST",
            headers:{
                Authorization:`Basic ${Buffer.from(`${config.apiUser}:${config.apiKey}`).toString("base64")}`,
                "Ocp-Apim-Subscription-Key":config.subscriptionKey,
                "Content-Type":"application/x-www-form-urlencoded",
            },
        });
    }
    catch{
        throw new PaymentError("PAYMENT_PROVIDER_UNAVAILABLE",503);
    }

    const body=await readProviderResponse(response);
    if(!response.ok||!body?.access_token){
        throw new PaymentError("PAYMENT_PROVIDER_UNAVAILABLE",503);
    }

    momoToken=body.access_token;
    momoTokenExpiresAt=Date.now()+Number(body.expires_in||3600)*1000;
    return momoToken;
}

function normalizeMomoPhone(phone){
    const normalized=String(phone||"").replace(/[()\s-]/g,"");
    if(!/^\+?\d{8,15}$/.test(normalized)){
        throw new PaymentError("PAYMENT_PHONE_INVALID",400);
    }
    return normalized.replace(/^\+/,"");
}

function validateXafOrder(order){
    if(order.currency!==CURRENCY||!Number.isSafeInteger(order.totalAmount)||order.totalAmount<1
        ||!Array.isArray(order.products)||order.products.length===0){
        throw new PaymentError("PAYMENT_AMOUNT_INVALID",400);
    }
    let calculatedTotal=0;
    for(const item of order.products){
        if(!Number.isSafeInteger(item.price)||item.price<1||!Number.isInteger(item.quantity)||item.quantity<1){
            throw new PaymentError("PAYMENT_AMOUNT_INVALID",400);
        }
        calculatedTotal+=item.price*item.quantity;
    }
    if(!Number.isSafeInteger(calculatedTotal)||calculatedTotal!==order.totalAmount){
        throw new PaymentError("PAYMENT_AMOUNT_INVALID",400);
    }
}

function validateStripeSession(order,session){
    if(session.currency!==CURRENCY.toLowerCase()
        ||session.amount_total!==order.totalAmount
        ||session.metadata?.orderId!==String(order._id)
        ||session.client_reference_id!==String(order._id)){
        throw new PaymentError("PAYMENT_VERIFICATION_FAILED",400);
    }
}

async function createStripeCheckout(order){
    validateXafOrder(order);
    const stripe=getStripeClient();
    await order.populate("products.product");
    const frontendUrl=(process.env.FRONTEND_URL||"http://localhost:5173").replace(/\/$/,"");
    const session=await stripe.checkout.sessions.create({
        mode:"payment",
        payment_method_types:["card"],
        line_items:order.products.map((item)=>({
            quantity:item.quantity,
            price_data:{
                currency:CURRENCY.toLowerCase(),
                unit_amount:item.price,
                product_data:{
                    name:String(item.product?.name||"Kiri Kita item").slice(0,255),
                },
            },
        })),
        client_reference_id:String(order._id),
        metadata:{orderId:String(order._id)},
        payment_intent_data:{metadata:{orderId:String(order._id)}},
        success_url:`${frontendUrl}/paiement/retour?orderId=${order._id}&provider=stripe&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url:`${frontendUrl}/paiement/retour?orderId=${order._id}&cancelled=1`,
        expires_at:Math.floor(Date.now()/1000)+31*60,
    });

    try{
        order.paymentReference=session.id;
        order.paymentExpiresAt=new Date(session.expires_at*1000);
        await order.save();
    }
    catch(error){
        order.paymentReference=undefined;
        order.paymentExpiresAt=undefined;
        await stripe.checkout.sessions.expire(session.id).catch(()=>{});
        throw error;
    }

    return session.url;
}

async function requestMomoPayment(order,phone){
    validateXafOrder(order);
    const config=momoConfig();
    const payerPhone=normalizeMomoPhone(phone);
    const reference=crypto.randomUUID();

    order.paymentReference=reference;
    order.paymentExpiresAt=new Date(Date.now()+30*60*1000);
    try{
        await order.save();
    }
    catch(error){
        order.paymentReference=undefined;
        order.paymentExpiresAt=undefined;
        throw error;
    }

    const accessToken=await getMomoAccessToken(config);
    let response;
    try{
        response=await fetch(`${config.baseUrl}/collection/v1_0/requesttopay`,{
            method:"POST",
            headers:{
                Authorization:`Bearer ${accessToken}`,
                "X-Reference-Id":reference,
                "X-Target-Environment":"sandbox",
                "Ocp-Apim-Subscription-Key":config.subscriptionKey,
                "Content-Type":"application/json",
                ...(config.callbackUrl?{"X-Callback-Url":config.callbackUrl}:{}),
            },
            body:JSON.stringify({
                amount:String(order.totalAmount),
                currency:CURRENCY,
                externalId:String(order._id),
                payer:{partyIdType:"MSISDN",partyId:payerPhone},
                payerMessage:`Kiri Kita order ${String(order._id).slice(-8)}`,
                payeeNote:"Kiri Kita order payment",
            }),
        });
    }
    catch{
        return {reference,uncertain:true};
    }

    if(response.status===202){
        return {reference,uncertain:false};
    }
    const providerMessage=JSON.stringify(await readProviderResponse(response)||{}).toLowerCase();
    if(response.status===400&&providerMessage.includes("currency")
        &&/(unsupported|not supported|invalid)/.test(providerMessage)){
        throw new PaymentError("PAYMENT_CURRENCY_UNSUPPORTED",422);
    }
    throw new PaymentError("PAYMENT_PROVIDER_UNAVAILABLE",502);
}

async function getMomoPaymentStatus(reference){
    const config=momoConfig();
    const accessToken=await getMomoAccessToken(config);
    let response;
    try{
        response=await fetch(`${config.baseUrl}/collection/v1_0/requesttopay/${encodeURIComponent(reference)}`,{
            headers:{
                Authorization:`Bearer ${accessToken}`,
                "X-Target-Environment":"sandbox",
                "Ocp-Apim-Subscription-Key":config.subscriptionKey,
            },
        });
    }
    catch{
        throw new PaymentError("PAYMENT_PROVIDER_UNAVAILABLE",503);
    }

    const body=await readProviderResponse(response);
    if(!response.ok||!body?.status){
        throw new PaymentError("PAYMENT_PROVIDER_UNAVAILABLE",503);
    }
    return {
        ...body,
        status:String(body.status).toUpperCase(),
    };
}

function validateMomoPayment(order,payment){
    if(String(payment.amount)!==String(order.totalAmount)
        ||payment.currency!==CURRENCY
        ||String(payment.externalId)!==String(order._id)){
        throw new PaymentError("PAYMENT_VERIFICATION_FAILED",400);
    }
}

async function finishOrderPayment(orderId,paymentStatus){
    const paid=paymentStatus==="paid";
    const order=await Order.findOneAndUpdate(
        {_id:orderId,paymentStatus:"pending"},
        {$set:{
            paymentStatus,
            status:paid?"confirmed":"cancelled",
        }},
        {new:true}
    );
    if(!order){
        return Order.findById(orderId);
    }

    if(paid){
        await order.populate(["user","products.product"]);
        notify(sendOrderConfirmationMail(order,order.user));
        notify(sendNewOrderAdminMail(order,order.user));
    }
    else{
        for(const item of order.products){
            await Product.updateOne({_id:item.product},{$inc:{stock:item.quantity}});
        }
    }
    return order;
}

module.exports={
    CURRENCY,
    PaymentError,
    createStripeCheckout,
    finishOrderPayment,
    getMomoPaymentStatus,
    getStripeClient,
    getStripeWebhookSecret,
    normalizeMomoPhone,
    requestMomoPayment,
    validateXafOrder,
    validateMomoPayment,
    validateStripeSession,
};
