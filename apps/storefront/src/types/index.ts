export interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  image_url?: string | null;
  icon?: string | null;
  products_count?: number;
  products?: Product[];
}

export interface Brand {
  id: number;
  name: string;
  slug: string;
  logo_url?: string | null;
}

export interface ProductSpec {
  group: string;
  label: string;
  value: string;
}

export interface ProductReview {
  id: number;
  author_name: string;
  rating: number;
  title?: string | null;
  comment: string;
  is_verified_purchase: boolean;
  created_at: string;
}

export interface Product {
  id: number;
  legacy_wp_id?: number | null;
  name: string;
  slug: string;
  sku?: string | null;
  short_description?: string | null;
  description?: string | null;
  price: number;
  sale_price?: number | null;
  effective_price: number;
  discount_percent: number;
  stock_status: "instock" | "outofstock" | "onbackorder";
  stock_quantity?: number | null;
  weight_kg?: number | null;
  warranty?: string | null;
  primary_image?: string | null;
  gallery?: string[];
  specifications?: ProductSpec[];
  filter_attributes?: Record<string, string>;
  tags?: string[];
  is_featured: boolean;
  total_sales: number;
  rating_avg: number;
  review_count: number;
  seo_title?: string | null;
  seo_description?: string | null;
  category?: Category | null;
  brand?: Brand | null;
  approved_reviews?: ProductReview[];
}

export interface HeroSlide {
  id: number;
  badge?: string | null;
  title: string;
  subtitle?: string | null;
  description?: string | null;
  cta_label?: string | null;
  cta_url?: string | null;
  secondary_cta_label?: string | null;
  secondary_cta_url?: string | null;
  media_type: "image" | "video";
  media_url?: string | null;
  accent_color?: string | null;
}

export interface BlogPost {
  id: number;
  title: string;
  slug: string;
  excerpt?: string | null;
  content?: string;
  featured_image?: string | null;
  gallery?: string[];
  category: string;
  tags?: string[];
  published_at: string;
  reading_time_min: number;
  views_count?: number;
  seo_title?: string | null;
  seo_description?: string | null;
  author?: { id: number; name: string } | null;
}

export interface CartItem {
  product_id: number;
  name: string;
  slug: string;
  sku?: string | null;
  primary_image?: string | null;
  price: number;
  effective_price: number;
  quantity: number;
  line_total: number;
  weight_kg: number;
  stock_status: string;
}

export interface CartSummary {
  session_token: string;
  currency: string;
  items: CartItem[];
  saved_for_later: Array<{
    product_id: number;
    name: string;
    slug: string;
    primary_image?: string | null;
    effective_price: number;
    stock_status: string;
  }>;
  item_count: number;
  total_weight_kg: number;
  subtotal: number;
  discount_amount: number;
  coupon?: { code: string; type: string; value: number; description?: string } | null;
  shipping_amount: number;
  free_shipping_threshold: number;
  total_amount: number;
}

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  company?: string | null;
  role_type: string;
  two_factor_enabled: boolean;
  billing_address?: Record<string, string> | null;
  shipping_address?: Record<string, string> | null;
}

export interface ProjectMetric {
  label: string;
  value: string;
}

export interface Project {
  id: number;
  title: string;
  slug: string;
  category: string;
  client_name?: string | null;
  location?: string | null;
  capacity?: string | null;
  completed_date?: string | null;
  summary?: string | null;
  description?: string | null;
  highlights?: string[];
  equipment_used?: string[];
  metrics?: ProjectMetric[];
  featured_image?: string | null;
  gallery?: string[];
  is_featured: boolean;
  status: "draft" | "published";
  views_count?: number;
  seo_title?: string | null;
  seo_description?: string | null;
}
