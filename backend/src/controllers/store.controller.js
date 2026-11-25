const mongoose=require("mongoose");
const Product=require("../model/products.model");
const Review=require("../model/review.model");
const Order=require("../model/orders.model");
const {
    sendOrderConfirmationMail,
    sendNewOrderAdminMail,
    notify,
}=require("../utils/mailer");
const {fail}=require("../utils/respond");
const {getProductPrice,withActivePromotion}=require("../utils/promotions");
const {
    CURRENCY,
    PaymentError,
    createStripeCheckout,
    requestMomoPayment,
}=require("../services/payment.service");

async function ratingsByProduct(match){
    const rows=await Review.aggregate([
        {$match:match},
        {$group:{_id:"$product",average:{$avg:"$rating"},count:{$sum:1}}},
    ]);
    const map={};
    for(const row of rows){
        map[String(row._id)]={average:Math.round(row.average*10)/10,count:row.count};
    }
    return map;
}

async function listProducts(req,res){
    try{
        const products=await Product.find({isavail:true}).sort({createdAt:-1}).lean();
        const ratings=await ratingsByProduct({});
        const now=new Date();

        const data=products.map((product)=>({
            ...withActivePromotion(product,now),
            rating:ratings[String(product._id)]||{average:0,count:0},
        }));

        res.status(200).json({success:true,count:data.length,data});
    }
    catch(error){
        console.log(error);
        fail(res,500,"LOAD_PRODUCTS_FAILED");
    }
}

async function getProduct(req,res){
    try{
        if(!mongoose.isValidObjectId(req.params.id)){
            return fail(res,404,"PRODUCT_NOT_FOUND");
        }

        const product=await Product.findOne({_id:req.params.id,isavail:true}).lean();
        if(!product){
            return fail(res,404,"PRODUCT_NOT_FOUND");
        }

        const reviews=await Review.find({product:product._id})
            .sort({createdAt:-1})
            .populate("user","name")
            .lean();
        const ratings=await ratingsByProduct({product:product._id});
        const now=new Date();

        res.status(200).json({
            success:true,
            data:{
                ...withActivePromotion(product,now),
                rating:ratings[String(product._id)]||{average:0,count:0},
                reviews:reviews.map((review)=>({
                    _id:review._id,
                    rating:review.rating,
                    comment:review.comment,
                    createdAt:review.createdAt,
                    userName:review.user?review.user.name:null,
                    userId:review.user?review.user._id:null,
                })),
            },
        });
    }
    catch(error){
        console.log(error);
        fail(res,500,"LOAD_PRODUCTS_FAILED");
    }
}

async function saveReview(req,res){
    try{
        if(!mongoose.isValidObjectId(req.params.id)){
            return fail(res,404,"PRODUCT_NOT_FOUND");
        }

        const rating=Number(req.body.rating);
        const comment=String(req.body.comment||"").trim();

        if(!Number.isInteger(rating)||rating<1||rating>5){
            return fail(res,400,"RATING_RANGE");
        }
        if(comment.length>1000){
            return fail(res,400,"COMMENT_TOO_LONG");
        }

        const product=await Product.findOne({_id:req.params.id,isavail:true});
        if(!product){
            return fail(res,404,"PRODUCT_NOT_FOUND");
        }

        await Review.findOneAndUpdate(
            {product:product._id,user:req.user._id},
            {rating,comment},
            {upsert:true,returnDocument:"after",runValidators:true,setDefaultsOnInsert:true}
        );

        res.status(200).json({success:true});
    }
    catch(error){
        console.log(error);
        fail(res,500,"REVIEW_FAILED");
    }
}

async function deleteReview(req,res){
    try{
        if(!mongoose.isValidObjectId(req.params.id)){
            return fail(res,404,"PRODUCT_NOT_FOUND");
        }
        await Review.deleteOne({product:req.params.id,user:req.user._id});
        res.status(200).json({success:true});
    }
    catch(error){
        console.log(error);
        fail(res,500,"REVIEW_DELETE_FAILED");
    }
}

async function createOrder(req,res){
    const reserved=[];
    let order;

    try{
        const items=Array.isArray(req.body.items)?req.body.items:[];
        const address=req.body.shippingAddress||{};
        const paymentMethod=req.body.paymentMethod;
        const onlinePayment=["StripeTest","MTNMoMo"].includes(paymentMethod);

        if(items.length===0||items.length>50){
            return fail(res,400,"CART_EMPTY");
        }
        if(!["COD","Konbini","BankTransfer","StripeTest","MTNMoMo"].includes(paymentMethod)){
            return fail(res,400,"PAYMENT_INVALID");
        }
        if(paymentMethod==="MTNMoMo"&&!String(req.body.paymentPhone||"").trim()){
            return fail(res,400,"PAYMENT_PHONE_INVALID");
        }

        const shippingAddress={
            recipient:String(address.recipient||"").trim(),
            address:String(address.address||"").trim(),
            city:String(address.city||"").trim(),
            state:String(address.state||"").trim(),
            pincode:String(address.pincode||"").trim(),
            phone:String(address.phone||"").trim(),
        };
        if(!shippingAddress.recipient||!shippingAddress.address||!shippingAddress.city||!shippingAddress.state||!shippingAddress.pincode||!shippingAddress.phone){
            return fail(res,400,"ADDRESS_REQUIRED");
        }

        const quantities=new Map();
        for(const item of items){
            const id=String(item.product);
            const quantity=Number(item.quantity);
            if(!mongoose.isValidObjectId(id)||!Number.isInteger(quantity)||quantity<1||quantity>99){
                return fail(res,400,"CART_INVALID");
            }
            quantities.set(id,(quantities.get(id)||0)+quantity);
        }

        const products=await Product.find({_id:{$in:Array.from(quantities.keys())}});
        if(products.length!==quantities.size){
            return fail(res,400,"PRODUCT_GONE");
        }

        const lines=[];
        const now=new Date();
        for(const product of products){
            const quantity=quantities.get(String(product._id));
            if(!product.isavail||product.stock<quantity){
                return fail(res,409,"OUT_OF_STOCK",{product:product.name});
            }
            lines.push({product,quantity,price:getProductPrice(product,now)});
        }

        const totalAmount=lines.reduce((sum,line)=>sum+line.price*line.quantity,0);
        if(onlinePayment&&(!Number.isSafeInteger(totalAmount)||totalAmount<1
            ||lines.some((line)=>!Number.isSafeInteger(line.price)||line.price<1))){
            throw new PaymentError("PAYMENT_AMOUNT_INVALID",400);
        }

        for(const line of lines){
            const result=await Product.updateOne(
                {_id:line.product._id,isavail:true,stock:{$gte:line.quantity}},
                {$inc:{stock:-line.quantity}}
            );
            if(result.modifiedCount!==1){
                const error=new Error("OUT_OF_STOCK");
                error.status=409;
                error.product=line.product.name;
                throw error;
            }
            reserved.push(line);
        }

        order=await Order.create({
            user:req.user._id,
            products:lines.map((line)=>({
                product:line.product._id,
                quantity:line.quantity,
                price:line.price,
            })),
            totalAmount,
            currency:CURRENCY,
            shippingAddress,
            paymentMethod,
        });

        if(paymentMethod==="StripeTest"){
            const checkoutUrl=await createStripeCheckout(order);
            res.status(201).json({
                success:true,
                data:{orderId:String(order._id),paymentStatus:order.paymentStatus,checkoutUrl},
            });
            return;
        }

        if(paymentMethod==="MTNMoMo"){
            const result=await requestMomoPayment(order,req.body.paymentPhone);
            res.status(201).json({
                success:true,
                data:{orderId:String(order._id),paymentStatus:order.paymentStatus,paymentRequestPending:result.uncertain},
            });
            return;
        }

        await order.populate("products.product");
        notify(sendOrderConfirmationMail(order,req.user));
        notify(sendNewOrderAdminMail(order,req.user));

        res.status(201).json({success:true,data:order});
    }
    catch(error){
        if(order&&(error instanceof PaymentError||!order.paymentReference)){
            try{
                await Order.deleteOne({_id:order._id});
            }
            catch(cleanupError){
                console.log(cleanupError);
            }
        }
        for(const line of reserved){
            await Product.updateOne({_id:line.product._id},{$inc:{stock:line.quantity}});
        }
        if(error instanceof PaymentError){
            return fail(res,error.status,error.code);
        }
        if(error.status){
            return fail(res,error.status,error.message,{product:error.product});
        }
        console.log(error);
        fail(res,500,"ORDER_FAILED");
    }
}

async function myOrders(req,res){
    try{
        const orders=await Order.find({user:req.user._id})
            .sort({createdAt:-1})
            .populate("products.product","name images");

        res.status(200).json({success:true,count:orders.length,data:orders});
    }
    catch(error){
        console.log(error);
        fail(res,500,"ORDERS_LOAD_FAILED");
    }
}

module.exports={
    listProducts,
    getProduct,
    saveReview,
    deleteReview,
    createOrder,
    myOrders,
};
