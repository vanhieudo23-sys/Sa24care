const BREVO_EMAIL_URL = 'https://api.brevo.com/v3/smtp/email';

const getApiKey = () => process.env.BREVO_API_KEY || '';

export type EmailType = 'billing' | 'opas' | 'general' | 'clinical' | 'order';

interface SendEmailParams {
  to: string;
  subject: string;
  htmlContent: string;
  type: EmailType;
  attachments?: { name: string; content: string }[];
}

const SENDER_MAPPING: Record<EmailType, { name: string; email: string }> = {
  billing: { name: 'SA24 Administration', email: 'admin@sa24.ch' },
  opas: { name: 'SA24 Administration', email: 'admin@sa24.ch' },
  general: { name: 'SA24 Infos', email: 'infos@sa24.ch' },
  clinical: { name: 'SA24 Soins', email: 'soins@sa24.ch' },
  order: { name: 'SA24 Soins', email: 'soins@sa24.ch' },
};

export const sendEmail = async ({ to, subject, htmlContent, type, attachments }: SendEmailParams) => {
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
  } catch (error) {
    console.error('Error sending email:', error);
    throw error;
  }
};
