import "jsr:@supabase/functions-js/edge-runtime.d.ts";

// Sends a confirmation email when a new RSVP row is inserted.
// Invoked by the `rsvp_confirmation_after_insert` Postgres trigger (pg_net), which POSTs { id } of the new row.
// Deployed with verify_jwt = false, and needs no shared secret: the function reads the RSVP from the
// database itself and claims it by setting confirmation_sent_at, so it only ever emails the address a
// real RSVP gave, and only once per RSVP. (A shared secret used to guard this, and broke silently when the
// copy in the function's settings stopped matching the one in the trigger.)
//
// Required env (set in the Supabase dashboard → Edge Functions → Secrets):
//   RESEND_API_KEY   Resend API key
// Provided by Supabase: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY (or SUPABASE_SECRET_KEYS)
// Optional env:
//   RSVP_FROM        e.g. "Samantha & Devin <rsvp@samanthaanddevin.com>"

const SB_URL = Deno.env.get("SUPABASE_URL") ?? "";
const SB_KEY = (() => {
  try {
    const keys = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}");
    if (keys.default) return String(keys.default);
  } catch { /* fall through */ }
  return Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
})();
const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY") ?? "";
const FROM = Deno.env.get("RSVP_FROM") ?? "Samantha & Devin <rsvp@samanthaanddevin.com>";
const SITE = "https://www.samanthaanddevin.com/";

const esc = (s: string) =>
  String(s ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!)
  );

function buildEmail(r: Record<string, unknown>) {
  const name = esc(String(r.name ?? ""));
  const attending = String(r.attending ?? "") === "yes";
  const diet = Array.isArray(r.diet) ? (r.diet as string[]).join(", ") : String(r.diet ?? "").trim();

  const subject = attending
    ? "RSVP confirmed. We can’t wait to see you"
    : "Your RSVP. We’ll miss you";

  const lede = attending
    ? "Your reply is in, and we could not be more thrilled. Here is what we have down for you:"
    : "Thank you for letting us know. We will miss you, but we are grateful you replied. Here is what we have down:";

  const cell = (label: string, value: string) =>
    `<tr><td style="padding:6px 0;color:#7A6E5A;font-size:11px;letter-spacing:.18em;text-transform:uppercase;vertical-align:top;">${label}</td><td style="padding:6px 0;text-align:right;">${value}</td></tr>`;

  const rows: string[] = [
    cell("Guests", name.replace(/\n/g, "<br>")),
    cell("Attending", attending ? "Joyfully, yes" : "Regretfully, no"),
  ];
  if (attending && diet) rows.push(cell("Dietary", esc(diet).replace(/\n/g, "<br>")));

  const closing = attending
    ? "The website has the schedule, travel notes and where you are staying. See you in June."
    : "We will raise a glass for you on Wednesday, June 2nd.";

  const html = `<!doctype html><html><body style="margin:0;background:#F5F0E8;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F5F0E8;padding:40px 16px;">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#FFFFFF;border:1px solid rgba(124,110,90,.28);">
        <tr><td style="padding:44px 44px 8px;text-align:center;">
          <div style="font-family:Georgia,'Times New Roman',serif;font-size:30px;color:#2C2A25;letter-spacing:.04em;">S &amp; D</div>
          <div style="margin-top:10px;color:#7A6E5A;font-size:10px;letter-spacing:.32em;text-transform:uppercase;font-family:Arial,sans-serif;">June 1&ndash;4, 2027 &middot; Umbria, Italy</div>
        </td></tr>
        <tr><td style="padding:20px 44px;">
          <p style="font-family:Georgia,serif;font-style:italic;font-size:26px;color:#2C2A25;line-height:1.3;margin:0 0 18px;text-align:center;">${attending ? "We can’t wait to see you." : "We’ll miss you."}</p>
          <p style="font-family:Arial,sans-serif;font-size:15px;color:#3a382f;line-height:1.7;margin:0 0 24px;">${lede}</p>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-family:Arial,sans-serif;font-size:14px;color:#2C2A25;border-top:1px solid rgba(124,110,90,.2);border-bottom:1px solid rgba(124,110,90,.2);margin:0 0 24px;">${rows.join("")}</table>
          <p style="font-family:Arial,sans-serif;font-size:15px;color:#3a382f;line-height:1.7;margin:0 0 22px;">${closing}</p>
          <table role="presentation" cellpadding="0" cellspacing="0" align="center" style="margin:0 auto 8px;">
            <tr><td bgcolor="#392A1E" style="background:#392A1E;">
              <a href="${SITE}" target="_blank" style="display:inline-block;padding:13px 28px;font-family:Arial,sans-serif;font-size:11px;letter-spacing:.24em;text-transform:uppercase;color:#F2E9DC;text-decoration:none;">Visit the website</a>
            </td></tr>
          </table>
          <p style="font-family:Arial,sans-serif;font-size:12px;color:#7A6E5A;line-height:1.6;margin:0;text-align:center;"><a href="${SITE}" target="_blank" style="color:#7A6E5A;">samanthaanddevin.com</a></p>
          <p style="font-family:Arial,sans-serif;font-size:15px;color:#3a382f;line-height:1.7;margin:24px 0 0;">With love,<br>Samantha &amp; Devin</p>
        </td></tr>
        <tr><td style="padding:8px 44px 40px;"></td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;

  const text = `${attending ? "We can't wait to see you." : "We'll miss you."}\n\n${lede}\n\nGuests: ${String(r.name ?? "")}\nAttending: ${attending ? "Joyfully, yes" : "Regretfully, no"}${attending && diet ? `\nDietary: ${diet}` : ""}\n\n${closing}\n${SITE}\n\nWith love,\nSamantha & Devin`;

  return { subject, html, text };
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

// Sets confirmation_sent_at on one RSVP. With claim, only if it is still unset, returning the row
// (or nothing if it was already sent or doesn't exist).
async function setSent(id: string, at: string | null, claim: boolean) {
  const filter = `id=eq.${id}` + (claim ? "&confirmation_sent_at=is.null" : "");
  const res = await fetch(`${SB_URL}/rest/v1/rsvps?${filter}`, {
    method: "PATCH",
    headers: {
      apikey: SB_KEY,
      Authorization: `Bearer ${SB_KEY}`,
      "Content-Type": "application/json",
      Prefer: "return=representation",
    },
    body: JSON.stringify({ confirmation_sent_at: at }),
  });
  if (!res.ok) throw new Error(`database ${res.status}: ${await res.text()}`);
  const rows = await res.json();
  return (rows[0] ?? null) as Record<string, unknown> | null;
}

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return new Response("Bad JSON", { status: 400 });
  }

  // Accept { id }, the raw row, or a { record } envelope; only the id is used.
  const id = String(((body.record ?? body) as Record<string, unknown>).id ?? "");
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
    return json({ error: "missing RSVP id" }, 400);
  }

  if (!SB_URL || !SB_KEY) {
    console.error("Supabase URL or service key missing, cannot read the RSVP");
    return json({ error: "database not configured" }, 500);
  }
  if (!RESEND_API_KEY) {
    console.error("RESEND_API_KEY not set, cannot send confirmation");
    return json({ error: "email provider not configured" }, 500);
  }

  const record = await setSent(id, new Date().toISOString(), true);
  if (!record) return json({ skipped: "already sent, or no such RSVP" });

  const to = String(record.email ?? "").trim();
  if (!to || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) {
    // No usable email: nothing to send, but not an error worth retrying
    return json({ skipped: "no valid email" });
  }

  const { subject, html, text } = buildEmail(record);

  const resp = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ from: FROM, to, subject, html, text }),
  });

  if (!resp.ok) {
    const detail = await resp.text();
    console.error("Resend error", resp.status, detail);
    // Not sent: unclaim it so it can be sent again.
    await setSent(id, null, false).catch((e) => console.error("Could not unclaim", id, e));
    return json({ error: "send failed", status: resp.status, detail }, 502);
  }

  const out = await resp.json();
  console.log("Confirmation sent", out?.id ?? "", "for RSVP", id);
  return json({ ok: true, id: out?.id ?? null });
});
