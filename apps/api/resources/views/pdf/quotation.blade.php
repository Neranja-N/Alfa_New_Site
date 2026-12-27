<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>Official Quotation {{ $quotation->quote_number }} — Alfa Energy Tech (Pvt) Ltd</title>
<style>
  @page {
    margin: 24px 36px 76px 36px;
  }
  * {
    box-sizing: border-box;
  }
  body {
    font-family: DejaVu Sans, Arial, Helvetica, sans-serif;
    color: #0f172a;
    font-size: 10.5px;
    line-height: 1.48;
    margin: 0;
    padding: 0;
  }
  table {
    width: 100%;
    border-collapse: collapse;
  }

  /* Corporate Letterhead Top Accent Bar */
  .brand-ribbon {
    width: 100%;
    margin-bottom: 16px;
  }
  .brand-ribbon td {
    height: 5px;
    padding: 0;
  }

  /* Letterhead Header */
  .letterhead {
    padding-bottom: 14px;
    border-bottom: 2.5px solid #1f305a;
    margin-bottom: 4px;
  }
  .letterhead-subline {
    height: 2px;
    background: #f2a21d;
    margin-bottom: 18px;
  }
  .logo-img {
    height: 60px;
    width: auto;
    display: block;
    margin-bottom: 8px;
  }
  .tagline {
    font-size: 9px;
    font-weight: bold;
    letter-spacing: 1.4px;
    text-transform: uppercase;
    color: #32a064;
    margin-bottom: 6px;
  }
  .company-meta {
    font-size: 9.2px;
    color: #334155;
    line-height: 1.5;
  }
  .company-meta strong {
    color: #0f172a;
  }

  /* Right Document Title Block */
  .doc-badge {
    display: inline-block;
    background: #1f305a;
    color: #ffffff;
    font-size: 16px;
    font-weight: bold;
    letter-spacing: 2.5px;
    padding: 6px 16px;
    border-radius: 4px;
    margin-bottom: 8px;
  }
  .doc-meta-table {
    width: 100%;
    margin-top: 2px;
  }
  .doc-meta-table td {
    padding: 2.5px 0;
    font-size: 9.5px;
  }
  .doc-meta-table .m-label {
    color: #64748b;
    text-align: right;
    padding-right: 10px;
  }
  .doc-meta-table .m-val {
    color: #0f172a;
    font-weight: bold;
    text-align: right;
    white-space: nowrap;
  }
  .doc-meta-table .m-quote {
    color: #09753b;
    font-size: 11px;
  }

  /* Client & Bank Two-Column Cards */
  .info-outer {
    margin-bottom: 18px;
  }
  .info-card {
    background: #f8fafc;
    border: 1px solid #cbd5e1;
    border-top: 3px solid #1f305a;
    border-radius: 4px;
    padding: 11px 13px;
    vertical-align: top;
  }
  .info-card-bank {
    border-top-color: #32a064;
  }
  .card-heading {
    font-size: 8.8px;
    font-weight: bold;
    text-transform: uppercase;
    letter-spacing: 1.2px;
    color: #1f305a;
    border-bottom: 1px solid #e2e8f0;
    padding-bottom: 5px;
    margin-bottom: 7px;
  }
  .card-heading-bank {
    color: #09753b;
  }
  .kv-table td {
    padding: 2px 0;
    font-size: 9.5px;
    vertical-align: top;
  }
  .kv-label {
    width: 96px;
    padding-right: 8px;
    color: #64748b;
    font-weight: bold;
    white-space: nowrap;
  }
  .kv-val {
    color: #0f172a;
  }

  /* Line Items Table */
  .section-bar {
    font-size: 9px;
    font-weight: bold;
    text-transform: uppercase;
    letter-spacing: 1.2px;
    color: #1f305a;
    margin-bottom: 6px;
  }
  table.items {
    border: 1px solid #cbd5e1;
  }
  table.items th {
    background: #1f305a;
    color: #ffffff;
    padding: 9px 10px;
    font-size: 9px;
    font-weight: bold;
    text-transform: uppercase;
    letter-spacing: 0.6px;
    text-align: left;
    border-bottom: 2px solid #f2a21d;
  }
  table.items th.num,
  table.items td.num {
    text-align: right;
    white-space: nowrap;
  }
  table.items th.center,
  table.items td.center {
    text-align: center;
  }
  table.items td {
    border-bottom: 1px solid #e2e8f0;
    padding: 10px 10px;
    vertical-align: top;
    font-size: 10px;
  }
  table.items tbody tr:nth-child(even) td {
    background: #f8fafc;
  }
  .item-name {
    font-weight: bold;
    color: #0f172a;
    font-size: 10.2px;
  }
  .item-sub {
    font-size: 8.8px;
    color: #475569;
    margin-top: 3px;
  }

  /* Summary & Notes Row */
  .summary-row {
    margin-top: 14px;
  }
  .notes-box {
    background: #fffbeb;
    border: 1px solid #fde68a;
    border-left: 3px solid #f2a21d;
    border-radius: 4px;
    padding: 10px 12px;
    font-size: 9.2px;
    color: #475569;
  }
  .notes-title {
    font-weight: bold;
    color: #92400e;
    text-transform: uppercase;
    font-size: 8.5px;
    letter-spacing: 0.8px;
    margin-bottom: 4px;
  }
  .totals-table {
    border: 1px solid #cbd5e1;
  }
  .totals-table td {
    padding: 6.5px 10px;
    border-bottom: 1px solid #e2e8f0;
    font-size: 10px;
  }
  .totals-table .t-label {
    color: #475569;
    background: #f8fafc;
    font-weight: bold;
  }
  .totals-table .t-val {
    text-align: right;
    white-space: nowrap;
    font-weight: bold;
    color: #0f172a;
  }
  .totals-table tr.grand td {
    background: #1f305a;
    color: #ffffff;
    font-weight: bold;
    font-size: 11.5px;
    padding: 10px 10px;
    border-bottom: none;
  }
  .totals-table tr.grand td.t-val {
    color: #f2a21d;
    font-size: 12.5px;
  }

  /* Terms & Conditions */
  .terms-box {
    margin-top: 18px;
    border: 1px solid #cbd5e1;
    border-left: 3.5px solid #1f305a;
    background: #f8fafc;
    border-radius: 4px;
    padding: 11px 14px;
    font-size: 9.3px;
    color: #334155;
    line-height: 1.55;
    page-break-inside: avoid;
  }
  .terms-title {
    font-size: 9.2px;
    font-weight: bold;
    text-transform: uppercase;
    letter-spacing: 1px;
    color: #1f305a;
    margin-bottom: 5px;
  }

  /* Generous Executive Signature & Stamp Block */
  .sig-section {
    margin-top: 24px;
    page-break-inside: avoid;
  }
  .sig-box {
    width: 47%;
    vertical-align: top;
    border: 1px solid #e2e8f0;
    border-radius: 4px;
    padding: 10px 14px 12px 14px;
    background: #ffffff;
  }
  .sig-heading {
    font-size: 8.6px;
    font-weight: bold;
    text-transform: uppercase;
    letter-spacing: 1px;
    color: #1f305a;
  }
  .sig-space {
    height: 74px;
  }
  .sig-line {
    border-top: 1.2px solid #334155;
    padding-top: 5px;
    font-size: 9.2px;
    font-weight: bold;
    color: #0f172a;
  }
  .sig-sub {
    font-size: 8.4px;
    color: #64748b;
    margin-top: 3px;
  }

  /* Fixed Bottom Corporate Letterhead Footer */
  .letterhead-footer {
    position: fixed;
    bottom: -52px;
    left: 0;
    right: 0;
    border-top: 2px solid #1f305a;
    padding-top: 7px;
    font-size: 8.3px;
    color: #475569;
  }
  .footer-accent {
    height: 1.5px;
    background: #f2a21d;
    margin-bottom: 6px;
  }
</style>
</head>
<body>
  @php
    $companyName = $company['name'] ?? 'Alfa Energy Tech (Pvt) Ltd';
    $companyTagline = $company['tagline'] ?? 'Powering The Future, Today!';
    $companyAddress = $company['address'] ?? 'No: 18, Campbell Place, Dehiwala, 10350, Sri Lanka';
    $companyPhone = $company['phone'] ?? '+94 11 244 9944';
    $companyPhone2 = $company['phone_secondary'] ?? '+94 11 271 7617';
    $companyWhatsapp = $company['whatsapp'] ?? '+94 70 744 9944';
    $companyEmail = $company['email'] ?? 'info@alfa.lk';
    $companyReg = $company['registration_no'] ?? 'PV 00238911';
    $bank = $bankAccounts[0] ?? null;
  @endphp

  <!-- Corporate Tri-Color Letterhead Accent Ribbon -->
  <table class="brand-ribbon">
    <tr>
      <td style="width:62%; background:#1f305a;"></td>
      <td style="width:23%; background:#f2a21d;"></td>
      <td style="width:15%; background:#32a064;"></td>
    </tr>
  </table>

  <!-- Official Corporate Letterhead Header -->
  <div class="letterhead">
    <table>
      <tr>
        <td style="width:58%; vertical-align:top; padding-right:16px;">
          @if(!empty($logoBase64))
            <img src="{{ $logoBase64 }}" class="logo-img" alt="Alfa Energy Tech">
          @else
            <div style="font-size:22px; font-weight:bold; color:#1f305a; margin-bottom:4px;">ALFA ENERGY TECH</div>
            <div class="tagline">{{ $companyTagline }}</div>
          @endif
          <div class="company-meta">
            <strong>{{ $companyName }}</strong> &nbsp;&bull;&nbsp; Reg. No: {{ $companyReg }}<br>
            {{ $companyAddress }}<br>
            Tel: {{ $companyPhone }} / {{ $companyPhone2 }} &nbsp;|&nbsp; Mobile: {{ $companyWhatsapp }}<br>
            Email: <strong>{{ $companyEmail }}</strong> &nbsp;|&nbsp; Web: www.alfa.lk
          </div>
        </td>
        <td style="width:42%; vertical-align:top; text-align:right;">
          <div class="doc-badge">QUOTATION</div>
          <table class="doc-meta-table">
            <tr>
              <td class="m-label">Quotation No:</td>
              <td class="m-val m-quote">{{ $quotation->quote_number }}</td>
            </tr>
            <tr>
              <td class="m-label">Date Issued:</td>
              <td class="m-val">{{ $quotation->created_at->format('d M Y') }}</td>
            </tr>
            <tr>
              <td class="m-label">Valid Until:</td>
              <td class="m-val">{{ $quotation->valid_until ? $quotation->valid_until->format('d M Y') : now()->addDays(14)->format('d M Y') }}</td>
            </tr>
            <tr>
              <td class="m-label">Currency:</td>
              <td class="m-val">LKR (Sri Lankan Rupees)</td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </div>
  <div class="letterhead-subline"></div>

  <!-- Client Details & Banking Information -->
  <table class="info-outer">
    <tr>
      <td class="info-card" style="width:48.5%;">
        <div class="card-heading">Prepared For (Client Details)</div>
        <table class="kv-table">
          <tr>
            <td class="kv-label">Attention:</td>
            <td class="kv-val"><strong>{{ $quotation->customer_name }}</strong></td>
          </tr>
          @if(!empty($quotation->company_name))
            <tr>
              <td class="kv-label">Organization:</td>
              <td class="kv-val">{{ $quotation->company_name }}</td>
            </tr>
          @endif
          @if(!empty($quotation->customer_email))
            <tr>
              <td class="kv-label">Email:</td>
              <td class="kv-val">{{ $quotation->customer_email }}</td>
            </tr>
          @endif
          @if(!empty($quotation->customer_phone))
            <tr>
              <td class="kv-label">Telephone:</td>
              <td class="kv-val">{{ $quotation->customer_phone }}</td>
            </tr>
          @endif
        </table>
      </td>
      <td style="width:3%;"></td>
      <td class="info-card info-card-bank" style="width:48.5%;">
        <div class="card-heading card-heading-bank">Bank Transfer Details</div>
        @if($bank)
          <table class="kv-table">
            <tr>
              <td class="kv-label">Bank:</td>
              <td class="kv-val"><strong>{{ $bank['bank_name'] }}</strong></td>
            </tr>
            <tr>
              <td class="kv-label">Account Name:</td>
              <td class="kv-val">{{ $bank['account_name'] }}</td>
            </tr>
            <tr>
              <td class="kv-label">Account No:</td>
              <td class="kv-val"><strong>{{ $bank['account_number'] }}</strong></td>
            </tr>
            <tr>
              <td class="kv-label">Branch:</td>
              <td class="kv-val">{{ $bank['branch'] }} (Code: {{ $bank['branch_code'] }})</td>
            </tr>
            @if(!empty($bank['swift_code']))
              <tr>
                <td class="kv-label">SWIFT Code:</td>
                <td class="kv-val">{{ $bank['swift_code'] }}</td>
              </tr>
            @endif
          </table>
        @endif
      </td>
    </tr>
  </table>

  <!-- Itemized Schedule -->
  <div class="section-bar">Schedule of Equipment &amp; Commercial Proposal</div>
  <table class="items">
    <thead>
      <tr>
        <th style="width:6%;" class="center">#</th>
        <th style="width:46%;">Item Description &amp; Technical Specification</th>
        <th style="width:10%;" class="num">Qty</th>
        <th style="width:19%;" class="num">Unit Price (LKR)</th>
        <th style="width:19%;" class="num">Line Total (LKR)</th>
      </tr>
    </thead>
    <tbody>
      @foreach($quotation->items as $idx => $item)
        <tr>
          <td class="center" style="color:#64748b; font-weight:bold;">{{ str_pad((string) ($idx + 1), 2, '0', STR_PAD_LEFT) }}</td>
          <td>
            <div class="item-name">{{ $item->product_name }}</div>
            @if($item->sku)
              <div class="item-sub">Model / SKU: <strong>{{ $item->sku }}</strong></div>
            @endif
            @if($item->description)
              <div class="item-sub">{{ $item->description }}</div>
            @endif
          </td>
          <td class="num" style="font-weight:bold;">{{ $item->quantity }}</td>
          <td class="num">{{ number_format((float)$item->unit_price, 2) }}</td>
          <td class="num" style="font-weight:bold; color:#0f172a;">{{ number_format((float)$item->line_total, 2) }}</td>
        </tr>
      @endforeach
    </tbody>
  </table>

  <!-- Remarks & Totals Split -->
  <table class="summary-row">
    <tr>
      <td style="width:52%; vertical-align:top; padding-right:16px;">
        @if(!empty($quotation->customer_notes))
          <div class="notes-box">
            <div class="notes-title">Project Notes / Special Requirements</div>
            {!! nl2br(e($quotation->customer_notes)) !!}
          </div>
        @else
          <div class="notes-box">
            <div class="notes-title">Engineering &amp; Dispatch Note</div>
            All quoted systems are genuine, factory-tested units backed by official Alfa Energy Tech warranty and islandwide after-sales engineering support.
          </div>
        @endif
      </td>
      <td style="width:48%; vertical-align:top;">
        <table class="totals-table">
          <tr>
            <td class="t-label">Subtotal</td>
            <td class="t-val">LKR {{ number_format((float)$quotation->subtotal, 2) }}</td>
          </tr>
          @if((float)$quotation->discount_amount > 0)
            <tr>
              <td class="t-label">Discount @if($quotation->discount_reason) ({{ $quotation->discount_reason }}) @endif</td>
              <td class="t-val" style="color:#09753b;">- LKR {{ number_format((float)$quotation->discount_amount, 2) }}</td>
            </tr>
          @endif
          @if((float)$quotation->shipping_amount > 0)
            <tr>
              <td class="t-label">Delivery / Shipping</td>
              <td class="t-val">LKR {{ number_format((float)$quotation->shipping_amount, 2) }}</td>
            </tr>
          @endif
          @if((float)$quotation->tax_amount > 0)
            <tr>
              <td class="t-label">Tax</td>
              <td class="t-val">LKR {{ number_format((float)$quotation->tax_amount, 2) }}</td>
            </tr>
          @endif
          <tr class="grand">
            <td>GRAND TOTAL (LKR)</td>
            <td class="t-val">LKR {{ number_format((float)$quotation->total_amount, 2) }}</td>
          </tr>
        </table>
      </td>
    </tr>
  </table>

  <!-- Terms & Conditions -->
  <div class="terms-box">
    <div class="terms-title">Terms &amp; Conditions</div>
    {!! nl2br(e($quotation->terms_and_conditions ?: "1. All prices are quoted in Sri Lankan Rupees (LKR) and remain valid for 14 days from the date of issue.\n2. Official Alfa Energy Tech (Pvt) Ltd warranty and technical after-sales support apply to all supplied equipment.\n3. Payment is accepted via Direct Bank Transfer (Commercial Bank PLC), Pay in Person at our Dehiwala showroom, or approved payment gateway prior to dispatch.\n4. Islandwide delivery, on-site load testing, and turnkey installation can be arranged upon confirmation.")) !!}
  </div>

  <!-- Executive Signature & Stamp Section -->
  <div class="sig-section">
    <table>
      <tr>
        <td class="sig-box">
          <div class="sig-heading">For Alfa Energy Tech (Pvt) Ltd</div>
          <div class="sig-space"></div>
          <div class="sig-line">Authorized Signatory &amp; Company Stamp</div>
          <div class="sig-sub">Name / Designation &nbsp;&nbsp;&bull;&nbsp;&nbsp; Date: ____ / ____ / ________</div>
        </td>
        <td style="width:6%;"></td>
        <td class="sig-box">
          <div class="sig-heading">Customer Acceptance &amp; Approval</div>
          <div class="sig-space"></div>
          <div class="sig-line">Authorized Signature &amp; Company Seal</div>
          <div class="sig-sub">Name / Designation &nbsp;&nbsp;&bull;&nbsp;&nbsp; Date: ____ / ____ / ________</div>
        </td>
      </tr>
    </table>
  </div>

  <!-- Fixed Bottom Corporate Letterhead Footer -->
  <div class="letterhead-footer">
    <div class="footer-accent"></div>
    <table>
      <tr>
        <td style="width:68%;">
          <strong>{{ $companyName }}</strong> &nbsp;|&nbsp; {{ $companyAddress }}<br>
          Hotlines: {{ $companyPhone }} / {{ $companyPhone2 }} &nbsp;|&nbsp; Email: {{ $companyEmail }} &nbsp;|&nbsp; Web: www.alfa.lk
        </td>
        <td style="width:32%; text-align:right; vertical-align:bottom; color:#64748b;">
          Ref: <strong>{{ $quotation->quote_number }}</strong><br>
          Official Quotation Document
        </td>
      </tr>
    </table>
  </div>
</body>
</html>
