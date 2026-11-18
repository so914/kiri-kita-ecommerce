const nodemailer=require("nodemailer");
const {texts,fill}=require("./mailTexts");

const transporter=nodemailer.createTransport({
    service:"gmail",
    auth:{
        user:process.env.MAIL_USER,
        pass:process.env.MAIL_PASS,
    },
});

const shopName=process.env.SHOP_NAME||"Kiri Kita";
const frontendUrl=process.env.FRONTEND_URL||"http://localhost:5173";
const adminLanguage=texts[process.env.ADMIN_LANGUAGE]?process.env.ADMIN_LANGUAGE:"fr";

function tx(lang){
    return texts[lang]||texts.en;
}

function esc(value){
    return String(value??"")
        .replace(/&/g,"&amp;")
        .replace(/</g,"&lt;")
        .replace(/>/g,"&gt;")
        .replace(/"/g,"&quot;");
}

function money(value,lang,currency="JPY"){
    return new Intl.NumberFormat(tx(lang).locale,{style:"currency",currency,maximumFractionDigits:0}).format(value);
}

function layout(title,content){
    return `<div style="font-family:Arial,'Hiragino Sans','Yu Gothic','Microsoft YaHei',sans-serif;background:#f3f1ee;padding:24px">
<div style="max-width:560px;margin:0 auto;background:#ffffff">
<div style="background:#111111;padding:18px 28px"><p style="margin:0;font-size:18px;font-weight:bold;letter-spacing:1px;color:#ffffff">${esc(shopName)}</p></div>
<div style="padding:28px">
<h2 style="margin:0 0 16px;color:#111111">${esc(title)}</h2>
${content}
</div>
</div>
</div>`;
}

function paragraph(text){
    return `<p style="color:#444444;font-size:14px;line-height:1.6">${esc(text)}</p>`;
}

function codeBlock(code){
    return `<p style="font-size:34px;letter-spacing:8px;font-weight:bold;color:#111111;background:#f3f1ee;border-radius:0;text-align:center;padding:14px 0;margin:20px 0">${esc(code)}</p>`;
}

function button(url,label){
    return `<p><a href="${esc(url)}" style="display:inline-block;background:#111111;color:#ffffff;text-decoration:none;padding:12px 26px;font-size:14px;font-weight:bold">${esc(label)}</a></p>`;
}

function itemsTable(order,lang){
    const t=tx(lang);
    const currency=order.currency||"JPY";
    const rows=order.products.map((item)=>{
        const name=item.product&&item.product.name?item.product.name:t.item;
        return `<tr>
<td style="padding:6px 0;border-bottom:1px solid #e4e1dc">${esc(name)} x ${item.quantity}</td>
<td style="padding:6px 0;border-bottom:1px solid #e4e1dc;text-align:right">${money(item.price*item.quantity,lang,currency)}</td>
</tr>`;
    }).join("");

    return `<table style="width:100%;border-collapse:collapse;font-size:14px;color:#444444">
${rows}
<tr><td style="padding:10px 0;font-weight:bold">${esc(t.total)}</td><td style="padding:10px 0;text-align:right;font-weight:bold">${money(order.totalAmount,lang,currency)}</td></tr>
</table>`;
}

function addressLines(order,lang){
    const a=order.shippingAddress;
    const t=tx(lang);
    const lines=[];

    if(a.recipient){
        lines.push(a.recipient+t.recipientSuffix);
    }
    if(lang==="ja"||lang==="zh"){
        if(a.pincode){
            lines.push("〒"+a.pincode);
        }
        lines.push(`${a.state}${a.city}${a.address}`);
    }
    else{
        lines.push(a.address);
        lines.push(`${a.city}, ${a.state}${a.pincode?" "+a.pincode:""}`);
    }
    if(a.phone){
        lines.push(`${t.phone} : ${a.phone}`);
    }

    return `<p style="font-size:14px;color:#444444;line-height:1.6">${lines.map(esc).join("<br>")}</p>`;
}

function orderDetails(order,lang){
    const t=tx(lang);
    return `${itemsTable(order,lang)}
<p style="font-size:14px;color:#444444;margin-bottom:4px"><strong>${esc(t.payment)} :</strong> ${esc(t.payments[order.paymentMethod]||order.paymentMethod)}</p>
<p style="font-size:14px;color:#444444;margin-bottom:4px"><strong>${esc(t.address)} :</strong></p>
${addressLines(order,lang)}`;
}

function shortId(order){
    return String(order._id).slice(-6).toUpperCase();
}

function send(to,subject,html){
    return transporter.sendMail({
        from:`"${shopName}" <${process.env.MAIL_USER}>`,
        to,
        subject,
        html,
    });
}

function sendVerificationMail(user,code){
    const t=tx(user.language);
    return send(user.email,t.verifySubject,layout(
        t.verifySubject,
        paragraph(fill(t.verifyIntro,{name:user.name}))+codeBlock(code)+
        `<p style="color:#777777;font-size:13px">${esc(t.verifyNote)}</p>`
    ));
}

function sendLoginCodeMail(user,code){
    const t=tx(user.language);
    return send(user.email,t.loginSubject,layout(
        t.loginTitle,
        paragraph(fill(t.loginIntro,{name:user.name}))+codeBlock(code)+
        `<p style="color:#777777;font-size:13px">${esc(t.loginNote)}</p>`
    ));
}

function sendWelcomeMail(user){
    const t=tx(user.language);
    return send(user.email,fill(t.welcomeSubject,{shop:shopName}),layout(
        fill(t.welcomeTitle,{name:user.name}),
        paragraph(t.welcomeBody)+button(frontendUrl,t.welcomeButton)
    ));
}

function sendOrderConfirmationMail(order,user){
    const t=tx(user.language);
    const vars={name:user.name,id:shortId(order)};
    return send(user.email,fill(t.orderSubject,vars),layout(
        t.orderTitle,
        paragraph(fill(t.orderIntro,vars))+orderDetails(order,user.language)+button(frontendUrl+"/commandes",t.orderButton)
    ));
}

function sendNewOrderAdminMail(order,user){
    const t=tx(adminLanguage);
    const to=process.env.ADMIN_EMAIL||process.env.MAIL_USER;
    const vars={name:user.name,email:user.email,id:shortId(order)};
    return send(to,fill(t.adminSubject,vars),layout(
        t.adminTitle,
        paragraph(fill(t.adminIntro,vars))+orderDetails(order,adminLanguage)+button(frontendUrl+"/admin",t.adminButton)
    ));
}

function sendOrderStatusMail(order,user){
    const t=tx(user.language);
    const label=t.statuses[order.status]||order.status;
    const vars={name:user.name,id:shortId(order),status:label};
    return send(user.email,fill(t.statusSubject,vars),layout(
        t.statusTitle,
        paragraph(fill(t.statusIntro,vars))+
        `<p style="font-size:20px;font-weight:bold;color:#111111;margin:16px 0">${esc(label)}</p>`+
        itemsTable(order,user.language)+button(frontendUrl+"/commandes",t.statusButton)
    ));
}

function notify(promise){
    promise.catch((error)=>console.log("mail error:",error.message));
}

module.exports={
    sendVerificationMail,
    sendLoginCodeMail,
    sendWelcomeMail,
    sendOrderConfirmationMail,
    sendNewOrderAdminMail,
    sendOrderStatusMail,
    notify,
};
