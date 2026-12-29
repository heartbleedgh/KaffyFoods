# SEO and public social links

- The production canonical origin is `https://kaffy-foods.vercel.app`.
  Set `KAFFY_CANONICAL_URL` only when an owned custom domain is connected and
  serving the site. The old APP_URL fallback is intentionally not used.
- Home is canonical for the identical /shop catalogue. The sitemap contains
  enabled categories and published catalogue products; no checkout/admin pages.
- Product and category routes are server-generated from the same published catalogue.
  Missing slugs return 404. Browser-local products can still be previewed at
  /product-preview/{slug} and these previews are noindex.
- The existing dashboard still keeps product, order and customer edits locally.
  SEO fields can be edited, but cross-device catalogue publishing/sitemap updates
  need a shared Firestore catalogue with separately reviewed authorization.
  No private business data is migrated or exposed in this change.
- Real product photos can be placed in public/assets/products and referenced via
  each product's optional imagePath, e.g. /assets/products/kaffy-shito-small.webp.
  Images use Next Image, descriptive alt text and product-schema image markup
  only when a product picture is configured. Existing illustrations remain the
  fallback until genuine photos are provided. Social preview cards are branded,
  not fabricated product photographs.
- Verify the site in Google Search Console, submit /sitemap.xml, and request
  indexing for the homepage and key product pages. Search results are not guaranteed.

## Social links (Firebase)

The footer shows only the configured TikTok, Instagram and Facebook profile
URLs. In Admin > Settings > Social media links, enter the complete HTTPS links
and click Publish social links. Blank fields hide that network. The settings
are shared through Firestore, not the admin's localStorage, and require no
Cloud Storage or Blaze upgrade.

No live Firebase security rules were changed automatically. To enable:
1. Open Firebase Console > KaffyFoods > Firestore Database > Rules.
2. Preserve ALL of your existing rules. Copy the functions
   socialAuthenticated, socialIsAdmin, validSocialUrl, validSocialLinks and
   specifically the match /publicSettings/socialLinks block from
   firebase/public-settings/firestore.rules into your existing
   match /databases/{database}/documents { ... } block.
   Do NOT replace the existing admins, reviews or any other production rules.
3. Review the change. Publish only after checking that the existing enabled
   owner/admin record is valid and no other broad rule grants writes.
4. Sign in, go to Settings, and publish the three links.
   Check the public storefront on a separate device after one minute.
5. Verify admin writes, unauthenticated get, blocked unauthorized writes, and
   blocked reads of any other private settings. Existing social handles in the
   seed are not assumed to be real profile URLs.

Use `firebase emulators:exec --config firebase.public-settings.test.json --project demo-kaffy-social-links --only firestore "node firebase/public-settings/rules.test.mjs"`
to test the standalone prototype. No deployment to Firebase is required for local tests.
