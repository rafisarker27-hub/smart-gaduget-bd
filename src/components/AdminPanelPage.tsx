import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  Check,
  CheckCircle2,
  ClipboardList,
  Download,
  Eye,
  EyeOff,
  LayoutDashboard,
  Lock,
  LogOut,
  Package,
  Pencil,
  Plus,
  Printer,
  RotateCcw,
  Search,
  Settings,
  ShieldCheck,
  Star,
  Tag,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import {
  CATEGORY_TILES,
  PRODUCT_IMAGE_PRESETS,
  formatCount,
  formatCurrency,
} from '../data/products';
import {
  AdminOverview,
  Lang,
  OrderRecord,
  OrderStatus,
  PaymentVerificationStatus,
  Product,
  StoreSettings,
  SubCategory,
} from '../types';
import { downloadCsv } from '../utils/csvExport';
import { AdminAnalyticsTab } from './AdminAnalyticsTab';
import { AdminClaimsTab } from './AdminClaimsTab';
import { AdminCouponsTab } from './AdminCouponsTab';
import { BrandLogo } from './BrandLogo';
import { SafeImage } from './SafeImage';

type AdminTab = 'overview' | 'analytics' | 'orders' | 'products' | 'coupons' | 'claims' | 'settings';

interface AdminPanelPageProps {
  lang: Lang;
  onLangChange: (lang: Lang) => void;
  token: string | null;
  adminEmail: string | null;
  onAuthChange: (token: string | null, email: string | null) => void;
  products: Product[];
  settings: StoreSettings;
  onStoreUpdated: () => Promise<void>;
  onBackToStore: () => void;
  showToast: (msg: string) => void;
  onOpenInvoice?: (order: OrderRecord) => void;
}

const ORDER_STATUS_META: Record<
  OrderStatus,
  { labelBn: string; labelEn: string; className: string }
> = {
  pending: {
    labelBn: 'পেন্ডিং',
    labelEn: 'Pending',
    className: 'bg-light-secondary/15 text-light-secondary border-light-secondary/30',
  },
  confirmed: {
    labelBn: 'কনফার্মড',
    labelEn: 'Confirmed',
    className: 'bg-brand-sky/15 text-brand-sky border-brand-sky/30',
  },
  shipped: {
    labelBn: 'শিপড',
    labelEn: 'Shipped',
    className: 'bg-light-primary/10 text-light-primary border-light-primary/25',
  },
  delivered: {
    labelBn: 'ডেলিভারড',
    labelEn: 'Delivered',
    className: 'bg-success/15 text-success border-success/30',
  },
  cancelled: {
    labelBn: 'বাতিল',
    labelEn: 'Cancelled',
    className: 'bg-light-error-container text-light-error border-light-error/30',
  },
};

function isSafeClientImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed === 'svg:gan-charger') return true;
  if (trimmed.startsWith('/assets/') || trimmed.startsWith('/src/assets/')) {
    return !trimmed.includes('..');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

interface ProductFormState {
  name: string;
  detailTitle: string;
  sku: string;
  subCat: SubCategory;
  price: string;
  originalPrice: string;
  shortDescBn: string;
  shortDescEn: string;
  fullDescBn: string;
  fullDescEn: string;
  badgeBn: string;
  badgeEn: string;
  img: string;
  inStock: boolean;
  stockQty: string;
  featuredOnHome: boolean;
}

const EMPTY_PRODUCT_FORM: ProductFormState = {
  name: '',
  detailTitle: '',
  sku: '',
  subCat: 'earbuds',
  price: '1990',
  originalPrice: '',
  shortDescBn: '',
  shortDescEn: '',
  fullDescBn: '',
  fullDescEn: '',
  badgeBn: '',
  badgeEn: '',
  img: PRODUCT_IMAGE_PRESETS[2].url,
  inStock: true,
  stockQty: '25',
  featuredOnHome: false,
};

export function AdminPanelPage({
  lang,
  onLangChange,
  token,
  adminEmail,
  onAuthChange,
  products,
  settings,
  onStoreUpdated,
  onBackToStore,
  showToast,
  onOpenInvoice,
}: AdminPanelPageProps) {
  const [setupStatus, setSetupStatus] = useState<{
    loading: boolean;
    configured: boolean;
    claimed: boolean;
  }>({ loading: true, configured: false, claimed: true });
  const [envManaged, setEnvManaged] = useState(false);

  // Auth form state
  const [emailInput, setEmailInput] = useState('rafisarker27@gmail.com');
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  // Dashboard state
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  // Orders filter state
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<'all' | OrderStatus>('all');
  const [selectedOrderDetail, setSelectedOrderDetail] = useState<OrderRecord | null>(null);
  const [confirmDeleteOrderId, setConfirmDeleteOrderId] = useState<string | null>(null);

  // Products filter & modal state
  const [productSearch, setProductSearch] = useState('');
  const [productSubCatFilter, setProductSubCatFilter] = useState<'all' | SubCategory>('all');
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState<number | null>(null);
  const [productForm, setProductForm] = useState<ProductFormState>(EMPTY_PRODUCT_FORM);
  const [productFormError, setProductFormError] = useState('');
  const [productSaving, setProductSaving] = useState(false);
  const [confirmDeleteProductId, setConfirmDeleteProductId] = useState<number | null>(null);
  const [selectedProductIds, setSelectedProductIds] = useState<number[]>([]);
  const [bulkStockInput, setBulkStockInput] = useState('25');
  const [bulkPercentInput, setBulkPercentInput] = useState('10');
  const [bulkBusy, setBulkBusy] = useState(false);

  // Settings state
  const [settingsForm, setSettingsForm] = useState<StoreSettings>(settings);
  const [settingsSaving, setSettingsSaving] = useState(false);
  const [settingsError, setSettingsError] = useState('');

  // Change password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [pwError, setPwError] = useState('');
  const [pwSaving, setPwSaving] = useState(false);

  useEffect(() => {
    setSettingsForm(settings);
  }, [settings]);

  const authHeaders = useCallback(
    (overrideToken?: string) => ({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${overrideToken || token || ''}`,
    }),
    [token]
  );

  // Check first-run setup status
  const checkAdminStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/status');
      if (!res.ok) throw new Error('status');
      const data = (await res.json()) as { configured: boolean; claimed: boolean };
      setSetupStatus({
        loading: false,
        configured: Boolean(data.configured),
        claimed: Boolean(data.claimed),
      });
    } catch {
      setSetupStatus({ loading: false, configured: false, claimed: true });
    }
  }, []);

  useEffect(() => {
    void checkAdminStatus();
  }, [checkAdminStatus]);

  const loadAdminData = useCallback(
    async (activeToken: string) => {
      setLoadingData(true);
      try {
        const [meRes, ovRes, ordRes] = await Promise.all([
          fetch('/api/admin/me', { headers: authHeaders(activeToken) }),
          fetch('/api/admin/overview', { headers: authHeaders(activeToken) }),
          fetch('/api/admin/orders', { headers: authHeaders(activeToken) }),
        ]);

        if (meRes.status === 401 || ovRes.status === 401 || ordRes.status === 401) {
          onAuthChange(null, null);
          return;
        }

        if (meRes.ok) {
          const meData = (await meRes.json()) as { email: string; envManaged?: boolean };
          setEnvManaged(Boolean(meData.envManaged));
        }
        if (ovRes.ok) {
          setOverview((await ovRes.json()) as AdminOverview);
        }
        if (ordRes.ok) {
          const ordData = (await ordRes.json()) as { orders: OrderRecord[] };
          setOrders(Array.isArray(ordData.orders) ? ordData.orders : []);
        }
      } finally {
        setLoadingData(false);
      }
    },
    [authHeaders, onAuthChange]
  );

  useEffect(() => {
    if (token) {
      void loadAdminData(token);
    }
  }, [token, loadAdminData]);

  const needsFirstRunSetup = !setupStatus.configured && !setupStatus.claimed;

  const handleAuthSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setAuthError('');

    const trimmedEmail = emailInput.trim();
    if (!trimmedEmail || !passwordInput) {
      setAuthError(
        lang === 'bn'
          ? 'ইমেইল এবং পাসওয়ার্ড দিন।'
          : 'Please enter both email and password.'
      );
      return;
    }

    if (needsFirstRunSetup) {
      if (passwordInput.length < 6) {
        setAuthError(
          lang === 'bn'
            ? 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।'
            : 'Password must be at least 6 characters.'
        );
        return;
      }
      if (passwordInput !== confirmPasswordInput) {
        setAuthError(
          lang === 'bn'
            ? 'দুটি পাসওয়ার্ড মেলেনি।'
            : 'Passwords do not match.'
        );
        return;
      }
    }

    setAuthSubmitting(true);
    try {
      const endpoint = needsFirstRunSetup ? '/api/admin/setup' : '/api/admin/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: trimmedEmail, password: passwordInput }),
      });
      const data = (await res.json()) as { token?: string; email?: string; error?: string };
      if (!res.ok || !data.token) {
        setAuthError(
          data.error ||
            (lang === 'bn' ? 'লগইন করা যায়নি। তথ্য যাচাই করুন।' : 'Authentication failed.')
        );
        return;
      }

      setPasswordInput('');
      setConfirmPasswordInput('');
      setSetupStatus((prev) => ({ ...prev, claimed: true }));
      onAuthChange(data.token, data.email || trimmedEmail);
      showToast(
        needsFirstRunSetup
          ? lang === 'bn'
            ? 'এডমিন অ্যাকাউন্ট সেটআপ সম্পন্ন হয়েছে!'
            : 'Admin account created and signed in!'
          : lang === 'bn'
            ? 'সফলভাবে লগইন হয়েছে!'
            : 'Signed in to Admin Panel!'
      );
    } catch {
      setAuthError(
        lang === 'bn'
          ? 'সার্ভারের সাথে সংযোগ স্থাপন করা যায়নি।'
          : 'Could not reach the server.'
      );
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/admin/logout', {
        method: 'POST',
        headers: authHeaders(),
      });
    } catch {
      // Ignore network errors on logout
    }
    onAuthChange(null, null);
    setOrders([]);
    setOverview(null);
    setActiveTab('overview');
  };

  // --- Orders actions ---
  const handleOrderStatusChange = async (orderId: string, status: OrderStatus) => {
    const res = await fetch(`/api/admin/orders/${encodeURIComponent(orderId)}`, {
      method: 'PATCH',
      headers: authHeaders(),
      body: JSON.stringify({ status }),
    });
    if (res.status === 401) {
      onAuthChange(null, null);
      return;
    }
    if (!res.ok) return;
    const updated = (await res.json()) as OrderRecord;
    setOrders((prev) => prev.map((o) => (o.orderId === orderId ? updated : o)));
    if (selectedOrderDetail?.orderId === orderId) {
      setSelectedOrderDetail(updated);
    }
    if (token) void loadAdminData(token);
    showToast(
      lang === 'bn' ? 'অর্ডারের স্ট্যাটাস আপডেট হয়েছে।' : 'Order status updated.'
    );
  };

  const handlePaymentStatusChange = async (
    orderId: string,
    paymentStatus: PaymentVerificationStatus
  ) => {
    const res = await fetch(`/api/admin/orders/${encodeURIComponent(orderId)}`, {
      method: 'PATCH',
      headers: authHeaders(),
      body: JSON.stringify({ paymentStatus }),
    });
    if (res.status === 401) {
      onAuthChange(null, null);
      return;
    }
    if (!res.ok) return;
    const updated = (await res.json()) as OrderRecord;
    setOrders((prev) => prev.map((o) => (o.orderId === orderId ? updated : o)));
    if (selectedOrderDetail?.orderId === orderId) {
      setSelectedOrderDetail(updated);
    }
    if (token) void loadAdminData(token);
    showToast(
      paymentStatus === 'verified'
        ? lang === 'bn'
          ? 'পেমেন্ট যাচাইকৃত হিসেবে চিহ্নিত হয়েছে।'
          : 'Payment marked as verified.'
        : lang === 'bn'
          ? 'পেমেন্ট প্রত্যাখ্যাত হিসেবে চিহ্নিত হয়েছে।'
          : 'Payment marked as rejected.'
    );
  };

  const handleExportOrdersCsv = () => {
    downloadCsv(
      'smart-gadget-bd-orders',
      [
        'Order ID',
        'Customer',
        'Phone',
        'District',
        'Address',
        'Payment Method',
        'MFS Provider',
        'Sender Number',
        'TrxID',
        'Payment Status',
        'Subtotal',
        'Discount',
        'Delivery',
        'Total',
        'Status',
        'Created At',
      ],
      filteredOrders.map((o) => [
        o.orderId,
        o.customerName,
        o.phone,
        o.district || '',
        o.address,
        o.paymentMethod,
        o.mfsProvider || '',
        o.mfsSenderNumber || '',
        o.trxId || '',
        o.paymentStatus || (o.paymentMethod === 'cod' ? 'cod' : 'pending_verification'),
        o.subtotal,
        o.discount || 0,
        o.deliveryFee,
        o.total,
        o.status,
        o.createdAt,
      ])
    );
  };

  const handleDeleteOrder = async (orderId: string) => {
    const res = await fetch(`/api/admin/orders/${encodeURIComponent(orderId)}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    if (res.status === 401) {
      onAuthChange(null, null);
      return;
    }
    if (!res.ok) return;
    setOrders((prev) => prev.filter((o) => o.orderId !== orderId));
    setConfirmDeleteOrderId(null);
    if (selectedOrderDetail?.orderId === orderId) {
      setSelectedOrderDetail(null);
    }
    if (token) void loadAdminData(token);
    showToast(lang === 'bn' ? 'অর্ডারটি মুছে ফেলা হয়েছে।' : 'Order deleted.');
  };

  // --- Products actions ---
  const openAddProductModal = () => {
    setEditingProductId(null);
    setProductForm(EMPTY_PRODUCT_FORM);
    setProductFormError('');
    setProductModalOpen(true);
  };

  const openEditProductModal = (product: Product) => {
    setEditingProductId(product.id);
    setProductForm({
      name: product.name,
      detailTitle: product.detailTitle,
      sku: product.sku,
      subCat: product.subCat,
      price: String(product.price),
      originalPrice: product.originalPrice ? String(product.originalPrice) : '',
      shortDescBn: product.shortDescBn,
      shortDescEn: product.shortDescEn,
      fullDescBn: product.fullDescBn,
      fullDescEn: product.fullDescEn,
      badgeBn: product.badgeBn || '',
      badgeEn: product.badgeEn || '',
      img: product.img,
      inStock: product.inStock,
      stockQty: String(typeof product.stockQty === 'number' ? product.stockQty : product.inStock ? 25 : 0),
      featuredOnHome: Boolean(product.featuredOnHome),
    });
    setProductFormError('');
    setProductModalOpen(true);
  };

  const handleSaveProduct = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setProductFormError('');

    const priceNum = Number(productForm.price);
    if (!productForm.name.trim()) {
      setProductFormError(
        lang === 'bn' ? 'পণ্যের নাম লিখুন।' : 'Product name is required.'
      );
      return;
    }
    if (!Number.isFinite(priceNum) || priceNum <= 0) {
      setProductFormError(
        lang === 'bn' ? 'সঠিক বিক্রয় মূল্য লিখুন।' : 'Enter a valid positive price.'
      );
      return;
    }
    if (!isSafeClientImageUrl(productForm.img)) {
      setProductFormError(
        lang === 'bn'
          ? 'ছবির লিংকটি অবশ্যই নিরাপদ অ্যাসেট পাথ বা http/https URL হতে হবে।'
          : 'Image URL must be a valid asset path or http(s) URL.'
      );
      return;
    }

    setProductSaving(true);
    try {
      const payload = {
        name: productForm.name.trim(),
        detailTitle: productForm.detailTitle.trim() || productForm.name.trim(),
        sku: productForm.sku.trim(),
        subCat: productForm.subCat,
        price: priceNum,
        originalPrice: productForm.originalPrice ? Number(productForm.originalPrice) : null,
        shortDescBn: productForm.shortDescBn.trim(),
        shortDescEn: productForm.shortDescEn.trim(),
        fullDescBn: productForm.fullDescBn.trim(),
        fullDescEn: productForm.fullDescEn.trim(),
        badgeBn: productForm.badgeBn.trim(),
        badgeEn: productForm.badgeEn.trim(),
        img: productForm.img.trim(),
        inStock: productForm.inStock,
        stockQty:
          productForm.stockQty.trim() !== '' && Number.isFinite(Number(productForm.stockQty))
            ? Math.max(0, Math.floor(Number(productForm.stockQty)))
            : productForm.inStock
              ? 25
              : 0,
        featuredOnHome: productForm.featuredOnHome,
      };

      const url =
        editingProductId !== null
          ? `/api/admin/products/${editingProductId}`
          : '/api/admin/products';
      const method = editingProductId !== null ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: authHeaders(),
        body: JSON.stringify(payload),
      });
      if (res.status === 401) {
        onAuthChange(null, null);
        return;
      }
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setProductFormError(
          data.error ||
            (lang === 'bn' ? 'পণ্য সংরক্ষণ করা যায়নি।' : 'Could not save product.')
        );
        return;
      }

      setProductModalOpen(false);
      await onStoreUpdated();
      if (token) void loadAdminData(token);
      showToast(
        editingProductId !== null
          ? lang === 'bn'
            ? 'পণ্য আপডেট হয়েছে!'
            : 'Product updated!'
          : lang === 'bn'
            ? 'নতুন পণ্য যোগ করা হয়েছে!'
            : 'New product added!'
      );
    } finally {
      setProductSaving(false);
    }
  };

  const handleToggleProductField = async (
    product: Product,
    field: 'inStock' | 'featuredOnHome'
  ) => {
    const res = await fetch(`/api/admin/products/${product.id}`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify({ [field]: !product[field] }),
    });
    if (res.status === 401) {
      onAuthChange(null, null);
      return;
    }
    if (!res.ok) return;
    await onStoreUpdated();
    if (token) void loadAdminData(token);
    showToast(lang === 'bn' ? 'পরিবর্তন সংরক্ষিত হয়েছে।' : 'Product status updated.');
  };

  const handleDeleteProduct = async (id: number) => {
    const res = await fetch(`/api/admin/products/${id}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    if (res.status === 401) {
      onAuthChange(null, null);
      return;
    }
    if (!res.ok) return;
    setConfirmDeleteProductId(null);
    setSelectedProductIds((prev) => prev.filter((x) => x !== id));
    await onStoreUpdated();
    if (token) void loadAdminData(token);
    showToast(lang === 'bn' ? 'পণ্যটি মুছে ফেলা হয়েছে।' : 'Product deleted.');
  };

  const handleBulkUpdate = async (
    action: 'set_in_stock' | 'set_out_of_stock' | 'set_stock' | 'adjust_price_percent',
    value?: number
  ) => {
    if (selectedProductIds.length === 0) return;
    setBulkBusy(true);
    try {
      const res = await fetch('/api/admin/products/bulk', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ ids: selectedProductIds, action, value }),
      });
      if (res.status === 401) {
        onAuthChange(null, null);
        return;
      }
      if (!res.ok) {
        const d = (await res.json()) as { error?: string };
        showToast(
          d.error || (lang === 'bn' ? 'বাল্ক আপডেট ব্যর্থ হয়েছে।' : 'Bulk update failed.')
        );
        return;
      }
      const data = (await res.json()) as { updated?: number };
      setSelectedProductIds([]);
      await onStoreUpdated();
      if (token) void loadAdminData(token);
      showToast(
        lang === 'bn'
          ? `${formatCount(data.updated || 0, 'bn')}টি পণ্য একসাথে আপডেট হয়েছে!`
          : `Updated ${data.updated || 0} products!`
      );
    } finally {
      setBulkBusy(false);
    }
  };

  const handleExportProductsCsv = () => {
    downloadCsv(
      'smart-gadget-bd-products',
      ['ID', 'SKU', 'Name', 'Category', 'Price', 'Original Price', 'Stock Qty', 'In Stock'],
      filteredProducts.map((p) => [
        p.id,
        p.sku,
        p.name,
        p.categoryLabelEn,
        p.price,
        p.originalPrice || '',
        typeof p.stockQty === 'number' ? p.stockQty : p.inStock ? 25 : 0,
        p.inStock ? 'Yes' : 'No',
      ])
    );
  };

  // --- Settings actions ---
  const handleSaveSettings = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSettingsError('');
    setSettingsSaving(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: authHeaders(),
        body: JSON.stringify({
          ...settingsForm,
          deliveryInsideDhaka: Number(settingsForm.deliveryInsideDhaka),
          deliveryOutsideDhaka: Number(settingsForm.deliveryOutsideDhaka),
          freeDeliveryThreshold: Number(settingsForm.freeDeliveryThreshold ?? 3000),
          giftWrapFee: Number(settingsForm.giftWrapFee ?? 50),
        }),
      });
      if (res.status === 401) {
        onAuthChange(null, null);
        return;
      }
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setSettingsError(
          data.error ||
            (lang === 'bn' ? 'সেটিংস সংরক্ষণ করা যায়নি।' : 'Could not save settings.')
        );
        return;
      }
      await onStoreUpdated();
      showToast(lang === 'bn' ? 'স্টোর সেটিংস আপডেট হয়েছে!' : 'Store settings updated!');
    } finally {
      setSettingsSaving(false);
    }
  };

  const handleChangePassword = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setPwError('');

    if (newPassword.length < 6) {
      setPwError(
        lang === 'bn'
          ? 'নতুন পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।'
          : 'New password must be at least 6 characters.'
      );
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPwError(
        lang === 'bn' ? 'নতুন পাসওয়ার্ড দুটি মেলেনি।' : 'New passwords do not match.'
      );
      return;
    }

    setPwSaving(true);
    try {
      const res = await fetch('/api/admin/change-password', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      if (res.status === 401) {
        const data = (await res.json()) as { error?: string };
        setPwError(
          data.error ||
            (lang === 'bn' ? 'বর্তমান পাসওয়ার্ড ভুল।' : 'Current password is incorrect.')
        );
        return;
      }
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setPwError(
          data.error ||
            (lang === 'bn' ? 'পাসওয়ার্ড পরিবর্তন করা যায়নি।' : 'Could not update password.')
        );
        return;
      }
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      showToast(
        lang === 'bn' ? 'পাসওয়ার্ড সফলভাবে পরিবর্তিত হয়েছে!' : 'Password changed successfully!'
      );
    } finally {
      setPwSaving(false);
    }
  };

  // Filtered lists
  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((order) => {
      const matchStatus = orderStatusFilter === 'all' || order.status === orderStatusFilter;
      const matchQ =
        !q ||
        order.orderId.toLowerCase().includes(q) ||
        order.customerName.toLowerCase().includes(q) ||
        order.phone.toLowerCase().includes(q);
      return matchStatus && matchQ;
    });
  }, [orders, orderSearch, orderStatusFilter]);

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    return products.filter((p) => {
      const matchSub = productSubCatFilter === 'all' || p.subCat === productSubCatFilter;
      const matchQ =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.categoryLabelBn.toLowerCase().includes(q) ||
        p.categoryLabelEn.toLowerCase().includes(q);
      return matchSub && matchQ;
    });
  }, [products, productSearch, productSubCatFilter]);

  // --- Unauthenticated View (Login / First-Run Setup) ---
  if (!token) {
    return (
      <div className="min-h-screen bg-light-surface flex flex-col">
        <header className="bg-light-surface-container-lowest border-b border-light-outline-variant">
          <div className="max-w-7xl mx-auto px-4 md:px-6 py-3 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={onBackToStore}
              className="inline-flex items-center gap-2 font-label text-label-lg text-light-primary hover:underline cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>{lang === 'bn' ? 'স্টোরে ফিরে যান' : 'Back to Store'}</span>
            </button>
            <div
              className="inline-flex items-center rounded-full bg-light-primary p-0.5"
              role="group"
              aria-label="Language Switcher"
            >
              <button
                type="button"
                onClick={() => onLangChange('bn')}
                className={`px-2.5 py-0.5 rounded-full text-label-sm font-label cursor-pointer ${
                  lang === 'bn'
                    ? 'bg-light-secondary text-light-on-secondary'
                    : 'text-light-on-primary'
                }`}
              >
                বাংলা
              </button>
              <button
                type="button"
                onClick={() => onLangChange('en')}
                className={`px-2.5 py-0.5 rounded-full text-label-sm font-label cursor-pointer ${
                  lang === 'en'
                    ? 'bg-light-secondary text-light-on-secondary'
                    : 'text-light-on-primary'
                }`}
              >
                EN
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 flex items-center justify-center p-4 md:p-8">
          <div className="animate-slide-up w-full max-w-md bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 md:p-8 shadow-sm flex flex-col gap-6">
            <div className="flex flex-col items-center text-center gap-3">
              <BrandLogo compact />
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-primary font-label text-label-sm">
                <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {needsFirstRunSetup
                    ? lang === 'bn'
                      ? 'প্রথমবার এডমিন সেটআপ'
                      : 'First-Run Admin Setup'
                    : lang === 'bn'
                      ? 'এডমিন লগইন'
                      : 'Admin Sign In'}
                </span>
              </div>
              <h1 className="font-headline text-headline-md text-light-on-surface">
                {needsFirstRunSetup
                  ? lang === 'bn'
                    ? 'আপনার এডমিন অ্যাকাউন্ট তৈরি করুন'
                    : 'Claim Admin Access'
                  : lang === 'bn'
                    ? 'Smart Gadget BD এডমিন প্যানেল'
                    : 'Smart Gadget BD Admin Panel'}
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant">
                {needsFirstRunSetup
                  ? lang === 'bn'
                    ? 'নিরাপত্তার জন্য প্রথমবার আপনার ইমেইল ও পছন্দমতো পাসওয়ার্ড দিয়ে এডমিন প্যানেল চালু করুন।'
                    : 'Set your admin email and password to activate the store management panel.'
                  : lang === 'bn'
                    ? 'পণ্য, অর্ডার এবং স্টোর সেটিংস পরিচালনা করতে লগইন করুন।'
                    : 'Sign in to manage products, customer orders, and store settings.'}
              </p>
            </div>

            {setupStatus.loading ? (
              <div className="py-6 text-center font-body text-body-md text-light-on-surface-variant">
                {lang === 'bn' ? 'লোড হচ্ছে...' : 'Checking setup status...'}
              </div>
            ) : (
              <form onSubmit={handleAuthSubmit} className="flex flex-col gap-4" noValidate>
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-on-surface">
                    {lang === 'bn' ? 'এডমিন ইমেইল' : 'Admin Email'}
                  </span>
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="rafisarker27@gmail.com"
                    className="w-full rounded-md border border-light-outline-variant bg-light-surface px-3.5 py-2.5 text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-brand-sky"
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-on-surface">
                    {lang === 'bn' ? 'পাসওয়ার্ড' : 'Password'}
                  </span>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete={needsFirstRunSetup ? 'new-password' : 'current-password'}
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      placeholder="••••••••"
                      className="w-full rounded-md border border-light-outline-variant bg-light-surface pl-3.5 pr-10 py-2.5 text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-brand-sky"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-light-on-surface-variant hover:text-light-primary cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <Eye className="w-4 h-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </label>

                {needsFirstRunSetup && (
                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-md text-light-on-surface">
                      {lang === 'bn' ? 'পাসওয়ার্ড নিশ্চিত করুন' : 'Confirm Password'}
                    </span>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete="new-password"
                      value={confirmPasswordInput}
                      onChange={(e) => setConfirmPasswordInput(e.target.value)}
                      placeholder="••••••••"
                      className="w-full rounded-md border border-light-outline-variant bg-light-surface px-3.5 py-2.5 text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-brand-sky"
                    />
                  </label>
                )}

                {authError && (
                  <p
                    role="alert"
                    className="text-body-md text-light-error bg-light-error-container/60 rounded-md px-3 py-2"
                  >
                    {authError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={authSubmitting}
                  className={`w-full py-3 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg transition-colors ${
                    authSubmitting
                      ? 'opacity-70 cursor-wait'
                      : 'hover:bg-light-primary-container cursor-pointer'
                  }`}
                >
                  {authSubmitting
                    ? lang === 'bn'
                      ? 'যাচাই হচ্ছে...'
                      : 'Please wait...'
                    : needsFirstRunSetup
                      ? lang === 'bn'
                        ? 'এডমিন প্যানেল চালু করুন'
                        : 'Set Up & Sign In'
                      : lang === 'bn'
                        ? 'লগইন করুন'
                        : 'Sign In'}
                </button>
              </form>
            )}
          </div>
        </main>
      </div>
    );
  }

  // --- Authenticated Admin Dashboard ---
  const tabs: Array<{ id: AdminTab; labelBn: string; labelEn: string; icon: typeof LayoutDashboard }> = [
    { id: 'overview', labelBn: 'ওভারভিউ', labelEn: 'Overview', icon: LayoutDashboard },
    { id: 'analytics', labelBn: 'অ্যানালিটিক্স', labelEn: 'Analytics', icon: BarChart3 },
    { id: 'orders', labelBn: 'অর্ডারসমূহ', labelEn: 'Orders', icon: ClipboardList },
    { id: 'products', labelBn: 'পণ্যসমূহ', labelEn: 'Products', icon: Package },
    { id: 'coupons', labelBn: 'কুপন ও রিভিউ', labelEn: 'Coupons & Reviews', icon: Tag },
    { id: 'claims', labelBn: 'ক্লেইম ও অ্যালার্ট', labelEn: 'Claims & Alerts', icon: RotateCcw },
    { id: 'settings', labelBn: 'সেটিংস', labelEn: 'Settings', icon: Settings },
  ];

  const totalRevenue = overview?.totalRevenue ?? 0;
  const totalOrders = overview?.totalOrders ?? orders.length;
  const pendingOrders = overview?.pendingOrders ?? orders.filter((o) => o.status === 'pending').length;
  const pendingClaims =
    (overview?.pendingClaims ?? 0) +
    (overview?.pendingTradeIns ?? 0) +
    (overview?.pendingPreOrders ?? 0);
  const lowStockCount = overview?.lowStockCount ?? products.filter((p) => p.inStock && (p.stockQty ?? 25) <= 5).length;
  const outOfStockCount = overview?.outOfStockCount ?? products.filter((p) => !p.inStock).length;

  return (
    <div className="min-h-screen bg-light-surface flex flex-col">
      {/* Admin Top Bar */}
      <header className="sticky top-0 z-30 bg-light-primary text-light-on-primary border-b border-light-primary-container">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-light-secondary text-light-on-secondary shrink-0">
              <ShieldCheck className="w-5 h-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h1 className="font-headline text-title-md md:text-title-lg leading-tight truncate">
                {lang === 'bn' ? 'Smart Gadget BD — এডমিন' : 'Smart Gadget BD — Admin'}
              </h1>
              <p className="font-mono text-label-sm opacity-80 truncate">{adminEmail}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div
              className="inline-flex items-center rounded-full bg-light-primary-container border border-light-outline p-0.5"
              role="group"
              aria-label="Language Switcher"
            >
              <button
                type="button"
                onClick={() => onLangChange('bn')}
                className={`px-2 py-0.5 rounded-full text-label-sm font-label cursor-pointer ${
                  lang === 'bn'
                    ? 'bg-light-secondary text-light-on-secondary'
                    : 'text-light-on-primary'
                }`}
              >
                বাংলা
              </button>
              <button
                type="button"
                onClick={() => onLangChange('en')}
                className={`px-2 py-0.5 rounded-full text-label-sm font-label cursor-pointer ${
                  lang === 'en'
                    ? 'bg-light-secondary text-light-on-secondary'
                    : 'text-light-on-primary'
                }`}
              >
                EN
              </button>
            </div>
            <button
              type="button"
              onClick={onBackToStore}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-light-primary-container hover:bg-white/15 font-label text-label-md cursor-pointer transition-colors"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">{lang === 'bn' ? 'স্টোর দেখুন' : 'View Store'}</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-light-secondary text-light-on-secondary hover:opacity-90 font-label text-label-md cursor-pointer transition-opacity"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">{lang === 'bn' ? 'লগআউট' : 'Logout'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-4 md:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Navigation Tabs / Sidebar */}
        <aside className="lg:col-span-2 flex lg:flex-col gap-2 overflow-x-auto pb-1 lg:pb-0 lg:sticky lg:top-20">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg font-label text-label-lg whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:border-brand-navy'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{lang === 'bn' ? tab.labelBn : tab.labelEn}</span>
                {tab.id === 'orders' && pendingOrders > 0 && (
                  <span className="ml-auto inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-light-secondary text-light-on-secondary text-label-sm tabular-nums">
                    {formatCount(pendingOrders, lang)}
                  </span>
                )}
                {tab.id === 'claims' && pendingClaims > 0 && (
                  <span className="ml-auto inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-light-secondary text-light-on-secondary text-label-sm tabular-nums">
                    {formatCount(pendingClaims, lang)}
                  </span>
                )}
              </button>
            );
          })}
        </aside>

        {/* Tab Content */}
        <main key={activeTab} className="animate-slide-left lg:col-span-10 flex flex-col gap-6 min-w-0">
          {/* --- OVERVIEW TAB --- */}
          {activeTab === 'overview' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 flex flex-col gap-1">
                  <span className="font-label text-label-md text-light-on-surface-variant">
                    {lang === 'bn' ? 'মোট বিক্রয় (সক্রিয়)' : 'Total Revenue'}
                  </span>
                  <span className="font-headline text-headline-md text-light-primary tabular-nums">
                    {formatCurrency(totalRevenue, lang)}
                  </span>
                </div>
                <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 flex flex-col gap-1">
                  <span className="font-label text-label-md text-light-on-surface-variant">
                    {lang === 'bn' ? 'মোট অর্ডার' : 'Total Orders'}
                  </span>
                  <span className="font-headline text-headline-md text-light-on-surface tabular-nums">
                    {formatCount(totalOrders, lang)}
                  </span>
                </div>
                <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 flex flex-col gap-1">
                  <span className="font-label text-label-md text-light-on-surface-variant">
                    {lang === 'bn' ? 'পেন্ডিং অর্ডার' : 'Pending Orders'}
                  </span>
                  <span className="font-headline text-headline-md text-light-secondary tabular-nums">
                    {formatCount(pendingOrders, lang)}
                  </span>
                </div>
                <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 flex flex-col gap-1">
                  <span className="font-label text-label-md text-light-on-surface-variant">
                    {lang === 'bn' ? 'মোট পণ্য' : 'Total Products'}
                  </span>
                  <span className="font-headline text-headline-md text-light-on-surface tabular-nums">
                    {formatCount(products.length, lang)}
                  </span>
                  <span className="font-body text-label-sm text-light-on-surface-variant tabular-nums">
                    {lang === 'bn'
                      ? `লো-স্টক: ${formatCount(lowStockCount, 'bn')} · শেষ: ${formatCount(outOfStockCount, 'bn')}`
                      : `Low: ${lowStockCount} · Out: ${outOfStockCount}`}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Category Distribution */}
                <section className="lg:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 flex flex-col gap-4">
                  <h2 className="font-title text-title-lg text-light-on-surface">
                    {lang === 'bn' ? 'ক্যাটাগরি অনুযায়ী পণ্য' : 'Catalog by Category'}
                  </h2>
                  <div className="flex flex-col gap-2.5">
                    {CATEGORY_TILES.map((tile) => {
                      const count = products.filter((p) => p.subCat === tile.id).length;
                      const pct = products.length > 0 ? Math.round((count / products.length) * 100) : 0;
                      return (
                        <div key={tile.id} className="flex flex-col gap-1">
                          <div className="flex items-center justify-between text-label-md">
                            <span className="font-body text-light-on-surface">
                              {lang === 'bn' ? tile.nameBn : tile.nameEn}
                            </span>
                            <span className="font-label text-light-primary tabular-nums">
                              {formatCount(count, lang)}
                            </span>
                          </div>
                          <div className="h-2 rounded-full bg-light-surface-container overflow-hidden">
                            <div
                              className="h-full rounded-full bg-light-primary"
                              style={{ width: `${Math.max(4, pct)}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>

                {/* Recent Orders */}
                <section className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 flex flex-col gap-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-title text-title-lg text-light-on-surface">
                      {lang === 'bn' ? 'সাম্প্রতিক অর্ডারসমূহ' : 'Recent Orders'}
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('orders')}
                      className="font-label text-label-md text-light-primary hover:underline cursor-pointer"
                    >
                      {lang === 'bn' ? 'সব দেখুন' : 'View all'}
                    </button>
                  </div>

                  {loadingData ? (
                    <p className="py-8 text-center text-body-md text-light-on-surface-variant">
                      {lang === 'bn' ? 'লোড হচ্ছে...' : 'Loading...'}
                    </p>
                  ) : orders.length === 0 ? (
                    <div className="py-10 text-center flex flex-col items-center gap-2">
                      <ClipboardList className="w-8 h-8 text-light-on-surface-variant/60" aria-hidden="true" />
                      <p className="font-body text-body-md text-light-on-surface-variant">
                        {lang === 'bn'
                          ? 'এখনো কোনো অর্ডার আসেনি। গ্রাহক চেকআউট করলে এখানে দেখাবে।'
                          : 'No orders yet. Customer orders will appear here in real time.'}
                      </p>
                    </div>
                  ) : (
                    <div className="flex flex-col divide-y divide-light-outline-variant">
                      {orders.slice(0, 5).map((ord) => {
                        const meta = ORDER_STATUS_META[ord.status] || ORDER_STATUS_META.pending;
                        return (
                          <div key={ord.orderId} className="py-3 flex items-center justify-between gap-3">
                            <div className="min-w-0">
                              <p className="font-title text-title-md text-light-on-surface truncate">
                                {ord.customerName}
                              </p>
                              <p className="font-mono text-label-sm text-light-on-surface-variant">
                                {ord.orderId} · {ord.phone}
                              </p>
                            </div>
                            <div className="flex items-center gap-3 shrink-0">
                              <span
                                className={`px-2.5 py-0.5 rounded-full border font-label text-label-sm ${meta.className}`}
                              >
                                {lang === 'bn' ? meta.labelBn : meta.labelEn}
                              </span>
                              <span className="font-title text-title-md text-light-primary tabular-nums">
                                {formatCurrency(ord.total, lang)}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>
              </div>
            </>
          )}

          {/* --- ANALYTICS TAB --- */}
          {activeTab === 'analytics' && overview && (
            <AdminAnalyticsTab lang={lang} overview={overview} />
          )}

          {/* --- ORDERS TAB --- */}
          {activeTab === 'orders' && (
            <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 flex flex-col gap-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  {lang === 'bn' ? 'অর্ডার ব্যবস্থাপনা' : 'Order Management'}
                </h2>
                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="flex items-center rounded-md border border-light-outline-variant bg-light-surface px-3 py-1.5 w-full sm:w-64">
                    <Search className="w-4 h-4 text-light-on-surface-variant mr-2 shrink-0" aria-hidden="true" />
                    <input
                      type="search"
                      value={orderSearch}
                      onChange={(e) => setOrderSearch(e.target.value)}
                      placeholder={
                        lang === 'bn' ? 'আইডি, নাম বা ফোন খুঁজুন...' : 'Search ID, name, phone...'
                      }
                      className="w-full bg-transparent text-body-md text-light-on-surface focus:outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleExportOrdersCsv}
                    disabled={filteredOrders.length === 0}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-light-outline-variant bg-light-surface text-light-primary font-label text-label-md hover:border-brand-navy disabled:opacity-50 cursor-pointer"
                  >
                    <Download className="w-4 h-4" aria-hidden="true" />
                    <span>{lang === 'bn' ? 'CSV এক্সপোর্ট' : 'Export CSV'}</span>
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {(['all', 'pending', 'confirmed', 'shipped', 'delivered', 'cancelled'] as const).map(
                  (st) => {
                    const active = orderStatusFilter === st;
                    const label =
                      st === 'all'
                        ? lang === 'bn'
                          ? 'সব'
                          : 'All'
                        : lang === 'bn'
                          ? ORDER_STATUS_META[st].labelBn
                          : ORDER_STATUS_META[st].labelEn;
                    return (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setOrderStatusFilter(st)}
                        className={`px-3 py-1 rounded-full font-label text-label-md cursor-pointer transition-colors ${
                          active
                            ? 'bg-light-primary text-light-on-primary'
                            : 'bg-light-surface-container-low border border-light-outline-variant text-light-on-surface hover:border-brand-navy'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  }
                )}
              </div>

              {filteredOrders.length === 0 ? (
                <div className="py-12 text-center font-body text-body-md text-light-on-surface-variant">
                  {lang === 'bn' ? 'কোনো অর্ডার পাওয়া যায়নি।' : 'No orders match your filter.'}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-light-outline-variant text-label-md text-light-on-surface-variant">
                        <th className="py-2.5 pr-4">{lang === 'bn' ? 'অর্ডার আইডি' : 'Order ID'}</th>
                        <th className="py-2.5 pr-4">{lang === 'bn' ? 'গ্রাহক' : 'Customer'}</th>
                        <th className="py-2.5 pr-4">{lang === 'bn' ? 'মোট' : 'Total'}</th>
                        <th className="py-2.5 pr-4">{lang === 'bn' ? 'পেমেন্ট' : 'Payment'}</th>
                        <th className="py-2.5 pr-4">{lang === 'bn' ? 'স্ট্যাটাস' : 'Status'}</th>
                        <th className="py-2.5 text-right">{lang === 'bn' ? 'অ্যাকশন' : 'Actions'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-light-outline-variant">
                      {filteredOrders.map((ord) => (
                        <tr key={ord.orderId} className="align-middle">
                          <td className="py-3 pr-4 font-mono text-label-md text-light-on-surface whitespace-nowrap">
                            {ord.orderId}
                          </td>
                          <td className="py-3 pr-4">
                            <p className="font-title text-title-md text-light-on-surface">{ord.customerName}</p>
                            <p className="font-mono text-label-sm text-light-on-surface-variant">
                              {ord.phone}
                              {ord.district ? ` · ${ord.district}` : ''}
                            </p>
                          </td>
                          <td className="py-3 pr-4 font-title text-title-md text-light-primary tabular-nums whitespace-nowrap">
                            {formatCurrency(ord.total, lang)}
                          </td>
                          <td className="py-3 pr-4 text-label-md text-light-on-surface whitespace-nowrap">
                            {ord.paymentMethod === 'mfs' ? (
                              <div className="flex flex-col gap-1">
                                <span className="font-label text-label-sm uppercase">
                                  {ord.mfsProvider || 'MFS'} {ord.trxId ? `· ${ord.trxId}` : ''}
                                </span>
                                <div className="flex items-center gap-1">
                                  <span
                                    className={`px-2 py-0.5 rounded-full text-[11px] font-label border ${
                                      ord.paymentStatus === 'verified'
                                        ? 'bg-success/15 text-success border-success/30'
                                        : ord.paymentStatus === 'rejected'
                                          ? 'bg-light-error-container text-light-error border-light-error/30'
                                          : 'bg-brand-orange/15 text-light-secondary border-brand-orange/30'
                                    }`}
                                  >
                                    {ord.paymentStatus === 'verified'
                                      ? lang === 'bn'
                                        ? 'যাচাইকৃত'
                                        : 'Verified'
                                      : ord.paymentStatus === 'rejected'
                                        ? lang === 'bn'
                                          ? 'প্রত্যাখ্যাত'
                                          : 'Rejected'
                                        : lang === 'bn'
                                          ? 'যাচাই পেন্ডিং'
                                          : 'Pending'}
                                  </span>
                                  {ord.paymentStatus !== 'verified' && (
                                    <button
                                      type="button"
                                      title={lang === 'bn' ? 'পেমেন্ট যাচাই করুন' : 'Verify payment'}
                                      onClick={() =>
                                        void handlePaymentStatusChange(ord.orderId, 'verified')
                                      }
                                      className="p-1 rounded bg-success/15 text-success hover:bg-success/25 cursor-pointer"
                                    >
                                      <Check className="w-3 h-3" aria-hidden="true" />
                                    </button>
                                  )}
                                  {ord.paymentStatus !== 'rejected' && (
                                    <button
                                      type="button"
                                      title={lang === 'bn' ? 'প্রত্যাখ্যান করুন' : 'Reject payment'}
                                      onClick={() =>
                                        void handlePaymentStatusChange(ord.orderId, 'rejected')
                                      }
                                      className="p-1 rounded bg-light-error-container text-light-error hover:opacity-80 cursor-pointer"
                                    >
                                      <XCircle className="w-3 h-3" aria-hidden="true" />
                                    </button>
                                  )}
                                </div>
                              </div>
                            ) : (
                              'COD'
                            )}
                          </td>
                          <td className="py-3 pr-4">
                            <select
                              aria-label={`Status for ${ord.orderId}`}
                              value={ord.status}
                              onChange={(e) =>
                                void handleOrderStatusChange(ord.orderId, e.target.value as OrderStatus)
                              }
                              className="rounded-md border border-light-outline-variant bg-light-surface px-2 py-1 text-label-md text-light-on-surface cursor-pointer"
                            >
                              {(['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'] as const).map(
                                (st) => (
                                  <option key={st} value={st}>
                                    {lang === 'bn'
                                      ? ORDER_STATUS_META[st].labelBn
                                      : ORDER_STATUS_META[st].labelEn}
                                  </option>
                                )
                              )}
                            </select>
                          </td>
                          <td className="py-3 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-2">
                              {onOpenInvoice && (
                                <button
                                  type="button"
                                  onClick={() => onOpenInvoice(ord)}
                                  title={lang === 'bn' ? 'ইনভয়েস প্রিন্ট করুন' : 'Print Invoice'}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-light-outline-variant text-label-md text-light-primary hover:border-brand-navy cursor-pointer"
                                >
                                  <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                                  <span className="hidden xl:inline">
                                    {lang === 'bn' ? 'ইনভয়েস' : 'Invoice'}
                                  </span>
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => setSelectedOrderDetail(ord)}
                                className="px-2.5 py-1 rounded-md border border-light-outline-variant text-label-md text-light-on-surface hover:border-brand-navy cursor-pointer"
                              >
                                {lang === 'bn' ? 'বিস্তারিত' : 'Details'}
                              </button>
                              {confirmDeleteOrderId === ord.orderId ? (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => void handleDeleteOrder(ord.orderId)}
                                    className="px-2.5 py-1 rounded-md bg-light-error text-white text-label-md cursor-pointer"
                                  >
                                    {lang === 'bn' ? 'নিশ্চিত' : 'Confirm'}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteOrderId(null)}
                                    className="px-2 py-1 rounded-md border border-light-outline-variant text-label-md cursor-pointer"
                                  >
                                    {lang === 'bn' ? 'না' : 'No'}
                                  </button>
                                </>
                              ) : (
                                <button
                                  type="button"
                                  aria-label={`Delete ${ord.orderId}`}
                                  onClick={() => setConfirmDeleteOrderId(ord.orderId)}
                                  className="p-1.5 rounded-md text-light-on-surface-variant hover:text-light-error cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}

          {/* --- PRODUCTS TAB --- */}
          {activeTab === 'products' && (
            <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 flex flex-col gap-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-headline text-headline-md text-light-on-surface">
                    {lang === 'bn' ? 'পণ্য ব্যবস্থাপনা' : 'Product Management'}
                  </h2>
                  <p className="font-body text-body-md text-light-on-surface-variant tabular-nums">
                    {lang === 'bn'
                      ? `মোট ${formatCount(products.length, 'bn')}টি পণ্য স্টোরে লাইভ আছে`
                      : `${products.length} products live on the storefront`}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleExportProductsCsv}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-md border border-light-outline-variant bg-light-surface text-light-primary font-label text-label-md hover:border-brand-navy transition-colors cursor-pointer"
                  >
                    <Download className="w-4 h-4" aria-hidden="true" />
                    <span>{lang === 'bn' ? 'CSV এক্সপোর্ট' : 'Export CSV'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={openAddProductModal}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors cursor-pointer"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    <span>{lang === 'bn' ? 'নতুন পণ্য যোগ' : 'Add Product'}</span>
                  </button>
                </div>
              </div>

              {selectedProductIds.length > 0 && (
                <div className="rounded-lg border border-brand-sky/40 bg-light-surface-container-low p-3 flex flex-wrap items-center gap-2.5">
                  <span className="font-label text-label-md text-light-primary tabular-nums">
                    {lang === 'bn'
                      ? `${formatCount(selectedProductIds.length, 'bn')}টি নির্বাচিত`
                      : `${selectedProductIds.length} selected`}
                  </span>
                  <button
                    type="button"
                    disabled={bulkBusy}
                    onClick={() => void handleBulkUpdate('set_in_stock')}
                    className="px-2.5 py-1.5 rounded-md bg-success/15 text-success font-label text-label-sm border border-success/30 cursor-pointer disabled:opacity-50"
                  >
                    {lang === 'bn' ? 'স্টকে আছে' : 'In Stock'}
                  </button>
                  <button
                    type="button"
                    disabled={bulkBusy}
                    onClick={() => void handleBulkUpdate('set_out_of_stock')}
                    className="px-2.5 py-1.5 rounded-md bg-light-error-container text-light-error font-label text-label-sm border border-light-error/30 cursor-pointer disabled:opacity-50"
                  >
                    {lang === 'bn' ? 'স্টক শেষ' : 'Out of Stock'}
                  </button>
                  <div className="inline-flex items-center gap-1">
                    <input
                      type="number"
                      min={0}
                      max={9999}
                      value={bulkStockInput}
                      onChange={(e) => setBulkStockInput(e.target.value)}
                      className="w-16 rounded border border-light-outline-variant bg-light-surface px-2 py-1 text-label-sm tabular-nums"
                      aria-label="Bulk stock quantity"
                    />
                    <button
                      type="button"
                      disabled={bulkBusy}
                      onClick={() => void handleBulkUpdate('set_stock', Number(bulkStockInput))}
                      className="px-2.5 py-1.5 rounded-md bg-light-primary text-light-on-primary font-label text-label-sm cursor-pointer disabled:opacity-50"
                    >
                      {lang === 'bn' ? 'স্টক সেট' : 'Set Stock'}
                    </button>
                  </div>
                  <div className="inline-flex items-center gap-1">
                    <input
                      type="number"
                      min={-80}
                      max={200}
                      value={bulkPercentInput}
                      onChange={(e) => setBulkPercentInput(e.target.value)}
                      className="w-16 rounded border border-light-outline-variant bg-light-surface px-2 py-1 text-label-sm tabular-nums"
                      aria-label="Bulk price percent"
                    />
                    <button
                      type="button"
                      disabled={bulkBusy}
                      onClick={() =>
                        void handleBulkUpdate('adjust_price_percent', Number(bulkPercentInput))
                      }
                      className="px-2.5 py-1.5 rounded-md bg-light-secondary text-light-on-secondary font-label text-label-sm cursor-pointer disabled:opacity-50"
                    >
                      {lang === 'bn' ? '% দাম পরিবর্তন' : '% Price'}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedProductIds([])}
                    className="ml-auto font-label text-label-sm text-light-on-surface-variant hover:text-light-primary cursor-pointer"
                  >
                    {lang === 'bn' ? 'বাতিল' : 'Clear'}
                  </button>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center rounded-md border border-light-outline-variant bg-light-surface px-3 py-1.5 flex-1 min-w-[200px]">
                  <Search className="w-4 h-4 text-light-on-surface-variant mr-2 shrink-0" aria-hidden="true" />
                  <input
                    type="search"
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    placeholder={
                      lang === 'bn' ? 'নাম বা SKU দিয়ে খুঁজুন...' : 'Search by name or SKU...'
                    }
                    className="w-full bg-transparent text-body-md text-light-on-surface focus:outline-none"
                  />
                </div>
                <select
                  aria-label="Filter by category"
                  value={productSubCatFilter}
                  onChange={(e) => setProductSubCatFilter(e.target.value as 'all' | SubCategory)}
                  className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md text-light-on-surface cursor-pointer"
                >
                  <option value="all">{lang === 'bn' ? 'সব ক্যাটাগরি' : 'All Categories'}</option>
                  {CATEGORY_TILES.map((tile) => (
                    <option key={tile.id} value={tile.id}>
                      {lang === 'bn' ? tile.nameBn : tile.nameEn}
                    </option>
                  ))}
                </select>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-light-outline-variant text-label-md text-light-on-surface-variant">
                      <th className="py-2.5 pr-3 w-8">
                        <input
                          type="checkbox"
                          aria-label="Select all visible products"
                          checked={
                            filteredProducts.length > 0 &&
                            filteredProducts.every((p) => selectedProductIds.includes(p.id))
                          }
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedProductIds(filteredProducts.map((p) => p.id));
                            } else {
                              setSelectedProductIds([]);
                            }
                          }}
                          className="w-4 h-4 accent-brand-navy cursor-pointer"
                        />
                      </th>
                      <th className="py-2.5 pr-4">{lang === 'bn' ? 'পণ্য' : 'Product'}</th>
                      <th className="py-2.5 pr-4">{lang === 'bn' ? 'ক্যাটাগরি' : 'Category'}</th>
                      <th className="py-2.5 pr-4">{lang === 'bn' ? 'মূল্য' : 'Price'}</th>
                      <th className="py-2.5 pr-4">{lang === 'bn' ? 'স্টক' : 'Stock'}</th>
                      <th className="py-2.5 pr-4">{lang === 'bn' ? 'হোমে' : 'Home'}</th>
                      <th className="py-2.5 text-right">{lang === 'bn' ? 'অ্যাকশন' : 'Actions'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-outline-variant">
                    {filteredProducts.map((p) => (
                      <tr key={p.id} className="align-middle">
                        <td className="py-3 pr-3">
                          <input
                            type="checkbox"
                            aria-label={`Select ${p.name}`}
                            checked={selectedProductIds.includes(p.id)}
                            onChange={(e) => {
                              setSelectedProductIds((prev) =>
                                e.target.checked
                                  ? [...prev, p.id]
                                  : prev.filter((id) => id !== p.id)
                              );
                            }}
                            className="w-4 h-4 accent-brand-navy cursor-pointer"
                          />
                        </td>
                        <td className="py-3 pr-4">
                          <div className="flex items-center gap-3 min-w-[200px]">
                            <SafeImage
                              src={p.img}
                              alt={p.name}
                              className="w-11 h-11 rounded-md object-cover bg-light-surface-container-low shrink-0"
                            />
                            <div className="min-w-0">
                              <p className="font-title text-title-md text-light-on-surface truncate">
                                {p.name}
                              </p>
                              <p className="font-mono text-label-sm text-light-on-surface-variant">
                                {p.sku}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 pr-4 text-body-md text-light-on-surface-variant whitespace-nowrap">
                          {lang === 'bn' ? p.categoryLabelBn : p.categoryLabelEn}
                        </td>
                        <td className="py-3 pr-4 font-title text-title-md text-light-primary tabular-nums whitespace-nowrap">
                          {formatCurrency(p.price, lang)}
                        </td>
                        <td className="py-3 pr-4 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => void handleToggleProductField(p, 'inStock')}
                            className={`px-2.5 py-1 rounded-full font-label text-label-sm border cursor-pointer transition-colors tabular-nums ${
                              !p.inStock
                                ? 'bg-light-error-container text-light-error border-light-error/30'
                                : (p.stockQty ?? 25) <= 5
                                  ? 'bg-brand-orange/15 text-light-secondary border-brand-orange/30'
                                  : 'bg-success/15 text-success border-success/30'
                            }`}
                          >
                            {!p.inStock
                              ? lang === 'bn'
                                ? 'স্টক শেষ'
                                : 'Out'
                              : lang === 'bn'
                                ? `স্টক: ${formatCount(p.stockQty ?? 25, 'bn')}`
                                : `Qty: ${p.stockQty ?? 25}`}
                          </button>
                        </td>
                        <td className="py-3 pr-4">
                          <button
                            type="button"
                            aria-label="Toggle featured on homepage"
                            onClick={() => void handleToggleProductField(p, 'featuredOnHome')}
                            className={`p-1.5 rounded-md cursor-pointer transition-colors ${
                              p.featuredOnHome
                                ? 'text-light-secondary bg-light-secondary/10'
                                : 'text-light-on-surface-variant hover:text-light-primary'
                            }`}
                          >
                            <Star
                              className="w-4 h-4"
                              fill={p.featuredOnHome ? 'currentColor' : 'none'}
                              aria-hidden="true"
                            />
                          </button>
                        </td>
                        <td className="py-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              aria-label={`Edit ${p.name}`}
                              onClick={() => openEditProductModal(p)}
                              className="p-1.5 rounded-md text-light-primary hover:bg-light-surface-container-low cursor-pointer"
                            >
                              <Pencil className="w-4 h-4" aria-hidden="true" />
                            </button>
                            {confirmDeleteProductId === p.id ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => void handleDeleteProduct(p.id)}
                                  className="px-2 py-1 rounded-md bg-light-error text-white text-label-sm cursor-pointer"
                                >
                                  {lang === 'bn' ? 'মুছুন' : 'Delete'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteProductId(null)}
                                  className="px-2 py-1 rounded-md border border-light-outline-variant text-label-sm cursor-pointer"
                                >
                                  {lang === 'bn' ? 'না' : 'No'}
                                </button>
                              </>
                            ) : (
                              <button
                                type="button"
                                aria-label={`Delete ${p.name}`}
                                onClick={() => setConfirmDeleteProductId(p.id)}
                                className="p-1.5 rounded-md text-light-on-surface-variant hover:text-light-error cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" aria-hidden="true" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* --- COUPONS & REVIEWS TAB --- */}
          {activeTab === 'coupons' && token && (
            <AdminCouponsTab
              lang={lang}
              token={token}
              onStoreUpdated={onStoreUpdated}
              showToast={showToast}
            />
          )}

          {/* --- CLAIMS, RESTOCK & NEWSLETTER TAB --- */}
          {activeTab === 'claims' && token && (
            <AdminClaimsTab
              lang={lang}
              token={token}
              showToast={showToast}
              onUpdated={async () => {
                if (token) await loadAdminData(token);
              }}
            />
          )}

          {/* --- SETTINGS TAB --- */}
          {activeTab === 'settings' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <section className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 flex flex-col gap-5">
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  {lang === 'bn' ? 'স্টোর সেটিংস' : 'Store Settings'}
                </h2>
                <form onSubmit={handleSaveSettings} className="flex flex-col gap-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <label className="flex flex-col gap-1.5 sm:col-span-1">
                      <span className="font-label text-label-md text-light-on-surface">
                        {lang === 'bn' ? 'হটলাইন নম্বর' : 'Hotline Number'}
                      </span>
                      <input
                        type="text"
                        required
                        value={settingsForm.hotline}
                        onChange={(e) =>
                          setSettingsForm((prev) => ({ ...prev, hotline: e.target.value }))
                        }
                        className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md text-light-on-surface"
                      />
                    </label>
                    <label className="flex flex-col gap-1.5">
                      <span className="font-label text-label-md text-light-on-surface">
                        {lang === 'bn' ? 'ঢাকার ভেতরে (৳)' : 'Inside Dhaka (৳)'}
                      </span>
                      <input
                        type="number"
                        min={0}
                        required
                        value={settingsForm.deliveryInsideDhaka}
                        onChange={(e) =>
                          setSettingsForm((prev) => ({
                            ...prev,
                            deliveryInsideDhaka: Number(e.target.value),
                          }))
                        }
                        className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md text-light-on-surface tabular-nums"
                      />
                    </label>
                    <label className="flex flex-col gap-1.5">
                      <span className="font-label text-label-md text-light-on-surface">
                        {lang === 'bn' ? 'ঢাকার বাইরে (৳)' : 'Outside Dhaka (৳)'}
                      </span>
                      <input
                        type="number"
                        min={0}
                        required
                        value={settingsForm.deliveryOutsideDhaka}
                        onChange={(e) =>
                          setSettingsForm((prev) => ({
                            ...prev,
                            deliveryOutsideDhaka: Number(e.target.value),
                          }))
                        }
                        className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md text-light-on-surface tabular-nums"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className="flex flex-col gap-1.5">
                      <span className="font-label text-label-md text-light-on-surface">
                        {lang === 'bn' ? 'হোয়াটসঅ্যাপ নম্বর (কোডসহ)' : 'WhatsApp Number'}
                      </span>
                      <input
                        type="text"
                        value={settingsForm.whatsapp || ''}
                        placeholder="8801700000000"
                        onChange={(e) =>
                          setSettingsForm((prev) => ({ ...prev, whatsapp: e.target.value }))
                        }
                        className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 font-mono text-body-md text-light-on-surface"
                      />
                    </label>
                    <label className="flex flex-col gap-1.5">
                      <span className="font-label text-label-md text-light-on-surface">
                        {lang === 'bn' ? 'মেসেঞ্জার পেজ ইউজারনেম' : 'Messenger Username'}
                      </span>
                      <input
                        type="text"
                        value={settingsForm.messenger || ''}
                        placeholder="smartgadgetbd"
                        onChange={(e) =>
                          setSettingsForm((prev) => ({ ...prev, messenger: e.target.value }))
                        }
                        className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 font-mono text-body-md text-light-on-surface"
                      />
                    </label>
                  </div>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-md text-light-on-surface">
                      {lang === 'bn' ? 'উপরের ঘোষণা (বাংলা)' : 'Top Announcement (Bangla)'}
                    </span>
                    <input
                      type="text"
                      value={settingsForm.announcementBn}
                      onChange={(e) =>
                        setSettingsForm((prev) => ({ ...prev, announcementBn: e.target.value }))
                      }
                      className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md text-light-on-surface"
                    />
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-md text-light-on-surface">
                      {lang === 'bn' ? 'উপরের ঘোষণা (ইংরেজি)' : 'Top Announcement (English)'}
                    </span>
                    <input
                      type="text"
                      value={settingsForm.announcementEn}
                      onChange={(e) =>
                        setSettingsForm((prev) => ({ ...prev, announcementEn: e.target.value }))
                      }
                      className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md text-light-on-surface"
                    />
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-md text-light-on-surface">
                      {lang === 'bn' ? 'দোকানের ঠিকানা (বাংলা)' : 'Store Address (Bangla)'}
                    </span>
                    <input
                      type="text"
                      value={settingsForm.addressBn}
                      onChange={(e) =>
                        setSettingsForm((prev) => ({ ...prev, addressBn: e.target.value }))
                      }
                      className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md text-light-on-surface"
                    />
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-md text-light-on-surface">
                      {lang === 'bn' ? 'দোকানের ঠিকানা (ইংরেজি)' : 'Store Address (English)'}
                    </span>
                    <input
                      type="text"
                      value={settingsForm.addressEn}
                      onChange={(e) =>
                        setSettingsForm((prev) => ({ ...prev, addressEn: e.target.value }))
                      }
                      className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md text-light-on-surface"
                    />
                  </label>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-light-outline-variant">
                    <label className="flex flex-col gap-1.5">
                      <span className="font-label text-label-md text-light-on-surface">
                        {lang === 'bn' ? 'ফ্রি ডেলিভারি সীমা (৳)' : 'Free Delivery Threshold (৳)'}
                      </span>
                      <input
                        type="number"
                        min={0}
                        max={100000}
                        value={settingsForm.freeDeliveryThreshold ?? 3000}
                        onChange={(e) =>
                          setSettingsForm((prev) => ({
                            ...prev,
                            freeDeliveryThreshold: Number(e.target.value),
                          }))
                        }
                        className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md text-light-on-surface tabular-nums"
                      />
                    </label>
                    <label className="flex flex-col gap-1.5">
                      <span className="font-label text-label-md text-light-on-surface">
                        {lang === 'bn' ? 'গিফট র‍্যাপ ফি (৳)' : 'Gift Wrap Fee (৳)'}
                      </span>
                      <input
                        type="number"
                        min={0}
                        max={2000}
                        value={settingsForm.giftWrapFee ?? 50}
                        onChange={(e) =>
                          setSettingsForm((prev) => ({
                            ...prev,
                            giftWrapFee: Number(e.target.value),
                          }))
                        }
                        className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md text-light-on-surface tabular-nums"
                      />
                    </label>
                  </div>

                  {/* Festival / Campaign Theme Controller */}
                  <div className="flex flex-col gap-3 pt-3 border-t border-light-outline-variant">
                    <h3 className="font-title text-title-md text-light-on-surface">
                      {lang === 'bn'
                        ? 'ফেস্টিভাল ও ক্যাম্পেইন ব্যানার কন্ট্রোলার'
                        : 'Festival & Campaign Banner Controller'}
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <label className="flex flex-col gap-1.5">
                        <span className="font-label text-label-md text-light-on-surface">
                          {lang === 'bn' ? 'সক্রিয় ক্যাম্পেইন' : 'Active Campaign'}
                        </span>
                        <select
                          value={settingsForm.activeCampaign || 'none'}
                          onChange={(e) =>
                            setSettingsForm((prev) => ({
                              ...prev,
                              activeCampaign: e.target.value as StoreSettings['activeCampaign'],
                            }))
                          }
                          className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md text-light-on-surface cursor-pointer"
                        >
                          <option value="none">{lang === 'bn' ? 'বন্ধ (None)' : 'None (Hidden)'}</option>
                          <option value="eid">{lang === 'bn' ? 'ঈদ মেগা সেল (Eid)' : 'Eid Mega Sale'}</option>
                          <option value="boishakh">
                            {lang === 'bn' ? 'পহেলা বৈশাখ (Boishakh)' : 'Pohela Boishakh'}
                          </option>
                          <option value="mega11">
                            {lang === 'bn' ? '১১.১১ মেগা ফেস্ট (11.11)' : '11.11 Mega Fest'}
                          </option>
                        </select>
                      </label>
                      <label className="flex flex-col gap-1.5">
                        <span className="font-label text-label-md text-light-on-surface">
                          {lang === 'bn' ? 'ক্যাম্পেইন কুপন কোড' : 'Campaign Coupon Code'}
                        </span>
                        <input
                          type="text"
                          value={settingsForm.campaignCouponCode || ''}
                          placeholder="EID10"
                          onChange={(e) =>
                            setSettingsForm((prev) => ({
                              ...prev,
                              campaignCouponCode: e.target.value.toUpperCase(),
                            }))
                          }
                          className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 font-mono text-body-md text-light-on-surface"
                        />
                      </label>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <label className="flex flex-col gap-1.5">
                        <span className="font-label text-label-md text-light-on-surface">
                          {lang === 'bn' ? 'ব্যানার শিরোনাম (বাংলা)' : 'Banner Title (BN)'}
                        </span>
                        <input
                          type="text"
                          value={settingsForm.campaignTitleBn || ''}
                          onChange={(e) =>
                            setSettingsForm((prev) => ({
                              ...prev,
                              campaignTitleBn: e.target.value,
                            }))
                          }
                          className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md text-light-on-surface"
                        />
                      </label>
                      <label className="flex flex-col gap-1.5">
                        <span className="font-label text-label-md text-light-on-surface">
                          {lang === 'bn' ? 'ব্যানার শিরোনাম (ইংরেজি)' : 'Banner Title (EN)'}
                        </span>
                        <input
                          type="text"
                          value={settingsForm.campaignTitleEn || ''}
                          onChange={(e) =>
                            setSettingsForm((prev) => ({
                              ...prev,
                              campaignTitleEn: e.target.value,
                            }))
                          }
                          className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md text-light-on-surface"
                        />
                      </label>
                    </div>
                    <label className="flex flex-col gap-1.5">
                      <span className="font-label text-label-md text-light-on-surface">
                        {lang === 'bn' ? 'শেষ হওয়ার তারিখ ও সময় (ঐচ্ছিক)' : 'Ends At (Optional)'}
                      </span>
                      <input
                        type="datetime-local"
                        value={
                          settingsForm.campaignEndsAt
                            ? settingsForm.campaignEndsAt.slice(0, 16)
                            : ''
                        }
                        onChange={(e) =>
                          setSettingsForm((prev) => ({
                            ...prev,
                            campaignEndsAt: e.target.value
                              ? new Date(e.target.value).toISOString()
                              : '',
                          }))
                        }
                        className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md text-light-on-surface"
                      />
                    </label>
                  </div>

                  {settingsError && (
                    <p role="alert" className="text-body-md text-light-error">
                      {settingsError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={settingsSaving}
                    className="self-start inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    <span>
                      {settingsSaving
                        ? lang === 'bn'
                          ? 'সংরক্ষণ হচ্ছে...'
                          : 'Saving...'
                        : lang === 'bn'
                          ? 'সেটিংস সংরক্ষণ করুন'
                          : 'Save Settings'}
                    </span>
                  </button>
                </form>
              </section>

              <section className="lg:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 flex flex-col gap-4 self-start">
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  {lang === 'bn' ? 'পাসওয়ার্ড পরিবর্তন' : 'Change Password'}
                </h2>
                {envManaged ? (
                  <p className="font-body text-body-md text-light-on-surface-variant bg-light-surface-container-low border border-light-outline-variant rounded-md p-3">
                    {lang === 'bn'
                      ? 'এডমিন পাসওয়ার্ডটি সার্ভারের Secrets (ADMIN_PASSWORD) থেকে পরিচালিত হচ্ছে।'
                      : 'Admin password is managed by environment secrets (ADMIN_PASSWORD).'}
                  </p>
                ) : (
                  <form onSubmit={handleChangePassword} className="flex flex-col gap-3.5">
                    <label className="flex flex-col gap-1.5">
                      <span className="font-label text-label-md text-light-on-surface">
                        {lang === 'bn' ? 'বর্তমান পাসওয়ার্ড' : 'Current Password'}
                      </span>
                      <input
                        type="password"
                        required
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md text-light-on-surface"
                      />
                    </label>
                    <label className="flex flex-col gap-1.5">
                      <span className="font-label text-label-md text-light-on-surface">
                        {lang === 'bn' ? 'নতুন পাসওয়ার্ড' : 'New Password'}
                      </span>
                      <input
                        type="password"
                        required
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md text-light-on-surface"
                      />
                    </label>
                    <label className="flex flex-col gap-1.5">
                      <span className="font-label text-label-md text-light-on-surface">
                        {lang === 'bn' ? 'নতুন পাসওয়ার্ড নিশ্চিত করুন' : 'Confirm New Password'}
                      </span>
                      <input
                        type="password"
                        required
                        value={confirmNewPassword}
                        onChange={(e) => setConfirmNewPassword(e.target.value)}
                        className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md text-light-on-surface"
                      />
                    </label>
                    {pwError && (
                      <p role="alert" className="text-body-md text-light-error">
                        {pwError}
                      </p>
                    )}
                    <button
                      type="submit"
                      disabled={pwSaving}
                      className="self-start px-5 py-2.5 rounded-md bg-light-secondary text-light-on-secondary font-label text-label-lg hover:opacity-90 cursor-pointer"
                    >
                      {pwSaving
                        ? lang === 'bn'
                          ? 'আপডেট হচ্ছে...'
                          : 'Updating...'
                        : lang === 'bn'
                          ? 'পাসওয়ার্ড আপডেট করুন'
                          : 'Update Password'}
                    </button>
                  </form>
                )}
              </section>
            </div>
          )}
        </main>
      </div>

      {/* Order Detail Modal */}
      {selectedOrderDetail && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="animate-drawer-in w-full max-w-lg bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 flex flex-col gap-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="font-headline text-headline-md text-light-on-surface">
                {selectedOrderDetail.orderId}
              </h3>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setSelectedOrderDetail(null)}
                className="p-1.5 rounded-md hover:bg-light-surface-container-low cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            <div className="bg-light-surface-container-low rounded-lg p-4 flex flex-col gap-1 text-body-md">
              <p>
                <strong>{lang === 'bn' ? 'নাম:' : 'Name:'}</strong> {selectedOrderDetail.customerName}
              </p>
              <p>
                <strong>{lang === 'bn' ? 'ফোন:' : 'Phone:'}</strong> {selectedOrderDetail.phone}
              </p>
              <p>
                <strong>{lang === 'bn' ? 'ঠিকানা:' : 'Address:'}</strong>{' '}
                {selectedOrderDetail.district ? `${selectedOrderDetail.district} — ` : ''}
                {selectedOrderDetail.address}
              </p>
              <p>
                <strong>{lang === 'bn' ? 'পেমেন্ট:' : 'Payment:'}</strong>{' '}
                {selectedOrderDetail.paymentMethod === 'mfs'
                  ? `${(selectedOrderDetail.mfsProvider || 'MFS').toUpperCase()}${selectedOrderDetail.trxId ? ` · TrxID: ${selectedOrderDetail.trxId}` : ''}${selectedOrderDetail.mfsSenderNumber ? ` (${selectedOrderDetail.mfsSenderNumber})` : ''}`
                  : 'Cash on Delivery'}
              </p>
              {selectedOrderDetail.paymentMethod === 'mfs' && (
                <div className="pt-2 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      void handlePaymentStatusChange(selectedOrderDetail.orderId, 'verified')
                    }
                    className="px-2.5 py-1 rounded bg-success text-white font-label text-label-sm cursor-pointer"
                  >
                    {lang === 'bn' ? 'পেমেন্ট যাচাই করুন' : 'Verify Payment'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void handlePaymentStatusChange(selectedOrderDetail.orderId, 'rejected')
                    }
                    className="px-2.5 py-1 rounded bg-light-error text-white font-label text-label-sm cursor-pointer"
                  >
                    {lang === 'bn' ? 'প্রত্যাখ্যান' : 'Reject'}
                  </button>
                </div>
              )}
            </div>
            <div className="flex flex-col divide-y divide-light-outline-variant">
              {(selectedOrderDetail.items || []).map((item) => (
                <div key={item.id} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <SafeImage
                      src={item.img}
                      alt={item.name}
                      className="w-10 h-10 rounded-md object-cover bg-light-surface-container-low shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="font-title text-title-md truncate">{item.name}</p>
                      <p className="text-label-sm text-light-on-surface-variant">
                        {item.qty} × {formatCurrency(item.price, lang)}
                      </p>
                    </div>
                  </div>
                  <span className="font-title text-title-md tabular-nums">
                    {formatCurrency(item.price * item.qty, lang)}
                  </span>
                </div>
              ))}
            </div>
            <div className="border-t border-light-outline-variant pt-3 flex flex-col gap-1 tabular-nums">
              <div className="flex justify-between text-body-md">
                <span>{lang === 'bn' ? 'সাবটোটাল' : 'Subtotal'}</span>
                <span>{formatCurrency(selectedOrderDetail.subtotal, lang)}</span>
              </div>
              <div className="flex justify-between text-body-md">
                <span>{lang === 'bn' ? 'ডেলিভারি' : 'Delivery'}</span>
                <span>{formatCurrency(selectedOrderDetail.deliveryFee, lang)}</span>
              </div>
              <div className="flex justify-between font-title text-title-lg text-light-primary pt-1">
                <span>{lang === 'bn' ? 'সর্বমোট' : 'Total'}</span>
                <span>{formatCurrency(selectedOrderDetail.total, lang)}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Product Modal */}
      {productModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="animate-drawer-in w-full max-w-2xl bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 flex flex-col gap-4 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="font-headline text-headline-md text-light-on-surface">
                {editingProductId !== null
                  ? lang === 'bn'
                    ? 'পণ্য সম্পাদনা'
                    : 'Edit Product'
                  : lang === 'bn'
                    ? 'নতুন পণ্য যোগ করুন'
                    : 'Add New Product'}
              </h3>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setProductModalOpen(false)}
                className="p-1.5 rounded-md hover:bg-light-surface-container-low cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="flex flex-col gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md">
                    {lang === 'bn' ? 'পণ্যের নাম *' : 'Product Name *'}
                  </span>
                  <input
                    type="text"
                    required
                    value={productForm.name}
                    onChange={(e) => setProductForm((f) => ({ ...f, name: e.target.value }))}
                    className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md">
                    {lang === 'bn' ? 'ক্যাটাগরি' : 'Category'}
                  </span>
                  <select
                    value={productForm.subCat}
                    onChange={(e) =>
                      setProductForm((f) => ({ ...f, subCat: e.target.value as SubCategory }))
                    }
                    className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md"
                  >
                    {CATEGORY_TILES.map((tile) => (
                      <option key={tile.id} value={tile.id}>
                        {lang === 'bn' ? tile.nameBn : tile.nameEn}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md">
                    {lang === 'bn' ? 'মূল্য (৳) *' : 'Price (৳) *'}
                  </span>
                  <input
                    type="number"
                    min={1}
                    required
                    value={productForm.price}
                    onChange={(e) => setProductForm((f) => ({ ...f, price: e.target.value }))}
                    className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md tabular-nums"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md">
                    {lang === 'bn' ? 'পূর্বের মূল্য (ঐচ্ছিক)' : 'Original Price (Optional)'}
                  </span>
                  <input
                    type="number"
                    min={0}
                    value={productForm.originalPrice}
                    onChange={(e) =>
                      setProductForm((f) => ({ ...f, originalPrice: e.target.value }))
                    }
                    className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md tabular-nums"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md">SKU</span>
                  <input
                    type="text"
                    value={productForm.sku}
                    onChange={(e) => setProductForm((f) => ({ ...f, sku: e.target.value }))}
                    placeholder="SGBD-X101"
                    className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md font-mono"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md">
                    {lang === 'bn' ? 'ব্যাজ (যেমন: -15%)' : 'Badge (e.g. -15%)'}
                  </span>
                  <input
                    type="text"
                    value={productForm.badgeBn}
                    onChange={(e) =>
                      setProductForm((f) => ({
                        ...f,
                        badgeBn: e.target.value,
                        badgeEn: e.target.value,
                      }))
                    }
                    className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md">
                    {lang === 'bn' ? 'স্টক পরিমাণ (টি)' : 'Stock Quantity'}
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={9999}
                    value={productForm.stockQty}
                    onChange={(e) =>
                      setProductForm((f) => ({
                        ...f,
                        stockQty: e.target.value,
                        inStock: Number(e.target.value) > 0,
                      }))
                    }
                    className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md tabular-nums"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">
                  {lang === 'bn' ? 'ছবির প্রিসেট অথবা URL' : 'Image Preset or Safe URL'}
                </span>
                <select
                  value={
                    PRODUCT_IMAGE_PRESETS.some((p) => p.url === productForm.img)
                      ? productForm.img
                      : '__custom__'
                  }
                  onChange={(e) => {
                    if (e.target.value !== '__custom__') {
                      setProductForm((f) => ({ ...f, img: e.target.value }));
                    }
                  }}
                  className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md mb-1"
                >
                  {PRODUCT_IMAGE_PRESETS.map((preset) => (
                    <option key={preset.url} value={preset.url}>
                      {lang === 'bn' ? preset.labelBn : preset.labelEn}
                    </option>
                  ))}
                  <option value="__custom__">
                    {lang === 'bn' ? 'কাস্টম লিংক (URL)' : 'Custom URL'}
                  </option>
                </select>
                <input
                  type="text"
                  value={productForm.img}
                  onChange={(e) => setProductForm((f) => ({ ...f, img: e.target.value }))}
                  className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md font-mono"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md">
                    {lang === 'bn' ? 'সংক্ষিপ্ত বিবরণ (বাংলা)' : 'Short Description (BN)'}
                  </span>
                  <input
                    type="text"
                    value={productForm.shortDescBn}
                    onChange={(e) =>
                      setProductForm((f) => ({ ...f, shortDescBn: e.target.value }))
                    }
                    className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md">
                    {lang === 'bn' ? 'সংক্ষিপ্ত বিবরণ (ইংরেজি)' : 'Short Description (EN)'}
                  </span>
                  <input
                    type="text"
                    value={productForm.shortDescEn}
                    onChange={(e) =>
                      setProductForm((f) => ({ ...f, shortDescEn: e.target.value }))
                    }
                    className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">
                  {lang === 'bn' ? 'বিস্তারিত বিবরণ (বাংলা)' : 'Full Description (BN)'}
                </span>
                <textarea
                  rows={2}
                  value={productForm.fullDescBn}
                  onChange={(e) =>
                    setProductForm((f) => ({ ...f, fullDescBn: e.target.value }))
                  }
                  className="rounded-md border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md"
                />
              </label>

              <div className="flex flex-wrap items-center gap-6">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={productForm.inStock}
                    onChange={(e) =>
                      setProductForm((f) => ({ ...f, inStock: e.target.checked }))
                    }
                    className="w-4 h-4 accent-brand-navy"
                  />
                  <span className="font-label text-label-md">
                    {lang === 'bn' ? 'স্টকে আছে' : 'In Stock'}
                  </span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={productForm.featuredOnHome}
                    onChange={(e) =>
                      setProductForm((f) => ({ ...f, featuredOnHome: e.target.checked }))
                    }
                    className="w-4 h-4 accent-brand-navy"
                  />
                  <span className="font-label text-label-md">
                    {lang === 'bn' ? 'হোমপেজে দেখাও' : 'Feature on Homepage'}
                  </span>
                </label>
              </div>

              {productFormError && (
                <p role="alert" className="text-body-md text-light-error">
                  {productFormError}
                </p>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setProductModalOpen(false)}
                  className="px-4 py-2 rounded-md border border-light-outline-variant font-label text-label-md cursor-pointer"
                >
                  {lang === 'bn' ? 'বাতিল' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={productSaving}
                  className="px-5 py-2 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container cursor-pointer"
                >
                  {productSaving
                    ? lang === 'bn'
                      ? 'সংরক্ষণ হচ্ছে...'
                      : 'Saving...'
                    : lang === 'bn'
                      ? 'সংরক্ষণ করুন'
                      : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
