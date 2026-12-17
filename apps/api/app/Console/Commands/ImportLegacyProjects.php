<?php

namespace App\Console\Commands;

use App\Models\Project;
use App\Models\SiteSetting;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\File;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class ImportLegacyProjects extends Command
{
    protected $signature = 'legacy:import-projects';

    protected $description = 'Import legacy alfa.lk portfolio projects, project galleries, and About Us client logos, and sync permissions.';

    public function handle(): int
    {
        $uploadsRoot = rtrim((string) env('LEGACY_UPLOADS_PATH', ''), '/\\');
        $projectMediaRoot = public_path('media/projects');
        File::ensureDirectoryExists($projectMediaRoot);

        // 1. Ensure projects.manage permission exists and is assigned
        $perm = Permission::firstOrCreate(['name' => 'projects.manage', 'guard_name' => 'web']);
        foreach (['owner', 'admin', 'editor'] as $roleName) {
            if ($role = Role::where('name', $roleName)->first()) {
                $role->givePermissionTo($perm);
            }
        }

        // 2. Sync accurate company contact metadata from alfa.lk
        $company = SiteSetting::getValue('company', []);
        SiteSetting::setValue('company', array_merge(is_array($company) ? $company : [], [
            'name' => 'Alfa Energy Tech (Pvt) Ltd',
            'tagline' => 'Powering The Future, Today!',
            'address' => 'No: 18, Campbell Place, Dehiwala, 10350, Sri Lanka',
            'phone' => '+94 11 244 9944',
            'phone_secondary' => '+94 11 271 7617',
            'whatsapp' => '+94 70 744 9944',
            'mobile_secondary' => '+94 77 768 8628',
            'email' => 'info@alfa.lk',
            'website' => 'https://alfa.lk',
        ]), 'company');

        // 3. Curated real projects migrated from alfa.lk/portfolio (preserving all real installations & photos)
        $projects = [
            [
                'legacy_wp_id' => 22479,
                'title' => 'Lanka Hospitals — 10 kVA Online UPS & Isolation Transformer',
                'slug' => 'lanka-hospitals-10kva-online-ups-isolation-transformer',
                'category' => 'UPS Systems',
                'client_name' => 'Lanka Hospitals (via Elixir Healthcare)',
                'location' => 'Colombo 05, Sri Lanka',
                'capacity' => '10 kVA / 10 kW + 10 kVA Isolation',
                'completed_date' => '2025-07',
                'summary' => 'Mission-critical medical power protection engineered for SNIBE diagnostic laboratory analyzers, pairing a True Online 10 kVA UPS with a dedicated 10 kVA Galvanic Isolation Transformer.',
                'description' => '<p>Alfa Energy Tech engineered and commissioned a medical-grade power protection architecture at <strong>Lanka Hospitals</strong> in partnership with <strong>Elixir Healthcare</strong>. The installation powers sensitive <strong>SNIBE (Shenzhen New Industries Biomedical Engineering)</strong> diagnostic laboratory systems where even millisecond disturbances or neutral-earth noise can compromise clinical precision.</p><p>By coupling a 10 kVA / 10 kW True Online Double-Conversion UPS with a dedicated 10 kVA Galvanic Isolation Transformer, the laboratory now operates on ultra-clean, zero-transfer-time sine wave power isolated from grid harmonics and transients.</p>',
                'highlights' => [
                    '10 kVA / 10 kW True Online Double-Conversion UPS for 0 ms zero-transfer backup',
                    'Dedicated 10 kVA Galvanic Isolation Transformer for electrical noise & surge suppression',
                    'Engineered specifically for SNIBE clinical diagnostic laboratory power standards',
                    'End-to-end site power audit, clean cabling, commissioning, and load validation',
                ],
                'equipment_used' => ['10 kVA True Online UPS', '10 kVA Galvanic Isolation Transformer', 'VRLA Battery Bank', 'Medical Surge Protection'],
                'metrics' => [
                    ['label' => 'System Rating', 'value' => '10 kVA / 10 kW'],
                    ['label' => 'Transfer Time', 'value' => '0 ms Online'],
                    ['label' => 'Isolation Class', 'value' => '10 kVA Galvanic'],
                    ['label' => 'Sector', 'value' => 'Healthcare & Diagnostics'],
                ],
                'featured_src' => '2025/07/4.png',
                'gallery_src' => ['2025/07/4.png', '2025/07/1.png', '2025/07/2.png', '2025/07/3.png', '2025/07/5.png', '2025/07/6.png', '2025/07/7.png'],
                'is_featured' => true,
                'sort_order' => 1,
            ],
            [
                'legacy_wp_id' => 22923,
                'title' => 'Park Land Building BPO — Parallel 10 kVA Online UPS & 32A STS',
                'slug' => 'park-land-building-bpo-parallel-10kva-ups-sts',
                'category' => 'UPS Systems',
                'client_name' => 'Enterprise BPO Operations — Park Land Building',
                'location' => 'Colombo 02, Sri Lanka',
                'capacity' => 'Parallel 10 kVA Online UPS + 32A STS',
                'completed_date' => '2026-01',
                'summary' => 'High-availability N+1 parallel Online UPS deployment integrated with a 32A Static Transfer Switch (STS) to guarantee zero-downtime continuity for 24/7 BPO operations.',
                'description' => '<p>For a 24/7 international BPO center operating inside Colombo’s <strong>Park Land Building</strong>, any single point of failure in power delivery directly impacts global service SLAs.</p><p>Alfa Energy Tech deployed an <strong>Alfa Energy 10 kVA Online UPS Parallel System</strong> paired with a high-speed <strong>32A Static Transfer Switch (STS)</strong>. This dual-bus redundant architecture ensures instantaneous failover, continuous voltage conditioning, and seamless maintainability without ever interrupting live agent workstations or core network racks.</p>',
                'highlights' => [
                    'Parallel 10 kVA True Online UPS architecture delivering N+1 redundancy',
                    '32A Static Transfer Switch (STS) for automatic dual-source failover',
                    'Zero-downtime continuity for 24/7 voice, server, and fiber network racks',
                    'Hot-maintainable bypass design for uninterrupted preventive servicing',
                ],
                'equipment_used' => ['Alfa Energy 10 kVA Parallel UPS', '32A Static Transfer Switch (STS)', 'External Battery Cabinets', 'Dual-Bus Distribution'],
                'metrics' => [
                    ['label' => 'Architecture', 'value' => 'N+1 Parallel Redundant'],
                    ['label' => 'Transfer Switch', 'value' => '32A High-Speed STS'],
                    ['label' => 'Availability', 'value' => '99.99% Uptime'],
                    ['label' => 'Sector', 'value' => 'Enterprise BPO & IT'],
                ],
                'featured_src' => '2026/01/BPO-with-Alfa-Energy-10KVA-STS-.png',
                'gallery_src' => ['2026/01/BPO-with-Alfa-Energy-10KVA-STS-.png'],
                'is_featured' => true,
                'sort_order' => 2,
            ],
            [
                'legacy_wp_id' => 22451,
                'title' => 'LECO Werahera Branch — 10 kVA / 10 kW Utility Power Protection',
                'slug' => 'leco-werahera-branch-10kva-ups-system',
                'category' => 'UPS Systems',
                'client_name' => 'Lanka Electricity Company (LECO)',
                'location' => 'Werahera, Sri Lanka',
                'capacity' => '10 kVA / 10 kW Unity Power Factor',
                'completed_date' => '2025-07',
                'summary' => 'Turnkey 10 kVA / 10 kW Online UPS installation supporting critical customer service terminals, billing servers, and utility dispatch systems at LECO Werahera.',
                'description' => '<p>Trusted by Sri Lanka’s own electricity distribution leader, Alfa Energy Tech designed and installed a <strong>10 kVA / 10 kW Unity Power Factor Online UPS</strong> at the <strong>LECO Werahera Branch Office</strong>.</p><p>The system safeguards mission-critical customer care counters, metering infrastructure, and IT server rooms against grid sags, harmonic distortion, and sudden switching transients.</p>',
                'highlights' => [
                    'Unity Power Factor (PF 1.0) 10 kVA / 10 kW Online Double-Conversion UPS',
                    'Full branch IT, billing, and SCADA/communications load protection',
                    'Engineered battery bank sized for seamless generator changeover bridging',
                    'Clean industrial switchgear integration meeting utility safety codes',
                ],
                'equipment_used' => ['10 kVA / 10 kW Online UPS', 'Deep-Cycle VRLA Battery Bank', 'Maintenance Bypass Panel'],
                'metrics' => [
                    ['label' => 'Capacity', 'value' => '10 kVA / 10 kW (PF 1.0)'],
                    ['label' => 'Client', 'value' => 'LECO Utility Branch'],
                    ['label' => 'Waveform', 'value' => 'Pure Sine Wave < 2% THD'],
                    ['label' => 'Sector', 'value' => 'Energy & Utilities'],
                ],
                'featured_src' => '2025/07/LECO-1.png',
                'gallery_src' => ['2025/07/LECO-1.png', '2025/07/LECO2.png', '2025/07/LECO3.png'],
                'is_featured' => true,
                'sort_order' => 3,
            ],
            [
                'legacy_wp_id' => 22057,
                'title' => 'Excell Grafi — Neo Plus 10 kVA / 10 kW Industrial Print UPS',
                'slug' => 'excell-grafi-neo-plus-10kva-ups-installation',
                'category' => 'UPS Systems',
                'client_name' => 'Excell Grafi (Pvt) Ltd',
                'location' => 'Colombo, Sri Lanka',
                'capacity' => '10 kVA / 10 kW Neo Plus',
                'completed_date' => '2024-11',
                'summary' => 'Alfa Energy Neo Plus 10 kVA / 10 kW UPS protecting wide-format commercial printers, design workstations, servers, and CCTV networks from costly mid-run outages.',
                'description' => '<p>In high-volume commercial printing and graphic production, a sudden power blip mid-print ruins expensive media rolls and risks printhead damage. Alfa Energy Tech deployed an <strong>Alfa Energy Neo Plus 10 kVA / 10 kW Online UPS</strong> for <strong>Excell Grafi</strong>.</p><p>Working closely with their technical team, we integrated the UPS cleanly into their electrical distribution so all wide-format printers, RIP servers, design workstations, and CCTV security systems stay online without interruption.</p>',
                'highlights' => [
                    'Alfa Energy Neo Plus 10 kVA / 10 kW Online UPS with high overload tolerance',
                    'Protects large-format commercial printers, RIP servers, and CCTV systems',
                    'Eliminates spoiled print runs and voltage-induced printhead failures',
                    'Scalable battery rack architecture for future studio expansion',
                ],
                'equipment_used' => ['Alfa Energy Neo Plus 10 kVA UPS', 'Industrial Battery Rack', 'Surge Arrestor Distribution'],
                'metrics' => [
                    ['label' => 'Model', 'value' => 'Alfa Neo Plus 10 kVA'],
                    ['label' => 'Protected Load', 'value' => 'Large-Format Printers & IT'],
                    ['label' => 'Power Factor', 'value' => '1.0 Unity Output'],
                    ['label' => 'Sector', 'value' => 'Commercial Printing'],
                ],
                'featured_src' => '2024/11/IMG_7307-2-scaled.jpeg',
                'gallery_src' => ['2024/11/IMG_7307-2-scaled.jpeg', '2024/11/IMG_7220-1-scaled.jpeg', '2024/11/IMG_7223-1-scaled.jpeg', '2024/11/IMG_7223-2-scaled.jpeg'],
                'is_featured' => false,
                'sort_order' => 4,
            ],
            [
                'legacy_wp_id' => 21846,
                'title' => 'LECO Maharagama Branch — Enterprise 10 kVA / 10 kW UPS System',
                'slug' => 'leco-maharagama-branch-10kva-ups-system',
                'category' => 'UPS Systems',
                'client_name' => 'Lanka Electricity Company (LECO)',
                'location' => 'Maharagama, Sri Lanka',
                'capacity' => '10 kVA / 10 kW Online UPS',
                'completed_date' => '2024-10',
                'summary' => 'Enterprise-grade 10 kVA / 10 kW UPS backup implementation delivering continuous power conditioning for LECO Maharagama’s office, server, and communications infrastructure.',
                'description' => '<p>Alfa Energy Tech executed a full-facility <strong>10 kVA / 10 kW Online UPS</strong> deployment for the <strong>LECO Maharagama Branch</strong> to safeguard servers, VoIP communication systems, and customer service workstations.</p><p>Engineered for high efficiency and low heat dissipation, the installation provides complete isolation against voltage fluctuations, brownouts, and grid surges while keeping room for future capacity expansion.</p>',
                'highlights' => [
                    'High-capacity 10 kVA / 10 kW Online UPS covering full branch critical loads',
                    'Seamless integration with existing electrical switchgear and IT network',
                    'Real-time LCD diagnostics and intelligent battery management',
                    'Scalable architecture engineered for minimal energy losses',
                ],
                'equipment_used' => ['10 kVA / 10 kW Online UPS', 'Sealed VRLA Battery String', 'Dedicated UPS Sub-DB'],
                'metrics' => [
                    ['label' => 'Rated Output', 'value' => '10 kVA / 10 kW'],
                    ['label' => 'Branch', 'value' => 'LECO Maharagama'],
                    ['label' => 'Efficiency', 'value' => 'Up to 96% ECO'],
                    ['label' => 'Sector', 'value' => 'Energy & Utilities'],
                ],
                'featured_src' => '2024/10/sa.jpeg',
                'gallery_src' => ['2024/10/sa.jpeg'],
                'is_featured' => false,
                'sort_order' => 5,
            ],
            [
                'legacy_wp_id' => 21428,
                'title' => '6 kW Single-Phase Rooftop Solar Installation',
                'slug' => '6kw-single-phase-solar-installation-project',
                'category' => 'Solar Energy',
                'client_name' => 'Residential & Commercial Solar Client',
                'location' => 'Western Province, Sri Lanka',
                'capacity' => '6 kW Single-Phase Grid-Tied',
                'completed_date' => '2024-10',
                'summary' => 'High-yield 6 kW single-phase rooftop solar PV deployment engineered with precision tilt orientation, smart inverter telemetry, and full CEB/LECO net-metering compliance.',
                'description' => '<p>Beginning with a detailed solar irradiance and shading assessment, Alfa Energy Tech delivered a turnkey <strong>6 kW Single-Phase Solar PV System</strong> tailored to maximize daily kWh harvest across Sri Lanka’s tropical conditions.</p><p>Using high-efficiency monocrystalline solar arrays, corrosion-resistant aluminum racking, and a smart grid-tied inverter with live mobile monitoring, the client significantly reduced monthly utility expenditure while achieving cleaner energy independence.</p>',
                'highlights' => [
                    'Precision rooftop shading analysis and optimal azimuth/tilt mounting',
                    '6 kW high-efficiency single-phase smart solar inverter with live cloud telemetry',
                    'Weatherproof DC/AC SPD surge protection and earthing architecture',
                    'Substantial reduction in monthly grid electricity bills and carbon footprint',
                ],
                'equipment_used' => ['6 kW Single-Phase Solar Inverter', 'High-Efficiency Mono PV Panels', 'AC/DC Protection Box', 'Anodized Aluminum Mounting'],
                'metrics' => [
                    ['label' => 'Solar Output', 'value' => '6 kW Single Phase'],
                    ['label' => 'Est. Monthly Yield', 'value' => '720 – 810 kWh'],
                    ['label' => 'Monitoring', 'value' => 'Real-Time Smart App'],
                    ['label' => 'Sector', 'value' => 'Renewable Solar'],
                ],
                'featured_src' => '2024/10/PHOTO-2024-08-25-13-13-35.jpg',
                'gallery_src' => ['2024/10/PHOTO-2024-08-25-13-13-35.jpg', '2024/10/PHOTO-2024-08-25-13-13-34.jpg', '2024/10/PHOTO-2024-08-25-13-13-36.jpg'],
                'is_featured' => true,
                'sort_order' => 6,
            ],
            [
                'legacy_wp_id' => 21417,
                'title' => 'Solis Smart Grid Solar Array Deployment',
                'slug' => 'solis-smart-grid-solar-installation',
                'category' => 'Solar Energy',
                'client_name' => 'Commercial & Residential Energy Client',
                'location' => 'Colombo District, Sri Lanka',
                'capacity' => 'Solis Smart Inverter Array',
                'completed_date' => '2024-10',
                'summary' => 'Complete solar PV generation system powered by Solis smart grid-management inverters with high conversion efficiency, weatherproof racking, and real-time generation tracking.',
                'description' => '<p>For this solar installation, Alfa Energy Tech delivered an end-to-end renewable energy system centered around <strong>Solis high-efficiency inverters</strong> and precision-mounted solar modules designed for decades of reliable tropical operation.</p><p>Our engineers executed structural roof load evaluation, UV-stabilized conduit routing, and smart inverter commissioning so the client can track real-time power generation and grid export directly from their smartphone.</p>',
                'highlights' => [
                    'Solis inverter featuring advanced grid management & MPPT tracking',
                    'High conversion efficiency with real-time digital yield monitoring',
                    'Marine-grade weatherproof mounting and UV-protected DC cabling',
                    'Measurable carbon footprint reduction and fast ROI payback',
                ],
                'equipment_used' => ['Solis Smart Inverter', 'High-Efficiency Solar Array', 'DC Isolator & SPD', 'Wi-Fi Data Logger'],
                'metrics' => [
                    ['label' => 'Inverter Brand', 'value' => 'Solis Smart MPPT'],
                    ['label' => 'Protection', 'value' => 'IP65 Weatherproof'],
                    ['label' => 'Telemetry', 'value' => '24/7 Yield Tracking'],
                    ['label' => 'Sector', 'value' => 'Renewable Solar'],
                ],
                'featured_src' => '2024/10/PHOTO-2024-08-25-13-12-01.jpg',
                'gallery_src' => ['2024/10/PHOTO-2024-08-25-13-12-01.jpg', '2024/10/PHOTO-2024-08-25-13-12-00.jpg', '2024/10/PHOTO-2024-08-25-13-12-02.jpg'],
                'is_featured' => false,
                'sort_order' => 7,
            ],
            [
                'legacy_wp_id' => 21821,
                'title' => 'Luxury Apartment Complex — Thermal & Acoustic AC Insulation',
                'slug' => 'luxury-apartment-ac-thermal-insulation',
                'category' => 'Air Conditioning',
                'client_name' => 'Luxury Residential Apartment Complex',
                'location' => 'Colombo, Sri Lanka',
                'capacity' => 'Multi-Unit HVAC Piping & Thermal Shield',
                'completed_date' => '2024-10',
                'summary' => 'Comprehensive HVAC refrigerant line insulation and acoustic dampening across a modern luxury apartment complex to slash cooling losses and reduce electricity consumption.',
                'description' => '<p>Alfa Energy Tech completed a multi-zone <strong>Air Conditioning Thermal & Acoustic Insulation</strong> project across a premier luxury apartment complex in Colombo.</p><p>By installing high-density closed-cell elastomeric insulation across concealed refrigerant copper lines, condensate drains, and distribution runs, the project eliminated condensation drip hazards, reduced mechanical vibration noise, and substantially lowered HVAC compressor energy draw.</p>',
                'highlights' => [
                    'High-density closed-cell thermal insulation minimizing cooling energy losses',
                    'Acoustic dampening across concealed HVAC runs for whisper-quiet living',
                    'Condensation and moisture barrier preventing ceiling & wall damage',
                    'Long-life UV and wear-resistant cladding supporting green building goals',
                ],
                'equipment_used' => ['Closed-Cell Elastomeric Insulation', 'Insulated Copper Refrigerant Piping', 'Condensate Drainage Shielding', 'HVAC Commissioning'],
                'metrics' => [
                    ['label' => 'Scope', 'value' => 'Multi-Floor Apartment HVAC'],
                    ['label' => 'Energy Impact', 'value' => 'Reduced Thermal Loss'],
                    ['label' => 'Acoustic Rating', 'value' => 'Sound-Dampened Runs'],
                    ['label' => 'Sector', 'value' => 'HVAC & Building Tech'],
                ],
                'featured_src' => '2024/10/WhatsApp-Image-2024-10-11-at-7.30.57-AM.jpeg',
                'gallery_src' => [
                    '2024/10/WhatsApp-Image-2024-10-11-at-7.30.57-AM.jpeg',
                    '2024/10/WhatsApp-Image-2024-10-11-at-7.30.54-AM.jpeg',
                    '2024/10/WhatsApp-Image-2024-10-11-at-7.30.55-AM.jpeg',
                    '2024/10/WhatsApp-Image-2024-10-11-at-7.30.56-AM.jpeg',
                    '2024/10/WhatsApp-Image-2024-10-11-at-7.30.58-AM.jpeg',
                    '2024/10/WhatsApp-Image-2024-10-11-at-7.30.59-AM.jpeg',
                    '2024/10/WhatsApp-Image-2024-10-11-at-7.31.00-AM.jpeg',
                    '2024/10/WhatsApp-Image-2024-10-11-at-7.31.03-AM.jpeg',
                    '2024/10/WhatsApp-Image-2024-10-11-at-7.31.05-AM.jpeg',
                ],
                'is_featured' => false,
                'sort_order' => 8,
            ],
        ];

        $imported = 0;
        foreach ($projects as $item) {
            $featuredUrl = $this->copyProjectMedia($uploadsRoot, $item['featured_src']);
            $galleryUrls = [];
            foreach ($item['gallery_src'] as $gSrc) {
                $copied = $this->copyProjectMedia($uploadsRoot, $gSrc);
                if ($copied && ! in_array($copied, $galleryUrls, true)) {
                    $galleryUrls[] = $copied;
                }
            }

            Project::updateOrCreate(
                ['legacy_wp_id' => $item['legacy_wp_id']],
                [
                    'title' => $item['title'],
                    'slug' => $item['slug'],
                    'category' => $item['category'],
                    'client_name' => $item['client_name'],
                    'location' => $item['location'],
                    'capacity' => $item['capacity'],
                    'completed_date' => $item['completed_date'],
                    'summary' => $item['summary'],
                    'description' => $item['description'],
                    'highlights' => $item['highlights'],
                    'equipment_used' => $item['equipment_used'],
                    'metrics' => $item['metrics'],
                    'featured_image' => $featuredUrl,
                    'gallery' => $galleryUrls,
                    'is_featured' => $item['is_featured'],
                    'status' => 'published',
                    'sort_order' => $item['sort_order'],
                    'seo_title' => $item['title'].' | Alfa Energy Tech Projects',
                    'seo_description' => substr($item['summary'], 0, 155),
                ]
            );
            $imported++;
        }

        // 4. Copy real client logos & About Us visual into storefront public folder
        $storefrontPublic = realpath(base_path('../storefront/public'));
        if ($storefrontPublic && $uploadsRoot) {
            $clientsDir = $storefrontPublic.DIRECTORY_SEPARATOR.'clients';
            $aboutDir = $storefrontPublic.DIRECTORY_SEPARATOR.'about';
            File::ensureDirectoryExists($clientsDir);
            File::ensureDirectoryExists($aboutDir);

            $aboutHeroSrc = $uploadsRoot.DIRECTORY_SEPARATOR.'2026/04/About-US-page.png';
            if (File::exists($aboutHeroSrc)) {
                File::copy($aboutHeroSrc, $aboutDir.DIRECTORY_SEPARATOR.'hero-about.png');
            }

            $clientAssets = [
                'srilankan-airlines.svg' => '2025/10/Srilankan-Airlines-Logo.svg',
                'leco.png' => '2024/11/Leco.png',
                'ceb.svg' => '2026/04/CEB.svg',
                'lanka-hospitals.png' => '2025/10/lanka-hosptils-png.png',
                'moh.png' => '2025/10/MOH3.png',
                'kings-hospital.png' => '2025/10/kings-.png',
                'orange-electric.svg' => '2026/04/Ornage-Elc.svg',
                'ceylon-tea.png' => '2025/10/ceylon-tea.png',
                'martin-baur.png' => '2025/10/martin-baur.png',
                'macson.png' => '2025/10/macson.png',
                'orit.png' => '2024/11/orit.png',
                'hiru.svg' => '2026/04/Hiru.svg',
                'aa.svg' => '2025/10/AA.svg',
                'gps.jpg' => '2024/10/GPS.jpg',
            ];

            $copiedClients = 0;
            foreach ($clientAssets as $destName => $relSrc) {
                $srcPath = $uploadsRoot.DIRECTORY_SEPARATOR.str_replace('/', DIRECTORY_SEPARATOR, $relSrc);
                if (File::exists($srcPath)) {
                    File::copy($srcPath, $clientsDir.DIRECTORY_SEPARATOR.$destName);
                    $copiedClients++;
                }
            }
            $this->info("Copied {$copiedClients} verified client logos to storefront/public/clients.");
        }

        $this->info("Imported {$imported} portfolio projects successfully!");

        return self::SUCCESS;
    }

    private function copyProjectMedia(string $uploadsRoot, string $relativePath): ?string
    {
        if (! $relativePath) {
            return null;
        }

        $cleanRel = 'projects/'.ltrim(str_replace('\\', '/', $relativePath), '/');
        $dest = public_path('media/'.$cleanRel);

        // On live servers (e.g. Hostinger), committed media already exists in public/media/projects/
        if (File::exists($dest)) {
            return '/media/'.$cleanRel;
        }

        if (! $uploadsRoot) {
            return '/media/'.$cleanRel;
        }

        $src = $uploadsRoot.DIRECTORY_SEPARATOR.str_replace('/', DIRECTORY_SEPARATOR, $relativePath);
        if (! File::exists($src)) {
            $this->warn("Missing source media: {$relativePath}");

            return null;
        }

        File::ensureDirectoryExists(dirname($dest));
        File::copy($src, $dest);

        return '/media/'.$cleanRel;
    }
}
