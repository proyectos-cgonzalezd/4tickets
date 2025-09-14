<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('galleries', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('email')->unique();
            $table->string('hash')->unique();
            $table->tinyInteger('type')->default(0);
            $table->integer('send_count')->default(0);
            $table->integer('send_download_count')->default(0);
            $table->text('copy_emails')->nullable();
            $table->timestamps();
            
            $table->index('email');
            $table->index('hash');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('galleries');
    }
};
