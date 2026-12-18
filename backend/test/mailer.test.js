const assert=require("node:assert/strict");
const test=require("node:test");
const nodemailer=require("nodemailer");

test("mailer builds localized verification email and escapes user supplied values",async()=>{
    const originalTransport=nodemailer.createTransport;
    const sent=[];
    nodemailer.createTransport=()=>({sendMail:async(message)=>{sent.push(message);return {messageId:"test"};}});
    try{
        delete require.cache[require.resolve("../src/utils/mailer")];
        const mailer=require("../src/utils/mailer");
        await mailer.sendVerificationMail({email:"buyer@example.com",name:"<script>Sam</script>",language:"fr"},"123456");
        assert.equal(sent.length,1);
        assert.equal(sent[0].to,"buyer@example.com");
        assert.match(sent[0].subject,/confirmez/i);
        assert.match(sent[0].html,/&lt;script&gt;Sam&lt;\/script&gt;/);
        assert.match(sent[0].html,/123456/);
        assert.doesNotMatch(sent[0].html,/<script\b/i);
    }finally{
        nodemailer.createTransport=originalTransport;
        delete require.cache[require.resolve("../src/utils/mailer")];
    }
});
