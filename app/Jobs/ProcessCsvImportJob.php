<?php

namespace App\Jobs;

use App\Models\Event;
use App\Models\Guest;
use App\Models\Invitation;
use App\Models\Ticket;
use App\Services\QrCodeService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class ProcessCsvImportJob implements ShouldQueue
{
    use Queueable;

    public $tries = 3;
    public $timeout = 300; // 5 minutos

    /**
     * Create a new job instance.
     */
    public function __construct(
        public string $csvPath,
        public int $eventId,
        public int $userId
    ) {}

    /**
     * Execute the job.
     */
    public function handle(QrCodeService $qrService): void
    {
        try {
            $event = Event::findOrFail($this->eventId);
            $csvContent = Storage::disk('public')->get($this->csvPath);
            
            $lines = explode("\n", $csvContent);
            $headers = str_getcsv(array_shift($lines));
            
            $processed = 0;
            $errors = [];
            
            foreach ($lines as $lineNumber => $line) {
                if (empty(trim($line))) continue;
                
                try {
                    $data = str_getcsv($line);
                    $guestData = array_combine($headers, $data);
                    
                    // Validar datos requeridos
                    if (empty($guestData['name']) || empty($guestData['email'])) {
                        $errors[] = "Línea " . ($lineNumber + 2) . ": Nombre y email son obligatorios";
                        continue;
                    }
                    
                    // Crear o encontrar invitado
                    $guest = Guest::firstOrCreate(
                        ['email' => $guestData['email']],
                        [
                            'name' => $guestData['name'],
                            'phone' => $guestData['phone'] ?? null,
                            'is_umbrella_guest' => true,
                            'status' => \App\Models\Guest::STATUS_PENDING
                        ]
                    );
                    
                    // Crear invitación
                    $invitation = Invitation::create([
                        'event_id' => $this->eventId,
                        'guest_id' => $guest->id,
                        'status' => 'pendiente',
                        'invitation_code' => Str::uuid(),
                        'sent_at' => now()
                    ]);
                    
                    // Crear ticket
                    $ticketCode = 'TK-' . strtoupper(Str::random(8));
                    $qrData = $qrService->generateTicketQrData($ticketCode, (string)$this->eventId);
                    
                    Ticket::create([
                        'invitation_id' => $invitation->id,
                        'ticket_code' => $ticketCode,
                        'qr_code' => $qrData,
                        'status' => 'active',
                        'zone' => $guestData['zone'] ?? null,
                        'seat_number' => $guestData['seat'] ?? null,
                        'row_number' => $guestData['row'] ?? null
                    ]);
                    
                    $processed++;
                    
                } catch (\Exception $e) {
                    $errors[] = "Línea " . ($lineNumber + 2) . ": " . $e->getMessage();
                }
            }
            
            // Limpiar archivo temporal
            Storage::disk('public')->delete($this->csvPath);
            
            Log::channel('events')->info('Importación CSV completada', [
                'event_id' => $this->eventId,
                'user_id' => $this->userId,
                'processed' => $processed,
                'errors' => count($errors)
            ]);
            
            // TODO: Enviar notificación al usuario sobre el resultado
            
        } catch (\Exception $e) {
            Log::channel('events')->error('Error en importación CSV', [
                'event_id' => $this->eventId,
                'user_id' => $this->userId,
                'error' => $e->getMessage()
            ]);
            
            throw $e;
        }
    }
    
    /**
     * Handle a job failure.
     */
    public function failed(\Throwable $exception): void
    {
        Log::channel('events')->error('Job ProcessCsvImportJob falló definitivamente', [
            'event_id' => $this->eventId,
            'user_id' => $this->userId,
            'error' => $exception->getMessage()
        ]);
        
        // Limpiar archivo temporal si existe
        if (Storage::disk('public')->exists($this->csvPath)) {
            Storage::disk('public')->delete($this->csvPath);
        }
    }
}
