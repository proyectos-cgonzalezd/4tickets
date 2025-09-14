<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Invitación Personal - {{ $event->name }}</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
            line-height: 1.6;
            margin: 0;
            padding: 0;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
        }
        .container {
            max-width: 600px;
            margin: 0 auto;
            background: white;
            border-radius: 12px;
            overflow: hidden;
            box-shadow: 0 20px 40px rgba(0,0,0,0.1);
            margin-top: 20px;
            margin-bottom: 20px;
        }
        .header {
            background: linear-gradient(135deg, #b3d9ff 0%, #87ceeb 100%);
            padding: 30px;
            text-align: center;
            color: #1a365d;
        }
        .header h1 {
            margin: 0;
            font-size: 28px;
            font-weight: 700;
        }
        .header p {
            margin: 10px 0 0 0;
            font-size: 16px;
            opacity: 0.8;
        }
        .content {
            padding: 40px 30px;
        }
        .greeting {
            font-size: 18px;
            color: #2d3748;
            margin-bottom: 20px;
        }
        .event-card {
            background: #f7fafc;
            border-radius: 8px;
            padding: 25px;
            margin: 25px 0;
            border-left: 4px solid #3182ce;
        }
        .event-title {
            font-size: 24px;
            font-weight: 700;
            color: #2c5282;
            margin-bottom: 15px;
        }
        .event-details {
            display: grid;
            gap: 10px;
        }
        .detail-item {
            display: flex;
            align-items: center;
            color: #4a5568;
        }
        .detail-icon {
            width: 20px;
            height: 20px;
            margin-right: 12px;
            color: #3182ce;
        }
        .guest-info {
            background: #e6fffa;
            border-radius: 8px;
            padding: 20px;
            margin: 25px 0;
            border-left: 4px solid #38b2ac;
        }
        .guest-info h3 {
            margin: 0 0 10px 0;
            color: #2c7a7b;
            font-size: 18px;
        }
        .actions {
            text-align: center;
            margin: 40px 0;
        }
        .btn {
            display: inline-block;
            padding: 15px 30px;
            margin: 0 10px;
            text-decoration: none;
            border-radius: 8px;
            font-weight: 600;
            font-size: 16px;
            transition: all 0.3s ease;
            min-width: 140px;
        }
        .btn-accept {
            background: linear-gradient(135deg, #48bb78 0%, #38a169 100%);
            color: white;
            box-shadow: 0 4px 15px rgba(72, 187, 120, 0.3);
        }
        .btn-accept:hover {
            transform: translateY(-2px);
            box-shadow: 0 6px 20px rgba(72, 187, 120, 0.4);
        }
        .btn-reject {
            background: linear-gradient(135deg, #f56565 0%, #e53e3e 100%);
            color: white;
            box-shadow: 0 4px 15px rgba(245, 101, 101, 0.3);
        }
        .btn-reject:hover {
            transform: translateY(-2px);
            box-shadow: 0 6px 20px rgba(245, 101, 101, 0.4);
        }
        .qr-info {
            background: #fff5f5;
            border-radius: 8px;
            padding: 20px;
            margin: 25px 0;
            text-align: center;
            border: 2px dashed #fed7d7;
        }
        .qr-code {
            font-family: 'Courier New', monospace;
            font-size: 14px;
            color: #e53e3e;
            font-weight: bold;
            background: white;
            padding: 8px 12px;
            border-radius: 4px;
            display: inline-block;
            margin-top: 10px;
        }
        .footer {
            background: #2d3748;
            color: #a0aec0;
            padding: 30px;
            text-align: center;
        }
        .footer-logo {
            font-size: 24px;
            font-weight: 700;
            color: #3182ce;
            margin-bottom: 15px;
        }
        .footer-links {
            margin: 20px 0;
        }
        .footer-links a {
            color: #63b3ed;
            text-decoration: none;
            margin: 0 15px;
        }
        .note {
            background: #fffaf0;
            border-radius: 8px;
            padding: 20px;
            margin: 25px 0;
            border-left: 4px solid #ed8936;
            color: #744210;
        }
        @media (max-width: 600px) {
            .container {
                margin: 10px;
                border-radius: 8px;
            }
            .header, .content, .footer {
                padding: 20px;
            }
            .btn {
                display: block;
                margin: 10px 0;
                width: 100%;
                box-sizing: border-box;
            }
        }
    </style>
</head>
<body>
    <div class="container">
        <!-- Header -->
        <div class="header">
            <h1>🎫 Invitación Personal</h1>
            <p>Tu confirmación individual es importante</p>
        </div>

        <!-- Content -->
        <div class="content">
            <div class="greeting">
                ¡Hola <strong>{{ $guest->name }}</strong>!
            </div>

            <p>Has sido invitado/a personalmente al siguiente evento. Tu confirmación es individual e independiente.</p>

            <!-- Event Details -->
            <div class="event-card">
                <div class="event-title">{{ $event->name }}</div>
                <div class="event-details">
                    <div class="detail-item">
                        <svg class="detail-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                        </svg>
                        <strong>Fecha:</strong> {{ \Carbon\Carbon::parse($event->date)->format('d/m/Y') }}
                    </div>
                    <div class="detail-item">
                        <svg class="detail-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                        </svg>
                        <strong>Hora:</strong> {{ \Carbon\Carbon::parse($event->time)->format('H:i') }}
                    </div>
                    <div class="detail-item">
                        <svg class="detail-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path>
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path>
                        </svg>
                        <strong>Lugar:</strong> {{ $event->venue }}
                    </div>
                    @if($event->description)
                    <div class="detail-item">
                        <svg class="detail-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                        </svg>
                        <strong>Descripción:</strong> {{ $event->description }}
                    </div>
                    @endif
                </div>
            </div>

            <!-- Guest Info -->
            <div class="guest-info">
                <h3>📋 Información de tu invitación</h3>
                <p><strong>Invitado:</strong> {{ $guest->name }}</p>
                <p><strong>Email:</strong> {{ $guest->email }}</p>
                @if($guest->zone)
                    <p><strong>Zona:</strong> {{ $guest->zone }}</p>
                @endif
                @if($guest->row_number)
                    <p><strong>Fila:</strong> {{ $guest->row_number }}</p>
                @endif
                @if($guest->seat_number)
                    <p><strong>Asiento:</strong> {{ $guest->seat_number }}</p>
                @endif
            </div>

            <!-- QR Code Info -->
            <div class="qr-info">
                <p><strong>🔐 Código de Invitación Personal</strong></p>
                <div class="qr-code">{{ $guest->qr_code }}</div>
                <p style="font-size: 14px; margin-top: 10px;">Este código es único y personal para ti</p>
            </div>

            <!-- Important Note -->
            <div class="note">
                <p><strong>📌 Importante:</strong> Tu confirmación es individual. Cada invitado debe confirmar su asistencia por separado usando su propio enlace de invitación.</p>
            </div>

            <!-- Action Buttons -->
            <div class="actions">
                <a href="{{ $acceptUrl }}" class="btn btn-accept">
                    ✅ Confirmar Asistencia
                </a>
                <a href="{{ $rejectUrl }}" class="btn btn-reject">
                    ❌ No Asistiré
                </a>
            </div>

            <p style="text-align: center; color: #718096; font-size: 14px; margin-top: 30px;">
                Si tienes alguna pregunta, no dudes en contactar al organizador del evento.
            </p>
        </div>

        <!-- Footer -->
        <div class="footer">
            <div class="footer-logo">TicketsForce</div>
            <p>Sistema de gestión de eventos e invitaciones</p>
            <div class="footer-links">
                <a href="{{ config('app.url') }}">Ir a TicketsForce</a>
                <a href="mailto:soporte@ticketsforce.com">Soporte</a>
            </div>
            <p style="font-size: 12px; margin-top: 20px;">
                © {{ date('Y') }} TicketsForce. Todos los derechos reservados.
            </p>
        </div>
    </div>
</body>
</html>
