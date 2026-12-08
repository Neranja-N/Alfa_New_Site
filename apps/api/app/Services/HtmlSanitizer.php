<?php

namespace App\Services;

class HtmlSanitizer
{
    public static function clean(?string $html): string
    {
        if ($html === null || trim($html) === '') {
            return '';
        }

        // Remove dangerous tags and their contents
        $html = preg_replace('#<(script|style|iframe|object|embed|form|input|button|textarea|select|meta|link)\b[^>]*>.*?</\1>#is', '', $html);
        $html = preg_replace('#<(script|style|iframe|object|embed|input|meta|link)\b[^>]*/?>#is', '', $html);

        // Strip inline event handlers and javascript: URLs
        $html = preg_replace('/\son[a-z]+\s*=\s*(?:"[^"]*"|\'[^\']*\'|[^\s>]+)/i', '', $html);
        $html = preg_replace('/(href|src)\s*=\s*(["\'])\s*(?:javascript|vbscript|data:text\/html)[^"\']*\2/i', '$1="#"', $html);

        // Allow safe formatting tags only
        $allowed = '<p><br><strong><b><em><i><u><ul><ol><li><h1><h2><h3><h4><h5><h6><blockquote><table><thead><tbody><tr><th><td><a><img><hr><span><div><figure><figcaption>';

        return trim(strip_tags($html, $allowed));
    }
}
