<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('client_logos')) {
            Schema::create('client_logos', function (Blueprint $table) {
                $table->id();
                $table->string('name', 160);
                $table->string('logo_url', 500);
                $table->boolean('is_visible')->default(true);
                $table->integer('sort_order')->default(0);
                $table->timestamps();
            });
        }

        if (DB::table('client_logos')->count() === 0) {
            $now = now();
            $initial = [
                ['name' => 'SriLankan Airlines', 'logo_url' => '/clients/srilankan-airlines.svg'],
                ['name' => 'LECO', 'logo_url' => '/clients/leco.png'],
                ['name' => 'Lanka Hospitals', 'logo_url' => '/clients/lanka-hospitals.png'],
                ['name' => 'Kings Hospital', 'logo_url' => '/clients/kings-hospital.png'],
                ['name' => 'Orange Electric', 'logo_url' => '/clients/orange-electric.svg'],
                ['name' => 'Ceylon Tea', 'logo_url' => '/clients/ceylon-tea.png'],
                ['name' => 'A. Baur & Co. / Martin Baur', 'logo_url' => '/clients/martin-baur.png'],
                ['name' => 'Macson', 'logo_url' => '/clients/macson.png'],
                ['name' => 'Orit Apparels', 'logo_url' => '/clients/orit.png'],
                ['name' => 'Hiru Media Network', 'logo_url' => '/clients/hiru.svg'],
                ['name' => 'AA Partner', 'logo_url' => '/clients/aa.svg'],
                ['name' => 'GPS Partner', 'logo_url' => '/clients/gps.jpg'],
            ];

            foreach ($initial as $idx => $row) {
                DB::table('client_logos')->insert([
                    'name' => $row['name'],
                    'logo_url' => $row['logo_url'],
                    'is_visible' => true,
                    'sort_order' => $idx + 1,
                    'created_at' => $now,
                    'updated_at' => $now,
                ]);
            }
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('client_logos');
    }
};
