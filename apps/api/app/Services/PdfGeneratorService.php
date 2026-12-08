<?php

namespace App\Services;

use App\Models\Order;
use App\Models\Product;
use App\Models\Quotation;
use App\Models\SiteSetting;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;

class PdfGeneratorService
{
    private function fileToBase64(?string $path): ?string
    {
        if (! $path || ! File::exists($path)) {
            return null;
        }
        $mime = mime_content_type($path) ?: 'image/png';
        if (! str_starts_with($mime, 'image/')) {
            return null;
        }

        return 'data:'.$mime.';base64,'.base64_encode(File::get($path));
    }

    private function logoBase64(): ?string
    {
        return $this->fileToBase64(public_path('brand/logo-color.png'));
    }

    public function generateSpecSheet(Product $product): array
    {
        // If a custom PDF datasheet was uploaded in admin, serve it directly
        if ($product->spec_sheet_path && Storage::disk('local')->exists($product->spec_sheet_path)) {
            return [
                'binary' => Storage::disk('local')->get($product->spec_sheet_path),
                'filename' => ($product->sku ?: $product->slug).'-datasheet.pdf',
            ];
        }

        $product->loadMissing(['category', 'brand']);
        $imgPath = $product->primary_image
            ? public_path(ltrim($product->primary_image, '/'))
            : null;

        $pdf = Pdf::loadView('pdf.spec-sheet', [
            'product' => $product,
            'company' => SiteSetting::getValue('company', []),
            'logoBase64' => $this->logoBase64(),
            'productImageBase64' => $this->fileToBase64($imgPath),
        ])->setPaper('a4');

        return [
            'binary' => $pdf->output(),
            'filename' => ($product->sku ?: $product->slug).'-spec-sheet.pdf',
        ];
    }

    public function generateQuotation(Quotation $quotation): array
    {
        $quotation->loadMissing(['items']);
        $pdf = Pdf::loadView('pdf.quotation', [
            'quotation' => $quotation,
            'company' => SiteSetting::getValue('company', []),
            'bankAccounts' => SiteSetting::getValue('bank_accounts', []),
            'logoBase64' => $this->logoBase64(),
        ])->setPaper('a4');

        return [
            'binary' => $pdf->output(),
            'filename' => $quotation->quote_number.'.pdf',
        ];
    }

    public function generateInvoice(Order $order): array
    {
        $order->loadMissing(['items']);
        $pdf = Pdf::loadView('pdf.invoice', [
            'order' => $order,
            'company' => SiteSetting::getValue('company', []),
            'bankAccounts' => SiteSetting::getValue('bank_accounts', []),
            'logoBase64' => $this->logoBase64(),
        ])->setPaper('a4');

        return [
            'binary' => $pdf->output(),
            'filename' => ($order->invoice_number ?: $order->order_number).'.pdf',
        ];
    }
}
