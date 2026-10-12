// Sankhya '27 volunteer applications — Supabase Edge Function.
//   GET  → { open }                       (is the drive open? ?ping also touches the db)
//   POST → saves the application, replies at once, then emails a confirmation
//          over Gmail SMTP (port 465) in the background.
// Secrets (supabase secrets set …): SMTP_USER, SMTP_PASS, optional
// VOLUNTEERS_OPEN (default true), ALLOWED_ORIGINS, MAIL_REPLY_TO.
// SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are provided automatically.
import { createClient } from 'npm:@supabase/supabase-js@2.45.4';
import nodemailer from 'npm:nodemailer@6.9.16';

const EMAIL_DOMAINS = ['stud.tiss.ac.in', 'tiss.edu'];
const COURSES: Record<string, { label: string; batches: string[] }> = {
  'bs-ass': { label: 'BS Analytics & Sustainability Studies', batches: ['2023-27', '2024-28', '2025-29', '2026-30'] },
  'msc-analytics': { label: 'MSc Analytics', batches: ['2025-27', '2026-28'] },
};
const COMMITTEES: Record<string, string> = {
  logistics: 'Logistics',
  'pr-sponsorship': 'PR & Sponsorship',
  finance: 'Finance',
  design: 'Design',
  'digital-media': 'Digital Media',
  prakriti: 'Sustainability',
  decor: 'Decor',
  stalls: 'Stalls',
};
const financeAllowed = (course: string, batch: string) => course === 'bs-ass' && batch === '2024-28';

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

type Application = { name: string; whatsapp: string; email: string; course: string; batch: string; committee: string };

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
  if (str('committee') === 'finance' && !financeAllowed(str('course'), str('batch')))
    return 'Finance is open only to BS Analytics & Sustainability Studies, batch 2024-28.';
  if (b.consent !== true) return 'Please confirm the details and your availability.';

  return { name, whatsapp: '+91' + wa, email, course: str('course'), batch: str('batch'), committee: str('committee') };
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

async function sendWelcome(id: string, v: Application) {
  const committee = COMMITTEES[v.committee];
  const course = COURSES[v.course].label;
  const first = v.name.split(' ')[0];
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
      subject: `Sankhya '27 volunteers — we got your application (${committee})`,
      text: `Hi ${first},\n\nThanks for applying to volunteer at Sankhya '27.\n\nCommittee: ${committee}\nCourse: ${course} (${v.batch})\nWhatsApp: ${v.whatsapp}\n\nThe convenors will reach out on WhatsApp with next steps.\n\n— Team Sankhya, LMRF, TISS Mumbai`,
      html: `<div style="font-family:Georgia,serif;max-width:520px;margin:auto;background:#F4E7C3;color:#34221F;padding:28px;border-top:6px solid #E61E25">
  <p style="font-family:system-ui,sans-serif;letter-spacing:.12em;font-size:11px;color:#8B0F14;margin:0">SANKHYA '27 · VOLUNTEERS</p>
  <h2 style="margin:10px 0 6px;color:#8B0F14">Swagat hai, ${esc(first)}.</h2>
  <p style="font-family:system-ui,sans-serif;font-size:15px;line-height:1.55">Thanks for applying to volunteer with <b>${esc(committee)}</b>. The convenors will reach out on WhatsApp with next steps.</p>
  <table style="font-family:system-ui,sans-serif;font-size:14px;margin-top:12px">
    <tr><td style="color:#685047;padding-right:14px">Course</td><td>${esc(course)} · ${esc(v.batch)}</td></tr>
    <tr><td style="color:#685047;padding-right:14px">WhatsApp</td><td>${esc(v.whatsapp)}</td></tr>
  </table>
  <p style="font-family:system-ui,sans-serif;font-size:13px;color:#685047;margin-top:20px">Wrong details? Just reply to this email.</p>
</div>`,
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
  return json(req, { name: v.name, email: v.email, committee: v.committee, committee_label: COMMITTEES[v.committee] }, 201);
});
