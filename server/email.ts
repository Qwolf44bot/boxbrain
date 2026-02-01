import { Resend } from 'resend';

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

export async function sendPasswordResetEmail(to: string, resetUrl: string, name: string) {
  if (!resend) {
    console.log(`[Email] Would send password reset to ${to}: ${resetUrl}`);
    console.log('[Email] RESEND_API_KEY not configured - email not sent');
    return { success: true, mock: true };
  }

  try {
    const { data, error } = await resend.emails.send({
      from: process.env.FROM_EMAIL || 'Box Brain <noreply@boxbrain.tech>',
      to: [to],
      subject: 'Reset your Box Brain password',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f4f4f5; padding: 40px 20px;">
          <div style="max-width: 480px; margin: 0 auto; background: #18181b; border-radius: 12px; padding: 32px; color: #ffffff;">
            <div style="text-align: center; margin-bottom: 24px;">
              <img src="https://boxbrain.tech/logo.png" alt="Box Brain" style="width: 48px; height: 48px; border-radius: 8px;">
            </div>
            
            <h1 style="font-size: 24px; font-weight: 600; margin: 0 0 16px; text-align: center;">
              Reset your password
            </h1>
            
            <p style="color: #a1a1aa; font-size: 14px; line-height: 1.6; margin: 0 0 24px;">
              Hi ${name},<br><br>
              We received a request to reset your Box Brain password. Click the button below to create a new password.
            </p>
            
            <div style="text-align: center; margin: 32px 0;">
              <a href="${resetUrl}" style="display: inline-block; background: #8b5cf6; color: #ffffff; font-weight: 600; text-decoration: none; padding: 12px 32px; border-radius: 8px; font-size: 14px;">
                Reset Password
              </a>
            </div>
            
            <p style="color: #71717a; font-size: 12px; line-height: 1.6; margin: 24px 0 0;">
              This link will expire in 1 hour. If you didn't request this reset, you can safely ignore this email.
            </p>
            
            <hr style="border: none; border-top: 1px solid #27272a; margin: 32px 0;">
            
            <p style="color: #52525b; font-size: 12px; text-align: center; margin: 0;">
              © 2026 Box Brain. All rights reserved.
            </p>
          </div>
        </body>
        </html>
      `,
    });

    if (error) {
      console.error('[Email] Failed to send:', error);
      return { success: false, error };
    }

    console.log(`[Email] Password reset sent to ${to}`);
    return { success: true, data };
  } catch (error) {
    console.error('[Email] Exception:', error);
    return { success: false, error };
  }
}

export async function sendWelcomeEmail(to: string, name: string) {
  if (!resend) {
    console.log(`[Email] Would send welcome email to ${to}`);
    return { success: true, mock: true };
  }

  try {
    const { data, error } = await resend.emails.send({
      from: process.env.FROM_EMAIL || 'Box Brain <noreply@boxbrain.tech>',
      to: [to],
      subject: 'Welcome to Box Brain! 🧠',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
        </head>
        <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f4f4f5; padding: 40px 20px;">
          <div style="max-width: 480px; margin: 0 auto; background: #18181b; border-radius: 12px; padding: 32px; color: #ffffff;">
            <div style="text-align: center; margin-bottom: 24px;">
              <img src="https://boxbrain.tech/logo.png" alt="Box Brain" style="width: 48px; height: 48px; border-radius: 8px;">
            </div>
            
            <h1 style="font-size: 24px; font-weight: 600; margin: 0 0 16px; text-align: center;">
              Welcome to Box Brain, ${name}!
            </h1>
            
            <p style="color: #a1a1aa; font-size: 14px; line-height: 1.6; margin: 0 0 24px;">
              You've got <strong style="color: #8b5cf6;">10 free credits</strong> to start cataloging your stuff with AI. Here's how to get started:
            </p>
            
            <ol style="color: #a1a1aa; font-size: 14px; line-height: 1.8; padding-left: 20px;">
              <li>Create a location (like "Home" or "Storage Unit")</li>
              <li>Add rooms within your location</li>
              <li>Add containers (bins, boxes, shelves)</li>
              <li>Scan items with AI — just point and shoot!</li>
            </ol>
            
            <div style="text-align: center; margin: 32px 0;">
              <a href="https://boxbrain.tech/dashboard" style="display: inline-block; background: #8b5cf6; color: #ffffff; font-weight: 600; text-decoration: none; padding: 12px 32px; border-radius: 8px; font-size: 14px;">
                Start Cataloging
              </a>
            </div>
            
            <p style="color: #71717a; font-size: 12px; text-align: center; margin: 24px 0 0;">
              Questions? Reply to this email — we're here to help!
            </p>
          </div>
        </body>
        </html>
      `,
    });

    if (error) {
      console.error('[Email] Welcome email failed:', error);
      return { success: false, error };
    }

    return { success: true, data };
  } catch (error) {
    console.error('[Email] Exception:', error);
    return { success: false, error };
  }
}
