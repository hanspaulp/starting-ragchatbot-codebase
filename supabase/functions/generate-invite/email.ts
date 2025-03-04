const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");

type EmailTemplate = "invite_code";

interface EmailOptions {
  to: string;
  template: EmailTemplate;
  data?: Record<string, unknown>;
}

export async function sendEmail({ to, template, data }: EmailOptions) {
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "Adventures <hello@adventures.quest>",
        to,
        subject: getSubject(template),
        html: getHtml(template, data),
      }),
    });

    const result = await response.json();
    return { data: result, error: null };
  } catch (error) {
    return { data: null, error };
  }
}

function getSubject(template: EmailTemplate): string {
  switch (template) {
    case "invite_code":
      return "Your Adventures Invite Code";
    default:
      return "Adventures";
  }
}

function getHtml(
  template: EmailTemplate,
  data?: Record<string, unknown>
): string {
  switch (template) {
    case "invite_code":
      return `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #2563eb;">Welcome to Adventures! 🎉</h1>
          <p>You've been invited to join our exclusive community of adventure seekers!</p>
          <p>Your invite code is: <strong>${data?.inviteCode}</strong></p>
          <p>Click the link below to get started:</p>
          <a 
            href="https://adventures.quest/login?signup=true&code=${
              data?.inviteCode
            }&email=${encodeURIComponent(data?.email as string)}" 
            style="
              display: inline-block;
              background-color: #2563eb;
              color: white;
              padding: 12px 24px;
              text-decoration: none;
              border-radius: 6px;
              margin: 16px 0;
            "
          >
            Join Adventures
          </a>
          <p style="color: #666;">This invite code expires in 7 days.</p>
        </div>
      `;
    default:
      return "";
  }
}
