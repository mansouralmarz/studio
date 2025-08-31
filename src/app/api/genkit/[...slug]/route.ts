export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const isDev = process.env.NODE_ENV !== 'production';

export async function GET() {
  if (!isDev) return new Response('Not Found', {status: 404});
  return new Response('Genkit route disabled in production.', {status: 501});
}

export async function POST() {
  if (!isDev) return new Response('Not Found', {status: 404});
  return new Response('Genkit route disabled in production.', {status: 501});
}
