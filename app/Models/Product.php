<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Spatie\MediaLibrary\HasMedia;
use Spatie\MediaLibrary\InteractsWithMedia;

class Product extends Model implements HasMedia
{
    use InteractsWithMedia;

    protected static function booted()
    {
        static::saving(function ($product) {
            if ($product->is_hidden) {
                $product->is_available_on_app = false;
            } elseif ($product->stock <= 0 && !$product->isDirty('is_available_on_app')) {
                $product->is_available_on_app = false;
            }
        });
    }

    protected $fillable = [
        'name',
        'price',
        'cost_price',
        'description',
        'is_available_on_app',
        'is_hidden',
        'max_app_order_quantity',
        'stock',
        'unit',
        'number_of_items_in_unit',
        'category_id',
    ];

    protected $casts = [
        'is_available_on_app'    => 'boolean',
        'is_hidden'              => 'boolean',
        'max_app_order_quantity' => 'integer',
        'price'                  => 'decimal:2',
        'cost_price'             => 'decimal:2',
        'stock'                  => 'float',
    ];

    public function scopeVisible($query)
    {
        return $query->where('is_hidden', false);
    }

    public function scopeHidden($query)
    {
        return $query->where('is_hidden', true);
    }

    public function category(){
        return $this->belongsTo(Category::class);
    }
    
    public function order(){
        return $this->hasMany(Order::class);
    }

    public function offers(){
        return $this->hasMany(Offer::class);
    }

    public function activeOffer(){
        return $this->hasOne(Offer::class)
                    ->where('is_active', true)
                    ->where('expires_at', '>', now())
                    ->latest();
    }
}
