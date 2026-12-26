'use client';

import React, { useState } from 'react';
import { Copy, Plus } from 'lucide-react';
import { formatGhs } from '@/lib/store-logic';
import { useStore } from '@/components/StoreProvider';
import type { DeliveryZone, Product, ProductStatus, ProductVisualVariant } from '@/lib/types';

export function AdminProductsTab() {
  const {
    state,
    saveProduct,
    duplicateProduct,
    toggleProductStock,
    setProductStatus,
    saveDeliveryZone,
  } = useStore();

  const [editing, setEditing] = useState<Product | null>(null);
  const [zoneEditing, setZoneEditing] = useState<DeliveryZone | null>(null);

  const openNewProduct = () => {
    setEditing({
      id: `prod-${Date.now()}`,
      slug: `kaffy-item-${Date.now().toString().slice(-4)}`,
      name: '',
      categorySlug: state.categories[0]?.slug || 'shito',
      price: 40,
      discountPrice: null,
      weightLabel: '250g',
      visualVariant: 'spice-suya',
      description: '',
      ingredients: '',
      allergens: 'None declared.',
      storageInstructions: 'Keep tightly sealed in a cool, dry place.',
      shelfLife: '9 months.',
      heatLevel: 'Medium',
      featured: false,
      displayOrder: state.products.length + 1,
      inStock: true,
      status: 'published',
      seoTitle: '',
      seoDescription: '',
    });
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.name.trim()) return;
    const cleanSlug =
      editing.slug.trim() ||
      editing.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
    saveProduct({
      ...editing,
      slug: cleanSlug,
      seoTitle: editing.seoTitle || editing.name,
      seoDescription: editing.seoDescription || editing.description.slice(0, 140),
    });
    setEditing(null);
  };

  const handleSaveZone = (e: React.FormEvent) => {
    e.preventDefault();
    if (!zoneEditing || !zoneEditing.name.trim()) return;
    saveDeliveryZone(zoneEditing);
    setZoneEditing(null);
  };

  return (
    <div className="space-y-10">
      {/* Products Section */}
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#1C1917]">
              Products & Stock
            </h2>
            <p className="text-sm text-stone-500">
              Changes reflect immediately on the public storefront.
            </p>
          </div>
          <button
            type="button"
            onClick={openNewProduct}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#B91C1C] hover:bg-[#991B1B] text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer self-start"
          >
            <Plus className="w-4 h-4" />
            <span>Add Product</span>
          </button>
        </div>

        {editing && (
          <form
            onSubmit={handleSaveProduct}
            className="bg-white border border-[#E5E1D8] rounded-xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[#E5E1D8] pb-3">
              <h3 className="font-display text-lg font-bold text-[#1C1917]">
                {state.products.some((p) => p.id === editing.id)
                  ? `Edit: ${editing.name}`
                  : 'Create New Product'}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="text-xs text-stone-500 hover:text-[#1C1917] cursor-pointer"
              >
                Cancel
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
              <div className="space-y-1">
                <label className="text-xs font-semibold">Product Name</label>
                <input
                  type="text"
                  required
                  value={editing.name}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  className="w-full px-3 py-2 bg-[#FAF9F6] border border-[#E5E1D8] rounded-lg"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold">Category</label>
                <select
                  value={editing.categorySlug}
                  onChange={(e) => setEditing({ ...editing, categorySlug: e.target.value })}
                  className="w-full px-3 py-2 bg-[#FAF9F6] border border-[#E5E1D8] rounded-lg"
                >
                  {state.categories.map((c) => (
                    <option key={c.id} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold">Weight / Size Label</label>
                <input
                  type="text"
                  required
                  value={editing.weightLabel}
                  onChange={(e) => setEditing({ ...editing, weightLabel: e.target.value })}
                  className="w-full px-3 py-2 bg-[#FAF9F6] border border-[#E5E1D8] rounded-lg"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold">Price (GHS)</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={editing.price}
                  onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-[#FAF9F6] border border-[#E5E1D8] rounded-lg font-mono-tabular"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold">Discount Price (Optional)</label>
                <input
                  type="number"
                  min={0}
                  value={editing.discountPrice ?? ''}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      discountPrice: e.target.value ? Number(e.target.value) : null,
                    })
                  }
                  placeholder="Leave blank if none"
                  className="w-full px-3 py-2 bg-[#FAF9F6] border border-[#E5E1D8] rounded-lg font-mono-tabular"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold">Packaging Style</label>
                <select
                  value={editing.visualVariant}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      visualVariant: e.target.value as ProductVisualVariant,
                    })
                  }
                  className="w-full px-3 py-2 bg-[#FAF9F6] border border-[#E5E1D8] rounded-lg"
                >
                  <option value="shito-small">Shito Small Glass Jar</option>
                  <option value="shito-medium">Shito Medium Glass Jar</option>
                  <option value="shito-large">Shito Large Glass Jar</option>
                  <option value="spice-suya">Spice Tin (Red Band)</option>
                  <option value="spice-ginger">Spice Tin (Amber Band)</option>
                  <option value="spice-banku">Spice Tin (Green Band)</option>
                  <option value="food-groundnut">Food Pack (Groundnut)</option>
                  <option value="food-koko">Food Pouch (Millet)</option>
                  <option value="food-waakye">Food Pack (Waakye)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="space-y-1">
                <label className="text-xs font-semibold">Description</label>
                <textarea
                  rows={2}
                  value={editing.description}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  className="w-full px-3 py-2 bg-[#FAF9F6] border border-[#E5E1D8] rounded-lg"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold">Ingredients</label>
                <textarea
                  rows={2}
                  value={editing.ingredients}
                  onChange={(e) => setEditing({ ...editing, ingredients: e.target.value })}
                  className="w-full px-3 py-2 bg-[#FAF9F6] border border-[#E5E1D8] rounded-lg"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="submit"
                className="px-5 py-2 bg-[#1C1917] hover:bg-[#B91C1C] text-white text-xs font-semibold rounded-lg cursor-pointer"
              >
                Save Product
              </button>
            </div>
          </form>
        )}

        <div className="bg-white border border-[#E5E1D8] rounded-xl overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#FAF9F6] text-xs text-stone-500 border-b border-[#E5E1D8]">
              <tr>
                <th className="px-4 py-3 text-left font-medium">Product</th>
                <th className="px-4 py-3 text-left font-medium">Category</th>
                <th className="px-4 py-3 text-right font-medium">Price</th>
                <th className="px-4 py-3 text-left font-medium">Availability</th>
                <th className="px-4 py-3 text-left font-medium">Status</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1EFEA]">
              {state.products.map((product) => (
                <tr key={product.id} className="hover:bg-[#FAF9F6]">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-[#1C1917]">{product.name}</p>
                    <p className="text-xs text-stone-500 font-mono-tabular">
                      {product.weightLabel}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-xs text-stone-600">{product.categorySlug}</td>
                  <td className="px-4 py-3 text-right font-mono-tabular font-semibold whitespace-nowrap">
                    {product.discountPrice ? (
                      <>
                        <span>{formatGhs(product.discountPrice)}</span>{' '}
                        <span className="text-xs text-stone-400 line-through">
                          {formatGhs(product.price)}
                        </span>
                      </>
                    ) : (
                      formatGhs(product.price)
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleProductStock(product.id)}
                      className={`px-2.5 py-1 text-xs font-semibold rounded-md border cursor-pointer whitespace-nowrap ${
                        product.inStock
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                          : 'bg-red-50 border-red-200 text-[#B91C1C]'
                      }`}
                    >
                      {product.inStock ? 'In Stock' : 'Out of Stock'}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={product.status}
                      onChange={(e) =>
                        setProductStatus(product.id, e.target.value as ProductStatus)
                      }
                      aria-label={`Status for ${product.name}`}
                      className="px-2 py-1 text-xs bg-white border border-[#E5E1D8] rounded-md"
                    >
                      <option value="published">Published</option>
                      <option value="draft">Draft</option>
                      <option value="archived">Archived</option>
                    </select>
                  </td>
                  <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => setEditing(product)}
                      className="text-xs font-semibold text-[#1C1917] hover:text-[#B91C1C] cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => duplicateProduct(product.id)}
                      aria-label={`Duplicate ${product.name}`}
                      className="inline-flex items-center gap-1 text-xs text-stone-600 hover:text-[#1C1917] cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delivery Zones */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display text-xl font-bold text-[#1C1917]">
              Delivery Zones & Rates
            </h3>
            <p className="text-xs text-stone-500">
              Checkout calculates delivery fees directly from these rates.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              setZoneEditing({
                id: `zone-${Date.now()}`,
                name: '',
                areas: '',
                fee: 25,
                estimatedTime: 'Same day (2–4 hrs)',
                enabled: true,
              })
            }
            className="px-3.5 py-2 text-xs font-semibold border border-[#E5E1D8] bg-white rounded-lg hover:bg-[#F1EFEA] cursor-pointer"
          >
            + Add Zone
          </button>
        </div>

        {zoneEditing && (
          <form
            onSubmit={handleSaveZone}
            className="bg-white border border-[#E5E1D8] rounded-xl p-5 grid grid-cols-1 sm:grid-cols-4 gap-3 text-sm"
          >
            <input
              type="text"
              required
              value={zoneEditing.name}
              onChange={(e) => setZoneEditing({ ...zoneEditing, name: e.target.value })}
              placeholder="Zone name"
              className="px-3 py-2 bg-[#FAF9F6] border border-[#E5E1D8] rounded-lg"
            />
            <input
              type="text"
              value={zoneEditing.areas}
              onChange={(e) => setZoneEditing({ ...zoneEditing, areas: e.target.value })}
              placeholder="Suburbs covered"
              className="px-3 py-2 bg-[#FAF9F6] border border-[#E5E1D8] rounded-lg"
            />
            <input
              type="number"
              min={0}
              required
              value={zoneEditing.fee}
              onChange={(e) => setZoneEditing({ ...zoneEditing, fee: Number(e.target.value) })}
              placeholder="Fee (GHS)"
              className="px-3 py-2 bg-[#FAF9F6] border border-[#E5E1D8] rounded-lg font-mono-tabular"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 px-3 py-2 bg-[#1C1917] text-white text-xs font-semibold rounded-lg cursor-pointer"
              >
                Save Zone
              </button>
              <button
                type="button"
                onClick={() => setZoneEditing(null)}
                className="px-3 py-2 border border-[#E5E1D8] text-xs rounded-lg cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        <div className="bg-white border border-[#E5E1D8] rounded-xl overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#FAF9F6] text-xs text-stone-500 border-b border-[#E5E1D8]">
              <tr>
                <th className="px-4 py-2.5 text-left font-medium">Zone</th>
                <th className="px-4 py-2.5 text-left font-medium">Suburbs</th>
                <th className="px-4 py-2.5 text-right font-medium">Fee</th>
                <th className="px-4 py-2.5 text-right font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1EFEA]">
              {state.deliveryZones.map((zone) => (
                <tr key={zone.id}>
                  <td className="px-4 py-3 font-medium text-[#1C1917]">{zone.name}</td>
                  <td className="px-4 py-3 text-xs text-stone-500">{zone.areas}</td>
                  <td className="px-4 py-3 text-right font-mono-tabular font-semibold">
                    {formatGhs(zone.fee)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => setZoneEditing(zone)}
                      className="text-xs font-semibold text-[#1C1917] hover:text-[#B91C1C] cursor-pointer"
                    >
                      Edit Fee
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
