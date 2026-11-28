export const applicationFileMaxBytes = 5 * 1024 * 1024;
export type ApplicationFiles = { cv?: File; coverLetter?: File };
export type ApplicationDocumentNames = { cvFileName: string | null; coverLetterFileName: string | null };
export function applicationDocumentUrl(jobId: number, document: keyof ApplicationFiles, applicantId?: number) {
  const query = new URLSearchParams({ jobId: String(jobId), document });
  if (applicantId !== undefined) query.set('applicantId', String(applicantId));
  return `/api/applications/document?${query}`;
}

export function isPdfFile(file: File) {
  return /\.pdf$/i.test(file.name) && ['', 'application/pdf', 'application/octet-stream'].includes(file.type);
}
