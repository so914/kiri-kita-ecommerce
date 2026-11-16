const Order=require("../model/orders.model");
const Product=require("../model/products.model");
const User=require("../model/user.model");
const {fail}=require("../utils/respond");
const {
    revenuePipeline,
    statusPipeline,
    topProductsPipeline,
    customersPipeline,
}=require("../utils/statsPipelines");

const periods=[7,30,90];
const statuses=["pending","confirmed","shipped","delivered","cancelled"];
const LOW_STOCK=5;

function timezone(){
    const zone=process.env.STATS_TIMEZONE||"Asia/Tokyo";
    try{
        new Intl.DateTimeFormat("en-CA",{timeZone:zone});
        return zone;
    }
    catch(error){
        return "UTC";
    }
}

function dayKeys(days,zone){
    const formatter=new Intl.DateTimeFormat("en-CA",{timeZone:zone,year:"numeric",month:"2-digit",day:"2-digit"});
    const keys=[];
    for(let i=days-1;i>=0;i--){
        keys.push(formatter.format(new Date(Date.now()-i*24*60*60*1000)));
    }
    return keys;
}

function byKey(rows){
    return new Map(rows.map((row)=>[row._id,row]));
}

async function getStats(req,res){
    try{
        const requested=Number(req.query.days);
        const days=periods.includes(requested)?requested:30;
        const zone=timezone();
        const keys=dayKeys(days,zone);
        const since=new Date(Date.now()-(days+1)*24*60*60*1000);

        const [revenueRows,statusRows,topRows,customerRows,productCount,lowStock,pendingOrders]=await Promise.all([
            Order.aggregate(revenuePipeline(since,zone)),
            Order.aggregate(statusPipeline(since)),
            Order.aggregate(topProductsPipeline(since)),
            User.aggregate(customersPipeline(since,zone)),
            Product.countDocuments(),
            Product.countDocuments({isavail:true,stock:{$lte:LOW_STOCK}}),
            Order.countDocuments({status:"pending"}),
        ]);

        const revenueMap=byKey(revenueRows);
        const customerMap=byKey(customerRows);
        const statusMap=byKey(statusRows);

        const revenueByDay=keys.map((date)=>({
            date,
            revenue:revenueMap.has(date)?revenueMap.get(date).revenue:0,
            orders:revenueMap.has(date)?revenueMap.get(date).orders:0,
        }));

        const customersByDay=keys.map((date)=>({
            date,
            customers:customerMap.has(date)?customerMap.get(date).customers:0,
        }));

        const ordersByStatus=statuses.map((status)=>({
            status,
            count:statusMap.has(status)?statusMap.get(status).count:0,
        }));

        const products=await Product.find({_id:{$in:topRows.map((row)=>row._id)}}).select("name");
        const names=new Map(products.map((product)=>[String(product._id),product.name]));
        const topProducts=topRows.map((row)=>({
            id:String(row._id),
            name:names.get(String(row._id))||"-",
            quantity:row.quantity,
            revenue:row.revenue,
        }));

        const revenue=revenueByDay.reduce((sum,item)=>sum+item.revenue,0);
        const orders=revenueByDay.reduce((sum,item)=>sum+item.orders,0);

        res.status(200).json({
            success:true,
            data:{
                days,
                timezone:zone,
                totals:{
                    revenue,
                    orders,
                    averageOrder:orders>0?Math.round(revenue/orders):0,
                    newCustomers:customersByDay.reduce((sum,item)=>sum+item.customers,0),
                    products:productCount,
                    lowStock,
                    pendingOrders,
                },
                revenueByDay,
                customersByDay,
                ordersByStatus,
                topProducts,
            },
        });
    }
    catch(error){
        console.log(error);
        fail(res,500,"STATS_FAILED");
    }
}

module.exports={getStats};
