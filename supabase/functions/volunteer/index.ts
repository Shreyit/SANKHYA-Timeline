// Sankhya '27 volunteer applications — Supabase Edge Function.
//   GET  → { open }                       (is the drive open? ?ping also touches the db)
//   POST → saves the application, replies at once, then emails a confirmation
//          over Gmail SMTP (port 465) in the background.
// Secrets (supabase secrets set …): SMTP_USER, SMTP_PASS, optional
// VOLUNTEERS_OPEN (default true), ALLOWED_ORIGINS, MAIL_REPLY_TO, SITE_URL
// (where the email art in public/email/ is served; default the Vercel site).
// SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are provided automatically.
import { createClient } from 'npm:@supabase/supabase-js@2.45.4';
import nodemailer from 'npm:nodemailer@6.9.16';

const EMAIL_DOMAINS = ['stud.tiss.ac.in', 'tiss.edu'];
const COURSES: Record<string, { label: string; batches: string[] }> = {
  'bs-ass': { label: 'BS Analytics & Sustainability Studies', batches: ['2023-27', '2024-28', '2025-29', '2026-30'] },
  'msc-analytics': { label: 'MSc Analytics', batches: ['2025-27', '2026-28'] },
};
// label, Devanagari name, and the sticker the email shows (public/email/c-<id>.png)
const COMMITTEES: Record<string, { label: string; hindi: string }> = {
  logistics: { label: 'Logistics', hindi: 'व्यवस्था' },
  'pr-sponsorship': { label: 'PR & Sponsorship', hindi: 'संपर्क' },
  finance: { label: 'Finance', hindi: 'वित्त' },
  design: { label: 'Design', hindi: 'रूप' },
  'digital-media': { label: 'Digital Media', hindi: 'माध्यम' },
  prakriti: { label: 'Sustainability', hindi: 'प्रकृति' },
  decor: { label: 'Decor', hindi: 'सजावट' },
  stalls: { label: 'Stalls', hindi: 'हाट' },
  stage: { label: 'Stage & Anchoring', hindi: 'रंगमंच' },
};
const financeAllowed = (course: string, batch: string) => course === 'bs-ass' && batch === '2024-28';
// BSASS 2024-28 may add a second committee
const secondAllowed = (course: string, batch: string) => course === 'bs-ass' && batch === '2024-28';

const env = (k: string, d = '') => Deno.env.get(k) ?? d;
const db = createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'), { auth: { persistSession: false } });

function cors(req: Request) {
  const allowed = env('ALLOWED_ORIGINS', '*').split(',').map((s) => s.trim());
  const origin = req.headers.get('origin') ?? '';
  return {
    'Access-Control-Allow-Origin': allowed.includes('*') ? '*' : allowed.includes(origin) ? origin : allowed[0],
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'content-type, authorization, apikey',
    Vary: 'Origin',
  };
}
const json = (req: Request, body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors(req), 'Content-Type': 'application/json' } });

type Application = { name: string; whatsapp: string; email: string; course: string; batch: string; committee: string; committee_2: string | null };

// Same checks as the form; returns the cleaned application or an error message.
function validate(b: Record<string, unknown>): Application | string {
  const str = (k: string) => (typeof b[k] === 'string' ? (b[k] as string) : '');
  const name = str('name').split(/\s+/).filter(Boolean).join(' ');
  if (!/^[^\d@<>{}]{2,120}$/.test(name)) return 'Enter your full name.';

  let wa = str('whatsapp').replace(/\D/g, '');
  if (wa.length === 12 && wa.startsWith('91')) wa = wa.slice(2);
  if (!/^[6-9]\d{9}$/.test(wa)) return 'Enter a valid 10-digit Indian WhatsApp number.';

  const email = str('email').trim().toLowerCase();
  const [local, domain] = email.split('@');
  if (!EMAIL_DOMAINS.includes(domain)) return 'Use your TISS email (@stud.tiss.ac.in or @tiss.edu).';
  if (!/^[a-z0-9](?:[a-z0-9._+-]{0,62}[a-z0-9])?$/.test(local)) return "That email address doesn't look right.";

  const course = COURSES[str('course')];
  if (!course) return 'Choose your course.';
  if (!course.batches.includes(str('batch'))) return `Choose a valid batch for ${course.label}.`;
  if (!COMMITTEES[str('committee')]) return 'Choose one committee.';
  const second = str('committee_2') || null;
  if (second) {
    if (!secondAllowed(str('course'), str('batch'))) return 'Only BS Analytics & Sustainability Studies, batch 2024-28, can choose a second committee.';
    if (!COMMITTEES[second]) return 'Choose a valid second committee.';
    if (second === str('committee')) return 'Choose two different committees.';
  }
  if ([str('committee'), second].includes('finance') && !financeAllowed(str('course'), str('batch')))
    return 'Finance is open only to BS Analytics & Sustainability Studies, batch 2024-28.';
  if (b.consent !== true) return 'Please confirm the details and your availability.';

  return { name, whatsapp: '+91' + wa, email, course: str('course'), batch: str('batch'), committee: str('committee'), committee_2: second };
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

// Email art lives on the website (public/email/), since mail apps don't show SVG.
const SITE = () => env('SITE_URL', 'https://sankhya-timeline.vercel.app').replace(/\/$/, '');

// A table-only layout with inline styles: the one thing every mail app renders.
// Folk touches (toran header, committee sticker, ribbon trims) frame a plain,
// professional letter.
function welcomeHtml(v: Application) {
  const site = SITE();
  const c = COMMITTEES[v.committee];
  const c2 = v.committee_2 ? COMMITTEES[v.committee_2] : null;
  const both = esc(c.label) + (c2 ? ` and ${esc(c2.label)}` : '');
  const first = esc(v.name.split(' ')[0]);
  const ink = '#1E1412', maroon = '#8B0F14', muted = '#685047', paper = '#FFF8E7';
  const sans = "font-family:Arial,'Helvetica Neue',Helvetica,sans-serif";
  const serif = "font-family:Georgia,'Times New Roman',serif";
  // a ribbon of folk colours, like a kantha border
  const ribbon = (h: number) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>${
    ['#E61E25', '#FFD129', '#236942', '#3B1CF4', '#F28C16', '#E61E25', '#FFD129', '#236942', '#3B1CF4', '#F28C16', '#E61E25', '#FFD129']
      .map((col) => `<td height="${h}" style="height:${h}px;background:${col};font-size:0;line-height:0">&nbsp;</td>`).join('')
  }</tr></table>`;
  const row = (k: string, val: string) => `<tr>
      <td style="${sans};font-size:13px;color:${muted};padding:5px 14px 5px 0;white-space:nowrap;vertical-align:top">${k}</td>
      <td style="${sans};font-size:14px;color:${ink};padding:5px 0;vertical-align:top">${val}</td></tr>`;
  const step = (n: string, text: string) => `<tr>
      <td width="30" style="vertical-align:top;padding:0 0 10px"><div style="width:22px;height:22px;line-height:22px;border-radius:11px;background:#FFD129;border:1.5px solid ${ink};text-align:center;${sans};font-size:12px;font-weight:bold;color:${ink}">${n}</div></td>
      <td style="${sans};font-size:14px;line-height:1.5;color:${ink};padding:2px 0 10px">${text}</td></tr>`;

  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"><title>Sankhya '27 volunteers</title></head>
<body style="margin:0;padding:0;background:#EFE2BE">
<div style="display:none;max-height:0;overflow:hidden">Your application for ${both} has been received. The convenors will contact you on WhatsApp.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#EFE2BE"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;background:${paper};border:2px solid ${ink}">
  <tr><td><a href="${site}/" target="_blank"><img src="${site}/email/header.jpg" width="600" alt="Sankhya '27 · Volunteer crew" style="display:block;width:100%;max-width:600px;height:auto;border:0;background:#E61E25;color:#FFF3D5;${sans};font-size:20px"></a></td></tr>

  <tr><td style="padding:30px 32px 6px">
    <p style="margin:0 0 8px;${sans};font-size:11px;letter-spacing:2px;font-weight:bold;color:${maroon}">APPLICATION RECEIVED · <span style="letter-spacing:0;font-size:13px">स्वागत है</span></p>
    <h1 style="margin:0 0 14px;${serif};font-size:28px;line-height:1.2;font-weight:normal;color:${ink}">Thank you for applying, <span style="color:#C91A23">${first}</span>.</h1>
    <p style="margin:0;${sans};font-size:15px;line-height:1.6;color:${ink}">We have received your application to volunteer with the <b>${esc(c.label)}</b>${c2 ? ` and <b>${esc(c2.label)}</b> committees` : ' committee'} at Sankhya '27, the cultural fest of TISS Mumbai. Here is a copy of what you submitted.</p>
  </td></tr>

  <tr><td style="padding:22px 32px 4px">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#FBF1D9;border:2px solid ${ink}">
      <tr><td colspan="2" style="padding:0">${ribbon(6)}</td></tr>
      <tr>
        <td width="120" align="center" style="padding:18px 6px 18px 16px;vertical-align:middle"><img src="${site}/email/c-${v.committee}.png" width="104" height="104" alt="" style="display:block;border:0"></td>
        <td style="padding:18px 18px 18px 8px;vertical-align:middle">
          <p style="margin:0;${sans};font-size:11px;letter-spacing:2px;font-weight:bold;color:${muted}">${c2 ? 'FIRST CHOICE' : 'YOUR COMMITTEE'}</p>
          <p style="margin:4px 0 2px;${serif};font-size:24px;line-height:1.2;color:${maroon}">${esc(c.label)}</p>
          <p style="margin:0;${sans};font-size:14px;color:${muted}">${c.hindi}</p>${c2 ? `
          <p style="margin:12px 0 0;${sans};font-size:11px;letter-spacing:2px;font-weight:bold;color:${muted}">SECOND CHOICE</p>
          <p style="margin:4px 0 2px;${serif};font-size:19px;line-height:1.2;color:${maroon}">${esc(c2.label)} <span style="${sans};font-size:13px;color:${muted}">${c2.hindi}</span></p>` : ''}
        </td>
      </tr>
      <tr><td colspan="2" style="padding:0 18px 16px">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-top:1px dashed #C9AE7E">
          <tr><td style="padding-top:10px"></td></tr>
          ${row('Name', esc(v.name))}
          ${row('Course', esc(COURSES[v.course].label))}
          ${row('Batch', esc(v.batch))}
          ${row('TISS email', esc(v.email))}
          ${row('WhatsApp', esc(v.whatsapp.replace(/^\+91(\d{5})(\d{5})$/, '+91 $1 $2')))}
        </table>
      </td></tr>
    </table>
  </td></tr>

  <tr><td style="padding:24px 32px 4px">
    <p style="margin:0 0 12px;${serif};font-size:19px;color:${ink}">What happens next</p>
    <table role="presentation" cellpadding="0" cellspacing="0" border="0">
      ${step('1', 'The convenors review every application.')}
      ${step('2', 'Selected volunteers will be contacted on WhatsApp with the next steps.')}
      ${step('3', 'If any of the details above are wrong, reply to this email and we will correct them.')}
    </table>
  </td></tr>

  <tr><td style="padding:14px 32px 26px">
    <p style="margin:0;${sans};font-size:15px;line-height:1.6;color:${ink}">Warm regards,<br><b>Team Sankhya '27</b><br><span style="color:${muted};font-size:13px">Labour Market Research Facility (LMRF), TISS Mumbai</span></p>
  </td></tr>

  <tr><td style="padding:0 0 4px"><img src="${site}/email/footer.png" width="600" alt="" style="display:block;width:100%;max-width:600px;height:auto;border:0"></td></tr>
  <tr><td style="padding:0">${ribbon(8)}</td></tr>
  <tr><td align="center" style="padding:14px 24px 18px;background:${ink}">
    <p style="margin:0;${sans};font-size:12px;line-height:1.6;color:#C7B69C">You are receiving this because you applied to volunteer at Sankhya '27.<br>
    <a href="${site}/" target="_blank" style="color:#FFD129;text-decoration:none">sankhya-timeline.vercel.app</a></p>
  </td></tr>
</table>
</td></tr></table>
</body></html>`;
}

function welcomeText(v: Application) {
  const c = COMMITTEES[v.committee];
  const c2 = v.committee_2 ? COMMITTEES[v.committee_2] : null;
  return `Hi ${v.name.split(' ')[0]},

Thank you for applying to volunteer at Sankhya '27, the cultural fest of TISS Mumbai. We have received your application.

${c2 ? `First choice: ${c.label}\nSecond choice: ${c2.label}` : `Committee: ${c.label}`}
Name: ${v.name}
Course: ${COURSES[v.course].label}
Batch: ${v.batch}
TISS email: ${v.email}
WhatsApp: ${v.whatsapp}

What happens next
1. The convenors review every application.
2. Selected volunteers will be contacted on WhatsApp with the next steps.
3. If any of the details above are wrong, reply to this email and we will correct them.

Warm regards,
Team Sankhya '27
Labour Market Research Facility (LMRF), TISS Mumbai
${SITE()}/`;
}

async function sendWelcome(id: string, v: Application) {
  let error = '';
  try {
    const user = env('SMTP_USER');
    if (!user || !env('SMTP_PASS')) throw new Error('SMTP_USER / SMTP_PASS not set');
    const transport = nodemailer.createTransport({
      host: 'smtp.gmail.com', port: 465, secure: true,
      auth: { user, pass: env('SMTP_PASS').replace(/\s/g, '') },
    });
    await transport.sendMail({
      from: { name: "Sankhya '27", address: user },
      to: v.email,
      replyTo: env('MAIL_REPLY_TO') || undefined,
      subject: `Application received: ${[v.committee, v.committee_2].filter(Boolean).map((k) => COMMITTEES[k as string].label).join(' & ')}, Sankhya '27 volunteers`,
      text: welcomeText(v),
      html: welcomeHtml(v),
    });
  } catch (e) {
    error = e instanceof Error ? e.message : String(e);
    console.error('email failed', v.email, error);
  }
  await db.from('volunteers').update({ email_sent: !error, email_error: error }).eq('id', id);
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors(req) });
  const open = env('VOLUNTEERS_OPEN', 'true') !== 'false';
  if (req.method === 'GET') {
    // ?ping (the keep-alive workflow) also touches the database, so Supabase
    // sees real activity and never pauses the free project
    if (new URL(req.url).searchParams.has('ping')) await db.from('volunteers').select('id', { head: true, count: 'exact' });
    return json(req, { open });
  }
  if (req.method !== 'POST') return json(req, { detail: 'Method not allowed' }, 405);
  if (!open) return json(req, { detail: 'Volunteer applications are closed right now.' }, 403);

  const body = await req.json().catch(() => null);
  if (!body || typeof body !== 'object') return json(req, { detail: 'Something went wrong. Please try again.' }, 400);
  // honeypot: real people never fill the hidden "website" field
  if (body.website) return json(req, { name: String(body.name ?? ''), email: '', committee: '', committee_label: '' }, 201);

  const v = validate(body);
  if (typeof v === 'string') return json(req, { detail: v }, 422);

  const { data, error } = await db.from('volunteers').insert(v).select('id').single();
  if (error) {
    if (error.code === '23505') {
      const which = error.message.includes('whatsapp') ? 'WhatsApp number' : 'email';
      return json(req, { detail: `An application with this ${which} already exists. Message the convenors if you need to change it.` }, 409);
    }
    console.error('insert failed', error);
    return json(req, { detail: 'Something went wrong on our side. Please try again in a minute.' }, 500);
  }

  // reply now; the email goes out after the response
  // @ts-ignore EdgeRuntime is a Supabase global
  EdgeRuntime.waitUntil(sendWelcome(data.id, v));
  return json(req, { name: v.name, email: v.email, committee: v.committee, committee_2: v.committee_2, committee_label: COMMITTEES[v.committee].label }, 201);
});
