import { NextRequest, NextResponse } from 'next/server';
import { getDatabase, getSessionUser, sessionCookie } from '../../../../database/store.mjs';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const headers = { 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' };
const error = (message: string, status: number) => NextResponse.json({ error: message }, { status, headers });

function parseId(value: string | null) {
  if (!value || !/^\d+$/.test(value)) return null;
  const id = Number(value);
  return id > 0 && id <= 2147483647 ? id : null;
}

export async function GET(request: NextRequest) {
  const user = await getSessionUser(request.cookies.get(sessionCookie)?.value);
  if (!user) return error('Silakan masuk kembali.', 401);
  if (user.role !== 'jobseeker' && user.role !== 'company') return error('Akses dokumen ditolak.', 403);

  const query = request.nextUrl.searchParams;
  const jobId = parseId(query.get('jobId'));
  const applicantId = user.role === 'company' ? parseId(query.get('applicantId')) : user.id;
  const document = query.get('document');
  if (!jobId || !applicantId || (document !== 'cv' && document !== 'coverLetter')) {
    return error('Dokumen tidak valid.', 400);
  }

  const column = document === 'cv' ? 'cv' : 'cover_letter';
  const { rows: [file] } = await getDatabase().query(`
    SELECT a.${column}_file_name AS name, a.${column}_pdf AS bytes
    FROM applications a JOIN jobs j ON j.id = a.job_id
    WHERE a.job_id = $1 AND a.user_id = $2
      AND ($3::integer IS NULL OR j.company_user_id = $3)
  `, [jobId, applicantId, user.role === 'company' ? user.id : null]);
  if (!file?.bytes) return error('Dokumen tidak ditemukan.', 404);

  const filename = encodeURIComponent(file.name).replace(/['()*]/g, character =>
    '%' + character.charCodeAt(0).toString(16).toUpperCase());
  return new NextResponse(new Uint8Array(file.bytes), {
    headers: {
      ...headers,
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${column}.pdf"; filename*=UTF-8''${filename}`,
    },
  });
}
