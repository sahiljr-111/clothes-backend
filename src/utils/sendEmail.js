// Mock email service - replace with real service in production
const sendEmail = async (to, subject, text, html) => {
    console.log('\n📧 ===== EMAIL SENT =====');
    console.log(`To: ${to}`);
    console.log(`Subject: ${subject}`);
    console.log(`Text: ${text}`);
    if (html) {
        console.log(`HTML: ${html}`);
    }
    console.log('========================\n');

    // In production, integrate with SendGrid, AWS SES, etc.
    // Example with SendGrid:
    // const sgMail = require('@sendgrid/mail');
    // sgMail.setApiKey(process.env.SENDGRID_API_KEY);
    // await sgMail.send({ to, from: 'noreply@yourstore.com', subject, text, html });

    return true;
};

module.exports = sendEmail;
