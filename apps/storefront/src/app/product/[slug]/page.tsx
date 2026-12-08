import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { apiFetch, mediaUrl, SITE_URL } from "@/lib/api";
import { ProductDetailClient } from "@/components/product/ProductDetailClient";
import type { Product } from "@/types";

interface ProductResponse {
  product: Product;
  related: Product[];
  spec_sheet_view_url: string;
  spec_sheet_download_url: string;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  try {
    const { product } = await apiFetch<ProductResponse>(`/products/${slug}`, { revalidate: 120 });
    return {
      title: product.seo_title || product.name,
      description:
        product.seo_description ||
        `Buy ${product.name} in Sri Lanka for LKR ${product.effective_price.toLocaleString()}. Download PDF specification sheet and request instant quotation.`,
      alternates: { canonical: `${SITE_URL}/product/${product.slug}` },
      openGraph: {
        title: product.name,
        description: product.seo_description || product.name,
        images: product.primary_image ? [{ url: mediaUrl(product.primary_image) }] : [],
      },
    };
  } catch {
    return { title: "Product Not Found" };
  }
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  let data: ProductResponse;

  try {
    data = await apiFetch<ProductResponse>(`/products/${slug}`, { revalidate: 60 });
  } catch {
    notFound();
  }

  const p = data.product;
  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    sku: p.sku || undefined,
    image: p.primary_image ? [mediaUrl(p.primary_image)] : undefined,
    description: p.seo_description || p.name,
    brand: p.brand ? { "@type": "Brand", name: p.brand.name } : undefined,
    offers: {
      "@type": "Offer",
      url: `${SITE_URL}/product/${p.slug}`,
      priceCurrency: "LKR",
      price: p.effective_price,
      availability:
        p.stock_status === "instock"
          ? "https://schema.org/InStock"
          : p.stock_status === "onbackorder"
            ? "https://schema.org/PreOrder"
            : "https://schema.org/OutOfStock",
      seller: { "@type": "Organization", name: "Alfa Energy Tech (Pvt) Ltd" },
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <ProductDetailClient
        product={data.product}
        related={data.related}
        specViewUrl={data.spec_sheet_view_url}
        specDownloadUrl={data.spec_sheet_download_url}
      />
    </>
  );
}
