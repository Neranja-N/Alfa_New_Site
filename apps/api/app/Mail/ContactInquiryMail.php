<?php

namespace App\Mail;

use App\Models\ContactInquiry;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Address;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class ContactInquiryMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(public ContactInquiry $inquiry) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: "[{$this->inquiry->reference_code}] {$this->inquiry->service_type}: {$this->inquiry->subject}",
            replyTo: [
                new Address($this->inquiry->email, $this->inquiry->name),
            ],
        );
    }

    public function content(): Content
    {
        $i = $this->inquiry;
        $html = sprintf(
            '<div style="font-family:Arial,Helvetica,sans-serif;color:#0f172a;max-width:640px;margin:0 auto;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">'
            .'<div style="background:#060b18;color:#ffffff;padding:24px 28px;">'
            .'<div style="font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#f2a21d;margin-bottom:6px;">Alfa Energy Tech • Website Inquiry</div>'
            .'<h2 style="margin:0;font-size:20px;">%s</h2>'
            .'<div style="font-size:12px;color:#94a3b8;margin-top:6px;">Reference: <strong style="color:#38bdf8;">%s</strong> • Category: %s</div>'
            .'</div>'
            .'<div style="padding:24px 28px;background:#ffffff;">'
            .'<table style="width:100%%;border-collapse:collapse;font-size:14px;margin-bottom:20px;">'
            .'<tr><td style="padding:6px 0;color:#64748b;width:130px;"><strong>Name</strong></td><td style="padding:6px 0;">%s</td></tr>'
            .'<tr><td style="padding:6px 0;color:#64748b;"><strong>Email</strong></td><td style="padding:6px 0;"><a href="mailto:%s" style="color:#0284c7;">%s</a></td></tr>'
            .'<tr><td style="padding:6px 0;color:#64748b;"><strong>Phone</strong></td><td style="padding:6px 0;">%s</td></tr>'
            .'<tr><td style="padding:6px 0;color:#64748b;"><strong>Company</strong></td><td style="padding:6px 0;">%s</td></tr>'
            .'</table>'
            .'<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:16px;font-size:14px;line-height:1.65;white-space:pre-line;">%s</div>'
            .'<p style="font-size:12px;color:#64748b;margin-top:20px;">Reply directly to this email to respond to %s. This inquiry is also logged in Admin Dashboard Pro.</p>'
            .'</div></div>',
            e($i->subject),
            e($i->reference_code),
            e($i->service_type),
            e($i->name),
            e($i->email),
            e($i->email),
            e($i->phone ?: 'Not provided'),
            e($i->company ?: 'Individual / Not specified'),
            e($i->message),
            e($i->name)
        );

        return new Content(htmlString: $html);
    }
}
