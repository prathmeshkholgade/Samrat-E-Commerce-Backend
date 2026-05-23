const mailer = require("nodemailer");


const mail = mailer.createTransport({
    port: process.env["SMTP_SERVICE_PORT"],
    secure: true,
    host: process.env["SMTP_SERVICE_HOST"],
    auth: {
        user: process.env["SMTP_USER_NAME"],
        pass: process.env["SMTP_PASSWORD"]
    }
});

mail.verify((error, success) => {
    if (error) {
        console.log("SMTP ERROR", error);
    } else {
        console.log("SMTP SUCCESS")
    }
})




function sendMaill(from, to, message) {
    return mail.sendMail({
        from: from,
        to: to,
        text: message
    });
}



module.exports = sendMaill


