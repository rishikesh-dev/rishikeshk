import type { APIRoute } from 'astro';
import content from 'virtual:portfolio-content';

const escape = (value: string) => value.replace(/([\\;,])/g, '\\$1').replace(/\r\n?|\n/g, '\\n');

export const GET: APIRoute = () => {
  const { name, role, email, meta } = content.profile;
  const card = [
    'BEGIN:VCARD', 'VERSION:3.0', 'FN:' + escape(name), 'N:;' + escape(name) + ';;;',
    'TITLE:' + escape(role), 'EMAIL;TYPE=INTERNET:' + escape(email),
    'URL:' + escape(meta.url), 'END:VCARD', '',
  ].join('\r\n');
  return new Response(card, { headers: { 'Content-Type': 'text/vcard; charset=utf-8' } });
};
