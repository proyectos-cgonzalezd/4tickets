<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;
use App\Models\Gallery;
use App\Models\Event;

class LegacyGalleryEmail extends Mailable
{
    use Queueable, SerializesModels;

    public $gallery;
    public $event;
    public $emailType;
    public $ticket;

    /**
     * Create a new message instance.
     */
    public function __construct($gallery, $event, $emailType, $ticket = null)
    {
        $this->gallery = $gallery;
        $this->event = $event;
        $this->emailType = $emailType;
        $this->ticket = $ticket;
    }

    /**
     * Build the message.
     */
    public function build()
    {
        $subject = $this->emailType === 'reservation' 
            ? 'Confirmación de Reserva - ' . $this->event->name
            : 'Descarga de Tickets - ' . $this->event->name;

        return $this->view('emails.legacy-gallery')
            ->subject($subject)
            ->with([
                'gallery' => $this->gallery,
                'event' => $this->event,
                'emailType' => $this->emailType,
                'ticket' => $this->ticket,
                'tickets' => $this->gallery->legacyTickets,
                'sessions' => $this->gallery->sessions,
            ]);
    }
}
