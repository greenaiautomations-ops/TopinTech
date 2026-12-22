import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const NOTIFY_EMAIL = "contact@topintech.com";

// Supabase's legacy `anon` key is being retired; projects now also get a
// publishable key via SUPABASE_PUBLISHABLE_KEYS (JSON, keyed by name —
// "default" unless you named it otherwise when creating it in the
// dashboard). Prefer that; fall back to the legacy SUPABASE_ANON_KEY so this
// keeps working unchanged until the new key exists. Both carry the same
// anon-level privileges, so RLS on audit_bookings is unaffected either way.
function knownPublishableKeys(): string[] {
  const publishableKeys = Deno.env.get("SUPABASE_PUBLISHABLE_KEYS");
  if (!publishableKeys) return [];
  try {
    return Object.values(JSON.parse(publishableKeys)).filter(
      (v): v is string => typeof v === "string",
    );
  } catch {
    console.warn("SUPABASE_PUBLISHABLE_KEYS was set but not valid JSON.");
    return [];
  }
}

function getClientKey(): string {
  return knownPublishableKeys()[0] ?? Deno.env.get("SUPABASE_ANON_KEY") ?? "";
}

// This function has verify_jwt turned off (see supabase/config.toml): a
// browser client built with a new-format publishable key sends it on the
// `apikey` header only, not `Authorization`, so the platform's verify_jwt
// check can't gate it any more (see the Supabase migration guide). This is
// the same level of protection as before — the anon/publishable key was
// always public by design — just checked in code instead of by the
// platform. It only rejects requests that don't carry any recognizable
// project key; it is not user authentication.
function isAuthorizedCaller(req: Request): boolean {
  const key = req.headers.get("apikey");
  if (!key) return false;
  const legacy = Deno.env.get("SUPABASE_ANON_KEY");
  return key === legacy || knownPublishableKeys().includes(key);
}

// TODO: once a domain is verified in Resend (Domains tab in the Resend
// dashboard), change this to something like "Top in Tech <bookings@yourdomain.com>".
// Until then, Resend's shared "onboarding@resend.dev" sender works but Resend
// may restrict delivery to only the email address on your Resend account —
// verify a domain before relying on this for real customer emails.
const FROM_EMAIL = "Top in Tech <onboarding@resend.dev>";

async function sendEmail(apiKey: string, to: string, subject: string, html: string) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ from: FROM_EMAIL, to: [to], subject, html }),
  });
  if (!res.ok) {
    const text = await res.text();
    console.error(`Resend error (${res.status}) sending to ${to}:`, text);
    return false;
  }
  return true;
}

// Handles the "Book Your Free AI Audit Call" form (AuditSection.tsx).
// n8n has been removed from this path — this function now only does two
// things: save the booking to Supabase (source of truth) and send email
// notifications directly via Resend. No external webhook dependency.
serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  if (!isAuthorizedCaller(req)) {
    return new Response(JSON.stringify({ error: "Unauthorized." }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 401,
    });
  }

  try {
    const body = await req.json();
    const { name, email, company, preferred_date, preferred_time } = body;

    if (!name || !email || !preferred_date || !preferred_time) {
      return new Response(
        JSON.stringify({ error: "Name, email, preferred date and time are required." }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 }
      );
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      getClientKey()
    );

    const { error: dbError } = await supabase.from("audit_bookings").insert({
      name,
      email,
      company: company || null,
      preferred_date,
      preferred_time,
    });

    if (dbError) {
      // If the DB insert fails, surface it clearly instead of silently
      // continuing — this is now the only place this data gets saved.
      console.error("Failed to insert audit booking:", dbError.message);
      return new Response(
        JSON.stringify({ error: `Database error: ${dbError.message}` }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
      );
    }

    // Emails are best-effort: a booking that's saved but has a failed email
    // should still count as a successful submission from the visitor's side.
    const resendKey = Deno.env.get("RESEND_API_KEY");
    if (resendKey) {
      await Promise.all([
        sendEmail(
          resendKey,
          email,
          "Your Free AI Audit Call is booked — Top in Tech",
          `<div style="font-family:sans-serif;max-width:480px;margin:0 auto">
            <h2 style="color:#1f6fff">Booking received, ${name}!</h2>
            <p>Thanks for booking a free AI audit call with Top in Tech. Here's what you requested:</p>
            <table style="width:100%;border-collapse:collapse;margin:16px 0">
              <tr><td style="padding:6px 0;color:#666">Date</td><td style="padding:6px 0;font-weight:600">${preferred_date}</td></tr>
              <tr><td style="padding:6px 0;color:#666">Time (CET)</td><td style="padding:6px 0;font-weight:600">${preferred_time}</td></tr>
              ${company ? `<tr><td style="padding:6px 0;color:#666">Company</td><td style="padding:6px 0;font-weight:600">${company}</td></tr>` : ""}
            </table>
            <p>We'll confirm this slot within 24 hours. If you need to change anything, just reply to this email or reach us on WhatsApp.</p>
            <p style="color:#999;font-size:12px;margin-top:32px">Top in tech Ltd · contact@topintech.com</p>
          </div>`
        ),
        sendEmail(
          resendKey,
          NOTIFY_EMAIL,
          `New audit call booking: ${name}`,
          `<div style="font-family:sans-serif;max-width:480px;margin:0 auto">
            <h2>New booking</h2>
            <table style="width:100%;border-collapse:collapse">
              <tr><td style="padding:6px 0;color:#666">Name</td><td style="padding:6px 0;font-weight:600">${name}</td></tr>
              <tr><td style="padding:6px 0;color:#666">Email</td><td style="padding:6px 0;font-weight:600">${email}</td></tr>
              <tr><td style="padding:6px 0;color:#666">Company</td><td style="padding:6px 0;font-weight:600">${company || "—"}</td></tr>
              <tr><td style="padding:6px 0;color:#666">Date</td><td style="padding:6px 0;font-weight:600">${preferred_date}</td></tr>
              <tr><td style="padding:6px 0;color:#666">Time</td><td style="padding:6px 0;font-weight:600">${preferred_time}</td></tr>
            </table>
          </div>`
        ),
      ]);
    } else {
      console.warn("RESEND_API_KEY not set — skipping confirmation emails.");
    }

    return new Response(
      JSON.stringify({ success: true }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 }
    );
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Error handling booking submission:", errorMessage);
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
    );
  }
});
