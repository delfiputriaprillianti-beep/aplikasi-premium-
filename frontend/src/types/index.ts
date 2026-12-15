export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  error_code?: string;
  errors?: Record<string, string[]>;
}

export interface StoreInfo {
  name: string;
  whatsapp_number: string;
  email: string;
  operating_hours: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  sort_order?: number;
  is_active?: boolean;
  products_count?: number;
}

export interface PublicVariant {
  id: number;
  name: string;
  duration_label: string;
  account_type: 'private' | 'sharing' | 'invite' | 'voucher';
  price: number;
  is_available: boolean;
}

export interface AdminVariant extends PublicVariant {
  product_id: number;
  cost_price: number;
  margin: number;
  is_active: boolean;
  sort_order: number;
}

export interface PublicProduct {
  id: number;
  name: string;
  slug: string;
  short_description: string;
  description?: string;
  badge_code: string;
  brand_color: string;
  image_url: string | null;
  is_featured: boolean;
  category: { id: number; name: string; slug: string } | null;
  starting_price: number;
  variants_count: number;
  is_available: boolean;
  account_types: string[];
  variants?: PublicVariant[];
  payment_methods?: PaymentMethod[];
}

export interface AdminProduct {
  id: number;
  category_id: number;
  category: { id: number; name: string; slug: string } | null;
  name: string;
  slug: string;
  short_description: string;
  description: string;
  badge_code: string;
  brand_color: string;
  image_url: string | null;
  is_featured: boolean;
  is_active: boolean;
  sort_order: number;
  variants: AdminVariant[];
}

export interface PaymentMethod {
  id: number;
  name: string;
  type: 'qris' | 'bank_transfer' | 'ewallet' | 'cash';
  account_number: string | null;
  account_holder: string | null;
  qris_image_url?: string | null;
  instructions: string | null;
  is_active?: boolean;
}

export interface OrderItemSummary {
  id?: number;
  product_name: string;
  variant_name: string;
  duration_label: string;
  account_type: string;
  unit_price: number;
  unit_cost_price?: number;
  quantity: number;
  line_total: number;
}

export interface GuestOrderConfirmation {
  order_code: string;
  status: string;
  status_label: string;
  customer_email: string;
  customer_phone: string;
  subtotal: number;
  grand_total: number;
  items: OrderItemSummary[];
  payment_method: PaymentMethod | null;
  whatsapp_message: string;
  whatsapp_url: string;
  created_at: string;
}

export interface OrderTimelineItem {
  status: string;
  label: string;
  note: string | null;
  timestamp: string;
}

export interface TrackedOrder {
  order_code: string;
  source: 'web' | 'pos_manual';
  status: string;
  status_label: string;
  customer_email_masked: string;
  customer_phone_masked: string;
  payment_method_name: string;
  payment_method: PaymentMethod | null;
  grand_total: number;
  admin_note: string | null;
  items: OrderItemSummary[];
  timeline: OrderTimelineItem[];
  whatsapp_help_url: string;
  created_at: string;
}

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: string;
  last_login_at: string | null;
}

export interface AdminOrder {
  id: number;
  order_code: string;
  source: 'web' | 'pos_manual';
  customer_email: string;
  customer_phone: string;
  customer_name: string | null;
  payment_method_id: number | null;
  payment_method_name: string;
  subtotal: number;
  grand_total: number;
  status: string;
  status_label: string;
  customer_note: string | null;
  admin_note: string | null;
  paid_at: string | null;
  completed_at: string | null;
  created_at: string;
  items: OrderItemSummary[];
  timeline: OrderTimelineItem[];
}

export interface DashboardData {
  kpis: {
    today_revenue: number;
    today_orders: number;
    month_revenue: number;
    completed_total: number;
    completed_web: number;
    completed_pos: number;
    pending_count: number;
  };
  sales_trend: Array<{
    date: string;
    label: string;
    revenue: number;
    orders: number;
  }>;
  top_variants: Array<{
    label: string;
    qty: number;
    revenue: number;
  }>;
  recent_orders: Array<{
    id: number;
    order_code: string;
    customer_email: string;
    customer_phone: string;
    source: 'web' | 'pos_manual';
    grand_total: number;
    status: string;
    status_label: string;
    items_summary: string;
    created_at: string;
  }>;
}

export interface SalesReportData {
  summary: {
    total_revenue: number;
    estimated_profit: number;
    margin_percentage: number;
    total_orders: number;
    web_orders: number;
    pos_orders: number;
    average_order_value: number;
  };
  daily_breakdown: Array<{
    date: string;
    label: string;
    web_revenue: number;
    pos_revenue: number;
    total_revenue: number;
    orders: number;
  }>;
  payment_breakdown: Array<{
    name: string;
    count: number;
    revenue: number;
    percentage: number;
  }>;
  top_products: Array<{
    label: string;
    product_name: string;
    variant_name: string;
    qty: number;
    revenue: number;
    profit: number;
  }>;
}

export interface ContactMessageItem {
  id: number;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: 'unread' | 'read' | 'replied';
  admin_reply_note: string | null;
  created_at: string;
}
