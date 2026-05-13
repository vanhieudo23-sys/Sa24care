"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendEmail = void 0;
const BREVO_EMAIL_URL = 'https://api.brevo.com/v3/smtp/email';
const getApiKey = () => process.env.BREVO_API_KEY || '';
const SENDER_MAPPING = {
    billing: { name: 'SA24 Administration', email: 'admin@sa24.ch' },
    opas: { name: 'SA24 Administration', email: 'admin@sa24.ch' },
    general: { name: 'SA24 Infos', email: 'infos@sa24.ch' },
    clinical: { name: 'SA24 Soins', email: 'soins@sa24.ch' },
    order: { name: 'SA24 Soins', email: 'soins@sa24.ch' },
};
const sendEmail = async ({ to, subject, htmlContent, type, attachments }) => {
    const apiKey = getApiKey();
    const sender = SENDER_MAPPING[type] || SENDER_MAPPING.general;
    if (!apiKey) {
        console.warn(`[Mock Email] Sending ${type} email from ${sender.email} to ${to}`);
        console.log(`Subject: ${subject}`);
        return { message: 'Mock email sent successfully' };
    }
    try {
        const response = await fetch(BREVO_EMAIL_URL, {
            method: 'POST',
            headers: {
                'api-key': apiKey,
                'Content-Type': 'application/json',
                'Accept': 'application/json',
            },
            body: JSON.stringify({
                sender,
                to: [{ email: to }],
                subject,
                htmlContent,
                attachment: attachments?.map(att => ({
                    name: att.name,
                    content: att.content,
                })),
            }),
        });
        if (!response.ok) {
            const err = await response.json();
            console.error('Error sending email:', err);
            throw new Error(JSON.stringify(err));
        }
        const data = await response.json();
        return data;
    }
    catch (error) {
        console.error('Error sending email:', error);
        throw error;
    }
};
exports.sendEmail = sendEmail;
