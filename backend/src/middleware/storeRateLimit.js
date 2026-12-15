const rateLimit=require("express-rate-limit");

module.exports=function createRateLimit(limit=120){
    return rateLimit({
        windowMs:15*60*1000,
        limit,
        standardHeaders:true,
        legacyHeaders:false,
        message:{success:false,code:"RATE_LIMIT",message:"Too many requests, try again in a few minutes"},
    });
};
