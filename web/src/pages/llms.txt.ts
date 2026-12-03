// The guide for coding agents, as plain Markdown at /llms.txt.
import { guide } from '@ayanicons/index';
export const GET = () => new Response(`# ayanicons\n\n${guide()}`, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
