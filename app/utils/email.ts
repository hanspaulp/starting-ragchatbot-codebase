import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);
const FROM_EMAIL = "Adventures <hello@adventures.quest>";

const baseEmailStyle = `
  <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
    {{content}}
  </div>
`;

export type EmailTemplate =
  | "waitlist_welcome"
  | "invite_code"
  | "verify_email"
  | "welcome_verified";

type EmailData = {
  inviteCode?: string;
  signupUrl?: string;
  verificationUrl?: string;
  name?: string;
  email?: string;
};

interface SendEmailProps {
  to: string;
  template: EmailTemplate;
  data?: EmailData;
}

// Define a type for Resend API errors
interface ResendAPIError {
  statusCode?: number;
  message?: string;
  name?: string;
  [key: string]: unknown; // Allow other properties with unknown type
}

export async function sendEmail({ to, template, data }: SendEmailProps) {
  const templates = {
    waitlist_welcome: {
      subject: "Welcome to Adventures Waitlist! 🎉",
      content: `
        <h1 style="color: #333; font-size: 24px;">Welcome to Adventures! 🌟</h1>
        
        <p style="color: #666; font-size: 16px; line-height: 1.5;">
          Thank you for joining our waitlist! We're thrilled to have you as part of our upcoming adventure community.
        </p>

        <p style="color: #666; font-size: 16px; line-height: 1.5;">
          We're working hard to create an amazing platform where you can:
          <ul>
            <li>Connect with fellow adventure enthusiasts</li>
            <li>Discover exciting new experiences</li>
            <li>Share your own adventure stories</li>
          </ul>
        </p>

        <p style="color: #666; font-size: 16px; line-height: 1.5;">
          We'll notify you as soon as we're ready to launch and you'll be among the first to get access!
        </p>

        <p style="color: #666; font-size: 16px; line-height: 1.5;">
          Best regards,<br>
          The Adventures Team
        </p>
      `,
    },
    invite_code: {
      subject: "Your Adventures Invite Code",
      content: `
        <h1 style="color: #333; font-size: 24px;">Welcome to Adventures App!</h1>
        
        <p style="color: #666; font-size: 16px; line-height: 1.5;">
          Your invite code is: <strong style="color: #333; background: #f3f4f6; padding: 2px 6px; border-radius: 4px;">${
            data?.inviteCode
          }</strong>
        </p>
        
        <p style="color: #666; font-size: 16px; line-height: 1.5;">
          This code will expire in 14 days.
        </p>
        
        <div style="margin: 32px 0;">
          <a href="https://adventures.quest/login?signup=true&code=${
            data?.inviteCode
          }&email=${encodeURIComponent(data?.email as string)}" 
             style="background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
            Sign Up Now
          </a>
        </div>
      `,
    },
    verify_email: {
      subject: "Verify your Adventures account",
      content: `
        <h1 style="color: #333; font-size: 24px;">Welcome to Adventures! 🎉</h1>
        
        <p style="color: #666; font-size: 16px; line-height: 1.5;">
          Please verify your email address to get started on your adventure journey.
        </p>
        
        <div style="margin: 32px 0;">
          <a href="${data?.verificationUrl}" 
             style="background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
            Verify Email
          </a>
        </div>
        
        <p style="color: #666; font-size: 14px;">
          If you didn't create an account with Adventures, you can safely ignore this email.
        </p>
        
        <p style="color: #666; font-size: 14px;">
          For security, this link expires in 24 hours.
        </p>
      `,
    },
    welcome_verified: {
      subject: "Welcome to Adventures! 🌟",
      content: `
        <h1 style="color: #333; font-size: 24px;">Your adventure begins now! 🎉</h1>
        
        <p style="color: #666; font-size: 16px; line-height: 1.5;">
          Hi ${data?.name},
        </p>
        
        <p style="color: #666; font-size: 16px; line-height: 1.5;">
          Thank you for verifying your email. Your Adventures account is now active!
        </p>
        
        <h2 style="color: #333; font-size: 20px; margin-top: 32px;">Next Steps:</h2>
        <ol style="color: #666; font-size: 16px; line-height: 1.5; margin: 24px 0;">
          <li>Complete your profile</li>
          <li>Set your adventure preferences</li>
          <li>Start matching with fellow adventurers</li>
        </ol>
        
        <div style="margin: 32px 0;">
          <a href="https://adventures.quest/match" 
             style="background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
            Complete Your Profile
          </a>
        </div>
        
        <p style="color: #666; font-size: 16px; line-height: 1.5;">
          Get ready for some amazing adventures!
        </p>
      `,
    },
  };

  try {
    console.log("🚀 Attempting to send email:", { template, to });

    // Check if API key is configured
    if (!process.env.RESEND_API_KEY) {
      console.error("❌ Resend API key is not configured");
      return { error: "Email service is not properly configured" };
    }

    const selectedTemplate = templates[template];
    if (!selectedTemplate) {
      console.error("❌ Invalid email template:", template);
      return { error: "Invalid email template" };
    }

    const html = baseEmailStyle.replace(
      "{{content}}",
      selectedTemplate.content
    );

    try {
      const response = await resend.emails.send({
        from: FROM_EMAIL,
        to,
        subject: selectedTemplate.subject,
        html,
      });

      console.log("✅ Email sent successfully:", response);
      return { success: true };
    } catch (sendError: unknown) {
      // Handle specific Resend API errors
      const error = sendError as ResendAPIError;
      console.error("❌ Resend API error:", error);

      const errorMessage = error?.message || "Unknown email sending error";
      const errorCode = error?.statusCode || 500;

      console.error(
        `Email sending failed with code ${errorCode}: ${errorMessage}`
      );

      // Return a user-friendly error
      return {
        error: "Failed to send email",
        details: {
          message: errorMessage,
          code: errorCode,
        },
      };
    }
  } catch (error) {
    console.error("❌ Unexpected error in email sending:", error);
    return { error: "Failed to process email request" };
  }
}
