import { NextResponse } from 'next/server';
import { createBiginContact } from '@/lib/zohoBigin';
import { sendLeadNotificationEmail } from '@/lib/mailer';
import { attributionFromBody } from '@/lib/leadAttribution';

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim() : '';
  const project = typeof body.project === 'string' ? body.project.trim() : '';
  const date = typeof body.date === 'string' ? body.date.trim() : '';
  const message = typeof body.message === 'string' ? body.message.trim() : '';
  const source = typeof body.source === 'string' ? body.source.trim() : 'contact';
  const attribution = attributionFromBody(body);

  if (!name || !phone || !email) {
    return NextResponse.json(
      { error: 'Name, phone, and email are required' },
      { status: 400 }
    );
  }

  const lead = { name, phone, email, project, date, message, source, ...attribution };
  const submittedAt = new Date().toISOString();

  // The lead goes to Zoho Bigin and the notification email. One failing does not stop the
  // other, and the request only fails if neither of them received the lead.
  let delivered = false;

  try {
    await createBiginContact(lead);
    delivered = true;
  } catch (error) {
    console.error('Failed to push lead to Zoho Bigin:', error);
  }

  try {
    const result = await sendLeadNotificationEmail({ ...lead, submittedAt });
    // The mailer returns without sending when SMTP is not configured.
    if (result.success) delivered = true;
  } catch (error) {
    console.error('Failed to send lead notification email via Nodemailer:', error);
  }

  if (!delivered) {
    return NextResponse.json(
      { error: 'Failed to save your request. Please try again or contact us directly.' },
      { status: 500 }
    );
  }

  return NextResponse.json({ success: true });
}
