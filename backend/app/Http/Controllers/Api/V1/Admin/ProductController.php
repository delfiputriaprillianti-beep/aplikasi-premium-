<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\ProductVariant;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class ProductController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $search = trim((string) $request->query('search', ''));
        $categoryId = $request->query('category_id');

        $query = Product::query()
            ->with(['category:id,name,slug', 'variants'])
            ->orderBy('sort_order')
            ->orderBy('name');

        if ($categoryId !== null && $categoryId !== '') {
            $query->where('category_id', (int) $categoryId);
        }

        if ($search !== '') {
            $needle = mb_strtolower($search);
            $query->whereRaw('LOWER(name) LIKE ?', ["%{$needle}%"]);
        }

        $products = $query->get()->map(fn (Product $p): array => [
            'id' => $p->id,
            'category_id' => $p->category_id,
            'category' => $p->category,
            'name' => $p->name,
            'slug' => $p->slug,
            'short_description' => $p->short_description,
            'description' => $p->description,
            'badge_code' => $p->badge_code,
            'brand_color' => $p->brand_color,
            'image_url' => $p->image_path
                ? (str_starts_with($p->image_path, '/') ? $p->image_path : asset('storage/'.$p->image_path))
                : null,
            'is_featured' => $p->is_featured,
            'is_active' => $p->is_active,
            'sort_order' => $p->sort_order,
            'variants' => $p->variants->map(fn (ProductVariant $v): array => [
                'id' => $v->id,
                'product_id' => $v->product_id,
                'name' => $v->name,
                'duration_label' => $v->duration_label,
                'account_type' => $v->account_type,
                'price' => $v->price,
                'cost_price' => $v->cost_price,
                'margin' => max(0, $v->price - $v->cost_price),
                'is_available' => $v->is_available,
                'is_active' => $v->is_active,
                'sort_order' => $v->sort_order,
            ])->values(),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Daftar produk & varian berhasil dimuat.',
            'data' => $products,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'category_id' => ['required', 'integer', 'exists:categories,id'],
            'name' => ['required', 'string', 'min:2', 'max:120'],
            'short_description' => ['required', 'string', 'max:255'],
            'description' => ['required', 'string', 'max:3000'],
            'badge_code' => ['nullable', 'string', 'min:1', 'max:4'],
            'brand_color' => ['nullable', 'string', 'regex:/^#[0-9A-Fa-f]{6}$/'],
            'is_featured' => ['nullable', 'boolean'],
            'is_active' => ['nullable', 'boolean'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'image' => ['nullable', 'image', 'mimes:png,jpg,jpeg,webp', 'max:2048'],
        ]);

        $baseSlug = Str::slug($validated['name']);
        $slug = $baseSlug;
        $counter = 1;
        while (Product::withTrashed()->where('slug', $slug)->exists()) {
            $slug = $baseSlug.'-'.$counter++;
        }

        $imagePath = null;
        if ($request->hasFile('image')) {
            $ext = $request->file('image')->extension();
            $imagePath = $request->file('image')->storeAs('products', Str::uuid()->toString().'.'.$ext, 'public');
        }

        $defaultCode = strtoupper(substr(preg_replace('/[^A-Za-z]/', '', $validated['name']) ?: 'TA', 0, 2));

        $product = Product::query()->create([
            'category_id' => $validated['category_id'],
            'name' => trim(strip_tags($validated['name'])),
            'slug' => $slug,
            'short_description' => trim(strip_tags($validated['short_description'])),
            'description' => trim(strip_tags($validated['description'])),
            'badge_code' => strtoupper(trim($validated['badge_code'] ?? $defaultCode)),
            'brand_color' => $validated['brand_color'] ?? '#0F766E',
            'image_path' => $imagePath,
            'is_featured' => $validated['is_featured'] ?? false,
            'is_active' => $validated['is_active'] ?? true,
            'sort_order' => $validated['sort_order'] ?? 0,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Produk berhasil ditambahkan.',
            'data' => $product->load(['category:id,name,slug', 'variants']),
        ], 201);
    }

    public function update(Request $request, Product $product): JsonResponse
    {
        $validated = $request->validate([
            'category_id' => ['required', 'integer', 'exists:categories,id'],
            'name' => ['required', 'string', 'min:2', 'max:120'],
            'short_description' => ['required', 'string', 'max:255'],
            'description' => ['required', 'string', 'max:3000'],
            'badge_code' => ['nullable', 'string', 'min:1', 'max:4'],
            'brand_color' => ['nullable', 'string', 'regex:/^#[0-9A-Fa-f]{6}$/'],
            'is_featured' => ['nullable', 'boolean'],
            'is_active' => ['nullable', 'boolean'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
        ]);

        $product->update([
            'category_id' => $validated['category_id'],
            'name' => trim(strip_tags($validated['name'])),
            'short_description' => trim(strip_tags($validated['short_description'])),
            'description' => trim(strip_tags($validated['description'])),
            'badge_code' => strtoupper(trim($validated['badge_code'] ?? $product->badge_code)),
            'brand_color' => $validated['brand_color'] ?? $product->brand_color,
            'is_featured' => $validated['is_featured'] ?? $product->is_featured,
            'is_active' => $validated['is_active'] ?? $product->is_active,
            'sort_order' => $validated['sort_order'] ?? $product->sort_order,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Produk berhasil diperbarui.',
            'data' => $product->fresh()->load(['category:id,name,slug', 'variants']),
        ]);
    }

    public function destroy(Product $product): JsonResponse
    {
        $product->delete();

        return response()->json([
            'success' => true,
            'message' => 'Produk berhasil dihapus.',
        ]);
    }

    public function storeVariant(Request $request, Product $product): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'min:2', 'max:120'],
            'duration_label' => ['required', 'string', 'max:60'],
            'account_type' => ['required', 'string', 'in:private,sharing,invite,voucher'],
            'price' => ['required', 'integer', 'min:0'],
            'cost_price' => ['nullable', 'integer', 'min:0'],
            'is_available' => ['nullable', 'boolean'],
            'is_active' => ['nullable', 'boolean'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
        ]);

        $variant = $product->variants()->create([
            'name' => trim(strip_tags($validated['name'])),
            'duration_label' => trim(strip_tags($validated['duration_label'])),
            'account_type' => $validated['account_type'],
            'price' => $validated['price'],
            'cost_price' => $validated['cost_price'] ?? 0,
            'is_available' => $validated['is_available'] ?? true,
            'is_active' => $validated['is_active'] ?? true,
            'sort_order' => $validated['sort_order'] ?? 0,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Varian produk berhasil ditambahkan.',
            'data' => $variant,
        ], 201);
    }

    public function updateVariant(Request $request, ProductVariant $variant): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'min:2', 'max:120'],
            'duration_label' => ['sometimes', 'required', 'string', 'max:60'],
            'account_type' => ['sometimes', 'required', 'string', 'in:private,sharing,invite,voucher'],
            'price' => ['sometimes', 'required', 'integer', 'min:0'],
            'cost_price' => ['sometimes', 'nullable', 'integer', 'min:0'],
            'is_available' => ['sometimes', 'boolean'],
            'is_active' => ['sometimes', 'boolean'],
            'sort_order' => ['sometimes', 'integer', 'min:0'],
        ]);

        if (isset($validated['name'])) {
            $validated['name'] = trim(strip_tags($validated['name']));
        }
        if (isset($validated['duration_label'])) {
            $validated['duration_label'] = trim(strip_tags($validated['duration_label']));
        }

        $variant->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Varian produk berhasil diperbarui.',
            'data' => $variant->fresh(),
        ]);
    }

    public function destroyVariant(ProductVariant $variant): JsonResponse
    {
        $variant->delete();

        return response()->json([
            'success' => true,
            'message' => 'Varian produk berhasil dihapus.',
        ]);
    }
}
