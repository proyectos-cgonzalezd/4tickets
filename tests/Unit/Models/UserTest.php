<?php

namespace Tests\Unit\Models;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

/**
 * Tests de modelo User
 * - Crear usuario
 * - Validar campos requeridos
 * - Validar email único
 * - Generar token de autenticación
 * - Ocultar atributos sensibles
 * - Castear atributos
 */
class UserTest extends TestCase
{
    use RefreshDatabase;

    /** @test */
    public function it_can_create_a_user()
    {
        $user = User::factory()->create([
            'name' => 'Test User',
            'email' => 'test@example.com',
            'password' => Hash::make('password123')
        ]);

        $this->assertDatabaseHas('users', [
            'name' => 'Test User',
            'email' => 'test@example.com',
        ]);
        $this->assertTrue(Hash::check('password123', $user->password));
    }

    /** @test */
    public function it_has_required_fields()
    {
        $this->expectException(\Illuminate\Database\QueryException::class);
        
        User::create([
            // Missing required fields
        ]);
    }

    /** @test */
    public function it_has_unique_email()
    {
        User::factory()->create(['email' => 'test@example.com']);
        
        $this->expectException(\Illuminate\Database\QueryException::class);
        
        User::create([
            'name' => 'Another User',
            'email' => 'test@example.com',
            'password' => Hash::make('password123')
        ]);
    }

    /** @test */
    public function it_can_generate_auth_token()
    {
        $user = User::factory()->create();
        $token = $user->createToken('test-token')->plainTextToken;
        
        $this->assertNotNull($token);
        $this->assertIsString($token);
    }

    /** @test */
    public function it_can_hide_sensitive_attributes()
    {
        $user = User::factory()->create();
        $userArray = $user->toArray();
        
        $this->assertArrayNotHasKey('password', $userArray);
        $this->assertArrayNotHasKey('remember_token', $userArray);
    }

    /** @test */
    public function it_casts_attributes()
    {
        $user = User::factory()->create([
            'email_verified_at' => now()
        ]);
        
        $this->assertInstanceOf(\DateTimeInterface::class, $user->email_verified_at);
        $this->assertIsString($user->password); // Should be hashed (cast to hashed)
    }
}
