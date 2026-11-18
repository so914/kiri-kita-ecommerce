function revenuePipeline(since,timezone){
    return [
        {$match:{createdAt:{$gte:since},status:{$ne:"cancelled"},currency:"XAF"}},
        {$group:{
            _id:{$dateToString:{format:"%Y-%m-%d",date:"$createdAt",timezone}},
            revenue:{$sum:"$totalAmount"},
            orders:{$sum:1},
        }},
    ];
}

function statusPipeline(since){
    return [
        {$match:{createdAt:{$gte:since}}},
        {$group:{_id:"$status",count:{$sum:1}}},
    ];
}

function topProductsPipeline(since){
    return [
        {$match:{createdAt:{$gte:since},status:{$ne:"cancelled"},currency:"XAF"}},
        {$unwind:"$products"},
        {$group:{
            _id:"$products.product",
            quantity:{$sum:"$products.quantity"},
            revenue:{$sum:{$multiply:["$products.quantity","$products.price"]}},
        }},
        {$sort:{revenue:-1}},
        {$limit:5},
    ];
}

function customersPipeline(since,timezone){
    return [
        {$match:{createdAt:{$gte:since},isVerified:true}},
        {$group:{
            _id:{$dateToString:{format:"%Y-%m-%d",date:"$createdAt",timezone}},
            customers:{$sum:1},
        }},
    ];
}

module.exports={revenuePipeline,statusPipeline,topProductsPipeline,customersPipeline};
