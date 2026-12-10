import { connection } from 'next/server';

// Liveness check for Docker, AletCloud and uptime monitors. The API has its own /health,
// so the website stays "up" (and shows its error page) if the API is down.
export async function GET() {
  await connection();
  return Response.json({ status: 'ok', time: new Date().toISOString() }, { headers: { 'Cache-Control': 'no-store' } });
}
