<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Invitación al Evento - {{ $event->name }}</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
            line-height: 1.6;
            color: #333333;
            background-color: #f5f7fa;
            margin: 0;
            padding: 20px;
        }
        
        .email-container {
            max-width: 600px;
            margin: 0 auto;
            background: #ffffff;
            border-radius: 12px;
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
            overflow: hidden;
        }
        
        /* Header similar a Fin Flow */
        .header {
            background: linear-gradient(135deg, #b3d9ff 0%, #87ceeb 100%);
            padding: 30px;
            text-align: left;
            position: relative;
        }
        
        .logo-section {
            display: flex;
            align-items: center;
            justify-content: space-between;
        }
        
        .logo {
            display: flex;
            align-items: center;
            font-size: 24px;
            font-weight: 700;
            color: #2c5282;
        }
        
        .logo-icon {
            width: 32px;
            height: 32px;
            background: #2c5282;
            border-radius: 8px;
            margin-right: 12px;
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-size: 16px;
            font-weight: bold;
        }
        
        .event-badge {
            background: #2b6cb0;
            color: white;
            padding: 8px 16px;
            border-radius: 20px;
            font-size: 14px;
            font-weight: 600;
            text-decoration: none;
        }
        
        /* Content section */
        .content {
            padding: 40px 30px;
            text-align: center;
        }
        
        .event-icon {
            width: 80px;
            height: 80px;
            background: linear-gradient(135deg, #3182ce, #2c5282);
            border-radius: 50%;
            margin: 0 auto 30px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 36px;
            color: white;
        }
        
        .main-title {
            font-size: 28px;
            font-weight: 700;
            color: #2d3748;
            margin-bottom: 10px;
        }
        
        .subtitle {
            font-size: 18px;
            color: #4a5568;
            margin-bottom: 30px;
            font-weight: 400;
        }
        
        .description {
            font-size: 16px;
            color: #4a5568;
            margin-bottom: 30px;
            line-height: 1.6;
        }
        
        /* Event details card */
        .event-details {
            background: linear-gradient(135deg, #b3d9ff 0%, #87ceeb 100%);
            border-radius: 12px;
            padding: 30px;
            margin: 30px 0;
            text-align: left;
        }
        
        .event-name {
            font-size: 24px;
            font-weight: 700;
            color: #2c5282;
            margin-bottom: 20px;
            text-align: center;
        }
        
        .event-info {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 15px;
            margin-bottom: 20px;
        }
        
        .info-item {
            display: flex;
            align-items: center;
            color: #2c5282;
            font-weight: 500;
        }
        
        .info-icon {
            width: 20px;
            height: 20px;
            margin-right: 10px;
            flex-shrink: 0;
        }
        
        .event-description {
            background: rgba(255, 255, 255, 0.7);
            padding: 15px;
            border-radius: 8px;
            margin-top: 15px;
            color: #2c5282;
            font-size: 14px;
            line-height: 1.5;
        }
        
        /* Guest details */
        .guest-details {
            background: #f7fafc;
            border-radius: 8px;
            padding: 20px;
            margin: 25px 0;
            text-align: left;
        }
        
        .guest-title {
            font-size: 18px;
            font-weight: 600;
            color: #2d3748;
            margin-bottom: 15px;
            text-align: center;
        }
        
        .guest-info {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 10px 0;
            border-bottom: 1px solid #e2e8f0;
        }
        
        .guest-info:last-child {
            border-bottom: none;
        }
        
        .guest-label {
            font-weight: 600;
            color: #4a5568;
        }
        
        .guest-value {
            font-weight: 500;
            color: #2d3748;
        }
        
        .guest-count {
            background: #3182ce;
            color: white;
            padding: 4px 12px;
            border-radius: 20px;
            font-size: 14px;
            font-weight: 600;
        }
        
        /* Action buttons */
        .action-buttons {
            display: flex;
            gap: 15px;
            justify-content: center;
            margin: 40px 0;
        }
        
        .btn {
            display: inline-block;
            padding: 14px 28px;
            border-radius: 8px;
            font-weight: 600;
            font-size: 16px;
            text-decoration: none;
            transition: all 0.3s ease;
            min-width: 140px;
            text-align: center;
        }
        
        .btn-accept {
            background: #10b981;
            color: white;
        }
        
        .btn-accept:hover {
            background: #059669;
        }
        
        .btn-reject {
            background: #ef4444;
            color: white;
        }
        
        .btn-reject:hover {
            background: #dc2626;
        }
        
        /* Instructions */
        .instructions {
            text-align: left;
            margin: 30px 0;
            font-size: 14px;
            color: #4a5568;
            line-height: 1.6;
            background: #fef3c7;
            padding: 20px;
            border-radius: 8px;
            border-left: 4px solid #f59e0b;
        }
        
        .instructions-title {
            font-weight: 600;
            color: #92400e;
            margin-bottom: 10px;
        }
        
        /* Footer similar a Fin Flow */
        .footer {
            background: #1a365d;
            color: white;
            padding: 30px;
            text-align: center;
        }
        
        .footer-logo {
            display: flex;
            align-items: center;
            justify-content: center;
            margin-bottom: 20px;
        }
        
        .footer-logo-icon {
            width: 24px;
            height: 24px;
            background: white;
            border-radius: 6px;
            margin-right: 10px;
            display: flex;
            align-items: center;
            justify-content: center;
            color: #1a365d;
            font-size: 12px;
            font-weight: bold;
        }
        
        .footer-logo-text {
            font-size: 20px;
            font-weight: 700;
        }
        
        .footer-links {
            display: flex;
            justify-content: center;
            gap: 30px;
            margin-bottom: 20px;
        }
        
        .footer-link {
            color: #cbd5e0;
            text-decoration: none;
            font-size: 14px;
        }
        
        .footer-link:hover {
            color: white;
        }
        
        .social-icons {
            display: flex;
            justify-content: center;
            gap: 15px;
            margin-top: 20px;
        }
        
        .social-icon {
            width: 36px;
            height: 36px;
            background: rgba(255, 255, 255, 0.1);
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            text-decoration: none;
            font-size: 16px;
        }
        
        .social-icon:hover {
            background: rgba(255, 255, 255, 0.2);
        }
        
        /* Responsive Design */
        @media (max-width: 600px) {
            body {
                padding: 10px;
            }
            
            .content {
                padding: 30px 20px;
            }
            
            .header {
                padding: 20px;
            }
            
            .logo-section {
                flex-direction: column;
                gap: 15px;
                align-items: flex-start;
            }
            
            .event-info {
                grid-template-columns: 1fr;
                gap: 10px;
            }
            
            .action-buttons {
                flex-direction: column;
                align-items: center;
            }
            
            .footer-links {
                flex-direction: column;
                gap: 15px;
            }
        }
    </style>
</head>
<body>
    <div class="email-container">
        <!-- Header similar a Fin Flow -->
        <div class="header">
            <div class="logo-section">
                <div class="logo">
                    <div class="logo-icon">🎫</div>
                    TicketsForce
                </div>
                <div class="event-badge">Evento</div>
            </div>
        </div>
        
        <div class="content">
            <!-- Event icon -->
            <div class="event-icon">🎉</div>
            
            <h1 class="main-title">¡Estás Invitado!</h1>
            <h2 class="subtitle">{{ $event->name }}</h2>
            
            <p class="description">
                Hola <strong>{{ $invitation->guests->where('is_umbrella_guest', true)->first()->name ?? 'Invitado' }}</strong>,<br>
                Te invitamos cordialmente a participar en nuestro evento. Aquí tienes todos los detalles:
            </p>
            
            <!-- Event details card -->
            <div class="event-details">
                <div class="event-name">{{ $event->name }}</div>
                
                <div class="event-info">
                    <div class="info-item">
                        <svg class="info-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
                        </svg>
                        {{ \Carbon\Carbon::parse($event->event_date)->format('d/m/Y') }}
                    </div>
                    
                    <div class="info-item">
                        <svg class="info-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
                        </svg>
                        {{ \Carbon\Carbon::parse($event->event_time)->format('H:i') }}
                    </div>
                    
                    <div class="info-item" style="grid-column: 1 / -1;">
                        <svg class="info-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
                        </svg>
                        {{ $event->venue }}
                    </div>
                </div>
                
                @if($event->description)
                <div class="event-description">
                    {{ $event->description }}
                </div>
                @endif
            </div>
            
            <!-- Guest details -->
            <div class="guest-details">
                <div class="guest-title">Detalles de tu Invitación</div>
                
                <div class="guest-info">
                    <span class="guest-label">Invitado Principal:</span>
                    <span class="guest-value">{{ $invitation->guests->where('is_umbrella_guest', true)->first()->name ?? 'Sin nombre' }}</span>
                </div>
                
                <div class="guest-info">
                    <span class="guest-label">Email:</span>
                    <span class="guest-value">{{ $invitation->guests->where('is_umbrella_guest', true)->first()->email ?? 'Sin email' }}</span>
                </div>
                
                <div class="guest-info">
                    <span class="guest-label">Total de Invitados:</span>
                    <span class="guest-count">{{ $invitation->guests->count() }}</span>
                </div>
                
                @if($invitation->guests->where('is_umbrella_guest', false)->count() > 0)
                <div class="guest-info">
                    <span class="guest-label">Acompañantes:</span>
                    <span class="guest-value">
                        {{ $invitation->guests->where('is_umbrella_guest', false)->pluck('name')->join(', ') }}
                    </span>
                </div>
                @endif
                
                <div class="guest-info">
                    <span class="guest-label">Código de Invitación:</span>
                    <span class="guest-value" style="font-family: monospace; background: #e2e8f0; padding: 4px 8px; border-radius: 4px;">{{ $invitation->qr_code }}</span>
                </div>
            </div>
            
            <div class="instructions">
                <div class="instructions-title">📋 Instrucciones Importantes:</div>
                • Por favor, confirma tu asistencia haciendo clic en uno de los botones de abajo<br>
                • Tu respuesta es importante para la organización del evento<br>
                • Si aceptas, recibirás un ticket PDF con el código QR para el acceso<br>
                • En caso de dudas, no dudes en contactarnos
            </div>
            
            <div class="action-buttons">
                <a href="{{ $acceptUrl }}" class="btn btn-accept">
                    ✅ Aceptar Invitación
                </a>
                <a href="{{ $rejectUrl }}" class="btn btn-reject">
                    ❌ Rechazar Invitación
                </a>
            </div>
        </div>
        
        <!-- Footer similar a Fin Flow -->
        <div class="footer">
            <div class="footer-logo">
                <div class="footer-logo-icon">🎫</div>
                <div class="footer-logo-text">TicketsForce</div>
            </div>
            
            <div class="footer-links">
                <a href="#" class="footer-link">Política de Privacidad</a>
                <a href="#" class="footer-link">Contáctanos</a>
                <a href="#" class="footer-link">Cancelar suscripción</a>
            </div>
            
            <div class="social-icons">
                <a href="#" class="social-icon">📘</a>
                <a href="#" class="social-icon">📧</a>
                <a href="#" class="social-icon">🐦</a>
                <a href="#" class="social-icon">📱</a>
            </div>
        </div>
    </div>
</body>
</html>
