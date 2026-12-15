<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api\V1\PublicApi;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\PaymentMethod;
use App\Models\Product;
use App\Models\StoreSetting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class StorefrontController extends Controller
{
    public function home(): JsonResponse
    {
        $categories = Category::query()
            ->where('is_active', true)
            ->withCount(['products' => fn ($q) => $q->where('is_active', true)])
            ->orderBy('sort_order')
            ->get()
            ->map(fn (Category $cat): array => [
                'id' => $cat->id,
                'name' => $cat->name,
                'slug' => $cat->slug,
                'description' => $cat->description,
                'products_count' => $cat->products_count,
            ]);

        $featured = Product::query()
            ->where('is_active', true)
            ->where('is_featured', true)
            ->with(['category:id,name,slug', 'activeVariants'])
            ->orderBy('sort_order')
            ->limit(8)
            ->get()
            ->map(fn (Product $p): array => $this->transformPublicProduct($p));

        $paymentMethods = PaymentMethod::query()
            ->where('is_active', true)
            ->where('type', '!=', 'cash')
            ->orderBy('sort_order')
            ->get()
            ->map(fn (PaymentMethod $pm): array => $this->transformPaymentMethod($pm));

        $settings = StoreSetting::allKeyed();

        return response()->json([
            'success' => true,
            'message' => 'Beranda TrustApp berhasil dimuat.',
            'data' => [
                'store' => [
                    'name' => $settings['store_name'] ?? 'TrustApp',
                    'whatsapp_number' => $settings['whatsapp_admin_number'] ?? '6281266354183',
                    'email' => $settings['store_email'] ?? 'support@trustapp.id',
                    'operating_hours' => $settings['operating_hours'] ?? '08.00 - 22.00 WIB',
                ],
                'categories' => $categories,
                'featured_products' => $featured,
                'payment_methods' => $paymentMethods,
            ],
        ]);
    }

    public function categories(): JsonResponse
    {
        $categories = Category::query()
            ->where('is_active', true)
            ->withCount(['products' => fn ($q) => $q->where('is_active', true)])
            ->orderBy('sort_order')
            ->get()
            ->map(fn (Category $cat): array => [
                'id' => $cat->id,
                'name' => $cat->name,
                'slug' => $cat->slug,
                'description' => $cat->description,
                'products_count' => $cat->products_count,
            ]);

        return response()->json([
            'success' => true,
            'message' => 'Daftar kategori berhasil dimuat.',
            'data' => $categories,
        ]);
    }

    public function products(Request $request): JsonResponse
    {
        $categorySlug = trim((string) $request->query('category', ''));
        $search = trim((string) $request->query('search', ''));
        $sort = (string) $request->query('sort', 'popular');

        $query = Product::query()
            ->where('is_active', true)
            ->with(['category:id,name,slug', 'activeVariants']);

        if ($categorySlug !== '' && $categorySlug !== 'all') {
            $query->whereHas('category', fn ($q) => $q->where('slug', $categorySlug));
        }

        if ($search !== '') {
            $needle = mb_strtolower($search);
            $query->where(function ($q) use ($needle): void {
                $q->whereRaw('LOWER(name) LIKE ?', ["%{$needle}%"])
                    ->orWhereRaw('LOWER(short_description) LIKE ?', ["%{$needle}%"])
                    ->orWhereRaw('LOWER(description) LIKE ?', ["%{$needle}%"]);
            });
        }

        $products = $query->orderBy('sort_order')->get()
            ->map(fn (Product $p): array => $this->transformPublicProduct($p));

        $sorted = match ($sort) {
            'price_asc' => $products->sortBy('starting_price')->values(),
            'price_desc' => $products->sortByDesc('starting_price')->values(),
            'latest' => $products->sortByDesc('id')->values(),
            default => $products->values(),
        };

        return response()->json([
            'success' => true,
            'message' => 'Katalog produk berhasil dimuat.',
            'data' => $sorted,
        ]);
    }

    public function showProduct(string $slug): JsonResponse
    {
        $product = Product::query()
            ->where('slug', $slug)
            ->where('is_active', true)
            ->with(['category:id,name,slug', 'activeVariants'])
            ->first();

        if (! $product) {
            return response()->json([
                'success' => false,
                'message' => 'Produk tidak ditemukan.',
                'error_code' => 'PRODUCT_NOT_FOUND',
            ], 404);
        }

        $paymentMethods = PaymentMethod::query()
            ->where('is_active', true)
            ->where('type', '!=', 'cash')
            ->orderBy('sort_order')
            ->get()
            ->map(fn (PaymentMethod $pm): array => $this->transformPaymentMethod($pm));

        $data = $this->transformPublicProduct($product);
        $data['description'] = $product->description;
        $data['variants'] = $product->activeVariants->map(fn ($v): array => [
            'id' => $v->id,
            'name' => $v->name,
            'duration_label' => $v->duration_label,
            'account_type' => $v->account_type,
            'price' => $v->price,
            'is_available' => $v->is_available,
        ])->values();
        $data['payment_methods'] = $paymentMethods;

        return response()->json([
            'success' => true,
            'message' => 'Detail produk berhasil dimuat.',
            'data' => $data,
        ]);
    }

    public function paymentMethods(): JsonResponse
    {
        $methods = PaymentMethod::query()
            ->where('is_active', true)
            ->where('type', '!=', 'cash')
            ->orderBy('sort_order')
            ->get()
            ->map(fn (PaymentMethod $pm): array => $this->transformPaymentMethod($pm));

        return response()->json([
            'success' => true,
            'message' => 'Metode pembayaran berhasil dimuat.',
            'data' => $methods,
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function transformPublicProduct(Product $product): array
    {
        $activeVariants = $product->activeVariants;
        $availableVariants = $activeVariants->where('is_available', true);
        $startingPrice = $activeVariants->min('price') ?? 0;

        return [
            'id' => $product->id,
            'name' => $product->name,
            'slug' => $product->slug,
            'short_description' => $product->short_description,
            'badge_code' => $product->badge_code,
            'brand_color' => $product->brand_color,
            'image_url' => $product->image_path
                ? (str_starts_with($product->image_path, '/') ? $product->image_path : asset('storage/'.$product->image_path))
                : null,
            'is_featured' => $product->is_featured,
            'category' => $product->category ? [
                'id' => $product->category->id,
                'name' => $product->category->name,
                'slug' => $product->category->slug,
            ] : null,
            'starting_price' => (int) $startingPrice,
            'variants_count' => $activeVariants->count(),
            'is_available' => $availableVariants->isNotEmpty(),
            'account_types' => $activeVariants->pluck('account_type')->unique()->values(),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function transformPaymentMethod(PaymentMethod $pm): array
    {
        return [
            'id' => $pm->id,
            'name' => $pm->name,
            'type' => $pm->type,
            'account_number' => $pm->account_number,
            'account_holder' => $pm->account_holder,
            'qris_image_url' => $pm->qris_image_path ? asset('storage/'.$pm->qris_image_path) : null,
            'instructions' => $pm->instructions,
        ];
    }
}
