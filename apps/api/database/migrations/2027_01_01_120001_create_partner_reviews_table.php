<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('partner_reviews')) {
            Schema::create('partner_reviews', function (Blueprint $table) {
                $table->id();
                $table->string('author_name', 160);
                $table->string('role_title', 160)->nullable();
                $table->string('company_name', 190);
                $table->string('company_logo', 500)->nullable();
                $table->unsignedTinyInteger('rating')->default(5);
                $table->string('project_tag', 120)->nullable();
                $table->text('quote');
                $table->boolean('is_visible')->default(true);
                $table->integer('sort_order')->default(0);
                $table->timestamps();
            });
        }

        if (DB::table('partner_reviews')->count() === 0) {
            $now = now();
            $seed = [
                [
                    'author_name' => 'Mr. Muhammedh Rishan',
                    'role_title' => 'Operations & Facility Partner',
                    'company_name' => 'Redlines Shipping & Logistics (Pvt) Ltd',
                    'company_logo' => null,
                    'rating' => 5,
                    'project_tag' => 'HVAC & Installation',
                    'quote' => 'Over three years of working with Alfa Energy Tech, their consistency has been outstanding. During our office relocation, their skilled technicians delivered the entire air-conditioning scope on a tight deadline without compromising workmanship. We strongly recommend Director Mr. Anas and his engineering team.',
                    'is_visible' => true,
                    'sort_order' => 1,
                ],
                [
                    'author_name' => 'Mr. Himaz Ramiz',
                    'role_title' => 'Managing Director',
                    'company_name' => 'Global Consumer Products (Pvt) Ltd',
                    'company_logo' => null,
                    'rating' => 5,
                    'project_tag' => 'UPS & Batteries',
                    'quote' => 'We rely on UPS systems, industrial batteries, and air conditioners supplied and maintained by Alfa Energy Tech. Their product reliability, competitive pricing, and responsive after-sales technical support make them our preferred long-term energy partner.',
                    'is_visible' => true,
                    'sort_order' => 2,
                ],
                [
                    'author_name' => 'Excell Grafix Management',
                    'role_title' => 'Executive Management',
                    'company_name' => 'Excell Grafix (Pvt) Ltd',
                    'company_logo' => null,
                    'rating' => 5,
                    'project_tag' => '10 kVA Online UPS',
                    'quote' => 'Since Alfa Energy Tech commissioned our 10 kVA Online UPS system, our large-format printing presses and servers have experienced rock-solid power stability even through grid outages. Seamless execution from audit to handover.',
                    'is_visible' => true,
                    'sort_order' => 3,
                ],
            ];

            foreach ($seed as $row) {
                DB::table('partner_reviews')->insert(array_merge($row, [
                    'created_at' => $now,
                    'updated_at' => $now,
                ]));
            }
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('partner_reviews');
    }
};
