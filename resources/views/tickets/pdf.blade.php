<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Ticket - {{ $event->name }}</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            margin: 0;
            padding: 20px;
            background-color: #f8f9fa;
        }
        .ticket {
            background: white;
            border-radius: 15px;
            padding: 30px;
            max-width: 600px;
            margin: 0 auto;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            border: 2px solid #e9ecef;
        }
        .header {
            text-align: center;
            border-bottom: 2px solid #007bff;
            padding-bottom: 20px;
            margin-bottom: 30px;
        }
        .event-title {
            font-size: 28px;
            font-weight: bold;
            color: #007bff;
            margin: 0 0 10px 0;
        }
        .event-subtitle {
            font-size: 16px;
            color: #6c757d;
            margin: 0;
        }
        .ticket-info {
            display: flex;
            justify-content: space-between;
            margin-bottom: 30px;
        }
        .info-section {
            flex: 1;
        }
        .info-label {
            font-weight: bold;
            color: #495057;
            font-size: 14px;
            margin-bottom: 5px;
        }
        .info-value {
            font-size: 16px;
            color: #212529;
            margin-bottom: 15px;
        }
        .qr-section {
            text-align: center;
            margin: 30px 0;
            padding: 20px;
            background-color: #f8f9fa;
            border-radius: 10px;
        }
        .qr-code {
            margin: 20px 0;
        }
        .qr-code img {
            border: 3px solid #007bff;
            border-radius: 10px;
            padding: 10px;
            background: white;
        }
        .ticket-code {
            font-family: 'Courier New', monospace;
            font-size: 18px;
            font-weight: bold;
            color: #007bff;
            margin: 10px 0;
        }
        .instructions {
            background-color: #e3f2fd;
            border-left: 4px solid #2196f3;
            padding: 15px;
            margin-top: 30px;
            border-radius: 5px;
        }
        .instructions h4 {
            margin: 0 0 10px 0;
            color: #1976d2;
        }
        .instructions ul {
            margin: 0;
            padding-left: 20px;
        }
        .instructions li {
            margin-bottom: 5px;
            color: #424242;
        }
        .footer {
            text-align: center;
            margin-top: 30px;
            padding-top: 20px;
            border-top: 1px solid #dee2e6;
            color: #6c757d;
            font-size: 12px;
        }
    </style>
</head>
<body>
    <div class="ticket">
        <div class="header">
            <h1 class="event-title">{{ $event->name }}</h1>
            <p class="event-subtitle">Entrada de Invitación</p>
        </div>

        <div class="ticket-info">
            <div class="info-section">
                <div class="info-label">Invitado:</div>
                <div class="info-value">{{ $guest->name }}</div>

                <div class="info-label">Email:</div>
                <div class="info-value">{{ $guest->email }}</div>

                @if($guest->phone)
                <div class="info-label">Teléfono:</div>
                <div class="info-value">{{ $guest->phone }}</div>
                @endif

                @if($invitation->seat)
                <div class="info-label">Butaca:</div>
                <div class="info-value">{{ $invitation->seat->zone->name }} - Fila {{ $invitation->seat->row }} - Butaca {{ $invitation->seat->number }}</div>
                @elseif($guest->zone || $guest->row_number || $guest->seat_number)
                <div class="info-label">Ubicación:</div>
                <div class="info-value">
                    @if($guest->zone){{ $guest->zone }}@endif
                    @if($guest->row_number) - Fila {{ $guest->row_number }}@endif
                    @if($guest->seat_number) - Butaca {{ $guest->seat_number }}@endif
                </div>
                @endif

                @php
                    $additionalGuestsCount = $invitation->guests()->where('is_umbrella_guest', false)->count();
                @endphp
                @if($additionalGuestsCount > 0)
                <div class="info-label">Invitados adicionales:</div>
                <div class="info-value">{{ $additionalGuestsCount }}</div>
                @endif
            </div>

            <div class="info-section">
                @if($event->sessions->first())
                <div class="info-label">Fecha del Evento:</div>
                <div class="info-value">{{ \Carbon\Carbon::parse($event->sessions->first()->session_date)->format('d/m/Y') }}</div>

                <div class="info-label">Hora:</div>
                <div class="info-value">{{ $event->sessions->first()->start_time }} - {{ $event->sessions->first()->end_time }}</div>
                @endif

                <div class="info-label">Ubicación:</div>
                <div class="info-value">{{ $event->venue->name ?? 'Sin recinto' }} - {{ $event->venue->address ?? '' }}</div>

                @if($event->venue)
                <div class="info-label">Recinto:</div>
                <div class="info-value">{{ $event->venue->name }}</div>
                @endif

                @if($invitation->ticketType)
                <div class="info-label">Tipo de Entrada:</div>
                <div class="info-value">{{ $invitation->ticketType->name }}</div>
                
                @if($invitation->ticketType->price > 0)
                <div class="info-label">Precio:</div>
                <div class="info-value">${{ number_format($invitation->ticketType->price, 2) }}</div>
                @endif
                @endif
            </div>
        </div>

        <div class="qr-section">
            <div class="info-label">Código QR de Acceso</div>
            <div class="qr-code">
                <img src="data:image/png;base64,{{ $qr_code }}" alt="Código QR" width="200" height="200">
            </div>
            <div class="ticket-code">{{ $ticket->ticket_code }}</div>
            <p style="color: #6c757d; font-size: 14px; margin: 10px 0 0 0;">
                Presenta este código QR en la entrada del evento
            </p>
        </div>

        @if($event->description)
        <div class="info-section">
            <div class="info-label">Descripción del Evento:</div>
            <div class="info-value">{{ $event->description }}</div>
        </div>
        @endif

        <div class="instructions">
            <h4>Instrucciones Importantes:</h4>
            <ul>
                <li>Presenta este ticket en formato digital o impreso en la entrada</li>
                <li>Llega con 30 minutos de anticipación</li>
                <li>El código QR es único e intransferible</li>
                <li>Conserva este ticket durante todo el evento</li>
                @if($additionalGuestsCount > 0)
                <li>Este ticket incluye {{ $additionalGuestsCount }} invitado(s) adicional(es)</li>
                @endif
                @if($invitation->ticketType && $invitation->ticketType->zone_restrictions)
                <li>Válido únicamente para las zonas: {{ implode(', ', $invitation->ticketType->zone_restrictions) }}</li>
                @endif
            </ul>
        </div>

        <div class="footer">
            <p>Ticket generado el {{ now()->format('d/m/Y H:i') }}</p>
            <p>TicketsForce - Sistema de Gestión de Eventos</p>
        </div>
    </div>
</body>
</html>
