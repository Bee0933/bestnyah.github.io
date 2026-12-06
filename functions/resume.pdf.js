// GET /resume.pdf — note the resume open, then serve the file exactly as before.
import { recordFromRequest } from '../analytics/db.js';

export const onRequestGet = async context => {
  context.waitUntil(
    recordFromRequest(context, {
      kind: 'resume',
      path: '/resume.pdf',
      referrer: context.request.headers.get('referer'),
    }),
  );
  return context.next();
};
