'use client';

import { useState } from 'react';
import { Calendar, Video } from 'lucide-react';
import { useLanguage } from './Language';
import { googleMeetUrl, interviewInputTime } from '../utils/interviews';
import type { InterviewSchedule } from '../utils/recruitment';
import { companyInput, companyPrimary } from './CompanyJobForm';

export function InterviewMeet({ interviewAt, interviewMeetUrl }: InterviewSchedule) {
  const { t, locale } = useLanguage();
  const url = googleMeetUrl(interviewMeetUrl);
  if (!url || !interviewAt) return null;
  const date = new Date(interviewAt);
  if (!Number.isFinite(date.getTime())) return null;
  const formatted = new Intl.DateTimeFormat(locale === 'id' ? 'id-ID' : 'en-GB', {
    dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta',
  }).format(date);

  return <div className="grid min-w-0 gap-2 rounded-xl border border-indigo-100 bg-indigo-50 p-3 text-sm text-indigo-950">
    <p className="flex items-center gap-2 font-bold"><Calendar aria-hidden="true" className="h-4 w-4 shrink-0" />
      <time dateTime={interviewAt}>{formatted} WIB</time>
    </p>
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <a href={url} target="_blank" rel="noopener noreferrer"
        className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-indigo-700 px-3 py-2 font-semibold text-white hover:bg-indigo-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700">
        <Video aria-hidden="true" className="h-4 w-4" />{t('Gabung Google Meet', 'Join Google Meet')}
      </a>
      <a href="https://support.google.com/meet/answer/15077804" target="_blank" rel="noopener noreferrer"
        className="text-xs font-semibold text-indigo-900 underline underline-offset-2">
        {t('Cara menyalakan subtitle di Meet', 'How to turn on Meet captions')}
      </a>
    </div>
  </div>;
}

export function InterviewEditor({ interviewAt, interviewMeetUrl, busy, save }: InterviewSchedule & {
  busy: boolean;
  save: (localTime: string, meetUrl: string) => void;
}) {
  const { t } = useLanguage();
  const [time, setTime] = useState(() => interviewInputTime(interviewAt));
  const [url, setUrl] = useState(interviewMeetUrl ?? '');

  return <section aria-label={t('Wawancara Google Meet', 'Google Meet interview')} className="grid gap-3 rounded-xl border border-indigo-100 p-3 sm:p-4">
    <InterviewMeet interviewAt={interviewAt} interviewMeetUrl={interviewMeetUrl} />
    <details>
      <summary className="min-h-10 cursor-pointer py-2 text-sm font-bold text-indigo-900">
        {interviewAt ? t('Ubah jadwal wawancara', 'Edit interview schedule') : t('Jadwalkan wawancara Google Meet', 'Schedule a Google Meet interview')}
      </summary>
      <form className="grid gap-3 pt-2" onSubmit={event => { event.preventDefault(); save(time, url); }}>
        <p className="text-sm text-slate-600">
          {t('Buat rapat untuk nanti di Google Meet, lalu tempel tautannya. Jadwal akan tampil pada lamaran kandidat.',
            'Create a meeting for later in Google Meet, then paste its link. The schedule appears on the candidate’s application.')}
        </p>
        <a href="https://meet.google.com/" target="_blank" rel="noopener noreferrer" className="w-fit text-sm font-semibold text-indigo-800 underline">
          {t('Buka Google Meet untuk membuat rapat', 'Open Google Meet to create a meeting')}
        </a>
        <div className="grid gap-3 md:grid-cols-2">
          <label className="grid min-w-0 gap-1 text-sm font-bold">
            {t('Tanggal dan jam (WIB)', 'Date and time (WIB)')}
            <input type="datetime-local" value={time} onChange={event => setTime(event.target.value)} required disabled={busy} className={companyInput} />
          </label>
          <label className="grid min-w-0 gap-1 text-sm font-bold">
            {t('Tautan Google Meet', 'Google Meet link')}
            <input type="url" value={url} onChange={event => setUrl(event.target.value)} placeholder="https://meet.google.com/abc-defg-hij"
              required disabled={busy} maxLength={500} className={companyInput} />
          </label>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="submit" disabled={busy} className={companyPrimary}>{t('Simpan jadwal', 'Save schedule')}</button>
          {interviewAt && <p className="text-xs text-slate-600">{t('Ubah status lamaran untuk menarik jadwal wawancara.', 'Change the application status to withdraw the interview schedule.')}</p>}
        </div>
      </form>
    </details>
  </section>;
}
