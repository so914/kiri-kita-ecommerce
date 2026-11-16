function adminEmail(){
    return String(process.env.ADMIN_EMAIL||process.env.MAIL_USER||"").trim().toLowerCase();
}

function isAdmin(user){
    const email=adminEmail();
    return Boolean(email)&&user.email===email;
}

module.exports={isAdmin};
