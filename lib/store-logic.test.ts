import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWhatsAppOrderMessage,
  buildWhatsAppUrl,
  calculateBagTotals,
  formatGhs,
  formatOrderRef,
  getEffectivePrice,
  ordersToCsv,
  upsertCustomerRecord,
  validateGhanaPhone,
} from './store-logic';
import { INITIAL_STORE_STATE } from './seed-data';
import { applyOfficialOrderContact, OFFICIAL_ORDER_CONTACT } from './order-contact';

test('validateGhanaPhone accepts valid 10-digit local and +233 international numbers', () => {
  const mtnLocal = validateGhanaPhone('024 123 4567');
  assert.equal(mtnLocal.valid, true);
  assert.equal(mtnLocal.normalizedPhone, '+233241234567');
  assert.equal(mtnLocal.localPhone, '0241234567');
  assert.equal(mtnLocal.whatsappDigits, '233241234567');

  const telecelIntl = validateGhanaPhone('+233503928174');
  assert.equal(telecelIntl.valid, true);
  assert.equal(telecelIntl.normalizedPhone, '+233503928174');
  assert.equal(telecelIntl.localPhone, '0503928174');

  const zeroZeroIntl = validateGhanaPhone('00233591112233');
  assert.equal(zeroZeroIntl.valid, true);
  assert.equal(zeroZeroIntl.normalizedPhone, '+233591112233');
});

test('validateGhanaPhone rejects short, non-Ghanaian, or invalid prefix numbers', () => {
  assert.equal(validateGhanaPhone('').valid, false);
  assert.equal(validateGhanaPhone('02412345').valid, false);
  assert.equal(validateGhanaPhone('0123456789').valid, false);
  assert.equal(validateGhanaPhone('+447911123456').valid, false);
});

test('calculateBagTotals applies discount prices, skips out-of-stock items, and handles unlisted delivery area', () => {
  const { products, deliveryZones } = INITIAL_STORE_STATE;
  const mediumShito = products.find((p) => p.id === 'prod-shito-medium')!;
  const smallShito = products.find((p) => p.id === 'prod-shito-small')!;
  const outOfStock = products.find((p) => p.id === 'prod-food-waakye')!;

  assert.equal(getEffectivePrice(mediumShito), 60);
  assert.equal(getEffectivePrice(smallShito), 35);

  const totalsWithZone = calculateBagTotals(
    [
      { productId: smallShito.id, quantity: 1 },
      { productId: mediumShito.id, quantity: 1 },
      { productId: outOfStock.id, quantity: 2 },
    ],
    products,
    deliveryZones[0],
    350
  );

  assert.equal(totalsWithZone.subtotal, 95);
  assert.equal(totalsWithZone.deliveryFee, 20);
  assert.equal(totalsWithZone.total, 115);
  assert.equal(totalsWithZone.itemCount, 2);
  assert.equal(totalsWithZone.unavailableItems.length, 1);

  const totalsUnlisted = calculateBagTotals(
    [{ productId: smallShito.id, quantity: 1 }],
    products,
    null,
    350
  );
  assert.equal(totalsUnlisted.deliveryFee, null);
  assert.equal(totalsUnlisted.total, 35);
});

test('calculateBagTotals applies free delivery threshold when configured and met', () => {
  const { products, deliveryZones } = INITIAL_STORE_STATE;
  const largeShito = products.find((p) => p.id === 'prod-shito-large')!;

  const totals = calculateBagTotals(
    [{ productId: largeShito.id, quantity: 4 }],
    products,
    deliveryZones[0],
    350
  );

  assert.equal(totals.subtotal, 460);
  assert.equal(totals.deliveryFee, 0);
  assert.equal(totals.freeDeliveryApplied, true);
  assert.equal(totals.total, 460);
});

test('formatOrderRef and buildWhatsAppOrderMessage match PRD format', () => {
  assert.equal(formatOrderRef(246), 'KF-00246');
  assert.equal(formatGhs(115), 'GHS 115');

  const msg = buildWhatsAppOrderMessage({
    orderRef: 'KF-00246',
    items: [
      {
        productId: 'prod-shito-small',
        productName: 'Kaffy Shito – Small',
        weightLabel: '220g Jar',
        unitPrice: 35,
        quantity: 1,
        lineTotal: 35,
      },
      {
        productId: 'prod-shito-medium',
        productName: 'Kaffy Shito – Medium',
        weightLabel: '450g Jar',
        unitPrice: 60,
        quantity: 1,
        lineTotal: 60,
      },
    ],
    deliveryFee: 20,
    total: 115,
    customerName: 'Ama Owusu',
    localPhone: '0241234567',
    deliveryZoneName: 'East Legon',
    deliveryAddress: '12 Kinshasa Ave',
  });

  assert.match(msg, /Order reference: KF-00246/);
  assert.match(msg, /1\. Kaffy Shito – Small × 1 — GHS 35/);
  assert.match(msg, /2\. Kaffy Shito – Medium × 1 — GHS 60/);
  assert.match(msg, /Delivery fee: GHS 20/);
  assert.match(msg, /Order total: GHS 115/);
  assert.match(msg, /Kindly confirm my order\./);

  const url = buildWhatsAppUrl(OFFICIAL_ORDER_CONTACT.whatsappNumber, msg);
  assert.ok(url.startsWith('https://wa.me/233598956509?text='));
});

test('upsertCustomerRecord deduplicates by normalized phone and upgrades segment to Returning', () => {
  const { updatedCustomers, customerId } = upsertCustomerRecord(
    INITIAL_STORE_STATE.customers,
    {
      normalizedPhone: '+233503928174',
      localPhone: '0503928174',
      name: 'Kojo Boateng',
      source: 'Website',
      orderAmount: 65,
      interactionSummary: 'Placed second order',
      channel: 'Website',
      isOrder: true,
      timestamp: '2026-12-26T08:00:00Z',
    }
  );

  assert.equal(updatedCustomers.length, INITIAL_STORE_STATE.customers.length);
  const updated = updatedCustomers.find((c) => c.id === customerId)!;
  assert.equal(updated.orderCount, 2);
  assert.equal(updated.segment, 'Returning');
  assert.equal(updated.totalSpent, 178);
});

test('ordersToCsv exports valid header and rows', () => {
  const csv = ordersToCsv(INITIAL_STORE_STATE.orders);
  const lines = csv.split('\n');
  assert.equal(lines.length, INITIAL_STORE_STATE.orders.length + 1);
  assert.ok(lines[0].startsWith('Order Ref,Date,Customer Name'));
  assert.ok(lines[1].includes('KF-00247'));
});

test('owner-confirmed order number is used for new and returning visitors', () => {
  const phone = validateGhanaPhone('0598956509');
  assert.equal(phone.valid, true);
  assert.equal(phone.whatsappDigits, OFFICIAL_ORDER_CONTACT.whatsappNumber);
  assert.equal(INITIAL_STORE_STATE.settings.whatsappNumber, '233598956509');
  assert.equal(INITIAL_STORE_STATE.settings.phoneDisplay, '059 895 6509');

  const saved = { ...INITIAL_STORE_STATE.settings, whatsappNumber: '233245550192', phoneDisplay: '024 555 0192', businessName: 'Saved business name', minimumOrderGhs: 75 };
  const migrated = applyOfficialOrderContact(saved);
  assert.equal(migrated.whatsappNumber, '233598956509');
  assert.equal(migrated.phoneDisplay, '059 895 6509');
  assert.equal(migrated.businessName, 'Saved business name');
  assert.equal(migrated.minimumOrderGhs, 75);
  assert.equal(saved.whatsappNumber, '233245550192');
  assert.equal(buildWhatsAppUrl(migrated.whatsappNumber, 'Test order'), 'https://wa.me/233598956509?text=Test%20order');
});
