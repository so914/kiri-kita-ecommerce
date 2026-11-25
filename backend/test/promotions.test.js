const assert=require("node:assert/strict");
const test=require("node:test");
const Product=require("../src/model/products.model");
const {getActivePromotion,getProductPrice}=require("../src/utils/promotions");

const now=new Date("2026-11-24T12:00:00.000Z");
const activeProduct={
    price:1000,
    promotion:{
        discountPercent:25,
        startsAt:new Date("2026-11-24T11:00:00.000Z"),
        endsAt:new Date("2026-11-24T13:00:00.000Z"),
    },
};

test("applies a percentage promotion only during its date range",()=>{
    assert.equal(getActivePromotion(activeProduct,now).promotionalPrice,750);
    assert.equal(getProductPrice(activeProduct,now),750);
    assert.equal(getProductPrice(activeProduct,new Date("2026-11-24T13:00:00.000Z")),1000);
});

test("starts a promotion at its start time",()=>{
    assert.equal(
        getProductPrice(activeProduct,new Date("2026-11-24T11:00:00.000Z")),
        750,
    );
});

test("rounds discounted XAF prices to a whole unit",()=>{
    assert.equal(
        getActivePromotion({...activeProduct,price:105},now).promotionalPrice,
        79,
    );
});

test("rejects out-of-range and non-integer promotion percentages",async()=>{
    const base={name:"Item",description:"Description",price:1000,category:"other",stock:1,isavail:true};
    for(const discountPercent of [0,100,10.5]){
        const product=new Product({
            ...base,
            promotion:{
                discountPercent,
                startsAt:"2026-11-24T11:00:00.000Z",
                endsAt:"2026-11-24T13:00:00.000Z",
            },
        });
        await assert.rejects(
            product.validate(),
            (error)=>Boolean(error.errors["promotion.discountPercent"]),
        );
    }
});

test("requires promotion dates in chronological order",async()=>{
    const product=new Product({
        name:"Item",
        description:"Description",
        price:1000,
        category:"other",
        stock:1,
        isavail:true,
        promotion:{
            discountPercent:10,
            startsAt:"2026-11-24T13:00:00.000Z",
            endsAt:"2026-11-24T11:00:00.000Z",
        },
    });
    await assert.rejects(
        product.validate(),
        (error)=>Boolean(error.errors.promotion),
    );
});

test("requires both promotion dates when a discount is configured",async()=>{
    const product=new Product({
        name:"Item",
        description:"Description",
        price:1000,
        category:"other",
        stock:1,
        isavail:true,
        promotion:{
            discountPercent:10,
            startsAt:"2026-11-24T11:00:00.000Z",
        },
    });
    await assert.rejects(
        product.validate(),
        (error)=>Boolean(error.errors["promotion.endsAt"]),
    );
});
