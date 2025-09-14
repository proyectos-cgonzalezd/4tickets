<?php

namespace App\Mail;

use App\Models\Invitation;
use App\Models\Event;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class InvitationEmail extends Mailable
{
    use Queueable, SerializesModels;

    public $invitation;
    public $event;
    public $acceptUrl;
    public $rejectUrl;

    /**
     * Create a new message instance.
     */
    public function __construct(Invitation $invitation, Event $event)
    {
        $this->invitation = $invitation;
        $this->event = $event;
        
        // Generar URLs para aceptar/rechazar
        $baseUrl = config('app.url');
        // Si estamos en desarrollo local, usar el puerto correcto
        if ($baseUrl === 'http://localhost') {
            $baseUrl = 'http://localhost:8000';
        }
        $this->acceptUrl = "{$baseUrl}/invitations/{$invitation->qr_code}/accept";
        $this->rejectUrl = "{$baseUrl}/invitations/{$invitation->qr_code}/reject";
    }

    /**
     * Get the message envelope.
     */
    public function envelope(): Envelope
    {
        return new Envelope(
            subject: "Invitación al evento: {$this->event->name}",
        );
    }

    /**
     * Get the message content definition.
     */
    public function content(): Content
    {
        return new Content(
            view: 'emails.invitation',
            with: [
                'invitation' => $this->invitation,
                'event' => $this->event,
                'acceptUrl' => $this->acceptUrl,
                'rejectUrl' => $this->rejectUrl,
            ]
        );
    }

    /**
     * Get the attachments for the message.
     *
     * @return array<int, \Illuminate\Mail\Mailables\Attachment>
     */
    public function attachments(): array
    {
        return [];
    }
}
