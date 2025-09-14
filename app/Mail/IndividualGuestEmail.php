<?php

namespace App\Mail;

use App\Models\Guest;
use App\Models\Event;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class IndividualGuestEmail extends Mailable
{
    use Queueable, SerializesModels;

    public $guest;
    public $event;
    public $acceptUrl;
    public $rejectUrl;

    /**
     * Create a new message instance.
     */
    public function __construct(Guest $guest, Event $event)
    {
        $this->guest = $guest;
        $this->event = $event;
        
        // Generar URLs usando el QR del invitado individual
        $baseUrl = config('app.url');
        if ($baseUrl === 'http://localhost') {
            $baseUrl = 'http://localhost:8000';
        }
        $this->acceptUrl = "{$baseUrl}/guests/{$guest->qr_code}/accept";
        $this->rejectUrl = "{$baseUrl}/guests/{$guest->qr_code}/reject";
    }

    /**
     * Build the message.
     */
    public function build()
    {
        return $this->subject('Invitación a ' . $this->event->name)
                    ->view('emails.individual-guest')
                    ->with([
                        'guest' => $this->guest,
                        'event' => $this->event,
                        'acceptUrl' => $this->acceptUrl,
                        'rejectUrl' => $this->rejectUrl,
                    ]);
    }
}
