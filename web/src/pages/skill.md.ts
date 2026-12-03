// The same guide as an agent skill (SKILL.md), for agents that keep skills.
import { skill } from '@ayanicons/index';
export const GET = () => new Response(skill(), { headers: { 'content-type': 'text/markdown; charset=utf-8' } });
