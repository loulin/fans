export const dynamic = 'force-static';

export function GET(): Response {
  return new Response(JSON.stringify({ status: 'ok', service: 'web' }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
}
