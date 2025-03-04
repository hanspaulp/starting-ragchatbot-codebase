export const emailTemplates = {
  // When someone joins the waitlist
  waitlistJoined: {
    subject: "Welcome to the Adventures Waitlist!",
    html: `
      <h1>Welcome to Adventures! 🎉</h1>
      <p>Thanks for joining our waitlist. We're excited to have you!</p>
      <p>We'll send you an invite code as soon as it's your turn to join.</p>
      <p>Get ready for some amazing adventures!</p>
    `,
  },

  // When sending invite codes
  inviteCode: {
    subject: "Your Adventures Invite Code is Here!",
    html: (inviteCode: string, email: string) => `
      <h1>Time for Adventure! 🏔️</h1>
      <p>Great news! Your invite code is ready:</p>
      <div style="background: #f3f4f6; padding: 16px; border-radius: 8px; text-align: center; margin: 24px 0;">
        <strong style="font-size: 24px; letter-spacing: 2px;">${inviteCode}</strong>
      </div>
      <p><strong>Important:</strong></p>
      <ul>
        <li>This code will expire in 14 days</li>
        <li>It can only be used once</li>
      </ul>
      <a href="https://adventures.quest/login?signup=true&code=${inviteCode}&email=${encodeURIComponent(
      email
    )}" 
         style="display: inline-block; background: #2563eb; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; margin: 16px 0;">
        Sign Up Now
      </a>
    `,
  },

  // After successful signup
  welcomeNewUser: {
    subject: "Welcome to Adventures! 🌊",
    html: (name: string) => `
      <h1>Welcome ${name}! 🎉</h1>
      <p>We're thrilled to have you join Adventures.</p>
      <p>To get started:</p>
      <ol>
        <li>Complete your profile</li>
        <li>Add your interests</li>
        <li>Start matching with fellow adventurers!</li>
      </ol>
    `,
  },

  // When there's a new match
  newMatch: {
    subject: "New Adventure Match! 🤝",
    html: (matchName: string, matchProfileUrl: string) => `
      <h1>You have a new match!</h1>
      <p>Great news! You've matched with ${matchName}.</p>
      <p>They share your passion for adventure - check out their profile and say hello!</p>
      <a href="${matchProfileUrl}" style="display: inline-block; background: #2563eb; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; margin: 16px 0;">
        View Profile
      </a>
    `,
  },
};

// Base email wrapper with consistent styling
export const wrapEmail = (content: string) => `
<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <style>
      body {
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        line-height: 1.6;
        color: #374151;
        max-width: 600px;
        margin: 0 auto;
        padding: 20px;
      }
      h1 {
        color: #1f2937;
        margin-bottom: 24px;
        font-size: 24px;
      }
      p {
        margin-bottom: 16px;
      }
      a {
        color: #2563eb;
      }
      ul, ol {
        margin-bottom: 16px;
        padding-left: 24px;
      }
      li {
        margin-bottom: 8px;
      }
    </style>
  </head>
  <body>
    ${content}
    <hr style="margin: 32px 0; border: none; border-top: 1px solid #e5e7eb;">
    <p style="color: #6b7280; font-size: 14px;">
      Adventures - Connect with fellow adventurers
      <br>
      <a href="{{unsubscribeUrl}}" style="color: #6b7280;">Unsubscribe</a>
    </p>
  </body>
</html>
`;

// Usage example in your Edge Function:
/*
const { email, inviteCode } = await req.json()

const emailContent = emailTemplates.inviteCode.html(inviteCode, email)
const finalHtml = wrapEmail(emailContent)

await resend.emails.send({
  from: 'Adventures <hello@adventures.quest>',
  to: email,
  subject: emailTemplates.inviteCode.subject,
  html: finalHtml
})
*/
