// The mark: a lower-case a from the set's own parts, a ring and a round-ended line. Dark on light tab bars, light on dark.
const MARK = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><style>.t{fill:#16181d}.a{stroke:#fff}@media (prefers-color-scheme:dark){.t{fill:#f4f3f1}.a{stroke:#16181d}}</style><rect class="t" width="48" height="48" rx="12"/><g class="a" fill="none" stroke-width="5.4" stroke-linecap="round"><circle cx="21.6" cy="24" r="8.7"/><path d="M33.2 15.4V32.6"/></g></svg>`;

export const GET = () => new Response(MARK, { headers: { 'Content-Type': 'image/svg+xml' } });
