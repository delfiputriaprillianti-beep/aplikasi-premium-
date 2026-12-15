<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\Admin;
use App\Models\Category;
use App\Models\Order;
use App\Models\OrderItem;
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
            ['key' => 'whatsapp_admin_number', 'value' => '6281200000000', 'group' => 'contact'],
            ['key' => 'store_email', 'value' => 'support@trustapp.id', 'group' => 'contact'],
            ['key' => 'operating_hours', 'value' => '08.00 - 22.00 WIB (Setiap Hari)', 'group' => 'contact'],
        ];
        foreach ($settings as $setting) {
            StoreSetting::query()->updateOrCreate(['key' => $setting['key']], $setting);
        }

        // 3. Payment Methods
        $qris = PaymentMethod::query()->updateOrCreate(
            ['name' => 'QRIS TrustApp'],
            [
                'type' => 'qris',
                'account_number' => null,
                'account_holder' => 'TrustApp Digital Official',
                'instructions' => 'Scan QRIS memakai e-wallet atau mobile banking sesuai nominal total lalu klik Konfirmasi via WhatsApp.',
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

        // 4. Categories
        $catVideo = Category::query()->updateOrCreate(
            ['slug' => 'video-editing'],
            ['name' => 'Video Editing', 'description' => 'Aplikasi edit video dan efek sinematik tanpa watermark.', 'sort_order' => 1, 'is_active' => true]
        );
        $catMotion = Category::query()->updateOrCreate(
            ['slug' => 'motion-graphics'],
            ['name' => 'Motion Graphics', 'description' => 'Aplikasi animasi keyframe dan preset XML mobile.', 'sort_order' => 2, 'is_active' => true]
        );
        $catDesign = Category::query()->updateOrCreate(
            ['slug' => 'desain-grafis'],
            ['name' => 'Desain Grafis', 'description' => 'Platform desain konten media sosial dan presentasi.', 'sort_order' => 3, 'is_active' => true]
        );
        $catStream = Category::query()->updateOrCreate(
            ['slug' => 'musik-streaming'],
            ['name' => 'Musik & Streaming', 'description' => 'Hiburan film 4K dan streaming musik bebas iklan.', 'sort_order' => 4, 'is_active' => true]
        );
        $catProd = Category::query()->updateOrCreate(
            ['slug' => 'produktivitas'],
            ['name' => 'Produktivitas', 'description' => 'Asisten kerja dan perangkat produktivitas harian.', 'sort_order' => 5, 'is_active' => true]
        );

        // 5. Products & Variants
        $catalog = [
            [
                'category_id' => $catVideo->id,
                'name' => 'CapCut Pro',
                'slug' => 'capcut-pro',
                'short_description' => 'Akses penuh efek Pro, ekspor 4K tanpa watermark, tersedia Private dan Sharing.',
                'description' => 'Nikmati seluruh fitur CapCut Pro termasuk auto-caption akurat, efek dan transisi Pro, penghapus latar belakang otomatis, serta ekspor video hingga 4K 60fps tanpa watermark di Android, iOS, dan Desktop.',
                'badge_code' => 'CC',
                'brand_color' => '#141917',
                'is_featured' => true,
                'sort_order' => 1,
                'variants' => [
                    ['name' => '1 Bulan Sharing', 'duration_label' => '30 Hari', 'account_type' => 'sharing', 'price' => 18000, 'cost_price' => 10000, 'is_available' => true, 'sort_order' => 1],
                    ['name' => '1 Bulan Private', 'duration_label' => '30 Hari', 'account_type' => 'private', 'price' => 28000, 'cost_price' => 16000, 'is_available' => true, 'sort_order' => 2],
                    ['name' => '3 Bulan Private', 'duration_label' => '90 Hari', 'account_type' => 'private', 'price' => 75000, 'cost_price' => 45000, 'is_available' => true, 'sort_order' => 3],
                    ['name' => '1 Tahun Private', 'duration_label' => '365 Hari', 'account_type' => 'private', 'price' => 240000, 'cost_price' => 150000, 'is_available' => true, 'sort_order' => 4],
                ],
            ],
            [
                'category_id' => $catMotion->id,
                'name' => 'Alight Motion Pro',
                'slug' => 'alight-motion-pro',
                'short_description' => 'Keyframe halus, XML import tanpa batas, ekspor bebas watermark untuk mobile.',
                'description' => 'Buka seluruh fitur Alight Motion Pro untuk kebutuhan jedag-jedug, motion graphics, import preset XML tanpa batas, dukungan vektor, dan ekspor kualitas tinggi bebas watermark.',
                'badge_code' => 'AM',
                'brand_color' => '#0F766E',
                'is_featured' => true,
                'sort_order' => 2,
                'variants' => [
                    ['name' => '1 Bulan Private', 'duration_label' => '30 Hari', 'account_type' => 'private', 'price' => 15000, 'cost_price' => 8000, 'is_available' => true, 'sort_order' => 1],
                    ['name' => '6 Bulan Private', 'duration_label' => '180 Hari', 'account_type' => 'private', 'price' => 32000, 'cost_price' => 16000, 'is_available' => true, 'sort_order' => 2],
                    ['name' => '1 Tahun Private', 'duration_label' => '365 Hari', 'account_type' => 'private', 'price' => 45000, 'cost_price' => 22000, 'is_available' => true, 'sort_order' => 3],
                ],
            ],
            [
                'category_id' => $catDesign->id,
                'name' => 'Canva Pro',
                'slug' => 'canva-pro',
                'short_description' => 'Akses template premium, Brand Kit, dan Magic Resize via invite email aktif.',
                'description' => 'Aktivasi Canva Pro langsung ke email aktif Anda melalui sistem invite resmi. Bebas akses jutaan aset premium, Background Remover satu klik, Brand Kit, dan Magic Studio.',
                'badge_code' => 'CV',
                'brand_color' => '#1D4ED8',
                'is_featured' => true,
                'sort_order' => 3,
                'variants' => [
                    ['name' => '1 Bulan Invite Email', 'duration_label' => '30 Hari', 'account_type' => 'invite', 'price' => 12000, 'cost_price' => 4000, 'is_available' => true, 'sort_order' => 1],
                    ['name' => '6 Bulan Invite Email', 'duration_label' => '180 Hari', 'account_type' => 'invite', 'price' => 39000, 'cost_price' => 15000, 'is_available' => true, 'sort_order' => 2],
                    ['name' => '1 Tahun Invite Email', 'duration_label' => '365 Hari', 'account_type' => 'invite', 'price' => 65000, 'cost_price' => 25000, 'is_available' => true, 'sort_order' => 3],
                ],
            ],
            [
                'category_id' => $catStream->id,
                'name' => 'Spotify Premium',
                'slug' => 'spotify-premium',
                'short_description' => 'Streaming bebas iklan, kualitas audio tinggi, tersedia Individual dan Family.',
                'description' => 'Dengarkan musik dan podcast tanpa gangguan iklan, lewati lagu tanpa batas, serta unduh playlist favorit untuk pemutaran offline dengan kualitas audio terbaik.',
                'badge_code' => 'SP',
                'brand_color' => '#15803D',
                'is_featured' => true,
                'sort_order' => 4,
                'variants' => [
                    ['name' => '1 Bulan Famplan', 'duration_label' => '30 Hari', 'account_type' => 'invite', 'price' => 24000, 'cost_price' => 14000, 'is_available' => true, 'sort_order' => 1],
                    ['name' => '1 Bulan Individual', 'duration_label' => '30 Hari', 'account_type' => 'private', 'price' => 34000, 'cost_price' => 22000, 'is_available' => true, 'sort_order' => 2],
                    ['name' => '3 Bulan Individual', 'duration_label' => '90 Hari', 'account_type' => 'private', 'price' => 89000, 'cost_price' => 60000, 'is_available' => true, 'sort_order' => 3],
                ],
            ],
            [
                'category_id' => $catStream->id,
                'name' => 'Netflix UHD 4K',
                'slug' => 'netflix-uhd-4k',
                'short_description' => 'Profil pribadi PIN terkunci, kualitas Ultra HD 4K untuk TV, laptop, dan HP.',
                'description' => 'Streaming serial dan film original Netflix dengan resolusi Ultra HD 4K HDR. Tersedia paket 1P1U (1 Profil 1 User) ber-PIN pribadi maupun Semi-Private.',
                'badge_code' => 'NF',
                'brand_color' => '#991B1B',
                'is_featured' => false,
                'sort_order' => 5,
                'variants' => [
                    ['name' => '1 Bulan 1P1U (PIN)', 'duration_label' => '30 Hari', 'account_type' => 'sharing', 'price' => 35000, 'cost_price' => 23000, 'is_available' => true, 'sort_order' => 1],
                    ['name' => '1 Bulan Semi-Private', 'duration_label' => '30 Hari', 'account_type' => 'private', 'price' => 48000, 'cost_price' => 32000, 'is_available' => true, 'sort_order' => 2],
                ],
            ],
            [
                'category_id' => $catProd->id,
                'name' => 'ChatGPT Plus',
                'slug' => 'chatgpt-plus',
                'short_description' => 'Akses model terbaru, analisis dokumen, dan batas pesan tinggi.',
                'description' => 'Tingkatkan produktivitas belajar, riset, dan pemrograman dengan ChatGPT Plus. Mendukung analisis file PDF/Excel, pembuatan gambar, dan respons cepat.',
                'badge_code' => 'CG',
                'brand_color' => '#374151',
                'is_featured' => false,
                'sort_order' => 6,
                'variants' => [
                    ['name' => '1 Bulan Sharing', 'duration_label' => '30 Hari', 'account_type' => 'sharing', 'price' => 65000, 'cost_price' => 42000, 'is_available' => true, 'sort_order' => 1],
                    ['name' => '1 Bulan Private', 'duration_label' => '30 Hari', 'account_type' => 'private', 'price' => 295000, 'cost_price' => 240000, 'is_available' => true, 'sort_order' => 2],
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

            foreach ($variants as $varData) {
                $variant = ProductVariant::query()->updateOrCreate(
                    ['product_id' => $product->id, 'name' => $varData['name']],
                    $varData
                );
                $seededVariants[$product->slug.':'.$variant->name] = [$product, $variant];
            }
        }

        // 6. Seed Sample Orders (idempotent) for Dashboard & Demo Cek Pembelian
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
                    'items' => [['capcut-pro:1 Bulan Private', 1]],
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
                    'items' => [['canva-pro:1 Bulan Invite Email', 2]],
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
                    'items' => [['alight-motion-pro:1 Tahun Private', 1], ['capcut-pro:1 Bulan Private', 1]],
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
                    'items' => [['netflix-uhd-4k:1 Bulan 1P1U (PIN)', 1]],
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
                    'items' => [['spotify-premium:1 Bulan Individual', 1], ['canva-pro:1 Tahun Invite Email', 1]],
                ],
                [
                    'code' => 'TA-20261211-2M4A',
                    'source' => Order::SOURCE_WEB,
                    'email' => 'nadia.kusuma@gmail.com',
                    'phone' => '6285612349876',
                    'pm' => $bca,
                    'status' => Order::STATUS_PENDING,
                    'note' => null,
                    'days_ago' => 0,
                    'items' => [['chatgpt-plus:1 Bulan Sharing', 1]],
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
