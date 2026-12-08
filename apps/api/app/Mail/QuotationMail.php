<?php

namespace App\Mail;

use App\Models\Quotation;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Attachment;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class QuotationMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public Quotation $quotation,
        public string $pdfBinary,
        public string $pdfFilename
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: "Quotation {$this->quotation->quote_number} — Alfa Energy Tech (Pvt) Ltd",
        );
    }

    public function content(): Content
    {
        return new Content(
            htmlString: sprintf(
                '<div style="font-family:Arial,sans-serif;color:#0f172a;max-width:600px;">'
                .'<h2 style="color:#1f305a;">Alfa Energy Tech (Pvt) Ltd</h2>'
                .'<p>Dear %s,</p>'
                .'<p>Please find attached our official quotation <strong>%s</strong> totaling <strong>LKR %s</strong>, valid until %s.</p>'
                .'<p>Reply to this email or contact our sales team to confirm your order.</p>'
                .'</div>',
                e($this->quotation->customer_name),
                e($this->quotation->quote_number),
                number_format((float) $this->quotation->total_amount, 2),
                $this->quotation->valid_until ? $this->quotation->valid_until->format('d M Y') : now()->addDays(14)->format('d M Y')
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
