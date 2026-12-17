<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        $ordersIndexes = array_column(Schema::getIndexes('orders'), 'name');
        if (!in_array('orders_user_created_id_idx', $ordersIndexes, true)) {
            Schema::table('orders', function (Blueprint $table) {
                $table->index(['user_id', 'created_at', 'id'], 'orders_user_created_id_idx');
            });
        }

        $poIndexes = array_column(Schema::getIndexes('products_orders'), 'name');
        if (!in_array('products_orders_product_order_id_idx', $poIndexes, true)) {
            Schema::table('products_orders', function (Blueprint $table) {
                $table->index(['product_id', 'order_id', 'id'], 'products_orders_product_order_id_idx');
            });
        }
    }

    public function down(): void
    {
        $ordersIndexes = array_column(Schema::getIndexes('orders'), 'name');
        if (in_array('orders_user_created_id_idx', $ordersIndexes, true)) {
            Schema::table('orders', function (Blueprint $table) {
                $table->dropIndex('orders_user_created_id_idx');
            });
        }

        $poIndexes = array_column(Schema::getIndexes('products_orders'), 'name');
        if (in_array('products_orders_product_order_id_idx', $poIndexes, true)) {
            Schema::table('products_orders', function (Blueprint $table) {
                $table->dropIndex('products_orders_product_order_id_idx');
            });
        }
    }
};
