<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>Quotation {{ $quotation->quote_number }}</title>
<style>
  @page { margin: 28px 34px; }
  body { font-family: DejaVu Sans, Arial, sans-serif; color: #0f172a; font-size: 11px; line-height: 1.45; }
  .top-bar { border-bottom: 3px solid #1f305a; padding-bottom: 12px; margin-bottom: 18px; }
  table { width: 100%; border-collapse: collapse; }
  .doc-title { font-size: 22px; font-weight: bold; color: #1f305a; letter-spacing: 1px; }
  .doc-num { font-size: 12px; font-weight: bold; color: #32a064; margin-top: 3px; }
  .info-grid td { vertical-align: top; width: 50%; padding: 10px 12px; background: #f8fafc; border: 1px solid #e2e8f0; }
  .info-label { font-size: 9px; text-transform: uppercase; letter-spacing: 1px; color: #64748b; font-weight: bold; margin-bottom: 4px; }
  table.items { margin-top: 16px; }
  table.items th { background: #1f305a; color: #ffffff; padding: 8px 9px; font-size: 10px; text-transform: uppercase; letter-spacing: 0.5px; text-align: left; }
  table.items td { border-bottom: 1px solid #e2e8f0; padding: 8px 9px; vertical-align: top; }
  table.items tr:nth-child(even) td { background: #f8fafc; }
  .num { text-align: right; white-space: nowrap; }
  .totals-wrap { width: 44%; margin-left: auto; margin-top: 14px; }
  .totals-wrap td { padding: 5px 8px; border-bottom: 1px solid #e2e8f0; }
  .grand td { background: #0f172a; color: #ffffff; font-weight: bold; font-size: 12.5px; border: none; padding: 9px 10px; }
  .grand .amt { color: #f2a21d; }
  .box { margin-top: 16px; border: 1px solid #e2e8f0; background: #f8fafc; border-radius: 5px; padding: 10px 12px; font-size: 10px; }
  .sig-row { margin-top: 28px; }
  .sig-line { border-top: 1px solid #94a3b8; width: 200px; padding-top: 4px; font-size: 9.5px; color: #475569; }
</style>
</head>
<body>
  <div class="top-bar">
    <table>
      <tr>
        <td style="width:55%;">
          @if(!empty($logoBase64))
            <img src="{{ $logoBase64 }}" style="height:42px;" alt="Alfa Energy Tech">
          @else
            <strong style="font-size:18px; color:#1f305a;">ALFA ENERGY TECH</strong>
          @endif
          <div style="font-size:9.5px; color:#475569; margin-top:4px;">
            <strong>{{ $company['name'] ?? 'Alfa Energy Tech (Pvt) Ltd' }}</strong><br>
            {{ $company['address'] ?? '18 Campbell Place, Dehiwala, Sri Lanka' }}<br>
            Tel: {{ $company['phone'] ?? '+94 11 273 8800' }} | Email: {{ $company['email'] ?? 'sales@alfa.lk' }}
          </div>
        </td>
        <td style="text-align:right; vertical-align:top;">
          <div class="doc-title">QUOTATION</div>
          <div class="doc-num">{{ $quotation->quote_number }}</div>
          <div style="font-size:10px; color:#475569; margin-top:6px;">
            Date Issued: <strong>{{ $quotation->created_at->format('d M Y') }}</strong><br>
            Valid Until: <strong>{{ $quotation->valid_until ? $quotation->valid_until->format('d M Y') : now()->addDays(14)->format('d M Y') }}</strong><br>
            Currency: <strong>LKR (Sri Lankan Rupees)</strong>
          </div>
        </td>
      </tr>
    </table>
  </div>

  <table class="info-grid">
    <tr>
      <td>
        <div class="info-label">Prepared For</div>
        <strong>{{ $quotation->customer_name }}</strong><br>
        @if($quotation->company_name) {{ $quotation->company_name }}<br> @endif
        @if($quotation->customer_email) {{ $quotation->customer_email }}<br> @endif
        @if($quotation->customer_phone) Tel: {{ $quotation->customer_phone }} @endif
      </td>
      <td>
        <div class="info-label">Bank Transfer Details</div>
        @php $bank = $bankAccounts[0] ?? null; @endphp
        @if($bank)
          <strong>{{ $bank['bank_name'] }}</strong><br>
          Account: {{ $bank['account_name'] }}<br>
          A/C No: <strong>{{ $bank['account_number'] }}</strong> ({{ $bank['branch'] }} — {{ $bank['branch_code'] }})
        @endif
      </td>
    </tr>
  </table>

  <table class="items">
    <thead>
      <tr>
        <th style="width:5%;">#</th>
        <th style="width:45%;">Item &amp; Specification</th>
        <th style="width:12%;" class="num">Qty</th>
        <th style="width:18%;" class="num">Unit Price (LKR)</th>
        <th style="width:20%;" class="num">Line Total (LKR)</th>
      </tr>
    </thead>
    <tbody>
      @foreach($quotation->items as $idx => $item)
        <tr>
          <td>{{ $idx + 1 }}</td>
          <td>
            <strong>{{ $item->product_name }}</strong>
            @if($item->sku)<div style="font-size:9px; color:#64748b;">SKU: {{ $item->sku }}</div>@endif
            @if($item->description)<div style="font-size:9.5px; color:#475569; margin-top:2px;">{{ $item->description }}</div>@endif
          </td>
          <td class="num">{{ $item->quantity }}</td>
          <td class="num">{{ number_format((float)$item->unit_price, 2) }}</td>
          <td class="num"><strong>{{ number_format((float)$item->line_total, 2) }}</strong></td>
        </tr>
      @endforeach
    </tbody>
  </table>

  <table class="totals-wrap">
    <tr>
      <td>Subtotal</td>
      <td class="num">LKR {{ number_format((float)$quotation->subtotal, 2) }}</td>
    </tr>
    @if((float)$quotation->discount_amount > 0)
      <tr>
        <td>Discount @if($quotation->discount_reason) ({{ $quotation->discount_reason }}) @endif</td>
        <td class="num" style="color:#09753b;">- LKR {{ number_format((float)$quotation->discount_amount, 2) }}</td>
      </tr>
    @endif
    @if((float)$quotation->shipping_amount > 0)
      <tr>
        <td>Delivery / Shipping</td>
        <td class="num">LKR {{ number_format((float)$quotation->shipping_amount, 2) }}</td>
      </tr>
    @endif
    @if((float)$quotation->tax_amount > 0)
      <tr>
        <td>Tax</td>
        <td class="num">LKR {{ number_format((float)$quotation->tax_amount, 2) }}</td>
      </tr>
    @endif
    <tr class="grand">
      <td>GRAND TOTAL</td>
      <td class="num amt">LKR {{ number_format((float)$quotation->total_amount, 2) }}</td>
    </tr>
  </table>

  <div class="box">
    <strong>Terms &amp; Conditions:</strong><br>
    {!! nl2br(e($quotation->terms_and_conditions ?: "1. Prices are quoted in Sri Lankan Rupees (LKR) and valid for 14 days from issue date.\n2. Official Alfa Energy Tech warranty applies to all genuine products.\n3. Payment via Direct Bank Transfer, Pay in Person, or approved gateway prior to dispatch.\n4. Islandwide delivery and technical installation support available upon request.")) !!}
  </div>

  <table class="sig-row">
    <tr>
      <td style="width:50%;">
        <div class="sig-line">Authorized Signature — Alfa Energy Tech (Pvt) Ltd</div>
      </td>
      <td style="width:50%; text-align:right;">
        <div class="sig-line" style="margin-left:auto;">Customer Acceptance &amp; Date</div>
      </td>
    </tr>
  </table>
</body>
</html>
