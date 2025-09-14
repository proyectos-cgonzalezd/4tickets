<?php

namespace App\Jobs;

use App\Models\Ticket;
use App\Services\QrCodeService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Log;
use Barryvdh\DomPDF\Facade\Pdf;

class SendTicketEmailJob implements ShouldQueue
{
    use Queueable;

    public $tries = 3;
    public $timeout = 60;

    /**
     * Create a new job instance.
     */
    public function __construct(
        public int $ticketId,
        public string $recipientEmail,
        public string $recipientName
    ) {}

    /**
     * Execute the job.
     */
    public function handle(QrCodeService $qrService): void
    {
        try {
            $ticket = Ticket::with(['invitation.event', 'invitation.guest'])->findOrFail($this->ticketId);
            
            // Generar código QR
            $qrCodeSvg = $qrService->generateSvg($ticket->qr_code, 200);
            
            // Datos para el PDF
            $data = [
                'ticket' => $ticket,
                'event' => $ticket->invitation->event,
                'guest' => $ticket->invitation->guest,
                'qr_code' => base64_encode($qrCodeSvg),
            ];
            
            // Generar PDF
            $pdf = Pdf::loadView('tickets.pdf', $data);
            $pdfContent = $pdf->output();
            
            // Enviar email con PDF adjunto
            Mail::send('emails.ticket', [
                'ticket' => $ticket,
                'event' => $ticket->invitation->event,
                'guest' => $ticket->invitation->guest,
                'recipient_name' => $this->recipientName
            ], function ($message) use ($pdfContent, $ticket) {
                $message->to($this->recipientEmail, $this->recipientName)
                        ->subject('Tu ticket para ' . $ticket->invitation->event->name)
                        ->attachData($pdfContent, 'ticket-' . $ticket->ticket_code . '.pdf', [
                            'mime' => 'application/pdf'
                        ]);
            });
            
            Log::channel('tickets')->info('Ticket email enviado exitosamente', [
                'ticket_id' => $this->ticketId,
                'recipient' => $this->recipientEmail
            ]);
            
        } catch (\Exception $e) {
            Log::channel('tickets')->error('Error enviando ticket email', [
                'ticket_id' => $this->ticketId,
                'recipient' => $this->recipientEmail,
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
        Log::channel('tickets')->error('Job SendTicketEmailJob falló definitivamente', [
            'ticket_id' => $this->ticketId,
            'recipient' => $this->recipientEmail,
            'error' => $exception->getMessage()
        ]);
    }
}
