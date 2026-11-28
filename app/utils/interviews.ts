import { isOptionalDate } from './recruitment';

export function googleMeetUrl(value: unknown): string | null {
  if (typeof value !== 'string' || value.length > 500) return null;
  try {
    const url = new URL(value.trim());
    const code = url.pathname.match(/^\/([a-z]{3}-[a-z]{4}-[a-z]{3})\/?$/i)?.[1];
    if (url.origin !== 'https://meet.google.com' || url.username || url.password || !code) return null;
    return `https://meet.google.com/${code.toLowerCase()}`;
  } catch {
    return null;
  }
}

const wibOffset = 7 * 60 * 60 * 1000;

export function interviewInputTime(value: string | null) {
  return value ? new Date(Date.parse(value) + wibOffset).toISOString().slice(0, 16) : '';
}

export function parseInterviewTime(value: unknown) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d$/.test(value) ||
    !isOptionalDate(value.slice(0, 10))) return null;
  const time = new Date(`${value}:00+07:00`);
  return time.getTime() > Date.now() ? time.toISOString() : null;
}
