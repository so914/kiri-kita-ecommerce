const mongoose=require("mongoose");
const Order=require("../model/orders.model");
const {fail}=require("../utils/respond");
const {
    PaymentError,
    finishOrderPayment,
    getMomoPaymentStatus,
    getStripeClient,
    getStripeWebhookSecret,
    validateMomoPayment,
    validateStripeSession,
}=require("../services/payment.service");

function paymentError(res,error){
    if(error instanceof PaymentError){
        return fail(res,error.status,error.code);
    }
    console.log(error);
    return fail(res,500,"PAYMENT_FAILED");
}

async function orderPaymentStatus(req,res){
    try{
        if(!mongoose.isValidObjectId(req.params.id)){
            return fail(res,404,"ORDER_NOT_FOUND");
        }

        let order=await Order.findOne({_id:req.params.id,user:req.user._id});
        if(!order){
            return fail(res,404,"ORDER_NOT_FOUND");
        }

        if(order.paymentStatus==="pending"&&order.paymentMethod==="StripeTest"&&order.paymentReference){
            const session=await getStripeClient().checkout.sessions.retrieve(order.paymentReference);
            validateStripeSession(order,session);
            if(session.payment_status==="paid"){
                order=await finishOrderPayment(order._id,"paid");
            }
            else if(session.status==="expired"){
                order=await finishOrderPayment(order._id,"failed");
            }
        }
        else if(order.paymentStatus==="pending"&&order.paymentMethod==="MTNMoMo"&&order.paymentReference){
            const payment=await getMomoPaymentStatus(order.paymentReference);
            if(payment.status==="SUCCESSFUL"){
                validateMomoPayment(order,payment);
                order=await finishOrderPayment(order._id,"paid");
            }
            else if(["FAILED","REJECTED","EXPIRED"].includes(payment.status)){
                order=await finishOrderPayment(order._id,"failed");
            }
        }

        res.status(200).json({
            success:true,
            data:{
                orderId:String(order._id),
                paymentStatus:order.paymentStatus,
                paymentMethod:order.paymentMethod,
                currency:order.currency||"JPY",
                totalAmount:order.totalAmount,
            },
        });
    }
    catch(error){
        paymentError(res,error);
    }
}

async function stripeWebhook(req,res){
    let event;
    try{
        const stripe=getStripeClient();
        event=stripe.webhooks.constructEvent(
            req.body,
            req.headers["stripe-signature"],
            getStripeWebhookSecret()
        );
    }
    catch(error){
        if(error instanceof PaymentError){
            return paymentError(res,error);
        }
        return res.status(400).send("Invalid Stripe webhook signature");
    }

    try{
        if(event.type==="checkout.session.completed"){
            const session=event.data.object;
            if(session.payment_status==="paid"){
                const order=await Order.findById(session.metadata?.orderId);
                if(!order||order.paymentMethod!=="StripeTest"||order.paymentReference!==session.id){
                    return res.status(400).send("Order does not match Stripe session");
                }
                validateStripeSession(order,session);
                await finishOrderPayment(order._id,"paid");
            }
        }
        else if(event.type==="checkout.session.expired"){
            const session=event.data.object;
            const order=await Order.findById(session.metadata?.orderId);
            if(order&&order.paymentMethod==="StripeTest"&&order.paymentReference===session.id){
                await finishOrderPayment(order._id,"failed");
            }
        }

        res.status(200).json({received:true});
    }
    catch(error){
        paymentError(res,error);
    }
}

async function momoCallback(req,res){
    try{
        const reference=String(req.body?.referenceId||"").trim();
        if(!reference||reference.length>64){
            return fail(res,400,"PAYMENT_VERIFICATION_FAILED");
        }

        const order=await Order.findOne({
            paymentMethod:"MTNMoMo",
            paymentReference:reference,
        });
        if(!order){
            return fail(res,404,"ORDER_NOT_FOUND");
        }
        if(order.paymentStatus!=="pending"){
            return res.status(200).json({received:true});
        }

        const payment=await getMomoPaymentStatus(reference);
        if(payment.status==="SUCCESSFUL"){
            validateMomoPayment(order,payment);
            await finishOrderPayment(order._id,"paid");
        }
        else if(["FAILED","REJECTED","EXPIRED"].includes(payment.status)){
            await finishOrderPayment(order._id,"failed");
        }

        res.status(200).json({received:true});
    }
    catch(error){
        paymentError(res,error);
    }
}

module.exports={momoCallback,orderPaymentStatus,stripeWebhook};
