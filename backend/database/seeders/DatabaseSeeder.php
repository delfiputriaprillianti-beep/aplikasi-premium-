<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\Admin;
use App\Models\Category;
use App\Models\Order;
use App\Models\OrderStatusLog;
use App\Models\PaymentMethod;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\StoreSetting;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Default Admin Account
        $admin = Admin::query()->updateOrCreate(
            ['email' => 'admin@trustapp.id'],
            [
                'name' => 'Delfy Putri',
                'password' => Hash::make('TrustAppAdmin2026!'),
                'role' => 'super_admin',
                'is_active' => true,
            ]
        );

        // 2. Store Settings
        $settings = [
            ['key' => 'store_name', 'value' => 'TrustApp', 'group' => 'general'],
            ['key' => 'whatsapp_admin_number', 'value' => '6281266354183', 'group' => 'contact'],
            ['key' => 'store_email', 'value' => 'support@trustapp.id', 'group' => 'contact'],
            ['key' => 'operating_hours', 'value' => '08.00 - 22.00 WIB (Setiap Hari)', 'group' => 'contact'],
        ];
        foreach ($settings as $setting) {
            StoreSetting::query()->updateOrCreate(['key' => $setting['key']], $setting);
        }

        // 3. Payment Methods
        $qris = PaymentMethod::query()->updateOrCreate(
            ['name' => 'DANA & ShopeePay'],
            [
                'type' => 'ewallet',
                'account_number' => '+62 812-6635-4183',
                'account_holder' => 'TrustApp Digital Official',
                'instructions' => 'Transfer tepat sesuai nominal total ke DANA (+62 812-6635-4183) atau ShopeePay (+62 812-6635-4183), lalu kirim bukti lewat tombol WhatsApp.',
                'is_active' => true,
                'sort_order' => 1,
            ]
        );

        $bca = PaymentMethod::query()->updateOrCreate(
            ['name' => 'Transfer BCA'],
            [
                'type' => 'bank_transfer',
                'account_number' => '8820192811',
                'account_holder' => 'Delfy Putri Aprillianty',
                'instructions' => 'Transfer tepat sesuai nominal total ke rekening BCA di atas, lalu kirim bukti lewat tombol WhatsApp.',
                'is_active' => true,
                'sort_order' => 2,
            ]
        );

        $cash = PaymentMethod::query()->updateOrCreate(
            ['name' => 'Tunai (Kasir POS)'],
            [
                'type' => 'cash',
                'account_number' => null,
                'account_holder' => 'Kasir TrustApp',
                'instructions' => 'Pembayaran tunai langsung pada kasir POS.',
                'is_active' => true,
                'sort_order' => 3,
            ]
        );

        // 4. Categories (6 categories matching ferr4you.online)
        $catAi = Category::query()->updateOrCreate(
            ['slug' => 'ai'],
            ['name' => 'AI', 'description' => 'Asisten AI, chatbot cerdas, generator suara, dan video AI.', 'sort_order' => 1, 'is_active' => true]
        );
        $catHiburan = Category::query()->updateOrCreate(
            ['slug' => 'hiburan'],
            ['name' => 'Hiburan', 'description' => 'Layanan streaming film, drama Asia, anime, dan musik bebas iklan.', 'sort_order' => 2, 'is_active' => true]
        );
        $catKreatif = Category::query()->updateOrCreate(
            ['slug' => 'kreatif'],
            ['name' => 'Kreatif', 'description' => 'Aplikasi edit video, animasi keyframe, desain grafis, dan foto.', 'sort_order' => 3, 'is_active' => true]
        );
        $catPendidikan = Category::query()->updateOrCreate(
            ['slug' => 'pendidikan'],
            ['name' => 'Pendidikan', 'description' => 'Platform kursus online, sertifikasi universitas, dan belajar bahasa.', 'sort_order' => 4, 'is_active' => true]
        );
        $catProd = Category::query()->updateOrCreate(
            ['slug' => 'produktivitas'],
            ['name' => 'Produktivitas', 'description' => 'Penyimpanan cloud, Office 365, PDF tools, dan video conference.', 'sort_order' => 5, 'is_active' => true]
        );
        $catVpn = Category::query()->updateOrCreate(
            ['slug' => 'vpn'],
            ['name' => 'VPN', 'description' => 'Layanan VPN cepat, browser antidetect, dan keamanan jaringan.', 'sort_order' => 6, 'is_active' => true]
        );

        // 5. Complete 60 Active Products Catalog (from ferr4you.online)
        $catalog = [
            // --- AI (12 Active) ---
            [
                'category_id' => $catAi->id, 'name' => 'ChatGPT Plus', 'slug' => 'chatgpt-plus',
                'short_description' => 'Chatbot AI cerdas GPT-4o, DALL-E, Voice Mode & Custom GPTs.',
                'description' => 'Akses ChatGPT Plus & Go dengan model GPT-4o, pembuatan gambar, analisis dokumen, Voice Mode, serta garansi penuh sesuai paket pilihan.',
                'badge_code' => 'CG', 'brand_color' => '#10A37F', 'image_path' => '/icons/apps/chatgpt.png',
                'is_featured' => true, 'sort_order' => 1,
                'variants' => [
                    ['name' => 'Plus 1 Hari (Garansi Penuh)', 'duration_label' => '1 Hari', 'account_type' => 'sharing', 'price' => 15000, 'cost_price' => 8000],
                    ['name' => 'Plus Go Link Redeem 3 Bulan', 'duration_label' => '3 Bulan', 'account_type' => 'invite', 'price' => 35000, 'cost_price' => 20000],
                    ['name' => 'ChatGPT Plus 1 Bulan', 'duration_label' => '1 Bulan', 'account_type' => 'sharing', 'price' => 60000, 'cost_price' => 38000],
                    ['name' => 'Go Private 3 Bulan', 'duration_label' => '3 Bulan', 'account_type' => 'private', 'price' => 120000, 'cost_price' => 85000],
                    ['name' => 'Plus Private Full 1 Bulan', 'duration_label' => '1 Bulan', 'account_type' => 'private', 'price' => 130000, 'cost_price' => 95000],
                ],
            ],
            [
                'category_id' => $catAi->id, 'name' => 'Claude AI', 'slug' => 'claude',
                'short_description' => 'AI model penalaran tinggi Claude Sonnet & Opus untuk coding dan riset.',
                'description' => 'Akses Claude Pro untuk pemrograman, penulisan panjang, dan analisis mendalam. Tersedia opsi sharing maupun akun private.',
                'badge_code' => 'CL', 'brand_color' => '#D97757', 'image_path' => '/icons/apps/claude.png',
                'is_featured' => false, 'sort_order' => 2,
                'variants' => [
                    ['name' => 'Sharing 10 User 1 Bulan', 'duration_label' => '1 Bulan', 'account_type' => 'sharing', 'price' => 70000, 'cost_price' => 45000],
                    ['name' => 'Pro 7 Hari Private Account', 'duration_label' => '7 Hari', 'account_type' => 'private', 'price' => 100000, 'cost_price' => 70000],
                    ['name' => 'Plan Standar (Sharing 5 User) 1 Bulan', 'duration_label' => '1 Bulan', 'account_type' => 'sharing', 'price' => 120000, 'cost_price' => 85000],
                ],
            ],
            [
                'category_id' => $catAi->id, 'name' => 'Google AI Pro', 'slug' => 'google-ai-pro',
                'short_description' => 'Kode redeem Google AI Pro 3 bulan: Gemini Pro, 5 TB cloud, dan 1.000 kredit.',
                'description' => 'Aktivasi resmi via Key Redeem Google AI Pro 3 bulan mencakup Gemini Pro, penyimpanan Google One 5 TB, dan kuota kredit Flow.',
                'badge_code' => 'GP', 'brand_color' => '#2563EB', 'image_path' => '/icons/apps/google-ai-pro.png',
                'is_featured' => false, 'sort_order' => 3,
                'variants' => [
                    ['name' => 'Google Pro 3 Bulan (Key Redeem)', 'duration_label' => '3 Bulan', 'account_type' => 'voucher', 'price' => 70000, 'cost_price' => 45000],
                ],
            ],
            [
                'category_id' => $catAi->id, 'name' => 'Perplexity AI', 'slug' => 'perplexity-ai',
                'short_description' => 'Mesin pencari berbasis AI dengan sumber sitasi real-time akurat.',
                'description' => 'Perplexity Pro untuk riset cepat dengan referensi sumber asli dan akses model AI terkemuka.',
                'badge_code' => 'PX', 'brand_color' => '#1F2937', 'image_path' => '/icons/apps/perplexity-ai.png',
                'is_featured' => false, 'sort_order' => 4,
                'variants' => [
                    ['name' => 'Sharing 1 Minggu', 'duration_label' => '7 Hari', 'account_type' => 'sharing', 'price' => 15000, 'cost_price' => 8000],
                    ['name' => 'Sharing 1 Bulan', 'duration_label' => '1 Bulan', 'account_type' => 'sharing', 'price' => 35000, 'cost_price' => 20000],
                ],
            ],
            [
                'category_id' => $catAi->id, 'name' => 'Akool', 'slug' => 'akool',
                'short_description' => 'Platform AI video & faceswap sinematik hingga resolusi tinggi.',
                'description' => 'Akool Starter 200 Credit untuk pembuatan video AI, avatar berbicara, dan face swap kualitas studio.',
                'badge_code' => 'AK', 'brand_color' => '#111827', 'image_path' => '/icons/apps/akool.png',
                'is_featured' => false, 'sort_order' => 5,
                'variants' => [
                    ['name' => 'Starter 200 Credit 1 Bulan', 'duration_label' => '1 Bulan', 'account_type' => 'private', 'price' => 150000, 'cost_price' => 105000],
                ],
            ],
            [
                'category_id' => $catAi->id, 'name' => 'Codex API', 'slug' => 'codex',
                'short_description' => 'Codex Astra API saldo $10-$100 multi-model GPT, Claude, dan DeepSeek.',
                'description' => 'Akses API Astra multi-model untuk kebutuhan coding agent dan automasi developer.',
                'badge_code' => 'CX', 'brand_color' => '#0F172A', 'image_path' => '/icons/apps/codex.png',
                'is_featured' => false, 'sort_order' => 6,
                'variants' => [
                    ['name' => 'Codex $10 API Astra (1 Bulan)', 'duration_label' => '1 Bulan', 'account_type' => 'voucher', 'price' => 45000, 'cost_price' => 28000],
                    ['name' => 'Codex $30 API Astra (1 Bulan)', 'duration_label' => '1 Bulan', 'account_type' => 'voucher', 'price' => 60000, 'cost_price' => 40000],
                    ['name' => 'Codex $50 API Astra (1 Bulan)', 'duration_label' => '1 Bulan', 'account_type' => 'voucher', 'price' => 70000, 'cost_price' => 48000],
                    ['name' => 'Codex $100 API Astra (1 Bulan)', 'duration_label' => '1 Bulan', 'account_type' => 'voucher', 'price' => 90000, 'cost_price' => 62000],
                ],
            ],
            [
                'category_id' => $catAi->id, 'name' => 'DeepSeek API', 'slug' => 'deepseek',
                'short_description' => 'DeepSeek Astra API saldo $10-$100 multi-model DeepSeek, GPT, Claude.',
                'description' => 'Saldo API DeepSeek Astra siap pakai untuk integrasi IDE dan aplikasi AI.',
                'badge_code' => 'DS', 'brand_color' => '#2563EB', 'image_path' => '/icons/apps/deepseek.png',
                'is_featured' => false, 'sort_order' => 7,
                'variants' => [
                    ['name' => 'DeepSeek $10 API Astra (1 Bulan)', 'duration_label' => '1 Bulan', 'account_type' => 'voucher', 'price' => 35000, 'cost_price' => 22000],
                    ['name' => 'DeepSeek $30 API Astra (1 Bulan)', 'duration_label' => '1 Bulan', 'account_type' => 'voucher', 'price' => 60000, 'cost_price' => 40000],
                    ['name' => 'DeepSeek $50 API Astra (1 Bulan)', 'duration_label' => '1 Bulan', 'account_type' => 'voucher', 'price' => 80000, 'cost_price' => 55000],
                    ['name' => 'DeepSeek $100 API Astra (1 Bulan)', 'duration_label' => '1 Bulan', 'account_type' => 'voucher', 'price' => 130000, 'cost_price' => 90000],
                ],
            ],
            [
                'category_id' => $catAi->id, 'name' => 'Eleven Reader', 'slug' => 'eleven-reader',
                'short_description' => 'Konversi teks-ke-audio unlimited, 200rb+ buku & custom voice AI 12 bulan.',
                'description' => 'Nikmati narasi suara AI natural untuk membaca dokumen, artikel, dan buku selama 12 bulan penuh.',
                'badge_code' => 'ER', 'brand_color' => '#18181B', 'image_path' => '/icons/apps/eleven-reader.png',
                'is_featured' => false, 'sort_order' => 8,
                'variants' => [
                    ['name' => 'Paket Ultra 12 Bulan', 'duration_label' => '12 Bulan', 'account_type' => 'private', 'price' => 60000, 'cost_price' => 38000],
                ],
            ],
            [
                'category_id' => $catAi->id, 'name' => 'Gamma AI', 'slug' => 'gamma',
                'short_description' => 'Pembuat presentasi AI canggih paket Plus 1 Bln & Pro 12 Bln kupon resmi.',
                'description' => 'Buat slide presentasi, dokumen, dan halaman web profesional otomatis hanya dari prompt teks.',
                'badge_code' => 'GM', 'brand_color' => '#4338CA', 'image_path' => '/icons/apps/gamma.png',
                'is_featured' => false, 'sort_order' => 9,
                'variants' => [
                    ['name' => 'Plus 1 Bulan', 'duration_label' => '1 Bulan', 'account_type' => 'private', 'price' => 200000, 'cost_price' => 145000],
                    ['name' => 'Pro 12 Bulan (Kupon Resmi)', 'duration_label' => '12 Bulan', 'account_type' => 'voucher', 'price' => 750000, 'cost_price' => 580000],
                ],
            ],
            [
                'category_id' => $catAi->id, 'name' => 'Grok AI', 'slug' => 'grok',
                'short_description' => 'Chatbot AI super cepat xAI Grok VIP 7 hari full warranty.',
                'description' => 'Akses Grok VIP xAI dengan kemampuan riset real-time dan respons tanpa batas.',
                'badge_code' => 'GK', 'brand_color' => '#111111', 'image_path' => '/icons/apps/grok.png',
                'is_featured' => false, 'sort_order' => 10,
                'variants' => [
                    ['name' => 'VIP 7 Hari (Full Warranty)', 'duration_label' => '7 Hari', 'account_type' => 'private', 'price' => 125000, 'cost_price' => 85000],
                ],
            ],
            [
                'category_id' => $catAi->id, 'name' => 'Higgsfield AI', 'slug' => 'higgsfield',
                'short_description' => 'Platform video AI Genjutsu 1 bln & Pro 1 tahun Full Warranty.',
                'description' => 'Hasilkan video sinematik AI dengan kontrol kamera presisi dan efek visual modern.',
                'badge_code' => 'HF', 'brand_color' => '#1E293B', 'image_path' => '/icons/apps/higgsfield.png',
                'is_featured' => false, 'sort_order' => 11,
                'variants' => [
                    ['name' => 'Genjutsu 1 Bulan (Garansi 24 Jam)', 'duration_label' => '1 Bulan', 'account_type' => 'private', 'price' => 75000, 'cost_price' => 50000],
                    ['name' => 'Pro 1 Tahun (Full Warranty)', 'duration_label' => '1 Tahun', 'account_type' => 'private', 'price' => 2700000, 'cost_price' => 2100000],
                ],
            ],
            [
                'category_id' => $catAi->id, 'name' => 'Lovable', 'slug' => 'lovable',
                'short_description' => 'Platform AI app developer Lovable Pro Lite 12 bln & Pro kupon resmi.',
                'description' => 'Bangun aplikasi web full-stack menggunakan AI dengan kuota kredit bulanan resmi.',
                'badge_code' => 'LV', 'brand_color' => '#E11D48', 'image_path' => '/icons/apps/lovable.png',
                'is_featured' => false, 'sort_order' => 12,
                'variants' => [
                    ['name' => 'Pro Lite 12 Bulan (+300 Kredit)', 'duration_label' => '12 Bulan', 'account_type' => 'voucher', 'price' => 150000, 'cost_price' => 105000],
                    ['name' => 'Pro 12 Bulan (100 Kredit/Bulan)', 'duration_label' => '12 Bulan', 'account_type' => 'voucher', 'price' => 800000, 'cost_price' => 620000],
                ],
            ],

            // --- HIBURAN (15 Active) ---
            [
                'category_id' => $catHiburan->id, 'name' => 'Spotify Premium', 'slug' => 'spotify-premium',
                'short_description' => 'Streaming musik bebas iklan, unduh offline, tersedia Student & Famplan.',
                'description' => 'Dengarkan jutaan lagu dan podcast tanpa iklan, bebas lewati lagu, serta putar offline di semua perangkat.',
                'badge_code' => 'SP', 'brand_color' => '#15803D', 'image_path' => '/icons/apps/spotify.png',
                'is_featured' => true, 'sort_order' => 13,
                'variants' => [
                    ['name' => 'Link 1 Bulan Student', 'duration_label' => '1 Bulan', 'account_type' => 'invite', 'price' => 18000, 'cost_price' => 10000],
                    ['name' => 'Account 1 Bulan Full Garansi', 'duration_label' => '1 Bulan', 'account_type' => 'private', 'price' => 35000, 'cost_price' => 22000],
                    ['name' => 'Famplan Full Garansi 1 Bulan', 'duration_label' => '1 Bulan', 'account_type' => 'invite', 'price' => 35000, 'cost_price' => 22000],
                    ['name' => 'Famplan Full Garansi 2 Bulan', 'duration_label' => '2 Bulan', 'account_type' => 'invite', 'price' => 40000, 'cost_price' => 26000],
                    ['name' => 'Famplan Full Garansi 3 Bulan', 'duration_label' => '3 Bulan', 'account_type' => 'invite', 'price' => 55000, 'cost_price' => 36000],
                ],
            ],
            [
                'category_id' => $catHiburan->id, 'name' => 'Netflix UHD', 'slug' => 'netflix-uhd-4k',
                'short_description' => 'Streaming film & serial populer kualitas Ultra HD 4K ber-PIN pribadi.',
                'description' => 'Nonton serial dan film original Netflix resolusi 4K HDR. Tersedia paket Fleksibel, 1P1U, maupun 1P2U.',
                'badge_code' => 'NF', 'brand_color' => '#991B1B', 'image_path' => '/icons/apps/netflix.png',
                'is_featured' => false, 'sort_order' => 14,
                'variants' => [
                    ['name' => 'Premium / Fleksibel', 'duration_label' => '1 Bulan', 'account_type' => 'sharing', 'price' => 30000, 'cost_price' => 20000],
                    ['name' => '1 Bulan (1P 2U)', 'duration_label' => '1 Bulan', 'account_type' => 'sharing', 'price' => 30000, 'cost_price' => 20000],
                    ['name' => '1 Bulan (1P 1U)', 'duration_label' => '1 Bulan', 'account_type' => 'private', 'price' => 45000, 'cost_price' => 32000],
                ],
            ],
            [
                'category_id' => $catHiburan->id, 'name' => 'YouTube Premium', 'slug' => 'youtube',
                'short_description' => 'Nonton YouTube bebas iklan + bonus YouTube Music.',
                'description' => 'Streaming video bebas iklan, putar di latar belakang, download video offline, dan akses penuh YouTube Music.',
                'badge_code' => 'YT', 'brand_color' => '#DC2626', 'image_path' => '/icons/apps/youtube.png',
                'is_featured' => false, 'sort_order' => 15,
                'variants' => [
                    ['name' => 'Indplan 1 Bulan', 'duration_label' => '1 Bulan', 'account_type' => 'invite', 'price' => 15000, 'cost_price' => 8000],
                    ['name' => 'Premium 1 Bulan Private', 'duration_label' => '1 Bulan', 'account_type' => 'private', 'price' => 30000, 'cost_price' => 19000],
                    ['name' => 'Indplan 3 Bulan Full Garansi', 'duration_label' => '3 Bulan', 'account_type' => 'invite', 'price' => 35000, 'cost_price' => 22000],
                ],
            ],
            [
                'category_id' => $catHiburan->id, 'name' => 'Disney+ Hotstar', 'slug' => 'disney-plus',
                'short_description' => 'Disney+ Standard Private Full HD 2 device serentak full garansi.',
                'description' => 'Nonton film Disney, Marvel, Pixar, Star Wars, dan serial eksklusif lainnya dengan garansi penuh.',
                'badge_code' => 'D+', 'brand_color' => '#1E3A8A', 'image_path' => '/icons/apps/disney-plus.png',
                'is_featured' => false, 'sort_order' => 16,
                'variants' => [
                    ['name' => 'Standard Private 1 Bulan (1 Akun)', 'duration_label' => '1 Bulan', 'account_type' => 'private', 'price' => 35000, 'cost_price' => 24000],
                    ['name' => 'Standard Private Grosir (Min 3 Akun)', 'duration_label' => '1 Bulan', 'account_type' => 'private', 'price' => 33000, 'cost_price' => 22000],
                    ['name' => 'Standard Private Grosir (Min 5 Akun)', 'duration_label' => '1 Bulan', 'account_type' => 'private', 'price' => 30000, 'cost_price' => 20000],
                ],
            ],
            [
                'category_id' => $catHiburan->id, 'name' => 'VIU Premium', 'slug' => 'viu',
                'short_description' => 'Layanan streaming drama Asia & variety show bebas iklan.',
                'description' => 'Nonton drama Korea, Asia, dan anime terbaru dengan subtitle Indonesia lengkap hingga kualitas Full HD.',
                'badge_code' => 'VU', 'brand_color' => '#D97706', 'image_path' => '/icons/apps/viu.png',
                'is_featured' => false, 'sort_order' => 17,
                'variants' => [
                    ['name' => 'Premium 1 Bulan', 'duration_label' => '1 Bulan', 'account_type' => 'private', 'price' => 15000, 'cost_price' => 8000],
                    ['name' => 'Premium 3 Bulan', 'duration_label' => '3 Bulan', 'account_type' => 'private', 'price' => 35000, 'cost_price' => 20000],
                    ['name' => 'Premium 6 Bulan', 'duration_label' => '6 Bulan', 'account_type' => 'private', 'price' => 60000, 'cost_price' => 38000],
                    ['name' => 'Premium 12 Bulan', 'duration_label' => '12 Bulan', 'account_type' => 'private', 'price' => 100000, 'cost_price' => 68000],
                    ['name' => 'Lifetime Private', 'duration_label' => 'Lifetime', 'account_type' => 'private', 'price' => 150000, 'cost_price' => 100000],
                ],
            ],
            [
                'category_id' => $catHiburan->id, 'name' => 'Vidio Platinum', 'slug' => 'vidio',
                'short_description' => 'Layanan streaming TV, film lokal, dan siaran olahraga resmi.',
                'description' => 'Nonton pertandingan olahraga, Liga Inggris/Champions pilihan, TV nasional, dan Vidio Original Series.',
                'badge_code' => 'VD', 'brand_color' => '#E11D48', 'image_path' => '/icons/apps/vidio.png',
                'is_featured' => false, 'sort_order' => 18,
                'variants' => [
                    ['name' => 'Platinum All Device 7 Hari', 'duration_label' => '7 Hari', 'account_type' => 'private', 'price' => 15000, 'cost_price' => 9000],
                    ['name' => 'Platinum Mobile Only 1 Bulan', 'duration_label' => '1 Bulan', 'account_type' => 'private', 'price' => 25000, 'cost_price' => 16000],
                    ['name' => 'Platinum All Device 1 Bulan', 'duration_label' => '1 Bulan', 'account_type' => 'private', 'price' => 35000, 'cost_price' => 24000],
                ],
            ],
            [
                'category_id' => $catHiburan->id, 'name' => 'Amazon Prime Video', 'slug' => 'amazon-prime-video',
                'short_description' => 'Streaming film, serial eksklusif & benefit Prime Gaming.',
                'description' => 'Akses ribuan film dan serial Amazon Originals dengan garansi penuh.',
                'badge_code' => 'PV', 'brand_color' => '#0284C7', 'image_path' => '/icons/apps/amazon-prime-video.png',
                'is_featured' => false, 'sort_order' => 19,
                'variants' => [
                    ['name' => '1 Bulan Private', 'duration_label' => '1 Bulan', 'account_type' => 'private', 'price' => 25000, 'cost_price' => 14000],
                    ['name' => '6 Bulan Video 6 Profile', 'duration_label' => '6 Bulan', 'account_type' => 'private', 'price' => 50000, 'cost_price' => 32000],
                ],
            ],
            [
                'category_id' => $catHiburan->id, 'name' => 'Apple Music', 'slug' => 'apple-music',
                'short_description' => 'Streaming musik Lossless Audio & Dolby Atmos Spatial Audio 5 bulan.',
                'description' => 'Nikmati kualitas audio Lossless & Spatial Audio hingga 5 bulan penuh.',
                'badge_code' => 'MU', 'brand_color' => '#E11D48', 'image_path' => '/icons/apps/apple-music.png',
                'is_featured' => false, 'sort_order' => 20,
                'variants' => [
                    ['name' => '5 Bulan Aktivasi', 'duration_label' => '5 Bulan', 'account_type' => 'invite', 'price' => 25000, 'cost_price' => 15000],
                ],
            ],
            [
                'category_id' => $catHiburan->id, 'name' => 'Apple TV+', 'slug' => 'apple-tv',
                'short_description' => 'Streaming film dan serial Apple Originals kualitas 4K HDR.',
                'description' => 'Tonton serial dan film eksklusif Apple Originals dengan kualitas 4K Dolby Vision.',
                'badge_code' => 'TV', 'brand_color' => '#18181B', 'image_path' => '/icons/apps/apple-tv.png',
                'is_featured' => false, 'sort_order' => 21,
                'variants' => [
                    ['name' => '1 Bulan Share', 'duration_label' => '1 Bulan', 'account_type' => 'sharing', 'price' => 15000, 'cost_price' => 8000],
                    ['name' => '1 Bulan Private', 'duration_label' => '1 Bulan', 'account_type' => 'private', 'price' => 40000, 'cost_price' => 26000],
                ],
            ],
            [
                'category_id' => $catHiburan->id, 'name' => 'Bstation', 'slug' => 'bstation',
                'short_description' => 'Streaming anime eksklusif Full HD 1080P tanpa iklan & download.',
                'description' => 'Nonton anime simulcast resmi Full HD 1080P bebas iklan di Bstation/Bilibili.',
                'badge_code' => 'BS', 'brand_color' => '#0EA5E9', 'image_path' => '/icons/apps/bstation.png',
                'is_featured' => false, 'sort_order' => 22,
                'variants' => [
                    ['name' => '1 Minggu (1 Akun)', 'duration_label' => '7 Hari', 'account_type' => 'private', 'price' => 8000, 'cost_price' => 4000],
                    ['name' => '1 Minggu (5 Akun Grosir)', 'duration_label' => '7 Hari', 'account_type' => 'private', 'price' => 25000, 'cost_price' => 15000],
                    ['name' => 'Private 1 Bulan', 'duration_label' => '1 Bulan', 'account_type' => 'private', 'price' => 35000, 'cost_price' => 22000],
                ],
            ],
            [
                'category_id' => $catHiburan->id, 'name' => 'Crunchyroll', 'slug' => 'crunchyroll',
                'short_description' => 'Streaming anime premium Full HD simulcast tanpa iklan 1 bulan.',
                'description' => 'Koleksi anime terlengkap dari Jepang dengan rilis simulcast bebas iklan.',
                'badge_code' => 'CR', 'brand_color' => '#EA580C', 'image_path' => '/icons/apps/crunchyroll.png',
                'is_featured' => false, 'sort_order' => 23,
                'variants' => [
                    ['name' => '1 Bulan (Tautan)', 'duration_label' => '1 Bulan', 'account_type' => 'invite', 'price' => 20000, 'cost_price' => 11000],
                ],
            ],
            [
                'category_id' => $catHiburan->id, 'name' => 'HBO Max', 'slug' => 'hbo-max',
                'short_description' => 'Streaming film blockbuster & serial HBO Max Basic & Premium.',
                'description' => 'Tonton serial HBO Originals, Warner Bros, dan DC Universe kualitas terbaik.',
                'badge_code' => 'HB', 'brand_color' => '#1D4ED8', 'image_path' => '/icons/apps/hbo-max.png',
                'is_featured' => false, 'sort_order' => 24,
                'variants' => [
                    ['name' => 'Basic 1 Bulan', 'duration_label' => '1 Bulan', 'account_type' => 'private', 'price' => 15000, 'cost_price' => 9000],
                    ['name' => 'Premium 1 Akun 1 Bulan', 'duration_label' => '1 Bulan', 'account_type' => 'private', 'price' => 50000, 'cost_price' => 35000],
                    ['name' => 'Premium 5 Akun (Grosir) 1 Bulan', 'duration_label' => '1 Bulan', 'account_type' => 'private', 'price' => 200000, 'cost_price' => 150000],
                ],
            ],
            [
                'category_id' => $catHiburan->id, 'name' => 'iQIYI VIP', 'slug' => 'iqiyi',
                'short_description' => 'Streaming drama Asia iQIYI VIP Private 1 bulan 1080P max 2 device.',
                'description' => 'Nikmati drama China, Korea, dan anime di iQIYI bebas iklan kualitas 1080P.',
                'badge_code' => 'IQ', 'brand_color' => '#16A34A', 'image_path' => '/icons/apps/iqiyi.png',
                'is_featured' => false, 'sort_order' => 25,
                'variants' => [
                    ['name' => 'VIP Private 1 Bulan (2 Device)', 'duration_label' => '1 Bulan', 'account_type' => 'private', 'price' => 35000, 'cost_price' => 22000],
                ],
            ],
            [
                'category_id' => $catHiburan->id, 'name' => 'LokLok VIP', 'slug' => 'loklok',
                'short_description' => 'Aplikasi streaming LokLok VIP Private 1 bulan max 3 device.',
                'description' => 'Nonton film, drama, dan anime di LokLok tanpa iklan dengan dukungan hingga 3 perangkat.',
                'badge_code' => 'LL', 'brand_color' => '#0D9488', 'image_path' => '/icons/apps/loklok.png',
                'is_featured' => false, 'sort_order' => 26,
                'variants' => [
                    ['name' => 'VIP Private 1 Bulan (3 Device)', 'duration_label' => '1 Bulan', 'account_type' => 'private', 'price' => 10000, 'cost_price' => 5000],
                ],
            ],
            [
                'category_id' => $catHiburan->id, 'name' => 'WeTV VIP', 'slug' => 'wetv',
                'short_description' => 'Platform streaming drama Asia dan film WeTV Private 1 bulan.',
                'description' => 'Akses episode VIP lebih cepat dan bebas iklan di WeTV Private.',
                'badge_code' => 'WT', 'brand_color' => '#EA580C', 'image_path' => '/icons/apps/wetv.png',
                'is_featured' => false, 'sort_order' => 27,
                'variants' => [
                    ['name' => 'Private 1 Bulan', 'duration_label' => '1 Bulan', 'account_type' => 'private', 'price' => 18000, 'cost_price' => 10000],
                ],
            ],

            // --- KREATIF (12 Active) ---
            [
                'category_id' => $catKreatif->id, 'name' => 'CapCut Pro', 'slug' => 'capcut-pro',
                'short_description' => 'Aplikasi edit video Pro tanpa watermark (Individual, Voucher & Team).',
                'description' => 'Nikmati seluruh fitur CapCut Pro termasuk auto-caption akurat, efek dan transisi Pro, penghapus latar belakang otomatis, serta ekspor video hingga 4K tanpa watermark.',
                'badge_code' => 'CC', 'brand_color' => '#141917', 'image_path' => '/icons/apps/capcut.png',
                'is_featured' => true, 'sort_order' => 28,
                'variants' => [
                    ['name' => 'Voucher 1 Hari (ID)', 'duration_label' => '1 Hari', 'account_type' => 'voucher', 'price' => 5000, 'cost_price' => 2500],
                    ['name' => 'Pro Individual 7 Hari', 'duration_label' => '7 Hari', 'account_type' => 'private', 'price' => 8000, 'cost_price' => 4000],
                    ['name' => 'Pro Individual 28 Hari', 'duration_label' => '28 Hari', 'account_type' => 'private', 'price' => 25000, 'cost_price' => 15000],
                    ['name' => 'Pro Individual 35 Hari', 'duration_label' => '35 Hari', 'account_type' => 'private', 'price' => 28000, 'cost_price' => 17000],
                    ['name' => 'Team 1 Bulan Private', 'duration_label' => '1 Bulan', 'account_type' => 'private', 'price' => 30000, 'cost_price' => 18000],
                    ['name' => 'Pro Individual 40 Hari Private', 'duration_label' => '40 Hari', 'account_type' => 'private', 'price' => 35000, 'cost_price' => 22000],
                    ['name' => 'Pro Individual 6 Bulan', 'duration_label' => '6 Bulan', 'account_type' => 'private', 'price' => 275000, 'cost_price' => 200000],
                ],
            ],
            [
                'category_id' => $catKreatif->id, 'name' => 'Alight Motion Pro', 'slug' => 'alight-motion-pro',
                'short_description' => 'Aplikasi edit video & animasi Pro tanpa watermark aktif 1 tahun.',
                'description' => 'Buka seluruh fitur Alight Motion Pro untuk kebutuhan motion graphics, import preset XML tanpa batas, dukungan vektor, dan ekspor bebas watermark.',
                'badge_code' => 'AM', 'brand_color' => '#0F766E', 'image_path' => '/icons/apps/alight-motion.png',
                'is_featured' => true, 'sort_order' => 29,
                'variants' => [
                    ['name' => '1 Tahun Pro', 'duration_label' => '1 Tahun', 'account_type' => 'private', 'price' => 5000, 'cost_price' => 2000],
                ],
            ],
            [
                'category_id' => $catKreatif->id, 'name' => 'Canva Pro', 'slug' => 'canva-pro',
                'short_description' => 'Desain grafis Pro, 100jt+ aset, hapus background & Brand Kit.',
                'description' => 'Aktivasi Canva Pro melalui invite atau akun Head/Member resmi. Bebas akses jutaan template, Background Remover satu klik, Brand Kit, dan Magic Studio.',
                'badge_code' => 'CV', 'brand_color' => '#1D4ED8', 'image_path' => '/icons/apps/canva.png',
                'is_featured' => true, 'sort_order' => 30,
                'variants' => [
                    ['name' => '1 Bulan (Head 1 Akun)', 'duration_label' => '1 Bulan', 'account_type' => 'private', 'price' => 20000, 'cost_price' => 10000],
                    ['name' => 'Member (Lifetime)', 'duration_label' => 'Lifetime', 'account_type' => 'invite', 'price' => 20000, 'cost_price' => 8000],
                    ['name' => 'Famhead 3 Bulan', 'duration_label' => '3 Bulan', 'account_type' => 'private', 'price' => 35000, 'cost_price' => 18000],
                    ['name' => 'Famhead (Lifetime)', 'duration_label' => 'Lifetime', 'account_type' => 'private', 'price' => 700000, 'cost_price' => 500000],
                ],
            ],
            [
                'category_id' => $catKreatif->id, 'name' => 'Adobe Express', 'slug' => 'adobe-express',
                'short_description' => 'Adobe Express Premium 12 Bulan via redeem link akun email pribadi.',
                'description' => 'Akses penuh Adobe Express Premium 1 tahun untuk desain cepat, template profesional, dan fitur AI Adobe Firefly.',
                'badge_code' => 'AE', 'brand_color' => '#B91C1C', 'image_path' => '/icons/apps/adobe-express.png',
                'is_featured' => false, 'sort_order' => 31,
                'variants' => [
                    ['name' => '1 Tahun Express (Redeem Link)', 'duration_label' => '1 Tahun', 'account_type' => 'invite', 'price' => 20000, 'cost_price' => 10000],
                ],
            ],
            [
                'category_id' => $catKreatif->id, 'name' => 'Figma Pro Edu', 'slug' => 'figma',
                'short_description' => 'Figma Pro Education 2 tahun untuk UI/UX design & kolaborasi tim.',
                'description' => 'Akses penuh fitur Figma Professional selama 2 tahun dengan project kolaborasi tak terbatas dan Dev Mode.',
                'badge_code' => 'FG', 'brand_color' => '#18181B', 'image_path' => '/icons/apps/figma.png',
                'is_featured' => false, 'sort_order' => 32,
                'variants' => [
                    ['name' => 'Pro Edu 2 Tahun', 'duration_label' => '2 Tahun', 'account_type' => 'private', 'price' => 95000, 'cost_price' => 60000],
                ],
            ],
            [
                'category_id' => $catKreatif->id, 'name' => 'Framer Basic', 'slug' => 'framer',
                'short_description' => 'Langganan tahunan resmi paket Basic untuk publikasi website profesional.',
                'description' => 'Bangun dan publikasikan landing page interaktif tanpa coding menggunakan Framer Basic 1 tahun.',
                'badge_code' => 'FR', 'brand_color' => '#0055FF', 'image_path' => '/icons/apps/framer.png',
                'is_featured' => false, 'sort_order' => 33,
                'variants' => [
                    ['name' => 'Paket Basic (1 Tahun)', 'duration_label' => '1 Tahun', 'account_type' => 'private', 'price' => 110000, 'cost_price' => 75000],
                ],
            ],
            [
                'category_id' => $catKreatif->id, 'name' => 'Autodesk Admin', 'slug' => 'autodesk',
                'short_description' => 'Panel Admin Autodesk 3.000 undangan pengguna akses 3 tahun.',
                'description' => 'Dasbor Admin Autodesk berkapasitas hingga 3.000 undangan aktif selama 3 tahun.',
                'badge_code' => 'AD', 'brand_color' => '#111827', 'image_path' => '/icons/apps/autodesk.png',
                'is_featured' => false, 'sort_order' => 34,
                'variants' => [
                    ['name' => 'Dasbor Admin (3.000 Undangan) 3 Tahun', 'duration_label' => '3 Tahun', 'account_type' => 'private', 'price' => 250000, 'cost_price' => 170000],
                ],
            ],
            [
                'category_id' => $catKreatif->id, 'name' => 'Magic Patterns', 'slug' => 'magic-patterns',
                'short_description' => 'Alat desain antarmuka AI Magic Patterns Starter 12 bulan kode promo.',
                'description' => 'Generate komponen UI modern secara instan dari deskripsi teks.',
                'badge_code' => 'MP', 'brand_color' => '#0F766E', 'image_path' => '/icons/apps/magic-patterns.png',
                'is_featured' => false, 'sort_order' => 35,
                'variants' => [
                    ['name' => 'Starter 12 Bulan', 'duration_label' => '12 Bulan', 'account_type' => 'voucher', 'price' => 45000, 'cost_price' => 25000],
                ],
            ],
            [
                'category_id' => $catKreatif->id, 'name' => 'PicsArt Pro', 'slug' => 'picsart',
                'short_description' => 'Aplikasi edit foto, kolase, dan desain dengan kredit AI Pro.',
                'description' => 'Buka ribuan stiker, font, filter premium, dan AI tools di PicsArt Pro.',
                'badge_code' => 'PA', 'brand_color' => '#C026D3', 'image_path' => '/icons/apps/picsart.png',
                'is_featured' => false, 'sort_order' => 36,
                'variants' => [
                    ['name' => 'Pro 3 Hari', 'duration_label' => '3 Hari', 'account_type' => 'private', 'price' => 8000, 'cost_price' => 4000],
                    ['name' => 'Pro Private 7 Hari', 'duration_label' => '7 Hari', 'account_type' => 'private', 'price' => 20000, 'cost_price' => 11000],
                    ['name' => 'Pro 7 Hari Private (100 Kredit)', 'duration_label' => '7 Hari', 'account_type' => 'private', 'price' => 25000, 'cost_price' => 15000],
                ],
            ],
            [
                'category_id' => $catKreatif->id, 'name' => 'Wink VIP', 'slug' => 'wink',
                'short_description' => 'Aplikasi retouch foto dan peningkatan kualitas video HD AI.',
                'description' => 'Perjelas resolusi video dan percantik tampilan video dengan fitur Wink VIP Private.',
                'badge_code' => 'WK', 'brand_color' => '#EC4899', 'image_path' => '/icons/apps/wink.png',
                'is_featured' => false, 'sort_order' => 37,
                'variants' => [
                    ['name' => 'VIP Private 7 Hari', 'duration_label' => '7 Hari', 'account_type' => 'private', 'price' => 15000, 'cost_price' => 8000],
                    ['name' => 'VIP Private 14 Hari', 'duration_label' => '14 Hari', 'account_type' => 'private', 'price' => 25000, 'cost_price' => 14000],
                ],
            ],
            [
                'category_id' => $catKreatif->id, 'name' => 'Meitu VIP+', 'slug' => 'meitu',
                'short_description' => 'Aplikasi edit foto & video Meitu VIP+ 14 hari satuan & grosir.',
                'description' => 'Akses efek retouch AI, filter studio, dan template Meitu VIP+ tanpa batas.',
                'badge_code' => 'MT', 'brand_color' => '#DB2777', 'image_path' => '/icons/apps/meitu.png',
                'is_featured' => false, 'sort_order' => 38,
                'variants' => [
                    ['name' => 'VIP+ 14 Hari (1 Akun)', 'duration_label' => '14 Hari', 'account_type' => 'private', 'price' => 10000, 'cost_price' => 5000],
                    ['name' => 'VIP+ 14 Hari (5 Akun Grosir)', 'duration_label' => '14 Hari', 'account_type' => 'private', 'price' => 20000, 'cost_price' => 11000],
                    ['name' => 'VIP+ 14 Hari (10 Akun Grosir)', 'duration_label' => '14 Hari', 'account_type' => 'private', 'price' => 30000, 'cost_price' => 18000],
                ],
            ],
            [
                'category_id' => $catKreatif->id, 'name' => 'BeautyCam VIP', 'slug' => 'beautycam',
                'short_description' => 'Aplikasi kamera & video beauty AI VIP tanpa watermark 30 hari.',
                'description' => 'Akses penuh BeautyCam VIP selama 30 hari dengan filter potret dan video tanpa watermark.',
                'badge_code' => 'BC', 'brand_color' => '#F43F5E', 'image_path' => '/icons/apps/beautycam.png',
                'is_featured' => false, 'sort_order' => 39,
                'variants' => [
                    ['name' => 'VIP 30 Hari', 'duration_label' => '30 Hari', 'account_type' => 'private', 'price' => 100000, 'cost_price' => 65000],
                ],
            ],

            // --- PENDIDIKAN (4 Active) ---
            [
                'category_id' => $catPendidikan->id, 'name' => 'Duolingo Super', 'slug' => 'duolingo',
                'short_description' => 'Belajar bahasa unlimited hearts & bebas iklan.',
                'description' => 'Tingkatkan kemampuan bahasa asing tanpa batas nyawa dan bebas iklan bersama Duolingo Super.',
                'badge_code' => 'DL', 'brand_color' => '#16A34A', 'image_path' => '/icons/apps/duolingo.png',
                'is_featured' => false, 'sort_order' => 40,
                'variants' => [
                    ['name' => '2 Bulan Indplan (Full Garansi)', 'duration_label' => '2 Bulan', 'account_type' => 'invite', 'price' => 10000, 'cost_price' => 5000],
                    ['name' => '2 Bulan Head (Full Garansi)', 'duration_label' => '2 Bulan', 'account_type' => 'private', 'price' => 15000, 'cost_price' => 8000],
                    ['name' => 'Super 12 Bulan (Tautan Penukaran)', 'duration_label' => '12 Bulan', 'account_type' => 'invite', 'price' => 20000, 'cost_price' => 10000],
                ],
            ],
            [
                'category_id' => $catPendidikan->id, 'name' => 'Coursera Plus', 'slug' => 'coursera',
                'short_description' => 'Kursus premium Org+ & sertifikat resmi universitas dunia 12 bulan.',
                'description' => 'Akses ribuan kursus dan spesialisasi bersertifikat dari Google, Meta, IBM, dan universitas top dunia.',
                'badge_code' => 'CS', 'brand_color' => '#0056D2', 'image_path' => '/icons/apps/coursera.png',
                'is_featured' => false, 'sort_order' => 41,
                'variants' => [
                    ['name' => 'Premium 12 Bulan (Org+)', 'duration_label' => '12 Bulan', 'account_type' => 'invite', 'price' => 95000, 'cost_price' => 60000],
                ],
            ],
            [
                'category_id' => $catPendidikan->id, 'name' => 'edX Premium', 'slug' => 'edx',
                'short_description' => 'Kursus universitas Harvard/MIT & sertifikat terverifikasi 12 bulan.',
                'description' => 'Pelajari materi kuliah resmi dari Harvard, MIT, dan Berkeley selama 1 tahun penuh.',
                'badge_code' => 'EX', 'brand_color' => '#991B1B', 'image_path' => '/icons/apps/edx.png',
                'is_featured' => false, 'sort_order' => 42,
                'variants' => [
                    ['name' => 'Premium 12 Bulan', 'duration_label' => '12 Bulan', 'account_type' => 'private', 'price' => 35000, 'cost_price' => 20000],
                ],
            ],
            [
                'category_id' => $catPendidikan->id, 'name' => 'Scribd Premium', 'slug' => 'scribd',
                'short_description' => 'Layanan perpustakaan ebook, jurnal, dan dokumen digital.',
                'description' => 'Baca dan unduh jutaan ebook, audiobook, dan dokumen penelitian di Scribd.',
                'badge_code' => 'SC', 'brand_color' => '#0F766E', 'image_path' => '/icons/apps/scribd.png',
                'is_featured' => false, 'sort_order' => 43,
                'variants' => [
                    ['name' => 'Premium 1 Bulan', 'duration_label' => '1 Bulan', 'account_type' => 'private', 'price' => 25000, 'cost_price' => 14000],
                ],
            ],

            // --- PRODUKTIVITAS (9 Active) ---
            [
                'category_id' => $catProd->id, 'name' => 'Zoom Meeting Pro', 'slug' => 'zoom',
                'short_description' => 'Rapat online tanpa batas 40 menit dengan fitur rekam cloud.',
                'description' => 'Adakan meeting hingga 100 peserta tanpa batas durasi 40 menit untuk kelas, webinar, atau kantor.',
                'badge_code' => 'ZM', 'brand_color' => '#2563EB', 'image_path' => '/icons/apps/zoom.png',
                'is_featured' => false, 'sort_order' => 44,
                'variants' => [
                    ['name' => 'Voucher 7 Hari', 'duration_label' => '7 Hari', 'account_type' => 'voucher', 'price' => 10000, 'cost_price' => 5000],
                    ['name' => 'Meeting Pro 14 Hari', 'duration_label' => '14 Hari', 'account_type' => 'private', 'price' => 15000, 'cost_price' => 8000],
                    ['name' => 'Meeting Pro 28 Hari', 'duration_label' => '28 Hari', 'account_type' => 'private', 'price' => 25000, 'cost_price' => 14000],
                    ['name' => 'Meeting Pro 30 Hari', 'duration_label' => '30 Hari', 'account_type' => 'private', 'price' => 30000, 'cost_price' => 18000],
                ],
            ],
            [
                'category_id' => $catProd->id, 'name' => 'Microsoft 365', 'slug' => 'microsoft-365',
                'short_description' => 'Word, Excel, PowerPoint & OneDrive resmi 1 tahun atau Family Head.',
                'description' => 'Lisensi Microsoft 365 untuk Word, Excel, PowerPoint, Outlook, dan penyimpanan cloud OneDrive.',
                'badge_code' => 'MS', 'brand_color' => '#EA580C', 'image_path' => '/icons/apps/microsoft-365.png',
                'is_featured' => false, 'sort_order' => 45,
                'variants' => [
                    ['name' => 'Office 365 E3 Plus 1 Tahun', 'duration_label' => '1 Tahun', 'account_type' => 'private', 'price' => 25000, 'cost_price' => 14000],
                    ['name' => 'Office 365 Family Head 1 Bulan', 'duration_label' => '1 Bulan', 'account_type' => 'private', 'price' => 35000, 'cost_price' => 20000],
                ],
            ],
            [
                'category_id' => $catProd->id, 'name' => 'Google Drive 5 TB', 'slug' => 'google-drive',
                'short_description' => 'Cloud storage Google Drive Private 6 bulan & 2 tahun kapasitas besar.',
                'description' => 'Penyimpanan cloud aman untuk backup foto, video, dan file kerja Anda.',
                'badge_code' => 'GD', 'brand_color' => '#16A34A', 'image_path' => '/icons/apps/google-drive.png',
                'is_featured' => false, 'sort_order' => 46,
                'variants' => [
                    ['name' => '2 Tahun (5 TB Nogar)', 'duration_label' => '2 Tahun', 'account_type' => 'private', 'price' => 30000, 'cost_price' => 16000],
                    ['name' => 'Private Akun 6 Bulan (Garansi 1 Bulan)', 'duration_label' => '6 Bulan', 'account_type' => 'private', 'price' => 50000, 'cost_price' => 30000],
                ],
            ],
            [
                'category_id' => $catProd->id, 'name' => 'iLovePDF Premium', 'slug' => 'ilovepdf',
                'short_description' => 'iLovePDF Premium 1 tahun akses web, mobile & desktop tanpa batas.',
                'description' => 'Gabung, kompres, tanda tangan, dan konversi PDF ke Word/Excel tanpa batas ukuran file.',
                'badge_code' => 'IP', 'brand_color' => '#DC2626', 'image_path' => '/icons/apps/ilovepdf.png',
                'is_featured' => false, 'sort_order' => 47,
                'variants' => [
                    ['name' => 'Premium 1 Tahun', 'duration_label' => '1 Tahun', 'account_type' => 'private', 'price' => 15000, 'cost_price' => 8000],
                ],
            ],
            [
                'category_id' => $catProd->id, 'name' => 'CamScanner Premium', 'slug' => 'camscanner',
                'short_description' => 'Scan dokumen HD tanpa watermark, OCR teks & ekspor PDF/Word.',
                'description' => 'Pindai dokumen kertas menjadi PDF tajam bebas watermark dengan fitur OCR pengenalan teks.',
                'badge_code' => 'CS', 'brand_color' => '#059669', 'image_path' => '/icons/apps/camscanner.png',
                'is_featured' => false, 'sort_order' => 48,
                'variants' => [
                    ['name' => '1 Bulan (1 Akun)', 'duration_label' => '1 Bulan', 'account_type' => 'private', 'price' => 10000, 'cost_price' => 5000],
                    ['name' => '1 Bulan (5 Akun)', 'duration_label' => '1 Bulan', 'account_type' => 'private', 'price' => 30000, 'cost_price' => 18000],
                    ['name' => '1 Bulan (10 Akun)', 'duration_label' => '1 Bulan', 'account_type' => 'private', 'price' => 40000, 'cost_price' => 25000],
                ],
            ],
            [
                'category_id' => $catProd->id, 'name' => 'Railway Cloud', 'slug' => 'railway',
                'short_description' => 'Platform hosting aplikasi cloud & database instan 1 bulan.',
                'description' => 'Deploy aplikasi backend, frontend, dan PostgreSQL dengan mudah di Railway.',
                'badge_code' => 'RW', 'brand_color' => '#111827', 'image_path' => '/icons/apps/railway.png',
                'is_featured' => false, 'sort_order' => 49,
                'variants' => [
                    ['name' => 'Paket Langganan 1 Bulan', 'duration_label' => '1 Bulan', 'account_type' => 'private', 'price' => 25000, 'cost_price' => 15000],
                ],
            ],
            [
                'category_id' => $catProd->id, 'name' => 'Gmail / Outlook Fresh', 'slug' => 'gmail-fresh',
                'short_description' => 'Akun fresh baru Gmail, Hotmail, dan Outlook siap pakai permanen.',
                'description' => 'Akun email fresh siap verifikasi untuk kebutuhan kerja, pendaftaran layanan, atau operasional toko.',
                'badge_code' => 'GM', 'brand_color' => '#DC2626', 'image_path' => '/icons/apps/gmail-fresh.png',
                'is_featured' => false, 'sort_order' => 50,
                'variants' => [
                    ['name' => 'Hotmail Fresh (1 Akun) Permanen', 'duration_label' => 'Permanen', 'account_type' => 'private', 'price' => 3000, 'cost_price' => 1500],
                    ['name' => 'Outlook Fresh (1 Akun) Permanen', 'duration_label' => 'Permanen', 'account_type' => 'private', 'price' => 3000, 'cost_price' => 1500],
                    ['name' => 'Gmail Fresh (1 Akun) Permanen', 'duration_label' => 'Permanen', 'account_type' => 'private', 'price' => 9000, 'cost_price' => 5000],
                    ['name' => 'Gmail Fresh (5 Akun) Permanen', 'duration_label' => 'Permanen', 'account_type' => 'private', 'price' => 40000, 'cost_price' => 24000],
                    ['name' => 'Gmail Fresh (10 Akun) Permanen', 'duration_label' => 'Permanen', 'account_type' => 'private', 'price' => 70000, 'cost_price' => 45000],
                ],
            ],
            [
                'category_id' => $catProd->id, 'name' => 'DANA Fresh Basic', 'slug' => 'dana',
                'short_description' => 'Akun DANA Fresh nomor aktif siap transaksi dasar dompet digital.',
                'description' => 'Akun DANA Basic siap digunakan untuk kebutuhan transaksi digital.',
                'badge_code' => 'DN', 'brand_color' => '#0284C7', 'image_path' => '/icons/apps/dana.png',
                'is_featured' => false, 'sort_order' => 51,
                'variants' => [
                    ['name' => 'DANA Fresh Basic / Permanen', 'duration_label' => 'Permanen', 'account_type' => 'private', 'price' => 7000, 'cost_price' => 3500],
                ],
            ],
            [
                'category_id' => $catProd->id, 'name' => 'GSuite Paysafecard', 'slug' => 'gsuite',
                'short_description' => 'Layanan GSuite Payment Paysafecard harian aman dan cepat.',
                'description' => 'Akses GSuite Paysafecard berdurasi 1-2 hari siap pakai.',
                'badge_code' => 'GS', 'brand_color' => '#2563EB', 'image_path' => '/icons/apps/gsuite.png',
                'is_featured' => false, 'sort_order' => 52,
                'variants' => [
                    ['name' => 'Paysafecard 1 Hari', 'duration_label' => '1 Hari', 'account_type' => 'private', 'price' => 2000, 'cost_price' => 1000],
                    ['name' => 'Paysafecard 2 Hari', 'duration_label' => '2 Hari', 'account_type' => 'private', 'price' => 5000, 'cost_price' => 2500],
                ],
            ],

            // --- VPN (8 Active) ---
            [
                'category_id' => $catVpn->id, 'name' => 'Getcontact Premium', 'slug' => 'getcontact',
                'short_description' => 'Getcontact Premium 1 bulan upgrade langsung pada nomor sendiri.',
                'description' => 'Lihat tag nama Anda, fitur bebas iklan, dan pelindung spam di nomor WhatsApp/HP Anda sendiri.',
                'badge_code' => 'GC', 'brand_color' => '#0284C7', 'image_path' => '/icons/apps/getcontact.png',
                'is_featured' => false, 'sort_order' => 53,
                'variants' => [
                    ['name' => 'Premium 1 Bulan (Nomor Sendiri)', 'duration_label' => '1 Bulan', 'account_type' => 'invite', 'price' => 10000, 'cost_price' => 5000],
                ],
            ],
            [
                'category_id' => $catVpn->id, 'name' => 'ExpressVPN', 'slug' => 'expressvpn',
                'short_description' => 'VPN premium cepat 105+ negara hingga 5 perangkat private 1 bulan.',
                'description' => 'Koneksi internet aman berkecepatan tinggi dengan server di 105+ negara.',
                'badge_code' => 'EV', 'brand_color' => '#DC2626', 'image_path' => '/icons/apps/expressvpn.png',
                'is_featured' => false, 'sort_order' => 54,
                'variants' => [
                    ['name' => '1 Bulan (5 Device)', 'duration_label' => '1 Bulan', 'account_type' => 'private', 'price' => 30000, 'cost_price' => 18000],
                ],
            ],
            [
                'category_id' => $catVpn->id, 'name' => 'NordVPN', 'slug' => 'nordvpn',
                'short_description' => 'Layanan VPN enkripsi ganda untuk keamanan browsing & streaming.',
                'description' => 'Lindungi privasi online dan akses konten global dengan kecepatan stabil dari NordVPN.',
                'badge_code' => 'NV', 'brand_color' => '#1D4ED8', 'image_path' => '/icons/apps/nordvpn.png',
                'is_featured' => false, 'sort_order' => 55,
                'variants' => [
                    ['name' => 'Paket Langganan 1 Bulan', 'duration_label' => '1 Bulan', 'account_type' => 'private', 'price' => 25000, 'cost_price' => 14000],
                ],
            ],
            [
                'category_id' => $catVpn->id, 'name' => 'Surfshark VPN', 'slug' => 'surfshark',
                'short_description' => 'VPN cepat dengan perlindungan CleanWeb bebas iklan dan tracker.',
                'description' => 'Akses server global dengan koneksi aman dan stabil untuk laptop serta smartphone.',
                'badge_code' => 'SS', 'brand_color' => '#0D9488', 'image_path' => '/icons/apps/surfshark.png',
                'is_featured' => false, 'sort_order' => 56,
                'variants' => [
                    ['name' => '1 Minggu', 'duration_label' => '7 Hari', 'account_type' => 'private', 'price' => 15000, 'cost_price' => 8000],
                    ['name' => 'Private 2 Bulan', 'duration_label' => '2 Bulan', 'account_type' => 'private', 'price' => 25000, 'cost_price' => 14000],
                ],
            ],
            [
                'category_id' => $catVpn->id, 'name' => 'Proton VPN', 'slug' => 'proton-vpn',
                'short_description' => 'Layanan VPN berbasis privasi Swiss tanpa pencatatan log.',
                'description' => 'Nikmati server Plus berkecepatan tinggi dengan keamanan privasi tingkat lanjut.',
                'badge_code' => 'PV', 'brand_color' => '#4F46E5', 'image_path' => '/icons/apps/proton-vpn.png',
                'is_featured' => false, 'sort_order' => 57,
                'variants' => [
                    ['name' => '1 Bulan Plus', 'duration_label' => '1 Bulan', 'account_type' => 'private', 'price' => 25000, 'cost_price' => 14000],
                ],
            ],
            [
                'category_id' => $catVpn->id, 'name' => 'HMA VPN', 'slug' => 'hma-vpn',
                'short_description' => 'HideMyAss VPN Private 1 bulan (iOS/Android/PC) & Key 20-30 hari.',
                'description' => 'Akses jaringan server luas di seluruh dunia untuk Android, iOS, Windows, dan Mac.',
                'badge_code' => 'HM', 'brand_color' => '#EA580C', 'image_path' => '/icons/apps/hma-vpn.png',
                'is_featured' => false, 'sort_order' => 58,
                'variants' => [
                    ['name' => '[KEY] Android & PC (20-30 Hari)', 'duration_label' => '20-30 Hari', 'account_type' => 'voucher', 'price' => 25000, 'cost_price' => 14000],
                    ['name' => '1 Bulan Private (iOS/Android/PC)', 'duration_label' => '1 Bulan', 'account_type' => 'private', 'price' => 50000, 'cost_price' => 32000],
                ],
            ],
            [
                'category_id' => $catVpn->id, 'name' => 'Avira Prime', 'slug' => 'avira',
                'short_description' => 'Avira Prime Antivirus & Phantom VPN Unlimited hingga 5 perangkat.',
                'description' => 'Paket keamanan lengkap antivirus premium dan Phantom VPN tanpa batas kuota.',
                'badge_code' => 'AV', 'brand_color' => '#B91C1C', 'image_path' => '/icons/apps/avira.png',
                'is_featured' => false, 'sort_order' => 59,
                'variants' => [
                    ['name' => 'Avira Prime 3 Bulan (5 Perangkat)', 'duration_label' => '3 Bulan', 'account_type' => 'private', 'price' => 25000, 'cost_price' => 14000],
                ],
            ],
            [
                'category_id' => $catVpn->id, 'name' => 'GPM Login', 'slug' => 'gpm-login',
                'short_description' => 'Official Key browser antidetect GPM Login 1, 3, dan 6 bulan.',
                'description' => 'Lisensi resmi GPM Login untuk manajemen multi-profil browser dengan fingerprint terisolasi.',
                'badge_code' => 'GL', 'brand_color' => '#111827', 'image_path' => null,
                'is_featured' => false, 'sort_order' => 60,
                'variants' => [
                    ['name' => 'Official Key 1 Bulan (1 Device)', 'duration_label' => '1 Bulan', 'account_type' => 'voucher', 'price' => 130000, 'cost_price' => 95000],
                    ['name' => 'Official Key 3 Bulan (1 Device)', 'duration_label' => '3 Bulan', 'account_type' => 'voucher', 'price' => 350000, 'cost_price' => 260000],
                    ['name' => 'Official Key 6 Bulan (1 Device)', 'duration_label' => '6 Bulan', 'account_type' => 'voucher', 'price' => 500000, 'cost_price' => 390000],
                ],
            ],
        ];

        $seededVariants = [];
        foreach ($catalog as $prodData) {
            $variants = $prodData['variants'];
            unset($prodData['variants']);

            $product = Product::query()->updateOrCreate(
                ['slug' => $prodData['slug']],
                $prodData
            );

            foreach ($variants as $idx => $varData) {
                $variant = ProductVariant::query()->updateOrCreate(
                    ['product_id' => $product->id, 'name' => $varData['name']],
                    [
                        'duration_label' => $varData['duration_label'],
                        'account_type' => $varData['account_type'],
                        'price' => $varData['price'],
                        'cost_price' => $varData['cost_price'],
                        'is_available' => true,
                        'is_active' => true,
                        'sort_order' => $idx + 1,
                    ]
                );
                $seededVariants[$product->slug.':'.$variant->name] = [$product, $variant];
            }
        }

        // 6. Seed Sample Transactions (idempotent) for Dashboard POS
        if (Order::query()->count() === 0) {
            $samples = [
                [
                    'code' => 'TA-20261215-7K9M',
                    'source' => Order::SOURCE_WEB,
                    'email' => 'budi.santoso@gmail.com',
                    'phone' => '6281234567890',
                    'pm' => $qris,
                    'status' => Order::STATUS_PROCESSING,
                    'note' => 'Pembayaran QRIS diterima, akun CapCut Pro sedang disiapkan.',
                    'days_ago' => 0,
                    'items' => [['capcut-pro:Pro Individual 35 Hari', 1]],
                ],
                [
                    'code' => 'TA-20261215-6P2X',
                    'source' => Order::SOURCE_POS_MANUAL,
                    'email' => 'rina.putri@gmail.com',
                    'phone' => '6285711223344',
                    'pm' => $qris,
                    'status' => Order::STATUS_COMPLETED,
                    'note' => 'Invite Canva Pro sudah terkirim ke email aktif.',
                    'days_ago' => 0,
                    'items' => [['canva-pro:Member (Lifetime)', 1]],
                ],
                [
                    'code' => 'TA-20261214-5D8R',
                    'source' => Order::SOURCE_WEB,
                    'email' => 'dimas.pratama@gmail.com',
                    'phone' => '6282199887766',
                    'pm' => $bca,
                    'status' => Order::STATUS_COMPLETED,
                    'note' => 'Akun dikirim via email dan WA.',
                    'days_ago' => 1,
                    'items' => [['alight-motion-pro:1 Tahun Pro', 1], ['capcut-pro:Pro Individual 28 Hari', 1]],
                ],
                [
                    'code' => 'TA-20261213-4L1Q',
                    'source' => Order::SOURCE_WEB,
                    'email' => 'siti.rahma@gmail.com',
                    'phone' => '6281344556677',
                    'pm' => $qris,
                    'status' => Order::STATUS_COMPLETED,
                    'note' => 'Profil PIN sudah aktif.',
                    'days_ago' => 2,
                    'items' => [['netflix-uhd-4k:1 Bulan (1P 1U)', 1]],
                ],
                [
                    'code' => 'TA-20261212-3K9V',
                    'source' => Order::SOURCE_POS_MANUAL,
                    'email' => 'angga.wijaya@gmail.com',
                    'phone' => '6287766554433',
                    'pm' => $cash,
                    'status' => Order::STATUS_COMPLETED,
                    'note' => 'Transaksi tunai kasir POS.',
                    'days_ago' => 3,
                    'items' => [['spotify-premium:Famplan Full Garansi 1 Bulan', 1], ['chatgpt-plus:ChatGPT Plus 1 Bulan', 1]],
                ],
            ];

            foreach ($samples as $sample) {
                $createdAt = Carbon::now('Asia/Jakarta')->subDays($sample['days_ago'])->subMinutes(random_int(15, 180));
                $subtotal = 0;
                $preparedItems = [];

                foreach ($sample['items'] as [$key, $qty]) {
                    [$prod, $var] = $seededVariants[$key];
                    $lineTotal = $var->price * $qty;
                    $subtotal += $lineTotal;
                    $preparedItems[] = [
                        'product_id' => $prod->id,
                        'product_variant_id' => $var->id,
                        'product_name_snapshot' => $prod->name,
                        'variant_name_snapshot' => $var->name,
                        'duration_snapshot' => $var->duration_label,
                        'account_type_snapshot' => $var->account_type,
                        'unit_price' => $var->price,
                        'unit_cost_price' => $var->cost_price,
                        'quantity' => $qty,
                        'line_total' => $lineTotal,
                    ];
                }

                $order = Order::query()->create([
                    'order_code' => $sample['code'],
                    'source' => $sample['source'],
                    'customer_email' => $sample['email'],
                    'customer_phone' => $sample['phone'],
                    'payment_method_id' => $sample['pm']->id,
                    'payment_method_snapshot' => $sample['pm']->name,
                    'subtotal' => $subtotal,
                    'discount_amount' => 0,
                    'grand_total' => $subtotal,
                    'status' => $sample['status'],
                    'admin_note' => $sample['note'],
                    'created_by_admin_id' => $sample['source'] === Order::SOURCE_POS_MANUAL ? $admin->id : null,
                    'updated_by_admin_id' => $sample['status'] !== Order::STATUS_PENDING ? $admin->id : null,
                    'paid_at' => in_array($sample['status'], [Order::STATUS_PROCESSING, Order::STATUS_COMPLETED], true) ? $createdAt->copy()->addMinutes(5) : null,
                    'completed_at' => $sample['status'] === Order::STATUS_COMPLETED ? $createdAt->copy()->addMinutes(12) : null,
                    'created_at' => $createdAt,
                    'updated_at' => $createdAt,
                ]);

                foreach ($preparedItems as $itemData) {
                    $order->items()->create($itemData);
                }

                OrderStatusLog::query()->create([
                    'order_id' => $order->id,
                    'from_status' => null,
                    'to_status' => Order::STATUS_PENDING,
                    'note' => 'Pesanan dibuat.',
                    'created_at' => $createdAt,
                ]);

                if ($sample['status'] !== Order::STATUS_PENDING) {
                    OrderStatusLog::query()->create([
                        'order_id' => $order->id,
                        'from_status' => Order::STATUS_PENDING,
                        'to_status' => $sample['status'],
                        'note' => $sample['note'] ?? 'Status diperbarui oleh admin.',
                        'changed_by_admin_id' => $admin->id,
                        'created_at' => $createdAt->copy()->addMinutes(6),
                    ]);
                }
            }
        }
    }
}
