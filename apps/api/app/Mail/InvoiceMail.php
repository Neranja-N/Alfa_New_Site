<?php

namespace App\Mail;

use App\Models\Order;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Attachment;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class InvoiceMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public Order $order,
        public string $pdfBinary,
        public string $pdfFilename
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: "Invoice {$this->order->invoice_number} — Alfa Energy Tech (Order {$this->order->order_number})",
        );
    }

    public function content(): Content
    {
        return new Content(
            htmlString: sprintf(
                '<div style="font-family:Arial,sans-serif;color:#0f172a;max-width:600px;">'
                .'<h2 style="color:#1f305a;">Alfa Energy Tech (Pvt) Ltd</h2>'
                .'<p>Dear %s,</p>'
                .'<p>Please find attached your invoice <strong>%s</strong> for Order <strong>%s</strong> totaling <strong>LKR %s</strong>.</p>'
                .'<p>Payment Method: %s (%s)</p>'
                .'<p>Thank you for powering your future with Alfa Energy Tech.</p>'
                .'</div>',
                e($this->order->customer_name),
                e($this->order->invoice_number ?: $this->order->order_number),
                e($this->order->order_number),
                number_format((float) $this->order->total_amount, 2),
                e($this->order->payment_method_title ?: $this->order->payment_method),
                e(strtoupper(str_replace('_', ' ', $this->order->payment_status)))
            )
        );
    }

    public function attachments(): array
    {
        return [
            Attachment::fromData(fn () => $this->pdfBinary, $this->pdfFilename)
                ->withMime('application/pdf'),
        ];
    }
}
