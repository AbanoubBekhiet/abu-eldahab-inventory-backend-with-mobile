<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasColumn('products', 'is_hidden')) {
            Schema::table('products', function (Blueprint $table) {
                $table->boolean('is_hidden')->default(false)->after('is_available_on_app');
            });
        }

        $indexes = array_column(Schema::getIndexes('products'), 'name');
        if (!in_array('products_is_hidden_index', $indexes, true) && !in_array('products_is_hidden_idx', $indexes, true)) {
            Schema::table('products', function (Blueprint $table) {
                $table->index('is_hidden', 'products_is_hidden_index');
            });
        }
    }

    public function down(): void
    {
        $indexes = array_column(Schema::getIndexes('products'), 'name');
        Schema::table('products', function (Blueprint $table) use ($indexes) {
            if (in_array('products_is_hidden_index', $indexes, true)) {
                $table->dropIndex('products_is_hidden_index');
            }
            if (in_array('products_is_hidden_idx', $indexes, true)) {
                $table->dropIndex('products_is_hidden_idx');
            }
            if (Schema::hasColumn('products', 'is_hidden')) {
                $table->dropColumn('is_hidden');
            }
        });
    }
};
