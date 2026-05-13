"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendSMS = sendSMS;
exports.sendAuthCode = sendAuthCode;
const BREVO_API_URL = 'https://api.brevo.com/v3/transactionalSMS/sms';
const getApiKey = () => process.env.BREVO_API_KEY || '';
const SMS_SENDER = process.env.BREVO_SMS_SENDER || 'SA24CARE';
async function sendSMS(phone, content) {
    const apiKey = getApiKey();
    if (!apiKey) {
        console.log(`[Brevo SIMULATION] SMS to ${phone}: ${content}`);
        return false;
    }
    try {
        const response = await fetch(BREVO_API_URL, {
            method: 'POST',
            headers: {
                'api-key': apiKey,
                'Content-Type': 'application/json',
                'Accept': 'application/json',
            },
            body: JSON.stringify({
                sender: SMS_SENDER,
                recipient: phone.startsWith('+') ? phone : `+${phone}`,
                content,
            }),
        });
        const data = await response.json();
        if (!response.ok) {
            console.error(`[Brevo] API error: ${JSON.stringify(data)}`);
            return false;
        }
        console.log(`[Brevo] SMS sent to ${phone}, messageId: ${data.messageId}`);
        return true;
    }
    catch (error) {
        console.error(`[Brevo] Failed to send SMS to ${phone}:`, error.message || error);
        return false;
    }
}
async function sendAuthCode(phone, code) {
    const message = `SA24CARE: Votre code de verification est ${code}. Valable 10 minutes.`;
    return sendSMS(phone, message);
}
