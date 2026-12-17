<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class SecurityHeaders
{
    public function handle(Request $request, Closure $next): Response
    {
        $response = $next($request);

        $response->headers->remove('X-Powered-By');
        $response->headers->set('X-Content-Type-Options', 'nosniff');
        $response->headers->set('Referrer-Policy', 'strict-origin-when-cross-origin');
        $response->headers->set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
        $response->headers->set('X-XSS-Protection', '0');

        $isPdfInline = str_contains((string) $response->headers->get('Content-Type'), 'application/pdf');

        if ($isPdfInline) {
            // Allow Alfa Storefront & Admin origins (local + production subdomains) to embed official PDFs
            $response->headers->remove('X-Frame-Options');
            $allowedAncestors = array_values(array_unique(array_filter([
                "'self'",
                'http://localhost:3000',
                'http://127.0.0.1:3000',
                'http://localhost:5173',
                'http://127.0.0.1:5173',
                'https://alfa.lk',
                'https://www.alfa.lk',
                'https://dev.alfa.lk',
                'https://new.alfa.lk',
                'https://admin.alfa.lk',
                rtrim((string) env('FRONTEND_URL', ''), '/'),
                rtrim((string) env('ADMIN_URL', ''), '/'),
            ])));
            $response->headers->set(
                'Content-Security-Policy',
                'frame-ancestors '.implode(' ', $allowedAncestors).';'
            );
        } else {
            $response->headers->set('X-Frame-Options', 'DENY');
            $response->headers->set(
                'Content-Security-Policy',
                "default-src 'none'; frame-ancestors 'none'; base-uri 'none';"
            );
        }

        if ($request->isSecure()) {
            $response->headers->set('Strict-Transport-Security', 'max-age=63072000; includeSubDomains; preload');
        }

        return $response;
    }
}
