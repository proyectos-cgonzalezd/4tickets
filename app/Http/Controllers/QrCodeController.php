<?php

namespace App\Http\Controllers;

use App\Models\QrCode;
use App\Models\Event;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Http\JsonResponse;
use Inertia\Inertia;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;
use Illuminate\Support\Facades\Http;

class QrCodeController extends Controller
{
    /**
     * Mostrar lista de QR codes
     */
    public function index(Request $request)
    {

      
        $user = Auth::user();

        if (!$user->hasRole('super_admin')) {
            app()->instance('tenant_id', $user->tenant_id);
        }
        
        $query = QrCode::with(['event', 'invitation', 'guest']);
        
        // Filtrar por rol
        if ($user->isClient()) {
            $query->whereHas('event', function($q) use ($user) {
                $q->where('client_id', $user->id);
            });
        }
        
        // Aplicar filtros
        if ($request->filled('search')) {
            $query->where('code', 'like', '%' . $request->search . '%');
        }
        
        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }
        
        if ($request->filled('type')) {
            $query->where('type', $request->type);
        }
        
        if ($request->filled('event_id')) {
            $query->where('event_id', $request->event_id);
        }
        
        $qrCodes = $query->orderBy('created_at', 'desc')->paginate(15);
        
        // Obtener eventos para el filtro
        $eventsQuery = Event::select('id', 'name');
        if ($user->isClient()) {
            $eventsQuery->where('client_id', $user->id);
        }
        $events = $eventsQuery->get();
        
        // Si es una petición AJAX, devolver JSON
        if ($request->wantsJson()) {
            return response()->json($qrCodes);
        }
        
        // Si es una petición web, devolver la vista
        return Inertia::render('QrCodes', [
            'qrCodes' => $qrCodes,
            'events' => $events,
            'filters' => $request->only(['search', 'status', 'type', 'event_id'])
        ]);
    }

    /**
     * Generar QR codes automáticamente
     */
    public function generate(Request $request): JsonResponse
    {
        $request->validate([
            'event_id' => 'required|exists:events,id',
            'type' => 'required|integer|min:0|max:3',
            'quantity' => 'required|integer|min:1|max:1000',
            'group_name' => 'required|string|max:255',
            'prefix' => 'nullable|string|max:10',
        ]);

        $user = Auth::user();
        $event = Event::findOrFail($request->event_id);

        // Verificar permisos
        if ($user->isClient() && $event->client_id !== $user->id) {
            return response()->json(['message' => 'No autorizado'], 403);
        }

        try {
            $generatedCodes = [];
            $prefix = $request->prefix ?? 'QR';

            for ($i = 1; $i <= $request->quantity; $i++) {
                $code = $prefix . '-' . strtoupper(uniqid());
                
                // Crear registro en base de datos
                $qrCode = QrCode::create([
                    'code' => $code,
                    'group_name' => $request->group_name,
                    'type' => $request->type,
                    'event_id' => $request->event_id,
                    'status' => QrCode::STATUS_AVAILABLE,
                ]);

                // Generar imagen QR
                $imagePath = $this->generateQrImage($code, $request->group_name);
                $qrCode->update(['image_path' => $imagePath]);

                $generatedCodes[] = $qrCode;
            }

            return response()->json([
                'message' => "Se generaron {$request->quantity} códigos QR exitosamente",
                'codes' => $generatedCodes
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Error al generar códigos QR: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Importar QR codes desde CSV
     */
    public function importCsv(Request $request): JsonResponse
    {
        $request->validate([
            'csv_file' => 'required|file|mimes:csv,txt',
            'event_id' => 'required|exists:events,id',
            'type' => 'required|integer|min:0|max:3',
            'group_name' => 'required|string|max:255',
        ]);

        $user = Auth::user();
        $event = Event::findOrFail($request->event_id);

        // Verificar permisos
        if ($user->isClient() && $event->client_id !== $user->id) {
            return response()->json(['message' => 'No autorizado'], 403);
        }

        try {
            $file = $request->file('csv_file');
            $handle = fopen($file->getPathname(), 'r');
            $importedCodes = [];
            $errors = [];
            $lineNumber = 0;

            while (($data = fgetcsv($handle, 1000, ';')) !== false) {
                $lineNumber++;
                
                if (empty($data[0])) {
                    continue; // Saltar líneas vacías
                }

                $code = trim($data[0]);

                // Verificar si el código ya existe
                if (QrCode::where('code', $code)->exists()) {
                    $errors[] = "Línea {$lineNumber}: El código '{$code}' ya existe";
                    continue;
                }

                // Crear registro en base de datos
                $qrCode = QrCode::create([
                    'code' => $code,
                    'group_name' => $request->group_name,
                    'type' => $request->type,
                    'event_id' => $request->event_id,
                    'status' => QrCode::STATUS_AVAILABLE,
                ]);

                // Generar imagen QR
                $imagePath = $this->generateQrImage($code, $request->group_name);
                $qrCode->update(['image_path' => $imagePath]);

                $importedCodes[] = $qrCode;
            }

            fclose($handle);

            $response = [
                'message' => "Se importaron " . count($importedCodes) . " códigos QR exitosamente",
                'imported_count' => count($importedCodes),
                'codes' => $importedCodes
            ];

            if (!empty($errors)) {
                $response['errors'] = $errors;
                $response['error_count'] = count($errors);
            }

            return response()->json($response);

        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Error al importar códigos QR: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Asignar QR code a invitado
     */
    public function assign(Request $request): JsonResponse
    {
        $request->validate([
            'qr_code_id' => 'required|exists:qr_codes,id',
            'guest_id' => 'required|exists:guests,id',
            'invitation_id' => 'nullable|exists:invitations,id',
        ]);

        try {
            $qrCode = QrCode::findOrFail($request->qr_code_id);
            
            if (!$qrCode->isAvailable()) {
                return response()->json([
                    'message' => 'El código QR no está disponible'
                ], 400);
            }

            $qrCode->assignToGuest($request->guest_id, $request->invitation_id);

            return response()->json([
                'message' => 'Código QR asignado exitosamente',
                'qr_code' => $qrCode->load(['guest', 'invitation'])
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Error al asignar código QR: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Liberar QR code
     */
    public function release(Request $request, QrCode $qrCode): JsonResponse
    {
        try {
            $qrCode->release();

            return response()->json([
                'message' => 'Código QR liberado exitosamente',
                'qr_code' => $qrCode->fresh()
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Error al liberar código QR: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Marcar QR como usado
     */
    public function markAsUsed(Request $request, QrCode $qrCode): JsonResponse
    {
        try {
            $qrCode->markAsUsed();

            return response()->json([
                'message' => 'Código QR marcado como usado',
                'qr_code' => $qrCode->fresh()
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Error al marcar código QR: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Obtener estadísticas de QR codes por evento
     */
    public function statistics(Request $request): JsonResponse
    {
        $request->validate([
            'event_id' => 'required|exists:events,id'
        ]);

        $user = Auth::user();
        $event = Event::findOrFail($request->event_id);

        // Verificar permisos
        if ($user->isClient() && $event->client_id !== $user->id) {
            return response()->json(['message' => 'No autorizado'], 403);
        }

        $stats = [
            'total_qr_codes' => QrCode::where('event_id', $request->event_id)->count(),
            'available' => QrCode::where('event_id', $request->event_id)->available()->count(),
            'assigned' => QrCode::where('event_id', $request->event_id)->assigned()->count(),
            'used' => QrCode::where('event_id', $request->event_id)->used()->count(),
            'by_type' => [
                'generic' => QrCode::where('event_id', $request->event_id)->byType(0)->count(),
                'all_access' => QrCode::where('event_id', $request->event_id)->byType(1)->count(),
                'gala_foyer' => QrCode::where('event_id', $request->event_id)->byType(2)->count(),
                'gala' => QrCode::where('event_id', $request->event_id)->byType(3)->count(),
            ],
            'downloads' => QrCode::where('event_id', $request->event_id)->sum('download_count'),
        ];

        return response()->json($stats);
    }

    /**
     * Generar imagen QR
     */
    private function generateQrImage(string $code, string $directory): string
    {
        // Crear directorio si no existe
        Storage::disk('public')->makeDirectory($directory);
        
        // Usar API externa para generar QR (no requiere extensiones PHP)
        $qrApiUrl = "https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=" . urlencode($code);
        
        try {
            // Descargar imagen QR desde API externa
            $response = Http::timeout(10)->get($qrApiUrl);
            
            if ($response->successful()) {
                // Definir path del archivo
                $filename = $code . '.png';
                $path = $directory . '/' . $filename;
                
                // Guardar imagen
                Storage::disk('public')->put($path, $response->body());
                
                return $path;
            } else {
                throw new \Exception('Error al generar QR code desde API externa');
            }
        } catch (\Exception $e) {
            throw new \Exception('Error al generar imagen QR: ' . $e->getMessage());
        }
    }

    /**
     * Eliminar QR codes
     */
    public function destroy(Request $request): JsonResponse
    {
        $request->validate([
            'ids' => 'required|array',
            'ids.*' => 'exists:qr_codes,id'
        ]);

        try {
            $qrCodes = QrCode::whereIn('id', $request->ids)->get();
            
            foreach ($qrCodes as $qrCode) {
                // Eliminar imagen si existe
                if ($qrCode->image_path && Storage::disk('public')->exists($qrCode->image_path)) {
                    Storage::disk('public')->delete($qrCode->image_path);
                }
                
                $qrCode->delete();
            }

            return response()->json([
                'message' => 'Códigos QR eliminados exitosamente',
                'deleted_count' => count($request->ids)
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Error al eliminar códigos QR: ' . $e->getMessage()
            ], 500);
        }
    }
}
