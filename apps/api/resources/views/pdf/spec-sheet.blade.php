<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>Technical Specification Sheet — {{ $product->name }}</title>
<style>
  @page { margin: 28px 34px; }
  body { font-family: DejaVu Sans, Arial, sans-serif; color: #0f172a; font-size: 11px; line-height: 1.45; }
  .header { border-bottom: 3px solid #1f305a; padding-bottom: 12px; margin-bottom: 18px; }
  .header-table { width: 100%; border-collapse: collapse; }
  .badge { display: inline-block; background: #1f305a; color: #f2a21d; font-size: 9px; font-weight: bold; letter-spacing: 1.2px; padding: 3px 9px; border-radius: 3px; text-transform: uppercase; }
  .title { font-size: 18px; font-weight: bold; color: #0f172a; margin: 8px 0 4px; }
  .meta-row { color: #475569; font-size: 10px; }
  .hero-box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 14px; margin-bottom: 16px; }
  .hero-table { width: 100%; border-collapse: collapse; }
  .prod-img { width: 175px; height: 175px; object-fit: contain; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 6px; padding: 8px; }
  .price-box { background: #0f172a; color: #ffffff; padding: 10px 14px; border-radius: 6px; margin-top: 10px; display: inline-block; }
  .price-label { font-size: 9px; color: #94a3b8; text-transform: uppercase; letter-spacing: 1px; }
  .price-val { font-size: 16px; font-weight: bold; color: #f2a21d; }
  .section-title { font-size: 12px; font-weight: bold; color: #1f305a; text-transform: uppercase; letter-spacing: 0.8px; border-left: 4px solid #32a064; padding-left: 8px; margin: 16px 0 8px; }
  table.specs { width: 100%; border-collapse: collapse; margin-bottom: 14px; }
  table.specs th, table.specs td { border: 1px solid #e2e8f0; padding: 7px 10px; text-align: left; }
  table.specs th { background: #f1f5f9; color: #1e293b; width: 34%; font-weight: bold; }
  table.specs tr:nth-child(even) td { background: #f8fafc; }
  .overview { color: #334155; font-size: 10.5px; }
  .overview ul { padding-left: 16px; margin: 6px 0; }
  .overview li { margin-bottom: 3px; }
  .footer { position: fixed; bottom: -10px; left: 0; right: 0; border-top: 1px solid #cbd5e1; padding-top: 7px; font-size: 9px; color: #64748b; }
</style>
</head>
<body>
  <div class="header">
    <table class="header-table">
      <tr>
        <td style="width:55%;">
          @if(!empty($logoBase64))
            <img src="{{ $logoBase64 }}" style="height:40px;" alt="Alfa Energy Tech">
          @else
            <strong style="font-size:18px; color:#1f305a;">ALFA ENERGY TECH</strong>
          @endif
          <div style="font-size:9px; color:#64748b; margin-top:3px;">{{ $company['name'] ?? 'Alfa Energy Tech (Pvt) Ltd' }} • {{ $company['tagline'] ?? 'Powering The Future, Today!' }}</div>
        </td>
        <td style="text-align:right; vertical-align:top;">
          <span class="badge">Technical Datasheet</span>
          <div style="font-size:9.5px; color:#475569; margin-top:5px;">
            SKU: <strong>{{ $product->sku ?: 'N/A' }}</strong><br>
            Generated: {{ now()->format('d M Y') }}
          </div>
        </td>
      </tr>
    </table>
  </div>

  <div class="hero-box">
    <table class="hero-table">
      <tr>
        <td style="width:200px; vertical-align:top;">
          @if(!empty($productImageBase64))
            <img src="{{ $productImageBase64 }}" class="prod-img" alt="{{ $product->name }}">
          @else
            <div class="prod-img" style="text-align:center; line-height:175px; color:#94a3b8;">ALFA ENERGY</div>
          @endif
        </td>
        <td style="vertical-align:top; padding-left:14px;">
          <div class="meta-row">
            {{ $product->category?->name ?? 'Power Systems' }} &bull; {{ $product->brand?->name ?? 'Alfa Energy' }}
          </div>
          <div class="title">{{ $product->name }}</div>
          <div class="meta-row">
            Status: <strong>{{ strtoupper(str_replace('_', ' ', $product->stock_status)) }}</strong>
            @if($product->warranty) &nbsp;|&nbsp; Warranty: <strong>{{ $product->warranty }}</strong> @endif
          </div>
          <div class="price-box">
            <div class="price-label">Retail Price (LKR)</div>
            <div class="price-val">LKR {{ number_format($product->effective_price, 2) }}</div>
          </div>
        </td>
      </tr>
    </table>
  </div>

  <div class="section-title">Technical Specifications</div>
  <table class="specs">
    <tr><th>Model / Product Name</th><td>{{ $product->name }}</td></tr>
    <tr><th>SKU / Part Code</th><td>{{ $product->sku ?: '—' }}</td></tr>
    <tr><th>Brand / Manufacturer</th><td>{{ $product->brand?->name ?? 'Alfa Energy' }}</td></tr>
    <tr><th>Category</th><td>{{ $product->category?->name ?? '—' }}</td></tr>
    @foreach(($product->specifications ?? []) as $spec)
      <tr>
        <th>{{ $spec['label'] ?? 'Specification' }}</th>
        <td>{{ $spec['value'] ?? '—' }}</td>
      </tr>
    @endforeach
  </table>

  @if(!empty($product->short_description) || !empty($product->description))
    <div class="section-title">Product Overview &amp; Key Highlights</div>
    <div class="overview">
      {!! nl2br(e(\Illuminate\Support\Str::limit(trim(preg_replace('/\s+/', ' ', html_entity_decode(strip_tags($product->short_description ?: $product->description), ENT_QUOTES | ENT_HTML5, 'UTF-8'))), 1600))) !!}
    </div>
  @endif

  <div class="footer">
    <table style="width:100%;">
      <tr>
        <td>{{ $company['name'] ?? 'Alfa Energy Tech (Pvt) Ltd' }} | {{ $company['address'] ?? 'No: 18, Campbell Place, Dehiwala, 10350, Sri Lanka' }}</td>
        <td style="text-align:right;">{{ $company['phone'] ?? '+94 11 244 9944' }} | {{ $company['email'] ?? 'info@alfa.lk' }} | alfa.lk</td>
      </tr>
    </table>
  </div>
</body>
</html>
