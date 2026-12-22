import React, { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import type {
  Banner,
  Category,
  NavLink,
  Order,
  OrderStatus,
  SiteSettings,
} from '../../types';
import { SUPABASE_SQL_MIGRATION } from '../../lib/sqlMigration';
import { ImageUploadField } from './ImageUploadField';

/* -------------------------------------------------------------------------- */
/*                               Categories View                              */
/* -------------------------------------------------------------------------- */
interface CategoriesViewProps {
  categories: Category[];
  onCreate: (payload: Omit<Category, 'id'>) => Promise<void>;
  onUpdate: (id: string, payload: Partial<Omit<Category, 'id'>>) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export const CategoriesView: React.FC<CategoriesViewProps> = ({
  categories,
  onCreate,
  onUpdate,
  onDelete,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [nameEn, setNameEn] = useState('');
  const [nameKh, setNameKh] = useState('');
  const [slug, setSlug] = useState('');
  const [icon, setIcon] = useState('coffee');
  const [sortOrder, setSortOrder] = useState('4');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const resetForm = () => {
    setEditingId(null);
    setNameEn('');
    setNameKh('');
    setSlug('');
    setIcon('coffee');
    setSortOrder(String(categories.length));
    setError(null);
  };

  const handleEdit = (cat: Category) => {
    setEditingId(cat.id);
    setNameEn(cat.name_en);
    setNameKh(cat.name_kh);
    setSlug(cat.slug);
    setIcon(cat.icon);
    setSortOrder(String(cat.sort_order));
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleanedSlug = slug.trim().toLowerCase().replace(/\s+/g, '-');
    if (!nameEn.trim() || !cleanedSlug) {
      setError('English name and slug are required.');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name_en: nameEn.trim(),
        name_kh: nameKh.trim(),
        slug: cleanedSlug,
        icon,
        sort_order: Number(sortOrder) || 0,
      };
      if (editingId) {
        await onUpdate(editingId, payload);
      } else {
        await onCreate(payload);
      }
      resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save category.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 bg-white border border-[#EAEAEA] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#EFEFEF] text-[11px] font-semibold text-[#737373]">
                <th className="py-3.5 px-5">Name</th>
                <th className="py-3.5 px-4">Slug</th>
                <th className="py-3.5 px-4">Icon</th>
                <th className="py-3.5 px-4 text-right">Order</th>
                <th className="py-3.5 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F2F2F2] text-xs">
              {categories.map((cat) => (
                <tr key={cat.id} className="hover:bg-[#FAFAFA]">
                  <td className="py-3.5 px-5">
                    <div className="font-semibold text-[#171717]">{cat.name_en}</div>
                    {cat.name_kh && (
                      <div className="font-khmer text-[#737373] mt-0.5">{cat.name_kh}</div>
                    )}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-[#525252]">{cat.slug}</td>
                  <td className="py-3.5 px-4 text-[#525252] capitalize">{cat.icon}</td>
                  <td className="py-3.5 px-4 text-right tabular-nums text-[#525252]">
                    {cat.sort_order}
                  </td>
                  <td className="py-3.5 px-5">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleEdit(cat)}
                        aria-label={`Edit ${cat.name_en}`}
                        className="p-1.5 rounded-md text-[#525252] hover:bg-[#F3F3F3] hover:text-[#171717]"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      {cat.slug !== 'all' && (
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await onDelete(cat.id);
                            } catch (err) {
                              setError(
                                err instanceof Error
                                  ? err.message
                                  : 'Unable to delete category.'
                              );
                            }
                          }}
                          aria-label={`Delete ${cat.name_en}`}
                          className="p-1.5 rounded-md text-[#737373] hover:bg-red-50 hover:text-[#DC2626]"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-[#EAEAEA] rounded-xl p-5 space-y-4 h-fit"
      >
        <h3 className="text-sm font-bold text-[#171717]">
          {editingId ? 'Edit Category' : 'Add Category'}
        </h3>

        <div>
          <label className="block text-xs font-semibold text-[#262626] mb-1">
            English Name
          </label>
          <input
            type="text"
            required
            value={nameEn}
            onChange={(e) => {
              setNameEn(e.target.value);
              if (!editingId && !slug) {
                setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-'));
              }
            }}
            placeholder="e.g., Tea"
            className="w-full h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs focus:outline-none focus:border-[#DC2626]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#262626] mb-1">
            Khmer Name
          </label>
          <input
            type="text"
            value={nameKh}
            onChange={(e) => setNameKh(e.target.value)}
            placeholder="e.g., តែ"
            className="font-khmer w-full h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs focus:outline-none focus:border-[#DC2626]"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-[#262626] mb-1">
              Slug
            </label>
            <input
              type="text"
              required
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="e.g., tea"
              className="w-full h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs font-mono focus:outline-none focus:border-[#DC2626]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#262626] mb-1">
              Sort Order
            </label>
            <input
              type="number"
              min="0"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className="w-full h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs tabular-nums focus:outline-none focus:border-[#DC2626]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#262626] mb-1">
            Icon Style
          </label>
          <select
            value={icon}
            onChange={(e) => setIcon(e.target.value)}
            className="w-full h-9 px-3 rounded-lg border border-[#E5E5E5] bg-white text-xs focus:outline-none focus:border-[#DC2626]"
          >
            <option value="grid">All Grid</option>
            <option value="cup">Iced Drink Cup</option>
            <option value="coffee">Hot Coffee Cup</option>
            <option value="utensils">Food Plate</option>
          </select>
        </div>

        {error && <p className="text-xs font-medium text-[#DC2626]">{error}</p>}

        <div className="flex items-center gap-2 pt-1">
          <button
            type="submit"
            disabled={saving}
            className="flex-1 h-9 rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] disabled:opacity-60 text-white text-xs font-semibold transition-colors"
          >
            {saving ? 'Saving...' : editingId ? 'Save Category' : 'Add Category'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs font-medium text-[#525252] hover:bg-[#F5F5F5]"
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*                                 Orders View                                */
/* -------------------------------------------------------------------------- */
interface OrdersViewProps {
  orders: Order[];
  onUpdateStatus: (id: string, status: OrderStatus) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

const ORDER_STATUS_STYLES: Record<OrderStatus, string> = {
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  preparing: 'bg-blue-50 text-blue-700 border-blue-200',
  completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  cancelled: 'bg-neutral-100 text-neutral-600 border-neutral-200',
};

export const OrdersView: React.FC<OrdersViewProps> = ({
  orders,
  onUpdateStatus,
  onDelete,
}) => {
  const [filterStatus, setFilterStatus] = useState<'all' | OrderStatus>('all');

  const visibleOrders =
    filterStatus === 'all'
      ? orders
      : orders.filter((o) => o.status === filterStatus);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-1 p-1 bg-[#F5F5F5] rounded-lg w-fit">
        {(['all', 'pending', 'preparing', 'completed', 'cancelled'] as const).map(
          (status) => (
            <button
              key={status}
              type="button"
              onClick={() => setFilterStatus(status)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium capitalize transition-colors whitespace-nowrap ${
                filterStatus === status
                  ? 'bg-white text-[#171717] shadow-sm'
                  : 'text-[#525252] hover:text-[#171717]'
              }`}
            >
              {status}
            </button>
          )
        )}
      </div>

      <div className="bg-white border border-[#EAEAEA] rounded-xl overflow-hidden">
        {visibleOrders.length === 0 ? (
          <div className="py-16 text-center text-xs text-[#737373]">
            No orders match this filter yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#EFEFEF] text-[11px] font-semibold text-[#737373]">
                  <th className="py-3.5 px-5">Customer</th>
                  <th className="py-3.5 px-4">Order Details</th>
                  <th className="py-3.5 px-4">Note / Address</th>
                  <th className="py-3.5 px-4 text-right">Total</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2F2F2] text-xs">
                {visibleOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-[#FAFAFA] align-top">
                    <td className="py-4 px-5">
                      <div className="font-semibold text-[#171717]">
                        {order.customer_name}
                      </div>
                      <div className="text-[#737373] tabular-nums mt-0.5">
                        {order.phone_number}
                      </div>
                      <div className="text-[11px] text-[#A3A3A3] mt-0.5 tabular-nums">
                        #{order.id.slice(0, 8).toUpperCase()} ·{' '}
                        {new Date(order.created_at).toLocaleString()}
                      </div>
                    </td>
                    <td className="py-4 px-4 space-y-1.5">
                      {order.items.map((item, idx) => (
                        <div key={idx}>
                          <div className="font-medium text-[#171717] font-khmer">
                            {item.product_name} × {item.quantity}
                          </div>
                          <div className="text-[11px] text-[#737373] font-khmer">
                            {item.option_type === 'sugar_level' && item.selected_sugar
                              ? `Sugar: ${item.selected_sugar}`
                              : item.selected_add_ons && item.selected_add_ons.length > 0
                                ? `Add On: ${item.selected_add_ons.join(', ')}`
                                : 'Standard'}
                          </div>
                        </div>
                      ))}
                    </td>
                    <td className="py-4 px-4 text-[#525252] max-w-[220px]">
                      {order.address && <div>{order.address}</div>}
                      {order.note && (
                        <div className="text-[#737373] mt-0.5">Note: {order.note}</div>
                      )}
                      {!order.address && !order.note && (
                        <span className="text-[#A3A3A3]">—</span>
                      )}
                    </td>
                    <td className="py-4 px-4 text-right font-bold text-[#171717] tabular-nums">
                      ${Number(order.total_amount).toFixed(2)}
                    </td>
                    <td className="py-4 px-4">
                      <select
                        value={order.status}
                        onChange={(e) =>
                          onUpdateStatus(order.id, e.target.value as OrderStatus)
                        }
                        aria-label={`Order status for ${order.customer_name}`}
                        className={`h-8 px-2.5 rounded-lg border text-[11px] font-semibold capitalize focus:outline-none ${
                          ORDER_STATUS_STYLES[order.status]
                        }`}
                      >
                        <option value="pending">Pending</option>
                        <option value="preparing">Preparing</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>
                    <td className="py-4 px-5 text-right">
                      <button
                        type="button"
                        onClick={() => onDelete(order.id)}
                        aria-label="Delete order"
                        className="p-1.5 rounded-md text-[#737373] hover:bg-red-50 hover:text-[#DC2626]"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*                                Banners View                                */
/* -------------------------------------------------------------------------- */
interface BannersViewProps {
  banners: Banner[];
  onCreate: (payload: Omit<Banner, 'id'>) => Promise<void>;
  onUpdate: (id: string, payload: Partial<Omit<Banner, 'id'>>) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export const BannersView: React.FC<BannersViewProps> = ({
  banners,
  onCreate,
  onUpdate,
  onDelete,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [subtitle, setSubtitle] = useState('Welcome to');
  const [title, setTitle] = useState('CROSSING COFFEE');
  const [imageUrl, setImageUrl] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);

  const resetForm = () => {
    setEditingId(null);
    setSubtitle('Welcome to');
    setTitle('');
    setImageUrl('');
    setIsActive(false);
  };

  const handleEdit = (banner: Banner) => {
    setEditingId(banner.id);
    setSubtitle(banner.subtitle);
    setTitle(banner.title);
    setImageUrl(banner.image_url);
    setIsActive(banner.is_active);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    try {
      const payload = {
        subtitle: subtitle.trim(),
        title: title.trim(),
        image_url: imageUrl.trim(),
        is_active: isActive,
      };
      if (editingId) {
        await onUpdate(editingId, payload);
      } else {
        await onCreate(payload);
      }
      resetForm();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-4">
        {banners.map((banner) => (
          <div
            key={banner.id}
            className="bg-white border border-[#EAEAEA] rounded-xl overflow-hidden"
          >
            <div className="relative h-36 hero-espresso-gradient flex flex-col items-center justify-center px-6 text-center">
              {banner.image_url && (
                <>
                  <img
                    src={banner.image_url}
                    alt={banner.title}
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover opacity-45"
                  />
                  <div className="absolute inset-0 bg-black/50" />
                </>
              )}
              <div className="relative z-10">
                <p className="font-editorial italic text-sm text-[#E8DFD5]">
                  {banner.subtitle}
                </p>
                <h3 className="text-xl font-extrabold tracking-wide text-white uppercase mt-0.5">
                  {banner.title}
                </h3>
              </div>
            </div>
            <div className="px-5 py-3 flex items-center justify-between gap-3">
              <div className="text-xs text-[#525252]">
                {banner.is_active ? (
                  <span className="font-semibold text-emerald-700">Active on Storefront</span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onUpdate(banner.id, { is_active: true })}
                    className="font-medium text-[#525252] hover:text-[#DC2626]"
                  >
                    Set as Active Banner
                  </button>
                )}
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleEdit(banner)}
                  className="p-1.5 rounded-md text-[#525252] hover:bg-[#F5F5F5]"
                  aria-label="Edit banner"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                {banners.length > 1 && (
                  <button
                    type="button"
                    onClick={() => onDelete(banner.id)}
                    className="p-1.5 rounded-md text-[#737373] hover:bg-red-50 hover:text-[#DC2626]"
                    aria-label="Delete banner"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-[#EAEAEA] rounded-xl p-5 space-y-4 h-fit"
      >
        <h3 className="text-sm font-bold text-[#171717]">
          {editingId ? 'Edit Banner' : 'Add Banner'}
        </h3>

        <div>
          <label className="block text-xs font-semibold text-[#262626] mb-1">
            Subtitle
          </label>
          <input
            type="text"
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
            placeholder="Welcome to"
            className="w-full h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs focus:outline-none focus:border-[#DC2626]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#262626] mb-1">
            Title
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="CROSSING COFFEE"
            className="w-full h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs focus:outline-none focus:border-[#DC2626]"
          />
        </div>

        <ImageUploadField
          label="Background Image (optional)"
          value={imageUrl}
          onChange={setImageUrl}
          previewClass="w-20 h-14 rounded-lg object-cover"
        />

        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="h-4 w-4 rounded border-[#D4D4D4] text-[#DC2626]"
          />
          <span className="text-xs font-medium text-[#262626]">
            Set as active hero banner
          </span>
        </label>

        <div className="flex items-center gap-2 pt-1">
          <button
            type="submit"
            disabled={saving}
            className="flex-1 h-9 rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] disabled:opacity-60 text-white text-xs font-semibold"
          >
            {saving ? 'Saving...' : editingId ? 'Save Banner' : 'Create Banner'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs font-medium text-[#525252]"
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*                                Settings View                               */
/* -------------------------------------------------------------------------- */
interface SettingsViewProps {
  settings: SiteSettings;
  onSave: (payload: Partial<Omit<SiteSettings, 'id'>>) => Promise<void>;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ settings, onSave }) => {
  const [form, setForm] = useState<SiteSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [savedToast, setSavedToast] = useState(false);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const updateNavLink = (index: number, patch: Partial<NavLink>) => {
    setForm((prev) => ({
      ...prev,
      nav_links: prev.nav_links.map((item, idx) =>
        idx === index ? { ...item, ...patch } : item
      ),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedToast(false);
    try {
      await onSave({
        shop_name: form.shop_name,
        logo_url: form.logo_url,
        nav_links: form.nav_links.filter((l) => l.label.trim() && l.href.trim()),
        overview_text: form.overview_text,
        contact_email: form.contact_email,
        opening_hours: form.opening_hours,
        contact_phones: form.contact_phones,
        location_text: form.location_text,
        copyright_text: form.copyright_text,
        telegram_link: form.telegram_link,
        messenger_link: form.messenger_link,
      });
      setSavedToast(true);
      setTimeout(() => setSavedToast(false), 3000);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white border border-[#EAEAEA] rounded-xl p-6 space-y-6 max-w-4xl"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label className="block text-xs font-semibold text-[#262626] mb-1.5">
            Shop Name
          </label>
          <input
            type="text"
            required
            value={form.shop_name}
            onChange={(e) => setForm({ ...form, shop_name: e.target.value })}
            className="w-full h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs focus:outline-none focus:border-[#DC2626]"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#262626] mb-1.5">
            Copyright Text
          </label>
          <input
            type="text"
            value={form.copyright_text}
            onChange={(e) => setForm({ ...form, copyright_text: e.target.value })}
            className="w-full h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs focus:outline-none focus:border-[#DC2626]"
          />
        </div>
      </div>

      <ImageUploadField
        label="Shop Circular Logo"
        value={form.logo_url}
        onChange={(url) => setForm({ ...form, logo_url: url })}
        previewClass="w-12 h-12 rounded-full object-cover"
      />

      <div className="space-y-2.5 pt-2 border-t border-[#F0F0F0]">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-[#262626]">Navbar Links</label>
          <button
            type="button"
            onClick={() =>
              setForm((prev) => ({
                ...prev,
                nav_links: [...prev.nav_links, { label: 'NEW LINK', href: '#menu' }],
              }))
            }
            className="inline-flex items-center gap-1 text-xs font-medium text-[#DC2626] hover:underline"
          >
            <Plus className="w-3.5 h-3.5" /> Add Link
          </button>
        </div>
        <div className="space-y-2">
          {form.nav_links.map((link, idx) => (
            <div key={idx} className="grid grid-cols-12 gap-2">
              <input
                type="text"
                value={link.label}
                onChange={(e) => updateNavLink(idx, { label: e.target.value })}
                placeholder="Label"
                className="col-span-5 h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs focus:outline-none focus:border-[#DC2626]"
              />
              <input
                type="text"
                value={link.href}
                onChange={(e) => updateNavLink(idx, { href: e.target.value })}
                placeholder="#menu or https://..."
                className="col-span-6 h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs font-mono focus:outline-none focus:border-[#DC2626]"
              />
              <button
                type="button"
                onClick={() =>
                  setForm((prev) => ({
                    ...prev,
                    nav_links: prev.nav_links.filter((_, i) => i !== idx),
                  }))
                }
                aria-label="Remove nav link"
                className="col-span-1 flex items-center justify-center rounded-lg border border-[#E5E5E5] text-[#737373] hover:text-[#DC2626]"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2 border-t border-[#F0F0F0]">
        <div>
          <label className="block text-xs font-semibold text-[#262626] mb-1.5">
            Telegram Link
          </label>
          <input
            type="url"
            value={form.telegram_link}
            onChange={(e) => setForm({ ...form, telegram_link: e.target.value })}
            placeholder="https://t.me/crossingcoffee"
            className="w-full h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs focus:outline-none focus:border-[#DC2626]"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#262626] mb-1.5">
            Messenger Link
          </label>
          <input
            type="url"
            value={form.messenger_link}
            onChange={(e) => setForm({ ...form, messenger_link: e.target.value })}
            placeholder="https://m.me/crossingcoffee"
            className="w-full h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs focus:outline-none focus:border-[#DC2626]"
          />
        </div>
      </div>

      <div className="space-y-4 pt-2 border-t border-[#F0F0F0]">
        <h4 className="text-xs font-bold uppercase tracking-wider text-[#525252]">
          Footer Content
        </h4>
        <div>
          <label className="block text-xs font-semibold text-[#262626] mb-1.5">
            OVERVIEW Column
          </label>
          <textarea
            rows={3}
            value={form.overview_text}
            onChange={(e) => setForm({ ...form, overview_text: e.target.value })}
            className="w-full p-3 rounded-lg border border-[#E5E5E5] text-xs focus:outline-none focus:border-[#DC2626]"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#262626] mb-1.5">
              Contact Email
            </label>
            <input
              type="email"
              value={form.contact_email}
              onChange={(e) => setForm({ ...form, contact_email: e.target.value })}
              className="w-full h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs focus:outline-none focus:border-[#DC2626]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#262626] mb-1.5">
              Contact Phones
            </label>
            <input
              type="text"
              value={form.contact_phones}
              onChange={(e) => setForm({ ...form, contact_phones: e.target.value })}
              className="w-full h-9 px-3 rounded-lg border border-[#E5E5E5] text-xs tabular-nums focus:outline-none focus:border-[#DC2626]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#262626] mb-1.5">
              Opening Hours
            </label>
            <textarea
              rows={3}
              value={form.opening_hours}
              onChange={(e) => setForm({ ...form, opening_hours: e.target.value })}
              className="w-full p-3 rounded-lg border border-[#E5E5E5] text-xs focus:outline-none focus:border-[#DC2626]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#262626] mb-1.5">
              LOCATION Column
            </label>
            <textarea
              rows={3}
              value={form.location_text}
              onChange={(e) => setForm({ ...form, location_text: e.target.value })}
              className="w-full p-3 rounded-lg border border-[#E5E5E5] text-xs focus:outline-none focus:border-[#DC2626]"
            />
          </div>
        </div>
      </div>

      <div className="pt-4 border-t border-[#F0F0F0] flex items-center justify-end gap-3">
        {savedToast && (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
            <Check className="w-3.5 h-3.5" /> Settings saved
          </span>
        )}
        <button
          type="submit"
          disabled={saving}
          className="h-9 px-5 rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] disabled:opacity-60 text-white text-xs font-semibold transition-colors"
        >
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </div>
    </form>
  );
};

/* -------------------------------------------------------------------------- */
/*                               Migration View                               */
/* -------------------------------------------------------------------------- */
export const MigrationView: React.FC<{
  supabaseConnected: boolean;
  supabaseStatus?: 'connected' | 'needs_migration' | 'local';
}> = ({ supabaseConnected, supabaseStatus }) => {
  const [copied, setCopied] = useState(false);

  const statusMessage =
    supabaseStatus === 'connected' || (supabaseConnected && !supabaseStatus)
      ? 'Connected to Supabase via environment variables.'
      : supabaseStatus === 'needs_migration'
        ? 'Supabase credentials are connected, but the tables are missing. Run the SQL script below in your Supabase SQL Editor to activate live Supabase storage.'
        : 'Currently using built-in server datastore. Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in Secrets to switch to Supabase.';

  const handleCopy = async () => {
    await navigator.clipboard.writeText(SUPABASE_SQL_MIGRATION);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([SUPABASE_SQL_MIGRATION], { type: 'text/sql;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'crossing-coffee-supabase-schema.sql';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4 max-w-4xl">
      <div className="bg-white border border-[#EAEAEA] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-bold text-[#171717]">
            Supabase PostgreSQL & Storage Migration
          </h3>
          <p className="text-xs text-[#737373] mt-0.5">{statusMessage}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
            className="h-9 px-3.5 rounded-lg border border-[#E5E5E5] bg-white hover:bg-[#F5F5F5] text-xs font-semibold text-[#262626] flex items-center gap-1.5"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied' : 'Copy SQL'}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="h-9 px-3.5 rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-semibold flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            Download .sql
          </button>
        </div>
      </div>

      <pre className="bg-[#171717] text-[#F5F5F5] rounded-xl p-5 text-[11px] leading-relaxed overflow-x-auto max-h-[520px] font-mono">
        {SUPABASE_SQL_MIGRATION}
      </pre>
    </div>
  );
};
