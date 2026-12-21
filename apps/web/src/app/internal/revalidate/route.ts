import { timingSafeEqual } from 'node:crypto';
import { revalidatePath, revalidateTag } from 'next/cache';

/** La API llama acá cuando alguien publica un cambio en el panel. */
export async function POST(request: Request) {
  const secret = process.env.REVALIDATE_SECRET ?? '';
  const expected = Buffer.from(`Bearer ${secret}`);
  const received = Buffer.from(request.headers.get('authorization') ?? '');
  if (!secret || expected.length !== received.length || !timingSafeEqual(expected, received)) return new Response(null, { status: 401 });
  revalidateTag('site', { expire: 0 });
  revalidatePath('/', 'layout');
  return new Response(null, { status: 204 });
}
