import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { Category, OptionsType, Product } from '../../types';
import { ImageUploadField } from './ImageUploadField';

interface ProductFormModalProps {
  open: boolean;
  editingProduct: Product | null;
  categories: Category[];
  onClose: () => void;
  onSave: (payload: Omit<Product, 'id' | 'created_at'>, id?: string) => Promise<void>;
}

export const ProductFormModal: React.FC<ProductFormModalProps> = ({
  open,
  editingProduct,
  categories,
  onClose,
  onSave,
}) => {
  const selectableCategories = categories.filter((c) => c.slug !== 'all');

  const [nameEn, setNameEn] = useState('');
  const [nameKh, setNameKh] = useState('');
  const [description, setDescription] = useState('Crafted fresh daily at our coffee bar');
  const [categoryId, setCategoryId] = useState('');
  const [price, setPrice] = useState('1.25');
  const [promotionPrice, setPromotionPrice] = useState('');
  const [stock, setStock] = useState('20');
  const [optionsType, setOptionsType] = useState<OptionsType>('sugar_level');
  const [imageUrl, setImageUrl] = useState('');
  const [isPublished, setIsPublished] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    if (editingProduct) {
      setNameEn(editingProduct.name_en);
      setNameKh(editingProduct.name_kh || '');
      setDescription(editingProduct.description || '');
      setCategoryId(editingProduct.category_id);
      setPrice(String(editingProduct.price));
      setPromotionPrice(
        editingProduct.promotion_price !== null
          ? String(editingProduct.promotion_price)
          : ''
      );
      setStock(String(editingProduct.stock));
      setOptionsType(editingProduct.options_type);
      setImageUrl(editingProduct.image_url || '');
      setIsPublished(editingProduct.is_published);
    } else {
      setNameEn('');
      setNameKh('');
      setDescription('Crafted fresh daily at our coffee bar');
      setCategoryId(selectableCategories[0]?.id || categories[0]?.id || '');
      setPrice('1.25');
      setPromotionPrice('');
      setStock('20');
      setOptionsType('sugar_level');
      setImageUrl('');
      setIsPublished(true);
    }
  }, [open, editingProduct, categories.length]);

  if (!open) return null;

  const handleCategoryChange = (newCatId: string) => {
    setCategoryId(newCatId);
    const cat = categories.find((c) => c.id === newCatId);
    if (cat?.slug === 'food' && !editingProduct) {
      setOptionsType('add_ons');
    } else if ((cat?.slug === 'coffee' || cat?.slug === 'drink') && !editingProduct) {
      setOptionsType('sugar_level');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const parsedPrice = Number(price);
    const parsedPromo = promotionPrice.trim() ? Number(promotionPrice) : null;
    const parsedStock = Math.max(0, Math.round(Number(stock) || 0));

    if (!nameEn.trim()) {
      setError('English product name is required.');
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      setError('Enter a valid non-negative price.');
      return;
    }
    if (parsedPromo !== null && (!Number.isFinite(parsedPromo) || parsedPromo < 0)) {
      setError('Enter a valid promotion price or leave it blank.');
      return;
    }
    if (!categoryId) {
      setError('Please select a category.');
      return;
    }

    setSaving(true);
    try {
      await onSave(
        {
          name_en: nameEn.trim(),
          name_kh: nameKh.trim(),
          description: description.trim() || 'Crafted fresh daily at our coffee bar',
          category_id: categoryId,
          price: Number(parsedPrice.toFixed(2)),
          promotion_price:
            parsedPromo !== null ? Number(parsedPromo.toFixed(2)) : null,
          stock: parsedStock,
          options_type: optionsType,
          image_url: imageUrl.trim(),
          is_published: isPublished,
        },
        editingProduct?.id
      );
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save product.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl border border-[#EAEAEA] shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[#EFEFEF] flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-[#171717]">
              {editingProduct ? 'Edit Product' : 'Add Product'}
            </h2>
            <p className="text-xs text-[#737373]">
              Configure English & Khmer names, category, pricing, and options.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="h-8 w-8 rounded-lg flex items-center justify-center text-[#737373] hover:bg-[#F5F5F5] hover:text-[#171717]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#262626] mb-1.5">
                English Name
              </label>
              <input
                type="text"
                required
                value={nameEn}
                onChange={(e) => setNameEn(e.target.value)}
                placeholder="e.g., Ice Latte"
                className="w-full h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs focus:outline-none focus:border-[#DC2626]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#262626] mb-1.5">
                Khmer Name
              </label>
              <input
                type="text"
                value={nameKh}
                onChange={(e) => setNameKh(e.target.value)}
                placeholder="e.g., ឡាតេទឹកកក"
                className="font-khmer w-full h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs focus:outline-none focus:border-[#DC2626]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#262626] mb-1.5">
              Description
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Crafted fresh daily at our coffee bar"
              className="w-full h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs focus:outline-none focus:border-[#DC2626]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#262626] mb-1.5">
                Category
              </label>
              <select
                value={categoryId}
                onChange={(e) => handleCategoryChange(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-[#E5E5E5] bg-white text-xs focus:outline-none focus:border-[#DC2626]"
              >
                {selectableCategories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name_en} {cat.name_kh ? `(${cat.name_kh})` : ''}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#262626] mb-1.5">
                Options Type
              </label>
              <select
                value={optionsType}
                onChange={(e) => setOptionsType(e.target.value as OptionsType)}
                className="w-full h-9 px-3 rounded-lg border border-[#E5E5E5] bg-white text-xs focus:outline-none focus:border-[#DC2626]"
              >
                <option value="sugar_level">Sugar Level (0% – 100%)</option>
                <option value="add_ons">Food Add-ons (Khmer)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#262626] mb-1.5">
                Price ($)
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs tabular-nums focus:outline-none focus:border-[#DC2626]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#262626] mb-1.5">
                Promotion Price ($)
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={promotionPrice}
                onChange={(e) => setPromotionPrice(e.target.value)}
                placeholder="Optional"
                className="w-full h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs tabular-nums focus:outline-none focus:border-[#DC2626]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#262626] mb-1.5">
                Stock Quantity
              </label>
              <input
                type="number"
                min="0"
                step="1"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs tabular-nums focus:outline-none focus:border-[#DC2626]"
              />
            </div>
          </div>

          <ImageUploadField
            label="Product Image"
            value={imageUrl}
            onChange={setImageUrl}
          />

          <div className="flex items-center justify-between pt-2">
            <label className="flex items-center gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
                className="h-4 w-4 rounded border-[#D4D4D4] text-[#DC2626] focus:ring-[#DC2626]"
              />
              <span className="text-xs font-medium text-[#262626]">
                Published on Storefront
              </span>
            </label>
          </div>

          {error && <p className="text-xs font-medium text-[#DC2626]">{error}</p>}

          <div className="pt-4 border-t border-[#EFEFEF] flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="h-9 px-4 rounded-lg border border-[#E5E5E5] text-xs font-semibold text-[#525252] hover:bg-[#F5F5F5]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="h-9 px-5 rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] disabled:opacity-60 text-white text-xs font-semibold transition-colors"
            >
              {saving
                ? 'Saving...'
                : editingProduct
                  ? 'Save Changes'
                  : 'Create Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
