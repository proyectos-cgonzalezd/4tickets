<?php

namespace App\Services;

use BaconQrCode\Renderer\ImageRenderer;
use BaconQrCode\Renderer\Image\SvgImageBackEnd;
use BaconQrCode\Renderer\RendererStyle\RendererStyle;
use BaconQrCode\Writer;
use Illuminate\Support\Facades\Storage;

class QrCodeService
{
    /**
     * Generate QR code as SVG string
     */
    public function generateSvg(string $data, int $size = 300): string
    {
        $renderer = new ImageRenderer(
            new RendererStyle($size),
            new SvgImageBackEnd()
        );
        
        $writer = new Writer($renderer);
        return $writer->writeString($data);
    }

    /**
     * Generate QR code and save to storage
     */
    public function generateAndSave(string $data, string $filename, int $size = 300): string
    {
        $svg = $this->generateSvg($data, $size);
        
        $path = "qr-codes/{$filename}.svg";
        Storage::disk('public')->put($path, $svg);
        
        return $path;
    }

    /**
     * Generate unique QR code data for ticket
     */
    public function generateTicketQrData(string $ticketCode, string $eventId): string
    {
        return json_encode([
            'type' => 'ticket',
            'ticket_code' => $ticketCode,
            'event_id' => $eventId,
            'timestamp' => now()->timestamp,
            'hash' => hash('sha256', $ticketCode . $eventId . config('app.key'))
        ]);
    }

    /**
     * Validate QR code data
     */
    public function validateQrData(string $qrData): array
    {
        try {
            $data = json_decode($qrData, true);
            
            if (!$data || !isset($data['type'], $data['ticket_code'], $data['event_id'], $data['hash'])) {
                return ['valid' => false, 'message' => 'Formato de QR inválido'];
            }

            $expectedHash = hash('sha256', $data['ticket_code'] . $data['event_id'] . config('app.key'));
            
            if ($data['hash'] !== $expectedHash) {
                return ['valid' => false, 'message' => 'QR code no válido o alterado'];
            }

            return [
                'valid' => true,
                'ticket_code' => $data['ticket_code'],
                'event_id' => $data['event_id']
            ];
        } catch (\Exception $e) {
            return ['valid' => false, 'message' => 'Error al procesar QR code'];
        }
    }
}
