// The mark: a lower-case a from the set's own parts, a ring and a round-ended line, white on a blue tile.
const MARK = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect width="48" height="48" rx="12" fill="#2160ff"/><g stroke="#fff" fill="none" stroke-width="5.4" stroke-linecap="round"><circle cx="21.6" cy="24" r="8.7"/><path d="M33.2 15.4V32.6"/></g></svg>`;

export const GET = () => new Response(MARK, { headers: { 'Content-Type': 'image/svg+xml' } });
