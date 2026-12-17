<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ContactInquiry extends Model
{
    protected $fillable = [
        'reference_code',
        'name',
        'email',
        'phone',
        'company',
        'service_type',
        'subject',
        'message',
        'status',
        'admin_notes',
        'emailed_to',
        'mail_sent',
        'ip_address',
        'user_agent',
    ];

    protected function casts(): array
    {
        return [
            'mail_sent' => 'boolean',
        ];
    }
}
