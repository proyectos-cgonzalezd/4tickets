<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class FixVipZoneSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Mover zona VIP al venue 1 (donde está el evento ALFREDO)
        $vipZone = \App\Models\Zone::where('name', 'Vip')->first();
        
        if ($vipZone) {
            $vipZone->update(['venue_id' => 1]);
            echo "VIP zone moved to venue 1 successfully!" . PHP_EOL;
        } else {
            echo "VIP zone not found" . PHP_EOL;
        }
    }
}
