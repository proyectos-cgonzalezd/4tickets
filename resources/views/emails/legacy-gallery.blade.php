<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{{ $emailType === 'reservation' ? 'Confirmación de Reserva' : 'Descarga de Tickets' }}</title>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f4f4f4;
        }
        .container {
            background: white;
            padding: 30px;
            border-radius: 10px;
            box-shadow: 0 0 20px rgba(0,0,0,0.1);
        }
        .header {
            text-align: center;
            margin-bottom: 30px;
            padding-bottom: 20px;
            border-bottom: 3px solid #2563eb;
        }
        .header h1 {
            color: #2563eb;
            margin: 0;
            font-size: 28px;
        }
        .event-info {
            background: #f8fafc;
            padding: 20px;
            border-radius: 8px;
            margin: 20px 0;
            border-left: 4px solid #2563eb;
        }
        .event-info h2 {
            color: #2563eb;
            margin-top: 0;
            font-size: 22px;
        }
        .info-row {
            display: flex;
            justify-content: space-between;
            margin: 10px 0;
            padding: 8px 0;
            border-bottom: 1px solid #e5e7eb;
        }
        .info-label {
            font-weight: bold;
            color: #374151;
        }
        .info-value {
            color: #6b7280;
        }
        .tickets-section {
            margin: 30px 0;
        }
        .tickets-section h3 {
            color: #2563eb;
            border-bottom: 2px solid #e5e7eb;
            padding-bottom: 10px;
        }
        .ticket-item {
            background: #f9fafb;
            padding: 15px;
            margin: 10px 0;
            border-radius: 6px;
            border-left: 3px solid #10b981;
        }
        .ticket-name {
            font-weight: bold;
            color: #111827;
            font-size: 16px;
        }
        .ticket-details {
            color: #6b7280;
            font-size: 14px;
            margin-top: 5px;
        }
        .sessions-section {
            margin: 30px 0;
            background: #fef3c7;
            padding: 20px;
            border-radius: 8px;
            border-left: 4px solid #f59e0b;
        }
        .sessions-section h3 {
            color: #92400e;
            margin-top: 0;
        }
        .session-item {
            background: white;
            padding: 10px;
            margin: 8px 0;
            border-radius: 4px;
            box-shadow: 0 1px 3px rgba(0,0,0,0.1);
        }
        .actions {
            text-align: center;
            margin: 30px 0;
        }
        .btn {
            display: inline-block;
            padding: 12px 30px;
            margin: 10px;
            text-decoration: none;
            border-radius: 6px;
            font-weight: bold;
            text-transform: uppercase;
            letter-spacing: 0.5px;
        }
        .btn-primary {
            background: #2563eb;
            color: white;
        }
        .btn-secondary {
            background: #6b7280;
            color: white;
        }
        .footer {
            text-align: center;
            margin-top: 40px;
            padding-top: 20px;
            border-top: 1px solid #e5e7eb;
            color: #6b7280;
            font-size: 14px;
        }
        .logo {
            max-width: 150px;
            margin-bottom: 20px;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>{{ $emailType === 'reservation' ? 'Confirmación de Reserva' : 'Descarga de Tickets' }}</h1>
            <p>{{ $event->name }}</p>
        </div>

        <div class="event-info">
            <h2>Información del Evento</h2>
            <div class="info-row">
                <span class="info-label">Evento:</span>
                <span class="info-value">{{ $event->name }}</span>
            </div>
            <div class="info-row">
                <span class="info-label">Fecha:</span>
                <span class="info-value">{{ \Carbon\Carbon::parse($event->date)->format('d/m/Y') }}</span>
            </div>
            <div class="info-row">
                <span class="info-label">Hora:</span>
                <span class="info-value">{{ \Carbon\Carbon::parse($event->time)->format('H:i') }}</span>
            </div>
            @if($event->venue)
            <div class="info-row">
                <span class="info-label">Lugar:</span>
                <span class="info-value">{{ $event->venue->name }}</span>
            </div>
            @endif
            @if($event->description)
            <div class="info-row">
                <span class="info-label">Descripción:</span>
                <span class="info-value">{{ $event->description }}</span>
            </div>
            @endif
        </div>

        <div class="tickets-section">
            <h3>Invitados Confirmados</h3>
            <div class="info-row">
                <span class="info-label">Invitado Principal:</span>
                <span class="info-value">{{ $gallery->name }}</span>
            </div>
            <div class="info-row">
                <span class="info-label">Email:</span>
                <span class="info-value">{{ $gallery->email }}</span>
            </div>
            @if($gallery->copy_email)
            <div class="info-row">
                <span class="info-label">Email Copia:</span>
                <span class="info-value">{{ $gallery->copy_email }}</span>
            </div>
            @endif

            @if($tickets && $tickets->count() > 0)
                @foreach($tickets as $ticket)
                <div class="ticket-item">
                    <div class="ticket-name">{{ $ticket->name ?: 'Invitado' }}</div>
                    <div class="ticket-details">
                        @if($ticket->email)
                            Email: {{ $ticket->email }}<br>
                        @endif
                        @if($ticket->cargo)
                            Cargo: {{ $ticket->cargo }}<br>
                        @endif
                        @if($ticket->empresa)
                            Empresa: {{ $ticket->empresa }}<br>
                        @endif
                        @if($ticket->sector)
                            Sector: {{ $ticket->sector }}
                        @endif
                    </div>
                </div>
                @endforeach
            @endif
        </div>

        @if($sessions && $sessions->count() > 0)
        <div class="sessions-section">
            <h3>Sesiones Asignadas</h3>
            @foreach($sessions as $session)
            <div class="session-item">
                <strong>{{ $session->name }}</strong><br>
                <small>{{ \Carbon\Carbon::parse($session->date)->format('d/m/Y') }} - {{ \Carbon\Carbon::parse($session->time)->format('H:i') }}</small>
            </div>
            @endforeach
        </div>
        @endif

        @if($emailType === 'reservation')
        <div class="actions">
            <p><strong>Su reserva ha sido confirmada exitosamente.</strong></p>
            <p>Recibirá más información sobre el evento próximamente.</p>
        </div>
        @else
        <div class="actions">
            <p><strong>Sus tickets están listos para descargar.</strong></p>
            <a href="#" class="btn btn-primary">Descargar Tickets</a>
        </div>
        @endif

        <div class="footer">
            <p>Este es un email automático, por favor no responder.</p>
            <p>Para cualquier consulta, contacte con nuestro equipo de soporte.</p>
            <p>&copy; {{ date('Y') }} TicketsForce. Todos los derechos reservados.</p>
        </div>
    </div>
</body>
</html>
