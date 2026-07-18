import { Resend } from 'resend';

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;
const adminEmail = process.env.ADMIN_EMAIL || 'admin@dunecreative.in'; // Fallback for dev
const fromEmail = process.env.FROM_EMAIL || 'onboarding@resend.dev'; // Resend's default test sender

export async function sendEmail({
  to = adminEmail,
  subject,
  text,
  html,
}: {
  to?: string;
  subject: string;
  text?: string;
  html?: string;
}) {
  if (!resend) {
    console.warn(`[MAIL] Simulated Email to ${to}`);
    console.warn(`[MAIL] Subject: ${subject}`);
    console.warn(`[MAIL] Body: ${text || html}`);
    return { success: true, simulated: true };
  }

  try {
    const data = await resend.emails.send({
      from: fromEmail,
      to,
      subject,
      text: text || '',
      html: html,
    });
    return { success: true, data };
  } catch (error) {
    console.error('Failed to send email:', error);
    return { success: false, error };
  }
}
