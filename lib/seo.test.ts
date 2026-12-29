import test from 'node:test';
import assert from 'node:assert/strict';
import { publishedCatalog, productHref, publicProduct, productImagePath } from './catalog';
import { canonicalOrigin, DEFAULT_SITE_URL, productMetadata, productSchema, sitemapPaths } from './seo';
import { INITIAL_STORE_STATE } from './seed-data';
import { normalizeSocialLink, parseSocialLinks } from './social-links';

test('canonical domain and published catalogue sitemap', () => {
  assert.equal(canonicalOrigin(''), DEFAULT_SITE_URL);
  assert.equal(canonicalOrigin('http://insecure.example'), DEFAULT_SITE_URL);
  assert.equal(canonicalOrigin('https://example.com/ignored-path'), 'https://example.com');
  assert.equal(canonicalOrigin('https://user:password@example.com'), DEFAULT_SITE_URL);
  const initial = publishedCatalog();
  assert.equal(initial.products.length, 9);
  assert.equal(initial.categories.length, 3);
  const draft = { ...initial.products[0], status: 'draft' as const };
  const category = { ...initial.categories[0], enabled: false };
  assert.equal(publishedCatalog([draft], initial.categories).products.length, 0);
  assert.equal(publishedCatalog(initial.products, [category]).products.length, 0);
  assert.ok(sitemapPaths().includes('/product/kaffy-shito-medium'));
  for (const path of ['/shop', '/admin', '/bag', '/checkout']) assert.ok(!sitemapPaths().includes(path));
  assert.equal(productHref({ slug: 'local-only' }), '/product-preview/local-only');
});

test('product metadata and schema use visible prices and individual URLs', () => {
  const [small, medium] = INITIAL_STORE_STATE.products;
  const smallMetadata = productMetadata(small);
  const mediumMetadata = productMetadata(medium);
  assert.notEqual(smallMetadata.title, mediumMetadata.title);
  assert.equal(productSchema(medium).offers.price, 60);
  assert.equal(productSchema(medium).offers.priceCurrency, 'GHS');
  assert.equal(productSchema({ ...medium, inStock: false }).offers.availability, 'https://schema.org/OutOfStock');
  assert.ok(!('image' in productSchema(medium)));
  assert.equal(productImagePath({ imagePath: '/assets/products/shito.webp' }), '/assets/products/shito.webp');
  assert.equal(productImagePath({ imagePath: 'https://untrusted.example/shito.jpg' }), undefined);
  assert.equal(publicProduct('unknown-product'), undefined);
});

test('social links allow only approved HTTPS platform hosts', () => {
  assert.equal(normalizeSocialLink('instagram', 'https://www.instagram.com/kaffy/'), 'https://www.instagram.com/kaffy/');
  assert.equal(normalizeSocialLink('facebook', ''), '');
  for (const link of ['http://facebook.com/kaffy', 'https://facebook.com.evil.test/kaffy', 'javascript:alert(1)', 'https://evil.test/@facebook.com', 'https://name:pass@facebook.com/kaffy', 'https://facebook.com/']) {
    assert.equal(normalizeSocialLink('facebook', link), null);
  }
  assert.deepEqual(parseSocialLinks({ tiktok: 'https://www.tiktok.com/@kaffy', instagram: 'https://evil.test/user', facebook: '', private: 'never expose' }), {
    tiktok: 'https://www.tiktok.com/@kaffy', instagram: '', facebook: '',
  });
});
