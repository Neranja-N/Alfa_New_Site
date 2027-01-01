<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\Brand;
use App\Models\Category;
use App\Models\Coupon;
use App\Models\HeroSlide;
use App\Models\Project;
use App\Models\SiteSetting;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\Password;

class AdminSettingsController extends Controller
{
    public function meta(): JsonResponse
    {
        return response()->json([
            'categories' => Category::orderBy('sort_order')->get(),
            'brands' => Brand::orderBy('name')->get(),
            'settings' => SiteSetting::all()->pluck('value', 'key'),
            'slides' => HeroSlide::orderBy('sort_order')->get(),
            'coupons' => Coupon::latest()->get(),
        ]);
    }

    public function updateSetting(Request $request): JsonResponse
    {
        $data = $request->validate([
            'key' => ['required', 'in:company,bank_accounts,shipping,payment_gateways'],
            'value' => ['required', 'array'],
        ]);

        SiteSetting::setValue($data['key'], $data['value'], $data['key']);
        AuditLog::record('settings.updated', 'site_setting', $data['key'], null, $data['value'], $request->user(), $request);

        return response()->json(['message' => 'Settings saved.', 'value' => $data['value']]);
    }

    public function saveSlide(Request $request, ?int $id = null): JsonResponse
    {
        $data = $request->validate([
            'badge' => ['nullable', 'string', 'max:80'],
            'title' => ['required', 'string', 'max:200'],
            'subtitle' => ['nullable', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'cta_label' => ['nullable', 'string', 'max:80'],
            'cta_url' => ['nullable', 'string', 'max:255'],
            'secondary_cta_label' => ['nullable', 'string', 'max:80'],
            'secondary_cta_url' => ['nullable', 'string', 'max:255'],
            'media_type' => ['required', 'in:image,video'],
            'media_url' => ['nullable', 'string', 'max:500'],
            'accent_color' => ['nullable', 'string', 'max:24'],
            'sort_order' => ['nullable', 'integer'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        $slide = $id ? tap(HeroSlide::findOrFail($id))->update($data) : HeroSlide::create($data);

        return response()->json(['slide' => $slide], $id ? 200 : 201);
    }

    public function deleteSlide(int $id): JsonResponse
    {
        HeroSlide::findOrFail($id)->delete();

        return response()->json(['message' => 'Slide removed.']);
    }

    public function saveCoupon(Request $request, ?int $id = null): JsonResponse
    {
        $data = $request->validate([
            'code' => ['required', 'string', 'max:64', 'unique:coupons,code'.($id ? ','.$id : '')],
            'description' => ['nullable', 'string', 'max:255'],
            'type' => ['required', 'in:percent,fixed'],
            'value' => ['required', 'numeric', 'min:0'],
            'min_order_amount' => ['nullable', 'numeric', 'min:0'],
            'max_uses' => ['nullable', 'integer', 'min:1'],
            'expires_at' => ['nullable', 'date'],
            'is_active' => ['nullable', 'boolean'],
        ]);
        $data['code'] = strtoupper(trim($data['code']));
        $coupon = $id ? tap(Coupon::findOrFail($id))->update($data) : Coupon::create($data);

        return response()->json(['coupon' => $coupon], $id ? 200 : 201);
    }

    public function deleteCoupon(int $id): JsonResponse
    {
        Coupon::findOrFail($id)->delete();

        return response()->json(['message' => 'Coupon deleted.']);
    }

    public function saveCategory(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:160'],
            'description' => ['nullable', 'string'],
            'icon' => ['nullable', 'string', 'max:60'],
        ]);
        $cat = Category::create([
            'name' => strip_tags($data['name']),
            'slug' => Str::slug($data['name']),
            'description' => $data['description'] ?? null,
            'icon' => $data['icon'] ?? 'Layers',
            'is_active' => true,
        ]);

        return response()->json(['category' => $cat], 201);
    }

    public function users(Request $request): JsonResponse
    {
        $query = User::withCount('orders');
        if ($role = $request->query('role')) {
            $query->where('role_type', $role);
        }

        return response()->json($query->latest()->paginate(30));
    }

    public function createStaff(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'unique:users,email'],
            'phone' => ['nullable', 'string', 'max:32'],
            'role_type' => ['required', 'in:admin,sales,editor'],
            'password' => ['required', Password::min(10)->mixedCase()->numbers()->symbols()],
        ]);

        $user = User::create([
            'name' => strip_tags($data['name']),
            'email' => strtolower(trim($data['email'])),
            'phone' => $data['phone'] ?? null,
            'company' => 'Alfa Energy Tech (Pvt) Ltd',
            'role_type' => $data['role_type'],
            'password' => Hash::make($data['password']),
            'email_verified_at' => now(),
            'is_active' => true,
        ]);
        $user->syncRoles([$data['role_type']]);

        AuditLog::record('staff.created', 'user', $user->id, null, ['email' => $user->email, 'role' => $user->role_type], $request->user(), $request);

        return response()->json(['user' => $user], 201);
    }

    public function auditLogs(Request $request): JsonResponse
    {
        $query = AuditLog::query()->latest('created_at');
        if ($action = $request->query('action')) {
            $query->where('action', 'like', '%'.$action.'%');
        }

        return response()->json($query->paginate(40));
    }

    public function systemStatus(): JsonResponse
    {
        $hasProjects = Schema::hasTable('projects');
        $hasInquiries = Schema::hasTable('contact_inquiries');
        $hasBlogGallery = Schema::hasTable('blog_posts') && Schema::hasColumn('blog_posts', 'gallery');
        $hasGoogleReviews = Schema::hasTable('google_reviews');
        $hasPartnerReviews = Schema::hasTable('partner_reviews');
        $hasClientLogos = Schema::hasTable('client_logos');
        $projectsCount = $hasProjects ? Project::count() : 0;

        return response()->json([
            'projects_table' => $hasProjects,
            'inquiries_table' => $hasInquiries,
            'blog_gallery_column' => $hasBlogGallery,
            'google_reviews_table' => $hasGoogleReviews,
            'partner_reviews_table' => $hasPartnerReviews,
            'client_logos_table' => $hasClientLogos,
            'projects_count' => $projectsCount,
            'needs_sync' => ! ($hasProjects && $hasInquiries && $hasBlogGallery && $hasGoogleReviews && $hasPartnerReviews && $hasClientLogos) || $projectsCount === 0,
        ]);
    }

    public function runSystemSync(Request $request): JsonResponse
    {
        Artisan::call('migrate', ['--force' => true]);
        $migrateOutput = trim(Artisan::output());

        Artisan::call('legacy:import-projects');
        $importOutput = trim(Artisan::output());

        foreach (['config:clear', 'route:clear', 'view:clear'] as $cmd) {
            try {
                Artisan::call($cmd);
            } catch (\Throwable) {
                // Non-fatal on shared hosting
            }
        }

        $hasProjects = Schema::hasTable('projects');
        $hasInquiries = Schema::hasTable('contact_inquiries');
        $hasBlogGallery = Schema::hasTable('blog_posts') && Schema::hasColumn('blog_posts', 'gallery');
        $hasGoogleReviews = Schema::hasTable('google_reviews');
        $hasPartnerReviews = Schema::hasTable('partner_reviews');
        $hasClientLogos = Schema::hasTable('client_logos');
        $projectsCount = $hasProjects ? Project::count() : 0;

        AuditLog::record(
            'system.migrated_and_synced',
            'system',
            null,
            null,
            ['projects_count' => $projectsCount, 'google_reviews_table' => $hasGoogleReviews, 'partner_reviews_table' => $hasPartnerReviews, 'client_logos_table' => $hasClientLogos],
            $request->user(),
            $request
        );

        return response()->json([
            'message' => 'Database migrations applied, portfolio projects synced, and caches cleared.',
            'projects_count' => $projectsCount,
            'migrate_output' => $migrateOutput,
            'import_output' => $importOutput,
            'status' => [
                'projects_table' => $hasProjects,
                'inquiries_table' => $hasInquiries,
                'blog_gallery_column' => $hasBlogGallery,
                'google_reviews_table' => $hasGoogleReviews,
                'partner_reviews_table' => $hasPartnerReviews,
                'client_logos_table' => $hasClientLogos,
                'projects_count' => $projectsCount,
                'needs_sync' => ! ($hasProjects && $hasInquiries && $hasBlogGallery && $hasGoogleReviews && $hasPartnerReviews && $hasClientLogos) || $projectsCount === 0,
            ],
        ]);
    }
}
