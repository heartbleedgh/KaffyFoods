import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { publicProduct } from '@/lib/catalog';
import { formatGhs, getEffectivePrice } from '@/lib/store-logic';

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = slug === 'brand' ? undefined : publicProduct(slug);
  if (!product && slug !== 'brand') return new Response('Not found', { status: 404 });
  const logo = await readFile(join(process.cwd(), 'public/assets/kaffy-logo-share.png')).catch(() => null);
  return new ImageResponse(
    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', padding: 76, gap: 55, background: '#F0F4ED', color: '#213A2D', fontSize: 30 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#fff', width: 335, height: 385, borderRadius: 32, flexShrink: 0 }}>
        {logo ? <img src={`data:image/png;base64,${logo.toString('base64')}`} width={286} height={309} alt="Kaffy Foodz" /> : <div style={{ fontSize: 65, fontWeight: 700 }}>Kaffy</div>}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', flex: 1, gap: 22 }}>
        <div style={{ fontSize: 29, color: '#28513C', fontWeight: 600 }}>Kaffy Foodz &amp; Spices</div>
        <div style={{ display: 'flex', fontSize: 64, lineHeight: '1.06', fontWeight: 700 }}>{product?.name ?? 'Ghanaian shito, spices & food'}</div>
        {product && <div style={{ display: 'flex', fontSize: 34 }}>{product.weightLabel} · {formatGhs(getEffectivePrice(product))}</div>}
        <div style={{ display: 'flex', color: '#425748', fontSize: 27 }}>Order on WhatsApp</div>
      </div>
    </div>,
    { width: 1200, height: 630, headers: { 'Cache-Control': 'public, max-age=3600' } }
  );
}
