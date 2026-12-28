import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface NotificationPayload {
  type: "application_submitted" | "status_updated" | "document_approved" | "custom_message";
  toEmail?: string;
  toPhone?: string;
  candidateName?: string;
  subject?: string;
  message?: string;
  status?: string;
  docType?: string;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buildEmailContent(payload: NotificationPayload, siteUrl: string) {
  const name = escapeHtml(payload.candidateName || "Applicant");
  const dashboardUrl = `${siteUrl.replace(/\/$/, "")}/dashboard`;
  const privacyUrl = `${siteUrl.replace(/\/$/, "")}/privacy`;

  let subject = payload.subject || "Update from Move2Deutschland";
  let bodyHtml = "";

  switch (payload.type) {
    case "application_submitted":
      subject = payload.subject || `New Application Submitted: ${payload.candidateName || payload.toEmail || "Candidate"}`;
      bodyHtml = `
        <p style="font-size: 16px; line-height: 1.6;">A candidate has submitted their application for review.</p>
        <p style="font-size: 15px; line-height: 1.6;">${escapeHtml(payload.message || "Log in to the admin panel to review their profile and uploaded documents.")}</p>
      `;
      break;
    case "status_updated":
      subject = payload.subject || "Move2Deutschland Application Status Update";
      bodyHtml = `
        <p style="font-size: 16px; line-height: 1.6;">Hi ${name},</p>
        <p style="font-size: 16px; line-height: 1.6;">${escapeHtml(payload.message || `Your application status has been updated to ${payload.status || "updated"}.`)}</p>
      `;
      break;
    case "document_approved":
      subject = payload.subject || `Document Approved: ${payload.docType || "Document"}`;
      bodyHtml = `
        <p style="font-size: 16px; line-height: 1.6;">Hi ${name},</p>
        <p style="font-size: 16px; line-height: 1.6;">${escapeHtml(payload.message || `Your ${(payload.docType || "uploaded document").toUpperCase()} has been verified.`)}</p>
      `;
      break;
    default:
      bodyHtml = `
        <p style="font-size: 16px; line-height: 1.6;">Hi ${name},</p>
        <p style="font-size: 16px; line-height: 1.6;">${escapeHtml(payload.message || "You have a new update on your Move2Deutschland account.")}</p>
      `;
  }

  const html = `
    <div style="font-family: Inter, Arial, sans-serif; color: #1e293b; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden;">
      <div style="background-color: #003153; padding: 28px 20px; text-align: center;">
        <h1 style="color: #d4af37; margin: 0; font-size: 26px; letter-spacing: -0.5px;">move<span style="color: #ffffff;">2</span>deutschland</h1>
      </div>
      <div style="padding: 28px 24px; background-color: #ffffff;">
        ${bodyHtml}
        <div style="text-align: center; margin: 28px 0;">
          <a href="${dashboardUrl}" style="display: inline-block; background-color: #d4af37; color: #003153; padding: 12px 26px; text-decoration: none; font-weight: 700; border-radius: 8px; font-size: 15px;">Open Dashboard</a>
        </div>
      </div>
      <div style="background-color: #f8fafc; padding: 18px 20px; text-align: center; font-size: 12px; color: #64748b; border-top: 1px solid #e2e8f0;">
        <p style="margin: 0 0 8px 0;">Move2Deutschland operating under Buytripsnow OÜ</p>
        <p style="margin: 0;"><a href="${privacyUrl}" style="color: #003153; text-decoration: underline;">Privacy Policy</a></p>
      </div>
    </div>
  `;

  return { subject, html };
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return new Response(JSON.stringify({ ok: false, error: "Method not allowed" }), {
      status: 405,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    const payload = (await req.json()) as NotificationPayload;
    const siteUrl = Deno.env.get("SITE_URL") || "https://move2deutschland.netlify.app";
    const resendApiKey = Deno.env.get("RESEND_API_KEY");
    const fromEmail = Deno.env.get("FROM_EMAIL") || "Move2Deutschland <notifications@move2deutschland.com>";
    const twilioSid = Deno.env.get("TWILIO_ACCOUNT_SID");
    const twilioToken = Deno.env.get("TWILIO_AUTH_TOKEN");
    const twilioFrom = Deno.env.get("TWILIO_PHONE_NUMBER");

    const results: Record<string, unknown> = {};
    let delivered = false;

    if (payload.toEmail && resendApiKey) {
      const { subject, html } = buildEmailContent(payload, siteUrl);
      const emailRes = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [payload.toEmail],
          subject,
          html,
        }),
      });
      results.emailStatus = emailRes.status;
      if (emailRes.ok) delivered = true;
    } else if (payload.toEmail) {
      results.emailNote = "RESEND_API_KEY not configured";
    }

    if (payload.toPhone && payload.message && twilioSid && twilioToken && twilioFrom) {
      const cleanPhone = payload.toPhone.replace(/[\s-()]/g, "");
      const body = new URLSearchParams({
        From: `whatsapp:${twilioFrom}`,
        To: `whatsapp:${cleanPhone}`,
        Body: payload.message.slice(0, 500),
      });
      const auth = btoa(`${twilioSid}:${twilioToken}`);
      const waRes = await fetch(
        `https://api.twilio.com/2010-04-01/Accounts/${twilioSid}/Messages.json`,
        {
          method: "POST",
          headers: {
            Authorization: `Basic ${auth}`,
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body,
        }
      );
      results.whatsappStatus = waRes.status;
      if (waRes.ok) delivered = true;
    } else if (payload.toPhone) {
      results.whatsappNote = "Twilio secrets not configured";
    }

    if (!delivered) {
      console.log("Notification recorded (provider secrets not configured yet):", {
        type: payload.type,
        hasEmail: Boolean(payload.toEmail),
        hasPhone: Boolean(payload.toPhone),
      });
    }

    return new Response(
      JSON.stringify({
        ok: true,
        delivered,
        ...results,
        note: delivered
          ? "Notification dispatched"
          : "Notification provider secrets not configured yet",
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Invalid request";
    return new Response(JSON.stringify({ ok: false, error: message }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
