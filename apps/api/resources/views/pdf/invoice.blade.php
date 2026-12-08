<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>Invoice {{ $order->invoice_number ?: $order->order_number }}</title>
<style>
  @page { margin: 28px 34px; }
  body { font-family: DejaVu Sans, Arial, sans-serif; color: #0f172a; font-size: 11px; line-height: 1.45; }
  .top-bar { border-bottom: 3px solid #1f305a; padding-bottom: 12px; margin-bottom: 16px; }
  table { width: 100%; border-collapse: collapse; }
  .doc-title { font-size: 22px; font-weight: bold; color: #1f305a; letter-spacing: 1px; }
  .stamp { display: inline-block; padding: 3px 10px; border-radius: 4px; font-size: 10px; font-weight: bold; text-transform: uppercase; letter-spacing: 1px; margin-top: 6px; }
  .stamp-paid { background: #dcfce7; color: #166534; border: 1px solid #86efac; }
  .stamp-unpaid { background: #fef3c7; color: #92400e; border: 1px solid #fcd34d; }
  .info-grid td { vertical-align: top; width: 50%; padding: 10px 12px; background: #f8fafc; border: 1px solid #e2e8f0; }
  .info-label { font-size: 9px; text-transform: uppercase; letter-spacing: 1px; color: #64748b; font-weight: bold; margin-bottom: 4px; }
  table.items { margin-top: 16px; }
  table.items th { background: #1f305a; color: #ffffff; padding: 8px 9px; font-size: 10px; text-transform: uppercase; text-align: left; }
  table.items td { border-bottom: 1px solid #e2e8f0; padding: 8px 9px; vertical-align: top; }
  table.items tr:nth-child(even) td { background: #f8fafc; }
  .num { text-align: right; white-space: nowrap; }
  .totals-wrap { width: 45%; margin-left: auto; margin-top: 14px; }
  .totals-wrap td { padding: 5px 8px; border-bottom: 1px solid #e2e8f0; }
  .grand td { background: #0f172a; color: #ffffff; font-weight: bold; font-size: 12.5px; border: none; padding: 9px 10px; }
  .grand .amt { color: #f2a21d; }
  .box { margin-top: 16px; border: 1px solid #e2e8f0; background: #f8fafc; border-radius: 5px; padding: 10px 12px; font-size: 10px; }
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
          <div class="doc-title">INVOICE</div>
          <div style="font-size:11px; font-weight:bold; color:#334155;">{{ $order->invoice_number ?: $order->order_number }}</div>
          <div style="font-size:10px; color:#475569; margin-top:4px;">
            Order Ref: <strong>{{ $order->order_number }}</strong><br>
            Date: <strong>{{ ($order->ordered_at ?? $order->created_at)->format('d M Y') }}</strong><br>
            Payment: <strong>{{ $order->payment_method_title ?: ucfirst(str_replace('_', ' ', $order->payment_method)) }}</strong>
          </div>
          <span class="stamp {{ $order->payment_status === 'paid' ? 'stamp-paid' : 'stamp-unpaid' }}">
            {{ strtoupper(str_replace('_', ' ', $order->payment_status)) }}
          </span>
        </td>
      </tr>
    </table>
  </div>

  <table class="info-grid">
    <tr>
      <td>
        <div class="info-label">Bill To</div>
        <strong>{{ $order->customer_name }}</strong><br>
        @if(!empty($order->billing_address['company'])) {{ $order->billing_address['company'] }}<br> @endif
        @if(!empty($order->billing_address['address_1'])) {{ $order->billing_address['address_1'] }}<br> @endif
        @if(!empty($order->billing_address['city'])) {{ $order->billing_address['city'] }} {{ $order->billing_address['postcode'] ?? '' }}<br> @endif
        @if($order->customer_email) {{ $order->customer_email }}<br> @endif
        @if($order->customer_phone) Tel: {{ $order->customer_phone }} @endif
      </td>
      <td>
        <div class="info-label">Payment &amp; Fulfillment</div>
        Order Status: <strong>{{ strtoupper(str_replace('_', ' ', $order->status)) }}</strong><br>
        Channel: <strong>{{ ucfirst(str_replace('_', ' ', $order->source)) }}</strong><br>
        @php $bank = $bankAccounts[0] ?? null; @endphp
        @if($bank)
          <br><strong>{{ $bank['bank_name'] }}</strong> — A/C {{ $bank['account_number'] }} ({{ $bank['branch'] }})
        @endif
      </td>
    </tr>
  </table>

  <table class="items">
    <thead>
      <tr>
        <th style="width:5%;">#</th>
        <th style="width:45%;">Description</th>
        <th style="width:10%;" class="num">Qty</th>
        <th style="width:20%;" class="num">Unit Price (LKR)</th>
        <th style="width:20%;" class="num">Amount (LKR)</th>
      </tr>
    </thead>
    <tbody>
      @foreach($order->items as $idx => $item)
        <tr>
          <td>{{ $idx + 1 }}</td>
          <td>
            <strong>{{ $item->product_name }}</strong>
            @if($item->sku)<div style="font-size:9px; color:#64748b;">SKU: {{ $item->sku }}</div>@endif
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
      <td class="num">LKR {{ number_format((float)$order->subtotal, 2) }}</td>
    </tr>
    @if((float)$order->discount_amount > 0)
      <tr>
        <td>Discount @if($order->discount_reason) ({{ $order->discount_reason }}) @elseif($order->coupon_code) ({{ $order->coupon_code }}) @endif</td>
        <td class="num" style="color:#09753b;">- LKR {{ number_format((float)$order->discount_amount, 2) }}</td>
      </tr>
    @endif
    <tr>
      <td>Delivery / Shipping</td>
      <td class="num">LKR {{ number_format((float)$order->shipping_amount, 2) }}</td>
    </tr>
    @if((float)$order->tax_amount > 0)
      <tr>
        <td>Tax</td>
        <td class="num">LKR {{ number_format((float)$order->tax_amount, 2) }}</td>
      </tr>
    @endif
    <tr class="grand">
      <td>TOTAL ({{ $order->currency }})</td>
      <td class="num amt">LKR {{ number_format((float)$order->total_amount, 2) }}</td>
    </tr>
  </table>

  <div class="box">
    <strong>Thank you for choosing {{ $company['name'] ?? 'Alfa Energy Tech (Pvt) Ltd' }}.</strong><br>
    All goods carry official warranty as stated on the product datasheet. For technical support or warranty claims, contact {{ $company['phone'] ?? '+94 11 273 8800' }} or {{ $company['email'] ?? 'sales@alfa.lk' }}.
  </div>
</body>
</html>
