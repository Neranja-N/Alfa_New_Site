<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('google_reviews')) {
            Schema::create('google_reviews', function (Blueprint $table) {
                $table->id();
                $table->string('external_id', 120)->nullable()->unique();
                $table->string('author_name', 160);
                $table->string('author_meta', 190)->nullable();
                $table->string('author_avatar', 500)->nullable();
                $table->unsignedTinyInteger('rating')->default(5);
                $table->string('relative_time', 80)->nullable();
                $table->timestamp('reviewed_at')->nullable();
                $table->text('comment');
                $table->text('owner_reply')->nullable();
                $table->json('photos')->nullable();
                $table->string('topic', 100)->nullable();
                $table->string('source', 30)->default('google');
                $table->boolean('is_featured')->default(true);
                $table->boolean('is_visible')->default(true);
                $table->integer('sort_order')->default(0);
                $table->timestamps();
            });
        }

        if (Schema::hasTable('site_settings')) {
            $exists = DB::table('site_settings')->where('key', 'google_reviews_config')->exists();
            if (! $exists) {
                DB::table('site_settings')->insert([
                    'key' => 'google_reviews_config',
                    'group' => 'google_reviews',
                    'value' => json_encode([
                        'business_name' => 'Alfa Energy',
                        'rating' => 4.9,
                        'total_reviews' => 103,
                        'maps_url' => 'https://maps.google.com/maps?cid=15978281395682250189',
                        'write_review_url' => 'https://search.google.com/local/writereview?placeid=ChIJWV38sgatC60RzY3f1kVCvt0',
                        'place_id' => 'ChIJWV38sgatC60RzY3f1kVCvt0',
                        'api_key' => '',
                        'oauth_client_id' => '524357214407-p0pasmvm9lnfvbf0egtbepd58n4qa1gl.apps.googleusercontent.com',
                        'oauth_client_secret_enc' => '',
                        'gbp_location_path' => 'accounts/103974941624312264508/locations/4544559668343085009',
                        'gbp_location_title' => 'Alfa Energy',
                        'auto_sync' => true,
                        'last_synced_at' => null,
                    ]),
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }
        }

        if (DB::table('google_reviews')->count() === 0) {
            $now = now();
            $initial = array (
  0 => 
  array (
    'external_id' => 'gbp-AbFvOqlPdJ9lj2ARJOuGTnUs2KffMY9UZo7D8HEGDEVqQIPJP5abiEO59JJN_7QExLCB4VXm7XaRvQ',
    'author_name' => 'Faizer Khan',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a-/ALV-UjUSTmTk6k4zaaKQfX92jzDCwMaIoIRHjWyP4pgiEGqVVmiZjiDG=s120-c-rp-mo-br100',
    'rating' => 5,
    'relative_time' => '4 months ago',
    'reviewed_at' => '2026-08-04 01:44:53',
    'comment' => 'The price at Alfa is reasonable compare to  other places in the market

The technical team is highly committed and dedicated to complete the task

The company more care about the costumer and swiftly respond to the customer
request with different options by giving customers to chose the best option from his her perspective',
    'owner_reply' => 'Dear Mr.Khan, Thanks alot for the kind review about Alfa Energy and for selecting our Power backup Inverter/UPS system for mission critical applications.',
    'topic' => 'Inverter Backup',
    'source' => 'google',
    'sort_order' => 0,
  ),
  1 => 
  array (
    'external_id' => 'gbp-AbFvOqkoapsC8XAosStUOwvmzfWTDAitwbRGyPyT1cJ7qBwOrOM7KZRdydYzZv9MCZy0tkJbMDlT0w',
    'author_name' => 'RK Karu',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a/ACg8ocI-HNmRq4qAN1bNFBPATyqtHlW57pyaqwjFgZ-KoumkVAp4Yg=s120-c-rp-mo-br100',
    'rating' => 5,
    'relative_time' => '4 months ago',
    'reviewed_at' => '2026-07-30 12:47:23',
    'comment' => 'Many thanks to Anas and the Alfa energy tech team. I was in need for a proper UPS that could output pure sine wave to sustain my desktop setup during video and audio production sessions. Anas and the team were very helpful in finding the right UPS for my setup. Communication was excellent and a proper demonstration was provided on how the system works. I highly recommend Alfa energy for anyone who is looking for a proper UPS.',
    'owner_reply' => 'Thank you for trust and awesome review. Anas and Alfa Enegy team are glad we could resolve your cable issue With our online Alfa Energy UPS power backup system. 

For any future energy or power related solution please get in touch with us. 
We are always here to help at www.alfa.lk',
    'topic' => 'UPS Systems',
    'source' => 'google',
    'sort_order' => 0,
  ),
  2 => 
  array (
    'external_id' => 'gbp-AbFvOqllSh2ohPynah7vVuNuCppJA10Evjt5bSfM-TiMTsgEv5DncXQ37MWddwJcpmWVCn1K1JOwsQ',
    'author_name' => 'Sulaxan 28',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a-/ALV-UjVBegqh4CA5Tc9ICm0d-ThJsgeCj5IBnYZQdcsmRtG5B-rsdX4=s120-c-rp-mo-br100',
    'rating' => 5,
    'relative_time' => '5 months ago',
    'reviewed_at' => '2026-07-13 13:07:10',
    'comment' => 'It’s a great place to collect your goods. Their customer support service has been excellent.',
    'owner_reply' => 'Thanks alot',
    'topic' => NULL,
    'source' => 'google',
    'sort_order' => 0,
  ),
  3 => 
  array (
    'external_id' => 'gbp-AbFvOqmQQVOdSUgjNm5DF1A-PfaWcj1DYuuoQAFsGFsZJKBz5JvXCb2RZCVjLvoReQs8zKg3bwYE8g',
    'author_name' => 'Inshirah Dawood',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a/ACg8ocIA5w72w8YGXuyD-aylvns9ZsPYA2w7penxz1hG7R8qrWpJ9A=s120-c-rp-mo-br100',
    'rating' => 5,
    'relative_time' => '5 months ago',
    'reviewed_at' => '2026-06-30 07:20:10',
    'comment' => 'I purchased my a/c  units from them and also had my solar inverter installed by their team. I’m extremely happy with both their products and their exceptional before and after sales service. They are always prompt with servicing and inspections, never causing unnecessary delays. Their professionalism, reliability, and excellent customer care hv been outstanding. I highly recommend them to anyone looking for quality products and dependable service.',
    'owner_reply' => 'Thanks alot for the trust kept on us',
    'topic' => 'Solar & Inverter',
    'source' => 'google',
    'sort_order' => 0,
  ),
  4 => 
  array (
    'external_id' => 'gbp-AbFvOqnY7Ym4SN1k4d68yvDd229POT62xnY96EBJEvV16IR__HKqNnyDJYDYFkIjONTB4nomZMGR',
    'author_name' => 'Kavindu Lakshan',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a/ACg8ocI_Nxa1q4RIhLXwgC-uDQ-oLeHRfub6J5cxZR3vrtWe6BuHYQ=s120-c-rp-mo-br100',
    'rating' => 5,
    'relative_time' => '6 months ago',
    'reviewed_at' => '2026-06-18 12:13:25',
    'comment' => 'We have been purchasing UPS systems and UPS batteries from this company, and we are very satisfied with their service. They provide quality products, competitive pricing, and excellent customer support. Their staff is professional, responsive, and always willing to assist. We highly recommend them to anyone looking for reliable UPS solutions and batteries.
Thank you for your excellent service.',
    'owner_reply' => 'Thanks a lot for the support and trust on us',
    'topic' => 'UPS & Batteries',
    'source' => 'google',
    'sort_order' => 0,
  ),
  5 => 
  array (
    'external_id' => 'gbp-AbFvOqnr4-72idw-Xs-gOTER7-_2EQ8YM_pKIz8r3osBzTw1bOB8_36fFMkkB8qgRbU2BhhvUasltA',
    'author_name' => 'sn computer',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a-/ALV-UjVp6_ky-MqPW4Kls8ELn7DdU6fBQhr5OZIxK20_Jun2O_PyuXM=s120-c-rp-mo-br100',
    'rating' => 5,
    'relative_time' => '6 months ago',
    'reviewed_at' => '2026-06-16 16:51:38',
    'comment' => 'Highly Recommended ❤️',
    'owner_reply' => 'Thanks alot for the extended support and trust on us and selecting our Alfa Energy UPS System and  Alfa Energy Batteries.',
    'topic' => 'UPS & Batteries',
    'source' => 'google',
    'sort_order' => 0,
  ),
  6 => 
  array (
    'external_id' => 'gbp-AbFvOqk45DOYUf8gtR246poXV01DiGcMkPHYfvmMUDtoclrggF1vTX8ctXJgWLM3SX5DpG9hVZbr',
    'author_name' => 'Flex Computer Solutions',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a-/ALV-UjXim05G4hvCmE6AyEv5nSV-Rnub98awrOTYOHiOY2NHyFwfQ9A=s120-c-rp-mo-br100',
    'rating' => 5,
    'relative_time' => '6 months ago',
    'reviewed_at' => '2026-06-15 10:33:31',
    'comment' => 'Excellent service from Alfa Energy Tech. They provide reliable backup solutions with high-quality products and professional customer support. The team was helpful throughout the purchasing process, and the products were delivered as promised. Highly recommended for anyone looking for dependable power backup solutions.',
    'owner_reply' => 'Thanks alot for the support extended',
    'topic' => NULL,
    'source' => 'google',
    'sort_order' => 0,
  ),
  7 => 
  array (
    'external_id' => 'gbp-AbFvOqmjRaLihPM61UfYN_sq06Nb32NCyFxI3b_0-KCfW64Z_MNEFhuwi5k1SCLKu4MqsgVbeYA2JQ',
    'author_name' => 'Yahya Mowlana',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a-/ALV-UjV3oU2eX9vpp5vWm9TGX-BuUZrFOLsV62l9-wqKbqEIOFw1rjbO=s120-c-rp-mo-ba12-br100',
    'rating' => 4,
    'relative_time' => '6 months ago',
    'reviewed_at' => '2026-06-07 14:15:19',
    'comment' => 'Very informative response will be received,  for all for all battery, inverter, solar solutions. Good service too!',
    'owner_reply' => 'Thanks a lot',
    'topic' => 'Solar & Inverter',
    'source' => 'google',
    'sort_order' => 0,
  ),
  8 => 
  array (
    'external_id' => 'gbp-AbFvOqnt6TIsEUSKjb_IfmFUsXvI_mDvrgBUz9pu5C4_9TuP6rnf4YoDk8Y4QnU3-VVgBkS057yb',
    'author_name' => 'saara faslin',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a-/ALV-UjVMe_OPJ0G8lNvdZPp5Us194eNeGDSXAjCEaM1XpmPH_0RK60B0Hg=s120-c-rp-mo-br100',
    'rating' => 5,
    'relative_time' => '6 months ago',
    'reviewed_at' => '2026-06-04 09:33:52',
    'comment' => 'Reliable products, excellent service!
Really happy with Alfa Energy Tech. The team was professional and helpful from start to finish. The UPS systems are top-notch — reliable and efficient. After-sales support has been great too. Highly recommend!',
    'owner_reply' => 'Thanks a lot',
    'topic' => 'UPS Systems',
    'source' => 'google',
    'sort_order' => 0,
  ),
  9 => 
  array (
    'external_id' => 'gbp-AbFvOqmb30TWaj_nOiNdJf3rzDaophtp_YZ0zGYZagd0MYzgRKOynwRQZr8ecOYN0HtkUzbDV-qsxw',
    'author_name' => 'Randunu Chandrasekara',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a-/ALV-UjUSpVKC3-nEa0S8u0caUz68n9GJdWawvWop51qVFIJlUNA-RTpktg=s120-c-rp-mo-ba12-br100',
    'rating' => 5,
    'relative_time' => '7 months ago',
    'reviewed_at' => '2026-05-12 08:23:45',
    'comment' => 'Highly recommended...',
    'owner_reply' => 'Thanks alot',
    'topic' => NULL,
    'source' => 'google',
    'sort_order' => 0,
  ),
  10 => 
  array (
    'external_id' => 'gbp-AbFvOqkwYs-3flQlxFbclVhqGc9NCuxFtqnma4C8uYl7evYm9m2D05nLYFklQOiFkW00R19qtBGBXA',
    'author_name' => 'Suneth Pathirana',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a-/ALV-UjU60IjjdqLfuVzgi_Sj4xAtsNUjYCLoiPd7a7ICmQZ-k8kMYG_x=s120-c-rp-mo-br100',
    'rating' => 5,
    'relative_time' => '8 months ago',
    'reviewed_at' => '2026-04-22 01:14:10',
    'comment' => 'Absolutely suburb service. Highly recommended.',
    'owner_reply' => 'Thanks a lot',
    'topic' => NULL,
    'source' => 'google',
    'sort_order' => 0,
  ),
  11 => 
  array (
    'external_id' => 'gbp-AbFvOqkX23_0Wkf6k4Y9hJCEVkY4NMO5AzNN75Am1scadgwuRQXlwBvZmEMjVnps_110iKWVJvMI',
    'author_name' => 'Ujitha Assala Arachchi',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a/ACg8ocJMwLSr56QkgBcdc8vAEvAD1UaOT3F_sqOUhj3C6PgAhsRJTg=s120-c-rp-mo-ba12-br100',
    'rating' => 5,
    'relative_time' => '8 months ago',
    'reviewed_at' => '2026-04-06 06:43:48',
    'comment' => 'Professional service was given to setup my power backup with customised options like 1KW inverter and two 65AH batteries. After sale support too is being given right no too. I recommend Alfa Solution for your power backup solutions highly.',
    'owner_reply' => 'Thanks a lot for selecting our Alfa Energy inverter and battery backup system. For your location.',
    'topic' => 'Inverter Backup',
    'source' => 'google',
    'sort_order' => 0,
  ),
  12 => 
  array (
    'external_id' => 'gbp-AbFvOqkjfAK8zLxNs55p2dD51uR7zxHrDZeHzJ2XnfN_4IguY1PFQjUoUOo-ayZsHNvaKQkcRj_O',
    'author_name' => 'Manoj Dissanayake',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a-/ALV-UjXT-rYhJTrgLgBlSqH7mJpLrTkzCzGgO5Vt6ZPxBKbLK1ToTrsN=s120-c-rp-mo-br100',
    'rating' => 5,
    'relative_time' => '8 months ago',
    'reviewed_at' => '2026-03-31 10:49:44',
    'comment' => 'Fast delivery, great service, and really friendly staff.',
    'owner_reply' => 'Thanks Alot',
    'topic' => NULL,
    'source' => 'google',
    'sort_order' => 0,
  ),
  13 => 
  array (
    'external_id' => 'gbp-AbFvOqlkpLLH6mpkXO-LTWmfHX0XU9PsMYTD4gB7OE9J9-MWz9jr6Mj-RA-R9Xz1vrpFudQObd8L5A',
    'author_name' => 'Yoshan Fernando',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a/ACg8ocJ1E8WJ3TqqzmVUpYpoHOY6veRvqIsD1-R462xDOZO8l8FvMQ=s120-c-rp-mo-br100',
    'rating' => 5,
    'relative_time' => '9 months ago',
    'reviewed_at' => '2026-03-26 08:12:33',
    'comment' => 'Found contact through FB. Happy about the professional and reliable service.',
    'owner_reply' => 'Thanks alot sir',
    'topic' => NULL,
    'source' => 'google',
    'sort_order' => 0,
  ),
  14 => 
  array (
    'external_id' => 'gbp-AbFvOqn0RIl6mGa_K98S5pCq-XPcRBuzoE-_x81_dA0M4rtIZq5Q_q6okqop5AHK-pn5KQGAk4SgPg',
    'author_name' => 'himaz ramiz',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a/ACg8ocJPBYmiyE1I2xZWjEAsseX9UijbAQ0if740sLNGjv9ZOMUIww=s120-c-rp-mo-ba12-br100',
    'rating' => 5,
    'relative_time' => '10 months ago',
    'reviewed_at' => '2026-02-08 04:00:04',
    'comment' => 'We have been working with this air conditioning company for the past three years, and our experience has consistently been excellent. During our recent office relocation, their team did a great job handling the entire AC work efficiently and professionally.

The technicians were highly skilled, cooperative, and ensured that all work was completed within the short deadline given to them, without compromising on quality. Their commitment and attention to detail really stood out.

We highly recommend the services of Mr. Anas, the Director of the company, for his professionalism and reliable support.

– Redlines Shipping and Logistics Pvt. Ltd.',
    'owner_reply' => 'Appreciate your trust on us for all your cooling requirements.',
    'topic' => 'HVAC Solutions',
    'source' => 'google',
    'sort_order' => 0,
  ),
  15 => 
  array (
    'external_id' => 'gbp-AbFvOqnF_MB9m5Q2UkRblqhPqPF8cEg3zOwrGaM72g_Jq8D8gAPwB-6TIVJVJr0zS9blpn0UIb_Cfg',
    'author_name' => 'asif badoordeen',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a-/ALV-UjVN-u08g7B15rWmrpyyx6pajemve6hwwPZwqs3LSTntkRn1E7nu=s120-c-rp-mo-br100',
    'rating' => 5,
    'relative_time' => '10 months ago',
    'reviewed_at' => '2026-02-06 03:05:48',
    'comment' => 'Uninterrupted power solutions you can trust',
    'owner_reply' => 'Thanks Alot',
    'topic' => NULL,
    'source' => 'google',
    'sort_order' => 0,
  ),
  16 => 
  array (
    'external_id' => 'gbp-AbFvOqnJy2QLhdTM2SwJVr_sOoKhXgQBaj_pns-sXQg-zEUVJOoQH1THp1KJqTSCBwontcPzDk1bow',
    'author_name' => 'feroze kamal',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a-/ALV-UjVOlTgC-IRZj8nVOAjPDS7ZZHVWw3JuDR5FI4u0ANoyRVYBUxCk=s120-c-rp-mo-ba12-br100',
    'rating' => 5,
    'relative_time' => '10 months ago',
    'reviewed_at' => '2026-02-03 07:14:11',
    'comment' => 'Arranged to fix the ac in short time. Completed installation and cleaned up the debris. Courteous field workers.',
    'owner_reply' => 'Thanks a lot sir',
    'topic' => NULL,
    'source' => 'google',
    'sort_order' => 0,
  ),
  17 => 
  array (
    'external_id' => 'gbp-AbFvOqmUdc1JXeHcaB4_a8x_WGO9MBiuPO0mmPUaS9hqxWZw5qTjrkzmKRrIMY58QLrQ-EhbbbzJ',
    'author_name' => 'Rizwan Thahir',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a/ACg8ocKv453ROCckWFWm4Rua6kY1ceLKpvyYL26bmSN86DgJxX79D90=s120-c-rp-mo-br100',
    'rating' => 5,
    'relative_time' => '10 months ago',
    'reviewed_at' => '2026-01-31 15:03:19',
    'comment' => 'I had an excellent experience with Alfa Energy Tech for their UPS solutions. The team was extremely professional and took the time to understand our power backup requirements before recommending the most suitable system. Their technical knowledge and attention to detail really stood out.

From consultation to installation, everything was handled smoothly and efficiently. The UPS system has been performing reliably, giving us complete peace of mind during power interruptions. I truly appreciate their prompt service, clear communication, and commitment to quality. Highly recommend Alfa Energy Tech for anyone looking for dependable UPS and power backup solutions.',
    'owner_reply' => 'Thanks Alot',
    'topic' => 'UPS Systems',
    'source' => 'google',
    'sort_order' => 0,
  ),
  18 => 
  array (
    'external_id' => 'gbp-AbFvOqkAR26dvboRYniWLOkxyrkO2VMz4vCXCa-3IcGuMbtzPu72Rrox3_ZaHtL_hEtGcxA86kW2xQ',
    'author_name' => 'Meli Att',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a/ACg8ocJ0Z5odId12d6xEf0aSLWSIyhbwaIB5DOB7EYbvVmoQ5HPHZw=s120-c-rp-mo-br100',
    'rating' => 5,
    'relative_time' => '10 months ago',
    'reviewed_at' => '2026-01-29 06:13:17',
    'comment' => 'Great quality items, super fast delivery, and very friendly staff. They respond quickly and are always helpful. Highly recommended',
    'owner_reply' => 'Thanks a lot for selecting our Alfa Energy UPS’s for your esteem organisation. And relying on UPS and battery replacement repair for other brands too.',
    'topic' => 'UPS & Batteries',
    'source' => 'google',
    'sort_order' => 0,
  ),
  19 => 
  array (
    'external_id' => 'gbp-AbFvOqn8qX1GURlC2zrfrQMVKOaMMqZTP_wcVqsYzl-RKy1a0wCtT37qin6c4lODgf0BeT-6Lb2g',
    'author_name' => 'Gihan Lakshan Wijesinghe',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a-/ALV-UjUGIBlJw8sDnK8RXCo2hWWL9P_4kxNKr0oVWdJodPbDeOje7Mw=s120-c-rp-mo-ba12-br100',
    'rating' => 5,
    'relative_time' => '11 months ago',
    'reviewed_at' => '2026-01-07 11:50:41',
    'comment' => 'Super customer service and perfect batteries durable highly recommend Alfa Energy',
    'owner_reply' => 'Thanks a lot sir hope to see you soon',
    'topic' => 'Battery Backup',
    'source' => 'google',
    'sort_order' => 0,
  ),
  20 => 
  array (
    'external_id' => 'gbp-AbFvOqn39Op7Yh7K4i_eIhWYBjYxd5MeA3LNNpEG_iKd6ba4AeLBVOQGOi42LeiD52tnTF8EE1HQjQ',
    'author_name' => 'Muhammedh Rishan',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a-/ALV-UjXeFsmyCgHczyjy7yAhTCfDMmlHy7-fvtMelFFPrn5mRqKlhfRG=s120-c-rp-mo-br100',
    'rating' => 5,
    'relative_time' => '1 year ago',
    'reviewed_at' => '2025-12-15 04:51:04',
    'comment' => 'We are extremely satisfied with the service provided by Alfa Energy Tech (Pvt) Ltd. Their team demonstrated outstanding professionalism and efficiency by supplying and installing the new UPS within the same day. The installation process was smooth, well-organized, and completed without any disruption to our operations.
The technical staff was knowledgeable, responsive, and ensured that all our requirements were clearly explained and met. Their prompt turnaround time and commitment to quality truly set them apart. We highly appreciate their dedication and would confidently recommend Alfa Energy Tech (Pvt) Ltd for reliable and timely power solutions.
For an Emabssy',
    'owner_reply' => 'Thanks a lot Sir',
    'topic' => 'UPS Systems',
    'source' => 'google',
    'sort_order' => 0,
  ),
  21 => 
  array (
    'external_id' => 'gbp-AbFvOqneQM2YbVcv3LgmJ_D2EVrfE05MmiAsBvgFqF9c6hmX9i6KbXs5GwwlhzqI4xEonqGlLGx6',
    'author_name' => 'kalana prakash',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a/ACg8ocKG9Egk6p5rStq5kyW6RdYjCDXmbAnJQekMVgno4OMTnr5krQ=s120-c-rp-mo-br100',
    'rating' => 5,
    'relative_time' => '1 year ago',
    'reviewed_at' => '2025-11-13 05:56:40',
    'comment' => 'Excellent  customer service.Highly recomonded place to buy power backup  related items.',
    'owner_reply' => 'Thanks alot sir',
    'topic' => NULL,
    'source' => 'google',
    'sort_order' => 0,
  ),
  22 => 
  array (
    'external_id' => 'gbp-AbFvOqn-MHTeDfphWIaWJFIL7VnBIsux18h5SIbOxrW4N7PH0hiLCIKLGUqjmSUxP8Vc1srKZ0IdeA',
    'author_name' => 'Frank Peacock',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a-/ALV-UjWnOlJntwO_5X5bA6xrH1XAJjOZpn8BR6IOjLM6bZumU9zaNZk=s120-c-rp-mo-br100',
    'rating' => 5,
    'relative_time' => '1 year ago',
    'reviewed_at' => '2025-11-05 08:46:09',
    'comment' => 'Quick turnaround on repair of Turkish UPS',
    'owner_reply' => 'Thanks Alot sir',
    'topic' => 'UPS Systems',
    'source' => 'google',
    'sort_order' => 0,
  ),
  23 => 
  array (
    'external_id' => 'gbp-AbFvOqmfGa9QlfZEpuWBmInAQNlS60KWSxF2F1Vrprq4rUJ8tcED1-PmLmqrH4zYNU0IzC4CHOjMOA',
    'author_name' => 'Lakindu Akash',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a-/ALV-UjXh0blQCB_e9otwFNKKIGjkKTlZn731QGFXVdlYOyz6UismS1NKqQ=s120-c-rp-mo-ba12-br100',
    'rating' => 5,
    'relative_time' => '1 year ago',
    'reviewed_at' => '2025-10-30 14:52:39',
    'comment' => 'Good service and reasonable price. Got my inverter repaired.',
    'owner_reply' => 'Thanks alot',
    'topic' => 'Inverter Backup',
    'source' => 'google',
    'sort_order' => 0,
  ),
  24 => 
  array (
    'external_id' => 'gbp-AbFvOqnphF7BmSdvcnD3CLPBXOQiYL-rbz2wLvp3qdxRiF3GW_vreuq16qS86SiZo6OKmLeg6vxEnQ',
    'author_name' => 'Sithijaya Wijesinghe',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a/ACg8ocK6KJJx7Lh2B8L2ViLWrBPmURFM7q9lUrFWJ0OXNVkU8nHCdko=s120-c-rp-mo-br100',
    'rating' => 5,
    'relative_time' => '1 year ago',
    'reviewed_at' => '2025-10-23 06:43:44',
    'comment' => 'Best items , best service , Friendly staff and quality products... Highly recommend 🙌🏽♥️',
    'owner_reply' => 'Thanks Alot',
    'topic' => NULL,
    'source' => 'google',
    'sort_order' => 0,
  ),
  25 => 
  array (
    'external_id' => 'gbp-AbFvOqmQpxWK12loRUw-_KbpyO7qyaRy4YjVZ37RViWfPcity82YqjU1LXMPJO8dnEprJblymF9s',
    'author_name' => 'Ganidu Sanshana',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a-/ALV-UjUt4Ho-FYOv-uzDa8ciXwjtOUPWeln4ydzSapAi3pYq7cfZhQw=s120-c-rp-mo-br100',
    'rating' => 5,
    'relative_time' => '1 year ago',
    'reviewed_at' => '2025-10-03 09:21:49',
    'comment' => 'Alfa Energy Tech supplied and installed a 2kVA Isolation Transformer with a 2kVA Neo Plus UPS for our medical testing labs. Excellent quality equipment, smooth installation, and reliable service – highly recommended',
    'owner_reply' => 'Thanks alot',
    'topic' => 'Isolation Transformers',
    'source' => 'google',
    'sort_order' => 0,
  ),
  26 => 
  array (
    'external_id' => 'gbp-AbFvOqk9PFQE1JlnKGJOt23awOQid4t3ZseWMDu9ivePKJDaOH6PJTCCYYFU49KfXgwtqc70Y7cC',
    'author_name' => 'Gunasekaralage Chathuranga',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a-/ALV-UjWTAiQvCDPaFgZNtgCQm9ToqtfhI2ZKbSGIl55qFdKNKP-ftXWA=s120-c-rp-mo-br100',
    'rating' => 5,
    'relative_time' => '1 year ago',
    'reviewed_at' => '2025-09-27 06:32:28',
    'comment' => 'Alfa Energy Tech is a company that really cares about its customers. Their follow-up, support, and dedication to providing quality service are impressive. I am very satisfied with their work.',
    'owner_reply' => 'Thanks a lot',
    'topic' => NULL,
    'source' => 'google',
    'sort_order' => 0,
  ),
  27 => 
  array (
    'external_id' => 'gbp-AbFvOqkIHxAty7hxhdNA5Pt1todskhJfrzLKMq0Lzrftgf0j4_kELxo98ju_Oc5-5VpNhGS2R7I0Uw',
    'author_name' => 'Ahmed Ifhaam',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a-/ALV-UjXf6aJdx9OOlNvn0kmUSigDcJt95UeXF4iMwNBh7VBhvSxhrnk=s120-c-rp-mo-br100',
    'rating' => 5,
    'relative_time' => '1 year ago',
    'reviewed_at' => '2025-09-26 13:53:25',
    'comment' => 'I purchased a UPS from this shop over the phone, and I’m really happy with the experience. The support was excellent—both before the purchase and during the setup. They didn’t just push the most expensive option, but instead took the time to understand my needs and recommend a value-for-money solution. Delivery was super fast too—I received the device the very next day, even though I live on the other side of the island. Highly recommended!',
    'owner_reply' => 'Thanks alot',
    'topic' => 'UPS Systems',
    'source' => 'google',
    'sort_order' => 0,
  ),
  28 => 
  array (
    'external_id' => 'gbp-AbFvOqn5g5cwWp6tkY2m4o-L1bLT_hdfj3yNX6mhVLRWyI-FLcmC7lGuCEquueusAFKjJ9UTwKRP',
    'author_name' => 'enjoy for your channel',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a-/ALV-UjW6Ni3AcBuOY9hNyNoAUqACjqMBRCmGpzzDGegb8xT4C7QXibk=s120-c-rp-mo-br100',
    'rating' => 5,
    'relative_time' => '1 year ago',
    'reviewed_at' => '2025-09-26 10:10:33',
    'comment' => 'The staff at Alfa Energy Tech are knowledgeable and friendly. They explained things clearly, provided the right solutions, and made the whole process very easy for me. Highly recommended.',
    'owner_reply' => 'Thanks 🙏',
    'topic' => NULL,
    'source' => 'google',
    'sort_order' => 0,
  ),
  29 => 
  array (
    'external_id' => 'gbp-AbFvOqkxmF5iEI9sEtsb8XCuKjRNjAGZSf75c7YKeys7N2Lf-yOcQih7c2quelh5In6PjgGF6PNi',
    'author_name' => 'haafil hakeem',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a/ACg8ocIuQT9rMo0xHGqeP79WKcJ6cFv4LMUsN_YlSHFyh4Ayu7bestg=s120-c-rp-mo-br100',
    'rating' => 5,
    'relative_time' => '1 year ago',
    'reviewed_at' => '2025-09-26 06:01:35',
    'comment' => 'Working with Alfa Energy Tech (Pvt) Ltd was a smooth experience from start to finish. They are professional, reliable, and focused on giving the best outcome. I will definitely recommend them to others.',
    'owner_reply' => 'Thanks a lot sir',
    'topic' => NULL,
    'source' => 'google',
    'sort_order' => 0,
  ),
  30 => 
  array (
    'external_id' => 'gbp-AbFvOqmwehVH79zk2BlMUxf7WpERBZujzuDc1ElrIq4R2F2aWKq7Gr_BTXVew6ksTbWNnquuwVlR4A',
    'author_name' => 'Sudesh Kumar',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a/ACg8ocLm7N8GqtElI-WjSr7XqwGsI8tPUQYozuFUS_lwclYfpN30Xg=s120-c-rp-mo-br100',
    'rating' => 5,
    'relative_time' => '1 year ago',
    'reviewed_at' => '2025-09-26 05:37:29',
    'comment' => 'I am really impressed with the efficiency of Alfa Energy Tech. They understood my requirements clearly and delivered exactly what I expected. Their customer support is also excellent, always ready to help',
    'owner_reply' => 'Thanks a lot',
    'topic' => NULL,
    'source' => 'google',
    'sort_order' => 0,
  ),
  31 => 
  array (
    'external_id' => 'gbp-AbFvOqlt0Owl9GMR152k7dyO8-a0qgJCw5lugSDYEcVmG5NQN0pm2JnkINAM1rYoKhsTCRL8RZ3L3A',
    'author_name' => 'Mohammed Riyas',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a/ACg8ocI4BuaTE3ruY-yZEzfvEzJohWrrOzXx5ckmq1FKhP902bYyiw=s120-c-rp-mo-br100',
    'rating' => 5,
    'relative_time' => '1 year ago',
    'reviewed_at' => '2025-09-26 04:52:12',
    'comment' => 'They provides outstanding service with a personal touch. The team is dedicated, and their commitment to quality is very clear. I appreciate their timely delivery and professional approach.',
    'owner_reply' => 'Thanks a lot',
    'topic' => NULL,
    'source' => 'google',
    'sort_order' => 0,
  ),
  32 => 
  array (
    'external_id' => 'gbp-AbFvOql5nJb5f0Nc3rSJt7FRkCEAXyreOSDinBeleepHD51x8FvHjqViKsH3GWFlDHWZtqICqbzu',
    'author_name' => 'suneth fernando',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a-/ALV-UjVkKf76Q1_L8hBLPfOpqUHYE88KSlZIyfnZanETKzcUEceArRY=s120-c-rp-mo-br100',
    'rating' => 5,
    'relative_time' => '1 year ago',
    'reviewed_at' => '2025-09-25 15:20:26',
    'comment' => 'This company is a true professional in the industry. Alfa Energy Tech not only provides reliable solutions but also builds lasting relationships with clients. I am grateful for their dedication and excellent service.',
    'owner_reply' => 'Thanks a lot and looking forward to see you again',
    'topic' => NULL,
    'source' => 'google',
    'sort_order' => 0,
  ),
  33 => 
  array (
    'external_id' => 'gbp-AbFvOqmNWejQPxRrZxPcfwGlyOQm1QUh3490sfWL7O8DksVjFWzWsp36LQcTFfHrW418o8UmbSOldQ',
    'author_name' => 'Prasanna Senanayeke',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a-/ALV-UjXBJ9Ltqb6AKVpxeCubAyWcB93pFKNTLybDrxjfKSnWPz2CfCk=s120-c-rp-mo-br100',
    'rating' => 5,
    'relative_time' => '1 year ago',
    'reviewed_at' => '2025-09-25 08:30:42',
    'comment' => 'Sachintha was very professional. He quickly installed the new UPS and connected all the peripherals. Great job!',
    'owner_reply' => 'Thanks a lot',
    'topic' => 'UPS Systems',
    'source' => 'google',
    'sort_order' => 0,
  ),
  34 => 
  array (
    'external_id' => 'gbp-AbFvOqkR5KCOfijB5JZk3FSIGGXDsAz6Dwi_k27sJC7YkGVXS7eWEpIR6RXXgE5znVbZKdNPG7-b',
    'author_name' => 'Kumudu Kumara',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a/ACg8ocJ_XCZyDiqIT6DjgMySNi4oUSoO87cL4kqhiBY0saea82KS8g=s120-c-rp-mo-br100',
    'rating' => 5,
    'relative_time' => '1 year ago',
    'reviewed_at' => '2025-09-25 04:47:22',
    'comment' => 'I had a great experience working with Alfa Energy Tech. The staff is knowledgeable and approachable, and they always respond quickly to any questions. The service is reliable, and I can see that they genuinely care about customer satisfaction.',
    'owner_reply' => 'Thanks a lot',
    'topic' => NULL,
    'source' => 'google',
    'sort_order' => 0,
  ),
  35 => 
  array (
    'external_id' => 'gbp-AbFvOqll_OIrxT8PoZAy3KvVf2RtTS50pt3A1yQPmKy9oDgkTIun24QN1gkcYFcU2ZQViwMkl00sig',
    'author_name' => 'LAKMINA FERNANDO (LAKY Fdo)',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a-/ALV-UjWXR1LSsSOCGq6XJNfGJKfPeThzTZ4YWcx77NiGfXNUi-92KRT0=s120-c-rp-mo-ba12-br100',
    'rating' => 5,
    'relative_time' => '1 year ago',
    'reviewed_at' => '2025-07-28 06:48:49',
    'comment' => 'Highly recommended seller. Very good service. I went to buy a UPS battery. The prices are really fair. Friendly staff.',
    'owner_reply' => 'Thanks Alot',
    'topic' => 'UPS & Batteries',
    'source' => 'google',
    'sort_order' => 0,
  ),
  36 => 
  array (
    'external_id' => 'gbp-AbFvOqkKI99O5gQrb69g2sci4AIDsterWtpU0W0L94fjfb9hsdpl9AE2NlIU4wKy8emQrM62U4u_zA',
    'author_name' => 'Add Packs',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a/ACg8ocJxpVcvrchaKIhRQX4zDThfXgPGm2K_-MIPHm-sv4E2fbOZbw=s120-c-rp-mo-br100',
    'rating' => 5,
    'relative_time' => '1 year ago',
    'reviewed_at' => '2025-07-24 12:30:38',
    'comment' => 'Superb service',
    'owner_reply' => 'Thanks',
    'topic' => NULL,
    'source' => 'google',
    'sort_order' => 0,
  ),
  37 => 
  array (
    'external_id' => 'gbp-AbFvOqkv4__IbBJZ9WPYE4Gbwlsl0bPtAgH0Jo81WQtQsIuPpAaLh2iEj0-A-Q0eqHy0yAmqXiqGsw',
    'author_name' => 'Namith Nimlaka',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a-/ALV-UjWUBAXWpKHUQnZZTmXvyoHE-bp5pkg1_VSC9rSQBWgOGbHf8Aao=s120-c-rp-mo-br100',
    'rating' => 5,
    'relative_time' => '1 year ago',
    'reviewed_at' => '2025-07-22 09:02:43',
    'comment' => 'Perfect quality product and as requested, sent basically same day',
    'owner_reply' => 'Thanks alot',
    'topic' => NULL,
    'source' => 'google',
    'sort_order' => 0,
  ),
  38 => 
  array (
    'external_id' => 'gbp-AbFvOqnaOyy1WxzF_PQXFDe7B8FT6sdBKSWW8b0_aMOiT1a2jSE9aqbjU32TiZDXJXu-J6tFWb7gXw',
    'author_name' => 'Rajeeva Madhuranga',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a-/ALV-UjUny6N3IH0lSq1B7lgGpC-QWY9If-SdtYP8eN_sT_fysgOjuWkn=s120-c-rp-mo-ba12-br100',
    'rating' => 5,
    'relative_time' => '1 year ago',
    'reviewed_at' => '2025-07-16 19:31:57',
    'comment' => 'Friendly staff and fast service. Highly recommended.',
    'owner_reply' => 'Thank you and we value your trust on us',
    'topic' => NULL,
    'source' => 'google',
    'sort_order' => 0,
  ),
  39 => 
  array (
    'external_id' => 'gbp-AbFvOqmIQgdgHGtGUNqs_mU0g3QEpKJzuhi_wvEu5v8I3Ls6OxNmBnaffvuWXkkhqqWW4ugpMo4oGA',
    'author_name' => 'Viththiananth Thillairasen',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a-/ALV-UjVASo2Ec3Hxi69PX_hqK9ttkti56ooUWFjS4s5sF9A4vQXL81aQ=s120-c-rp-mo-br100',
    'rating' => 5,
    'relative_time' => '1 year ago',
    'reviewed_at' => '2025-07-15 11:04:28',
    'comment' => 'Very responsive and professional. Came on time and do the job perfectly. Good attitude.',
    'owner_reply' => 'Thanks a lot sir',
    'topic' => NULL,
    'source' => 'google',
    'sort_order' => 0,
  ),
  40 => 
  array (
    'external_id' => 'gbp-AbFvOqmnaooIYgN__eacJJFLuUpWIlpxqgrlA5hUAUsFU5lYg8-Wxevod9WVcp1dR_4_wMfhuAtR',
    'author_name' => 'Sharon Nadarjah',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a-/ALV-UjXPOtzOSvGFKiXvneZlSRI5Bjdz8TGLFEYUvwOAsKrW2H1YQuz5=s120-c-rp-mo-br100',
    'rating' => 5,
    'relative_time' => '1 year ago',
    'reviewed_at' => '2025-07-12 09:00:19',
    'comment' => 'This morning, I called Alpha Energy Tech for an urgent AC service, and I was impressed from the start. The owner promptly scheduled a team despite their tight schedule, ensuring my unit was serviced without delay.

The technicians were professional, skilled, and meticulous they thoroughly inspected the AC before and after servicing. What stood out was their clean and tidy work ethic; they carefully handled the unit’s removal and reinstallation, leaving no mess behind. Having used this AC for over 3 years and tried other companies in Colombo, I can confidently say none match their after service cleanliness and attention to detail.

The service was top-notch, value for money, and absolutely exceptional. I’m truly satisfied and will gladly be a loyal customer moving forward. Highly recommend Alpha Energy Tech for anyone seeking reliable, high-quality AC maintenance!',
    'owner_reply' => 'Thanks a lot sir',
    'topic' => NULL,
    'source' => 'google',
    'sort_order' => 0,
  ),
  41 => 
  array (
    'external_id' => 'gbp-AbFvOqmE9imzry-jZt1m_pgPmXsSVMsscQwEfLevhVo4ZUMghpfCR-21tpIoiBfyZnvKSF2FWj9d4A',
    'author_name' => 'Shantha',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a-/ALV-UjU2I0mpd6Vl9KCUhPos-j0xOKM67SYbfQOlXmihGrq-9JwNZ0CnoQ=s120-c-rp-mo-br100',
    'rating' => 5,
    'relative_time' => '1 year ago',
    'reviewed_at' => '2025-06-24 11:06:12',
    'comment' => 'Detail oriented, professional service.',
    'owner_reply' => 'Thanks Alot Sir',
    'topic' => NULL,
    'source' => 'google',
    'sort_order' => 0,
  ),
  42 => 
  array (
    'external_id' => 'gbp-AbFvOqk8IuMq-4yi3AR8lf4fHxGT6upVKHHSzhHcDDKiK5r2FruU0WSywRVtsATHUZ3Y1x6_IUEF6Q',
    'author_name' => 'Charith Electronics',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a/ACg8ocLVxv5xxqLGlVoTwgcevz8jVYuO9z64eu93O38nyOuU-fIvQw=s120-c-rp-mo-ba12-br100',
    'rating' => 4,
    'relative_time' => '1 year ago',
    'reviewed_at' => '2025-05-31 07:42:52',
    'comment' => 'Quick response and fast delivery',
    'owner_reply' => 'Thanks alot',
    'topic' => NULL,
    'source' => 'google',
    'sort_order' => 0,
  ),
  43 => 
  array (
    'external_id' => 'gbp-AbFvOqlsHeO8pqdvWT7q01VAVHqCMvjEkYNd_8eXU4LpRig8UiaCNf7Fnaorp5iUK4g6Dmg-ka-m1Q',
    'author_name' => 'Duwin Senaweera',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a-/ALV-UjXpVA9d9OgGZE0u1yIMe4K9tv5ma9HEDnZrRGdB4pI8hnJb2WVC=s120-c-rp-mo-br100',
    'rating' => 5,
    'relative_time' => '1 year ago',
    'reviewed_at' => '2025-05-31 06:58:29',
    'comment' => 'Super service.',
    'owner_reply' => 'Thanks alot sir',
    'topic' => NULL,
    'source' => 'google',
    'sort_order' => 0,
  ),
  44 => 
  array (
    'external_id' => 'gbp-AbFvOqn5wuzFQNJqL2gwvFSFyQPKY2TgSzJXRucohL7kc5Zo12XaKqJA2P-Tfg7yIuLVP2xrMHSD',
    'author_name' => 'Ahamed Shariff',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a/ACg8ocKt8vajhnKSANZL25zohDeRxGBDYUbJvCK2Sk9LQBZOUyC17A=s120-c-rp-mo-br100',
    'rating' => 5,
    'relative_time' => '1 year ago',
    'reviewed_at' => '2025-05-28 12:28:02',
    'comment' => 'Excellent service we are satisfied with good service',
    'owner_reply' => 'Thanks a lot sir',
    'topic' => NULL,
    'source' => 'google',
    'sort_order' => 0,
  ),
  45 => 
  array (
    'external_id' => 'gbp-AbFvOqntC1hXbZcuBkQvgPtowM7bjyCwpEkllUVwQYJGXiUKnDeT5H86i_i2hx-NxPNR1-8PgUy14w',
    'author_name' => 'Fulail Hassen',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a-/ALV-UjXwJdMAHpsoiEcmaHSHu3k-9cZLr4dNa2pS9fCxtAIN3reeDzp1QQ=s120-c-rp-mo-br100',
    'rating' => 5,
    'relative_time' => '1 year ago',
    'reviewed_at' => '2025-05-27 07:40:11',
    'comment' => 'Longlisting power consumption. Its worth the price and i highly recommend the product.',
    'owner_reply' => 'Thanks a lot sir',
    'topic' => NULL,
    'source' => 'google',
    'sort_order' => 0,
  ),
  46 => 
  array (
    'external_id' => 'gbp-AbFvOqkEfxpzPgW7ZgQ6tsGLvMMMHSKCvTzBrc4oFs9Cg4IRnFL289jEAWs4sEDrv0HAGFodcizq',
    'author_name' => 'Fahd Fazli',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a/ACg8ocLvERYGEomomOkwY2wj-7iyP9ZFl3DHY-swQWRIse85RQC_Zw=s120-c-rp-mo-ba12-br100',
    'rating' => 5,
    'relative_time' => '1 year ago',
    'reviewed_at' => '2025-05-22 06:24:07',
    'comment' => 'Awesome Service - RRecommended
Value for Money',
    'owner_reply' => 'Thanks Alot',
    'topic' => NULL,
    'source' => 'google',
    'sort_order' => 0,
  ),
  47 => 
  array (
    'external_id' => 'gbp-AbFvOqkGRsRc1Zix7YyINi8JQ8Raa_vYioHQsgacN7aWDceE2jjwCv9F93tGAbyoRYCMwtEgWlXGlQ',
    'author_name' => 'Athula Ranwala',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a-/ALV-UjXgMdvm0d7M-pQ8yEC0spmz2xIfDUY_zbTUPXQbEqP5ynIw40d1=s120-c-rp-mo-br100',
    'rating' => 5,
    'relative_time' => '1 year ago',
    'reviewed_at' => '2025-05-20 06:45:04',
    'comment' => 'I recently purcahesd batteries for my roller  gate UPS , before installationn they checked the charging rate too. Gave one full year warrenty for the batteries. I  am extremely happy with the service and will recomend to any one.',
    'owner_reply' => 'Thank you Mr.Athula',
    'topic' => 'UPS & Batteries',
    'source' => 'google',
    'sort_order' => 0,
  ),
  48 => 
  array (
    'external_id' => 'gbp-AbFvOqldi76PQTC6i_Lr0wng8L1Qplp5UCDeFnWfhT1tOaaOvL0vHbEjcoGPjSuQ096j4rxVuWTubw',
    'author_name' => 'himath nenuka',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a-/ALV-UjV4HdgC9dCtyQZQR0sItZAOWhsW1elFVAbhuAHn_gH8Y94LqOAgnw=s120-c-rp-mo-br100',
    'rating' => 5,
    'relative_time' => '1 year ago',
    'reviewed_at' => '2025-05-17 05:06:48',
    'comment' => 'Great service 10/10',
    'owner_reply' => 'Thanks a lot sir',
    'topic' => NULL,
    'source' => 'google',
    'sort_order' => 0,
  ),
  49 => 
  array (
    'external_id' => 'gbp-AbFvOqnI6ATq8QUvG7ErpCzqgtxo5O83my4Tp4RR-saug9YplXxPfGHKlaCHCoelVkLe0TTJlkVO',
    'author_name' => 'Chamikara Botejue',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a/ACg8ocLlDGARofLKWQDlbLO5ibu7tNHA38mKmtURmj9oRuaKRI2J7Q=s120-c-rp-mo-br100',
    'rating' => 5,
    'relative_time' => '1 year ago',
    'reviewed_at' => '2025-05-08 18:21:54',
    'comment' => 'Recently I purchased 12V 4.5Ah battery for my Geepas rechargeble fan .Intial battery size didnt fit in and after relaplaced the battery with right size in quick time.My special appreciation goes to Mr Anas Director/CEO.. Keep it up.Hoping to have continuous service.',
    'owner_reply' => 'Thanks A lot sir',
    'topic' => 'Battery Backup',
    'source' => 'google',
    'sort_order' => 0,
  ),
  50 => 
  array (
    'external_id' => 'gbp-AbFvOqlQTJNM979enAXDb40zTcGb5PD7NUvtyjP3G1EQ5eHa44yUSzsftd6cGqM87D5vQR19fbyp',
    'author_name' => 'rangana epa',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a/ACg8ocLerb0ZfXVVfnTorl8nU51C-MFS9y9GKGt44CWyyg6Tc4hRCQ=s120-c-rp-mo-br100',
    'rating' => 5,
    'relative_time' => '1 year ago',
    'reviewed_at' => '2025-04-22 10:46:03',
    'comment' => '"The Alfa Brand 12V,12Ah batteries used in the Thambapavani Wind Power Station have demonstrated reliable performance with consistent backup capacity for critical control systems. Their stable voltage output, durability under continuous operation, and low maintenance requirements make them highly suitable for renewable energy applications. These batteries ensure uninterrupted functionality of monitoring and control equipment, thereby supporting smooth and safe operation of the wind turbines."',
    'owner_reply' => 'Thanks A lot',
    'topic' => 'Battery Backup',
    'source' => 'google',
    'sort_order' => 0,
  ),
  51 => 
  array (
    'external_id' => 'gbp-AbFvOqmOGPffci7jZTMFDYdQrsdF0IG5HYgZ_sM-6tVJVlnIfiFroaB11c-RxfmRZnpfKXiTKPYISg',
    'author_name' => 'Mohamed Aroos',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a/ACg8ocLSDSXsyQh7UkpAZJpcsoPvmEq1c-VMkIF3PlF458qYuSOFxw=s120-c-rp-mo-br100',
    'rating' => 5,
    'relative_time' => '1 year ago',
    'reviewed_at' => '2025-04-20 14:14:41',
    'comment' => 'Good company and best costumer service.',
    'owner_reply' => 'Thanks alot',
    'topic' => NULL,
    'source' => 'google',
    'sort_order' => 0,
  ),
  52 => 
  array (
    'external_id' => 'gbp-AbFvOqkcA7vLu7eVQW-lWfAfcLjaXhNcmuVB3YAlXpbNy7yz7BwBNET3VNzUv2SKj8I-H2dEfF_X',
    'author_name' => 'Buddhika Srinarayana',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a-/ALV-UjUckMC_N8E49Ri4CtNyyKfKVVhP30qQj6m8mQi9LRJ1DNnMWOoj=s120-c-rp-mo-br100',
    'rating' => 5,
    'relative_time' => '1 year ago',
    'reviewed_at' => '2025-04-16 08:27:22',
    'comment' => 'Great service as expected! will definitely get their service again!',
    'owner_reply' => 'Thanks alot',
    'topic' => NULL,
    'source' => 'google',
    'sort_order' => 0,
  ),
  53 => 
  array (
    'external_id' => 'gbp-AbFvOqkYae3AV6rsv2p_ZQG9RcLKOhbU8Hk7kub3beCs-28a7dwgabYfvbt_4oaB_6dSHPceSDpUyw',
    'author_name' => 'sivapatham akiles',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a/ACg8ocJYtT8APpmFg0w55wjQgE5hL7YHQQrZCath2FaI7m6xuZpp8g=s120-c-rp-mo-br100',
    'rating' => 5,
    'relative_time' => '1 year ago',
    'reviewed_at' => '2025-04-01 15:05:31',
    'comment' => 'best service
thanks',
    'owner_reply' => 'Thanks a lot sir',
    'topic' => NULL,
    'source' => 'google',
    'sort_order' => 0,
  ),
  54 => 
  array (
    'external_id' => 'gbp-AbFvOqm06wuqYFApdGQEwfe0JquxfLraFDsBgVRMh2mSlGz7TQtLIn5lvt1i2WONj3FnkicDnN5V',
    'author_name' => 'Nishanthan Kanapathy',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a/ACg8ocK0NIjN3Eeh88puEQncc3pgEKmIwuojiBupUGAtXEc_dMSFmQ=s120-c-rp-mo-br100',
    'rating' => 5,
    'relative_time' => '1 year ago',
    'reviewed_at' => '2025-03-24 12:07:48',
    'comment' => 'I recently had a new air conditioning unit installed by Alfa energy tech pvt Ltd  , and the experience was smooth from start to finish. The technicians arrived on time, were professional, and explained everything clearly. They completed the installation efficiently and ensured the unit was working perfectly before leaving. The workspace was left clean, and they took the time to walk me through how to operate the system.',
    'owner_reply' => 'Thanks a lot sir',
    'topic' => 'HVAC Solutions',
    'source' => 'google',
    'sort_order' => 0,
  ),
  55 => 
  array (
    'external_id' => 'gbp-AbFvOqk18INj7d2jRuccFdfkPe9LwAhS486c2nMxdcMQVMVWiO4ypQu3EMRZWLe0QkVdmpGWl6PhEA',
    'author_name' => 'Indika Kumara',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a-/ALV-UjWdC6cNfsqF9gvS2WsLyJnveND6KrkFbVtfxVTxnglQzizqndgy=s120-c-rp-mo-br100',
    'rating' => 5,
    'relative_time' => '1 year ago',
    'reviewed_at' => '2025-03-11 13:48:56',
    'comment' => 'For UPS,  and UPS battery Services can highly recommend Alfa Tech. I purchased brand new 12v 7ah UPS Batteries for a my school computer lab and the service was great with quick delivery to my home.  i highly  recommend Alfa UPS battery and its super product They came with a 1 Year Warranty and with option to extend to 2 Years. Thanks Anas and team and looking forward to contacting you soon for more Battery and Solar  Requirements!
Indika chandra kumara
Principal
R/Gataataluwa vidyalaya
Balangoda',
    'owner_reply' => 'Thanks a lot sir',
    'topic' => 'Solar & Inverter',
    'source' => 'google',
    'sort_order' => 0,
  ),
  56 => 
  array (
    'external_id' => 'gbp-AbFvOqkN55LcEV4LRr7r7gaJb14O-JqL_Mvxj0Iln-XHTnsk6bZOkXCvQ9U-H4lfBpGkJHhgFmLz',
    'author_name' => 'Chamod Alwis',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a/ACg8ocIr87bVBQsQVcWqWVVrghsfnNWDKfRWLzxcL2CBY-LEOOBjEIcW=s120-c-rp-mo-br100',
    'rating' => 5,
    'relative_time' => '1 year ago',
    'reviewed_at' => '2025-03-09 17:04:41',
    'comment' => 'Very Good service, The batteries were quality ones , dealer was very friendly and supportive. Thank you so much',
    'owner_reply' => 'Thanks a lot sir',
    'topic' => 'Battery Backup',
    'source' => 'google',
    'sort_order' => 0,
  ),
  57 => 
  array (
    'external_id' => 'gbp-AbFvOqlRJWmLufsZiHI-6TMjJ-s4PGojV_vqFKAP3bvZmCgTHjk2AYTP7ohtz_65_Qmq2Nb5Oqv5ig',
    'author_name' => 'Tharinda Madhumal',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a-/ALV-UjXt7B1-CNXSbMwXCetW91ETtlhA4EdL5wG6kcfZg8Yumn37ay8=s120-c-rp-mo-br100',
    'rating' => 5,
    'relative_time' => '1 year ago',
    'reviewed_at' => '2025-01-28 04:30:07',
    'comment' => '"I recently purchased an online UPS from Alfa, and I could be happier with my experience. The product is of excellent quality – reliable, efficient, and far superior to others I’ve come across. What’s even better is that it’s priced much lower than what other sellers offer, making it a fantastic value for money. The owner personally provided exceptional customer service, ensuring all my questions were answered and guiding me through the process. I highly recommend Alfa for anyone looking for quality products at unbeatable prices!"',
    'owner_reply' => 'Thanks a lot Mr.Tharinda and wish you all the best in your new journey',
    'topic' => 'Online UPS',
    'source' => 'google',
    'sort_order' => 0,
  ),
  58 => 
  array (
    'external_id' => 'gbp-AbFvOqlQnobho_IdzZMXOtLnnoUqdpnA4OfEbgf2Lov5W4YtSEsZNLAY7iBbx6C3ISQjXkciA-x2',
    'author_name' => 'vijitha Ranaweera',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a/ACg8ocKIR3KVO0WwW-SXKu0t0_kKqSr5hmbS_nYJ8HTaIJzM5OiV4Q=s120-c-rp-mo-br100',
    'rating' => 3,
    'relative_time' => '1 year ago',
    'reviewed_at' => '2025-01-27 08:47:17',
    'comment' => 'Alfa energy tech is a rapidly growing company in ups sector. We have repaired several upses and purchase batteries from them. They have the capability to handle industrial sector. Mr. Anas cassim is the head of the company who have worked as a senior level manager in well known electrical companies in sri lanka. He has the best customer support skills for handle customer perfectly. Hope he will train his staff too. Any way highly recommend alfa energy tech.',
    'owner_reply' => 'Thanks a lot sir',
    'topic' => 'UPS & Batteries',
    'source' => 'google',
    'sort_order' => 0,
  ),
  59 => 
  array (
    'external_id' => 'gbp-AbFvOqkBANAaoB6WtJ8w5MRLhVhjHnKgD2DspCkFGQLVGp2178KTtgoKFchPuifsRrKruMq77Utc',
    'author_name' => 'Kushan Ratnayake',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a-/ALV-UjVqIwpVlRW-5FWaQwr2zUq9f3A0gYVMBpyrwrz9XGNBnyB7d7Eq=s120-c-rp-mo-br100',
    'rating' => 5,
    'relative_time' => '1 year ago',
    'reviewed_at' => '2025-01-22 11:20:42',
    'comment' => 'Highly Recommended for UPS and UPS Batteries.Friendly environment and very good service',
    'owner_reply' => '🙏',
    'topic' => 'UPS & Batteries',
    'source' => 'google',
    'sort_order' => 0,
  ),
  60 => 
  array (
    'external_id' => 'gbp-AbFvOqncEmmUZgYvH_ttpufE6BJiXPGe-NI99P2ytQT6bmGzF0YkF1z7Nh4-med64TnQ5QwXbV1cng',
    'author_name' => 'Mohammed Farhath',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a-/ALV-UjXEkLCODIIHn5rWOrNLAlwRi31VfKOFfdbO3QmQNclhvc-XNtA=s120-c-rp-mo-br100',
    'rating' => 5,
    'relative_time' => '1 year ago',
    'reviewed_at' => '2025-01-22 11:11:49',
    'comment' => 'Good Place to purchase UPS & Batteries
Services And Repair are Good',
    'owner_reply' => 'Thanks Alot',
    'topic' => 'UPS & Batteries',
    'source' => 'google',
    'sort_order' => 0,
  ),
  61 => 
  array (
    'external_id' => 'gbp-AbFvOqm3Sejp8lGfW7ILesvqNjyNRAmIccUvY9ApLSgWd1MiubifukugcfMrKVkoro-eUM2yzs2Q',
    'author_name' => 'Aruna Uluwaduge',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a-/ALV-UjV_2p9lEbefHhC-tpm3MQx4H3cXVMI1ytjWQINYPw6uPBXlpI3C6g=s120-c-rp-mo-ba12-br100',
    'rating' => 5,
    'relative_time' => '1 year ago',
    'reviewed_at' => '2025-01-15 03:46:35',
    'comment' => 'I purchased a ups battery , good product, recommended ❤❤❤',
    'owner_reply' => 'Thanks a lot sir',
    'topic' => 'UPS & Batteries',
    'source' => 'google',
    'sort_order' => 0,
  ),
  62 => 
  array (
    'external_id' => 'gbp-AbFvOqmxsLO-vIFgeKTqVTO2w41ns7sZSEte9iXdHg3gy_4mNJhG55IiluuPyga7rLZkVz-BKBWgng',
    'author_name' => 'Shezan Nuzli',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a/ACg8ocLgFMeEUnanUCuPSQnQuuJJCShhOJMA1bxJBV3PpWhHCF8Kww=s120-c-rp-mo-br100',
    'rating' => 5,
    'relative_time' => '1 year ago',
    'reviewed_at' => '2024-12-29 17:02:45',
    'comment' => 'I got my AC serviced by them and they did a great job. The technician arrived on time and did a professional job. Very reasonable charges and efficient service. Highly recommend.',
    'owner_reply' => 'Thanks a lot',
    'topic' => NULL,
    'source' => 'google',
    'sort_order' => 0,
  ),
  63 => 
  array (
    'external_id' => 'gbp-AbFvOqnk-lj7HQj62ul4_K1QT6_2j2ehC4TybK_JpEdNpIAT2cmekY6t3oTjT2X6Su9GaEzhoR4UPw',
    'author_name' => 'Prasanga Serasinghe',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a-/ALV-UjX9stocfr4Adry96pw2ZWVgNP9_hOM643Twcwa4ywCHWM8Velg=s120-c-rp-mo-br100',
    'rating' => 5,
    'relative_time' => '2 years ago',
    'reviewed_at' => '2024-12-05 13:21:18',
    'comment' => 'A dedicated service. The technicians explain everything and  diliver customer centered service.',
    'owner_reply' => 'Thanks a lot',
    'topic' => NULL,
    'source' => 'google',
    'sort_order' => 0,
  ),
  64 => 
  array (
    'external_id' => 'gbp-AbFvOqk52Aoc6ZsZs6TcdbcfRI6cecAG3uyEEfcNmRqC69v1A-R6unXYtWLReEGdRlyM_naw8ZViKw',
    'author_name' => 'Ushan Malshika',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a-/ALV-UjURoEoxj3CQdiPoo_X46yTzNIw3hjwoXrrbDgQKzcBnmaz0qO8=s120-c-rp-mo-ba12-br100',
    'rating' => 5,
    'relative_time' => '2 years ago',
    'reviewed_at' => '2024-12-05 07:21:27',
    'comment' => 'I recently purchased a 2KVA UPS from Alfa Energy Tech, and I couldn’t be more satisfied with the experience. From the start, their team took the time to understand my requirements and explained everything in a clear and easy-to-understand manner. Their professionalism and customer service were exceptional, making the entire process smooth and hassle-free. Highly recommend Alfa Energy Tech for anyone in need of quality UPS solutions!',
    'owner_reply' => 'Thanks A lot Sir',
    'topic' => 'UPS Systems',
    'source' => 'google',
    'sort_order' => 0,
  ),
  65 => 
  array (
    'external_id' => 'gbp-AbFvOqk4Qhk2Q8zKjCtsUdoI5ci_rMw_DQKbtPnI3POJzAU_pjNxFqCrOk3InIL81hB5Ep9R_NrF',
    'author_name' => 'Benjamin Pereira',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a-/ALV-UjVh-IIJxYjbp4yPFYzzDMsKoCX1VYaZ2pZh2Y6nxg2FWWnjvW1v=s120-c-rp-mo-ba12-br100',
    'rating' => 5,
    'relative_time' => '2 years ago',
    'reviewed_at' => '2024-11-16 04:40:56',
    'comment' => 'For UPS, Solar and A/C Services can highly recommend Mr. Anas of Alfa Tech. I purchased brand new 12v 7ah UPS Batteries for a disability chair-lift and the service was great with quick delivery to my home. They came with a 1 Year Warranty and with option to extend to 2 Years. Thanks Anas and team and looking forward to contacting you soon for more Battery, Solar and A/C Requirements!',
    'owner_reply' => 'Thank You',
    'topic' => 'Solar & Inverter',
    'source' => 'google',
    'sort_order' => 0,
  ),
  66 => 
  array (
    'external_id' => 'gbp-AbFvOqlal4k9n0IY00aXmld89_PelMABiLYOvNqP1f-Kyk0K4dOsyqZZQ64fvDdbjLjvAkZ7anZSlA',
    'author_name' => 'Niroshan Perera',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a-/ALV-UjUumJb3TTXVyw0B5aCAIbgiJ_Sq8ajEKAP53OvcyWAOZugcv6Fs9g=s120-c-rp-mo-br100',
    'rating' => 5,
    'relative_time' => '1 month ago',
    'reviewed_at' => '2026-11-16 07:15:30',
    'comment' => 'I’m extremely happy with my experience with Alfa Energy Tech. I recently purchased an Isolation Transformer from them, and the entire experience was excellent from start to finish.

The staff were very friendly, knowledgeable, and professional. They clearly explained the product specifications and installation requirements, helping me choose the right solution for my needs. The product was delivered on time, and the installation was completed professionally.

So far, the isolation transformer is performing perfectly, providing reliable and Electrical Safety, power protection.

A big thank you to Alfa Energy Tech for their excellent customer service, quality products, and professional support. I highly recommend Alfa Energy Tech to anyone looking for reliable power solutions!',
    'owner_reply' => 'Dear Mr. Niroshan,

Thank you for the 5-star review and for sharing photos of your Alfa Energy 30KVA - 3 Phase isolation transformer setup! Installed to your esteem organization to resolve the earth to neutral issue. Our engineering and installation team takes great pride in ensuring clean, safe installations and matching the right power protection specs to every client\'s needs. We are glad to hear everything is running reliably.

Thanks again for recommending us,

Team Alfa Energy
www.alfa.lk',
    'topic' => 'Isolation Transformers',
    'source' => 'google',
    'sort_order' => 1,
  ),
  67 => 
  array (
    'external_id' => 'partner-5186599a87b68d564f33d10698e1e10c49d9502f',
    'author_name' => 'Muhammedh Rishan',
    'author_meta' => 'Redlines Shipping & Logistics (Pvt) Ltd',
    'author_avatar' => NULL,
    'rating' => 5,
    'relative_time' => 'Verified Client',
    'reviewed_at' => NULL,
    'comment' => 'Over three years of working with Alfa Energy Tech, their consistency has been outstanding. During our office relocation, their skilled technicians delivered the entire air-conditioning scope on a tight deadline without compromising workmanship. We strongly recommend Director Mr. Anas and his engineering team.',
    'owner_reply' => NULL,
    'topic' => 'HVAC & Installation',
    'source' => 'google',
    'sort_order' => 2,
  ),
  68 => 
  array (
    'external_id' => 'partner-930976d6ba7117bc61d37e7c8c0121a237e12c5e',
    'author_name' => 'Himaz Ramiz',
    'author_meta' => 'Managing Director • Global Consumer Products (Pvt) Ltd',
    'author_avatar' => NULL,
    'rating' => 5,
    'relative_time' => 'Verified Client',
    'reviewed_at' => NULL,
    'comment' => 'We rely on UPS systems, industrial batteries, and air conditioners supplied and maintained by Alfa Energy Tech. Their product reliability, competitive pricing, and responsive after-sales technical support make them our preferred long-term energy partner.',
    'owner_reply' => NULL,
    'topic' => 'UPS & Batteries',
    'source' => 'google',
    'sort_order' => 3,
  ),
  69 => 
  array (
    'external_id' => 'partner-5adb84e291f71c76fd353cf4ca0b5a06f55acaae',
    'author_name' => 'Excell Grafix Management',
    'author_meta' => 'Excell Grafix (Pvt) Ltd',
    'author_avatar' => NULL,
    'rating' => 5,
    'relative_time' => 'Verified Client',
    'reviewed_at' => NULL,
    'comment' => 'Since Alfa Energy Tech commissioned our 10 kVA Online UPS system, our large-format printing presses and servers have experienced rock-solid power stability even through grid outages. Seamless execution from audit to handover.',
    'owner_reply' => NULL,
    'topic' => '10 kVA Online UPS',
    'source' => 'google',
    'sort_order' => 4,
  ),
  70 => 
  array (
    'external_id' => 'gbp-AbFvOqnU6vZthZd_pZAPqsj16528I-iV7TkiRaGd5-BZRJ22t11M-pYYvWfIuXzKWL-0jpeamHAHfQ',
    'author_name' => 'Dilip Thushara',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a-/ALV-UjXSr3X67FDCSmRAkt8aMF2HvOYL9GCzfrHsw3VueHCm5nWzcYS-=s120-c-rp-mo-ba12-br100',
    'rating' => 5,
    'relative_time' => '2 weeks ago',
    'reviewed_at' => '2026-12-08 03:33:17',
    'comment' => 'Good products, Good service. Recommend',
    'owner_reply' => 'Dear Mr.Dilip, 
Thanks alot for selecting us as your power partner. 
Team Alfa Energy',
    'topic' => NULL,
    'source' => 'google',
    'sort_order' => 10,
  ),
  71 => 
  array (
    'external_id' => 'gbp-AbFvOqkC2OXer-MMDBeOoOrEXoeoRcTCTMy2uhfSCbZDU9cN4oDST5aZNPUiVVUvE9T9fr8oeFil4A',
    'author_name' => 'Nishantha Premarathna',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a-/ALV-UjU5Twx3Svw-H348skbK6jFAdvTdyNEB3uGyQqqAzsG_GxWHPeE=s120-c-rp-mo-br100',
    'rating' => 5,
    'relative_time' => '1 month ago',
    'reviewed_at' => '2026-11-27 04:25:59',
    'comment' => 'Best service with quality products.',
    'owner_reply' => 'Dear Nishantha, 
Thanks for selecting our battery of 12V - 42AH Deep Cycle battery for mission critical application. 

Thanks 
Team Alfa Energy',
    'topic' => 'Battery Backup',
    'source' => 'google',
    'sort_order' => 11,
  ),
  72 => 
  array (
    'external_id' => 'gbp-AbFvOqk4xU-rEQL-xo0apAnjhF4XYrXpjJVGrOmAlT1yWxYNASCl5bM9SiivvIMZt3ZD5mc0X1XX',
    'author_name' => 'Ridhun R Kumar - Asst Manager VKC Group',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a-/ALV-UjUlUlHZ2TUDAmvd6rmsmSlcEN7e5Hd9jKNG-UokZo4rZbWTgxg=s120-c-rp-mo-br100',
    'rating' => 5,
    'relative_time' => '1 month ago',
    'reviewed_at' => '2026-11-09 09:04:38',
    'comment' => 'We recently had a 30 KVA Online UPS installation completed by Alfa Energy team, and the entire experience was exceptional. The installation was handled with complete professionalism, and they executed everything with great precision and neatness.
​We are fully satisfied with their quality of work and highly recommend their service. Looking forward to working with them for our future requirements!',
    'owner_reply' => 'Dear Mr.Ridhun, 
Thank you for your fantastic review and for choosing Alfa Energy 30KVA Online UPS with long backup version for your power sensitive production equipments. We are thrilled to hear that you were pleased with the professionalism, precision, and neatness of our team\'s work.

Ensuring seamless power backup for critical applications is our priority, and we look forward to continuing our partnership with VKC Group for all your future power needs.

Best regards,
Team Alfa Energy',
    'topic' => 'Online UPS',
    'source' => 'google',
    'sort_order' => 13,
  ),
  73 => 
  array (
    'external_id' => 'gbp-AbFvOqm6iTY5mrt9sfV4CQmSXroRc4wkBgq-lXdj6k3wYMFdq_XQQ47QAOsE0KWgVJpFQeVz--H-bw',
    'author_name' => 'Hasitha Shan',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a/ACg8ocINxDlPL0uFPoj9fbIX_6bJp4Fc7qJe-yg_lGuuPg_Hw7hPuQ=s120-c-rp-mo-br100',
    'rating' => 5,
    'relative_time' => '1 month ago',
    'reviewed_at' => '2026-11-03 09:13:24',
    'comment' => 'Professional and friendly service. purchased an inverter backup solution and the technician Sachintha Udayanga installed the system at my residence and was very helpful and was responsive in all my queries.',
    'owner_reply' => 'Dear Hasitha,
Thank you for choosing Alfa Energy for your residential inverter backup solution! We are delighted to hear that you had a great experience and that our staff provided helpful, responsive service during the installation.

Please don\'t hesitate to reach out if you need any further assistance.

Best regards,
Team Alfa Energy',
    'topic' => 'Inverter Backup',
    'source' => 'google',
    'sort_order' => 14,
  ),
  74 => 
  array (
    'external_id' => 'gbp-AbFvOqkllsiAL9RHV-fZ0da4I8SHN201D6rJI6MPh9imXoaI2zLsGoe4NR3E3DQdxXuuNGo1fPQtNg',
    'author_name' => 'Dilan malinda',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a/ACg8ocKTFSCxTFHpygH93j40dkmLacUZ2qqDPJlv3qgj8PWZz_QIgQ=s120-c-rp-mo-br100',
    'rating' => 5,
    'relative_time' => '2 months ago',
    'reviewed_at' => '2026-10-15 05:21:32',
    'comment' => 'I’m very satisfied with the product quality and service provided by this company. The isolation transformer I purchased works perfectly and meets my expectations ♥️. They offer a wide range of reliable electrical solutions, I would highly recommend this company to anyone looking for quality electrical products and professional service. Keep up the great work! 🤝🤝🤝',
    'owner_reply' => 'Dear Mr.Dilan, 
It’s great to know your issue was sorted with Alfa Energy Isolation Transformer and your very happy. 
Once again please get in touch with us for any power issues. Purchase of Alfa Energy UPS.

Thanks 
Team Alfa Energy',
    'topic' => 'Isolation Transformers',
    'source' => 'google',
    'sort_order' => 15,
  ),
  75 => 
  array (
    'external_id' => 'gbp-AbFvOqkhOl832nxCRjxiKypLNoP0fgQxilcWiaRQKiQvIPZDaC7PK8fQr3P4bLMzCxFxGgXjAOlyBw',
    'author_name' => 'Himasha Tharinda',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a-/ALV-UjWCkyMtT45gWv1roblsKry5bouPb_kvf2_XZS1ydTgNIh8SjeC7=s120-c-rp-mo-ba12-br100',
    'rating' => 5,
    'relative_time' => '2 months ago',
    'reviewed_at' => '2026-10-07 13:36:19',
    'comment' => 'Bought UPS & Isolation Transformer
Quality Products & Supportive Stafg',
    'owner_reply' => 'Dear Mr.Himesha ,
Thanks you for selecting our brand of Alfa Energy UPS and Isolation transformer for your mission critical applications. 

Thanks 
Team Alfa Energy',
    'topic' => 'Isolation Transformers',
    'source' => 'google',
    'sort_order' => 16,
  ),
  76 => 
  array (
    'external_id' => 'gbp-AbFvOqlmcFZb3dv9LfqWWlfAcUIxNGnMAI4Jn8Eg-eQEOK36aPaNzHQMjS6hB31wsa9vt-HbULqW',
    'author_name' => 'Kanishka Kumarasinghe',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a-/ALV-UjVnhMxq4WGiFf--ZNGqicj91TKWqXr3G8ZpNdunxTRjTBz3Scs=s120-c-rp-mo-br100',
    'rating' => 5,
    'relative_time' => '3 months ago',
    'reviewed_at' => '2026-09-20 06:08:29',
    'comment' => 'Best customer service',
    'owner_reply' => 'Dear Kanishka,
Thank you very much for selecting our products and service thro Alfa Energy 

Team Alfa Energy',
    'topic' => NULL,
    'source' => 'google',
    'sort_order' => 17,
  ),
  77 => 
  array (
    'external_id' => 'gbp-AbFvOqmppw3JLAAALkDZdTuX90xJfzD5mqt-TZMugCZXt-yIIUAENsBOJlbjkSfk_-vF8VYUCoSQxg',
    'author_name' => 'Niyas Thahir',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a-/ALV-UjW3i29Hyl-E7MbhRJWwr3WJqcxM64Krf_2lfRG2YKze4m6qlEnI=s120-c-rp-mo-br100',
    'rating' => 5,
    'relative_time' => '3 months ago',
    'reviewed_at' => '2026-09-16 15:40:24',
    'comment' => 'I purchased 2 online UPS units from Alfa Energy Pvt Ltd, and they are working perfectly. They solved a major problem for me, and I’m very happy with the quality and service given by Mr. Afeef. Thank you, Afeef and the Alfa Energy team, for the great support. I highly recommend Alfa Energy Pvt Ltd to anyone looking for reliable UPS solutions.',
    'owner_reply' => 'Dear Mr.Thahir, 
We are very pleased to know the Alfa Energy Neo Plus UPS brought from us has resolved your issues. Once again thanks for the trust kept on us.

Team Alfa Energy',
    'topic' => 'Online UPS',
    'source' => 'google',
    'sort_order' => 18,
  ),
  78 => 
  array (
    'external_id' => 'gbp-AbFvOqk9eHideQyZsa8AqMOVmdFGe-dLcN9HiPSR8rEWGjp4OcBVSp63YmZrm4JDsYurKUpELWlbTw',
    'author_name' => 'Mursy Zacky',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a-/ALV-UjXk0fLzs-KZsCy9x_3XitZPqWnR3xyoVdxami5ChRD1MOPFcn3P=s120-c-rp-mo-br100',
    'rating' => 5,
    'relative_time' => '3 months ago',
    'reviewed_at' => '2026-09-09 10:41:10',
    'comment' => 'A few years ago, we upgraded our home/building infrastructure with an Alfa Energy Pure Sine Wave Inverter and Battery Backup System. Having experienced its performance firsthand during power interruptions, and after sales service proved by Alfa Energy team is as promised and
we wanted to share our recommendation with anyone considering a dedicated backup solution for their household.',
    'owner_reply' => 'Dear Mr.Zacky, 
Its nice of you give us very good recommendation after 2 years of supplying Inverter and battery system to your residents. Thanks a lot for selecting Alfa Energy 5KW Inverter and 100AH Deep Cycle Battery system. 

Thanks Once again
Team Alfa Energy
Powering the Future, Today!',
    'topic' => 'Inverter Backup',
    'source' => 'google',
    'sort_order' => 19,
  ),
  79 => 
  array (
    'external_id' => 'gbp-AbFvOqmcT9Y5Y7QBq_8m0g5HAyAv4kS2km-QuFpgqmbVouVsPzJBIZzSVLVHHd7QzphqDQnHFb9IXg',
    'author_name' => 'Nifras Mohammed',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a/ACg8ocJRNN0s44AughcROIZhB4wCRoLuKjA6s_eF_qVxuwNi57dWdg=s120-c-rp-mo-br100',
    'rating' => 5,
    'relative_time' => '3 months ago',
    'reviewed_at' => '2026-09-09 10:24:23',
    'comment' => 'I’m very happy with my experience with Alfa Energy Tech. I recently purchased a Luminous inverter and battery from them, and the service was excellent from start to finish. The staff were friendly, helpful, and explained everything clearly. The product was delivered and installed professionally, and so far it is working perfectly.

Thank you, Alfa Energy Tech, for the great service and quality product. Highly recommended! 👍✨',
    'owner_reply' => 'Dear Mr.Nifras, 
Thank you so much for the kind words and glowing review! It’s wonderful to hear that the Luminous inverter and battery setup is performing perfectly for you, and that the delivery and installation process was smooth and hassle-free.

Providing reliable power solutions along with friendly, expert service is always the top priority, and feedback like yours truly means a lot. Enjoy your new power backup system! 👍✨
 
Team Alfa Energy
Powering the Future, Today!',
    'topic' => 'Inverter Backup',
    'source' => 'google',
    'sort_order' => 20,
  ),
  80 => 
  array (
    'external_id' => 'gbp-AbFvOqnrAKFjKAADxTnGmK9koUxHn5xjcjUtqYuh6K6WlD94DZbstzEBwXl4iBRxs4MktmWvRs3oUg',
    'author_name' => 'Vikum Samarasinghe',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a-/ALV-UjUE7AYBOj_zCX8jX8sfM35vEvjQbmVHsPAur3p8HZKTWxARcRZq=s120-c-rp-mo-br100',
    'rating' => 5,
    'relative_time' => '3 months ago',
    'reviewed_at' => '2026-09-05 04:49:19',
    'comment' => 'Purchased a 2000VA from their Facebook page and their Staff member Anas helped a lot in the ordering process and delivering process as well. Units build quality is best and under the warranty period, really hope it lasts long. Highly Recommend company on anyone\'s Power Storing process such as UPSs. Unlike many companies nowadays, they have a good Customer communication.',
    'owner_reply' => 'Thank you so much, Mr. Vikum! We\'re  very happy to hear that you love the build quality of our Alfa Energy Sline 2000 - 2KVA Line Interactive UPS, and it\'s wonderful to know our staff members made your ordering and delivery process smooth. We truly appreciate your support and your kind recommendation! Please get in touch with us for any other requirements in the future. 

Thanks Once again 
Team Alfa Energy 
Powering the Future, Today!',
    'topic' => 'Line-Interactive UPS',
    'source' => 'google',
    'sort_order' => 21,
  ),
  81 => 
  array (
    'external_id' => 'gbp-AbFvOqnvGFI1ZQYIwYrYu5mIPZxQRZ2fpYQcGaiRxSCJqNOhXaCdD4rP9KVlTN5CKE10uG1f7Tim',
    'author_name' => 'Rukshan Periyapperuma',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a-/ALV-UjUvj4VG_hx6UkH5hKsKorhT1BlF4Qy6ZKmpjc55DEELwfM1aXfPUw=s120-c-rp-mo-ba12-br100',
    'rating' => 5,
    'relative_time' => '3 months ago',
    'reviewed_at' => '2026-09-03 13:55:40',
    'comment' => 'Excellent service and great response, even on days that the office is closed! Bought a 3KVA Online UPS and the product is great! Can highly recommend Alfa Energy given my experience.',
    'owner_reply' => 'Mr.Rukshan, We really appreciate your valuable trust on Alfa Energy and for selecting our Alfa Energy Neo 3kva online UPS. 

Thanks once again 
Team Alfa Energy',
    'topic' => 'Online UPS',
    'source' => 'google',
    'sort_order' => 22,
  ),
  82 => 
  array (
    'external_id' => 'gbp-AbFvOqkQhYWdfwRbHsPt-KQGdqMVSlnEMWQJBvkIlouZuNc0At6WQxOJAy8zZSw1dvz3zrkdqsnA',
    'author_name' => 'Ashkar Hussain',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a-/ALV-UjUAcX8EB9gz9NRHZoOqb5d_TpiBThyOTVz2dpwl0GAeWJUOJpbR=s120-c-rp-mo-ba12-br100',
    'rating' => 5,
    'relative_time' => '3 months ago',
    'reviewed_at' => '2026-08-28 17:03:50',
    'comment' => 'Really happy with Alfa Energy. The UPS we purchased has been reliable, and Anas has been professional, attentive, and very supportive whenever I’ve needed help. Good product and great service.',
    'owner_reply' => 'We\'re glad to hear the UPS has been performing reliably for you. Ensuring consistent, uninterrupted power protection is exactly what we aim for with every installation, and it\'s great to know it\'s holding up well in daily use.

At Alfa Energy, we believe that great equipment should always come with great support, from the initial consultation through installation and any after-sales assistance you might need.

Thank you for trusting us with your power backup needs, and for taking the time to share your experience. We look forward to continuing to support you, and please don\'t hesitate to reach out if you ever need maintenance, servicing, or advice on scaling up your power solutions in the future.

Warm regards,
Alfa Energy Tech Team',
    'topic' => 'UPS Systems',
    'source' => 'google',
    'sort_order' => 23,
  ),
  83 => 
  array (
    'external_id' => 'gbp-AbFvOqnrD1uonIXYB7Vnq0Bim7HiD4nOF-IyxEwvg2KTAPV-HU4q_NYXIXhYVVmdGzhKCaqUgQsb',
    'author_name' => 'Sameera Mendis',
    'author_meta' => NULL,
    'author_avatar' => 'https://lh3.googleusercontent.com/a-/ALV-UjUfDsVMHnWB7_z2orQo5JqPLx-mT_O_dRaJivQlj2eN17IQ0eg=s120-c-rp-mo-br100',
    'rating' => 5,
    'relative_time' => '4 months ago',
    'reviewed_at' => '2026-08-19 10:54:31',
    'comment' => 'For UPS, and UPS battery Services can highly recommend Alfa Tech',
    'owner_reply' => 'Mr.Sameera, Thanks for selecting our Alfa Energy Online UPS System and Alfa Energy Batteries.',
    'topic' => 'Online UPS',
    'source' => 'google',
    'sort_order' => 24,
  ),
);

            foreach ($initial as $row) {
                DB::table('google_reviews')->insert(array_merge($row, [
                    'is_featured' => true,
                    'is_visible' => true,
                    'created_at' => $now,
                    'updated_at' => $now,
                ]));
            }
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('google_reviews');
    }
};