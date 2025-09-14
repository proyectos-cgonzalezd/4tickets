<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Respuesta a Invitación - TicketsForce</title>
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
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
        }
        
        .response-container {
            max-width: 500px;
            width: 100%;
            background: #ffffff;
            border-radius: 12px;
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
            overflow: hidden;
            text-align: center;
        }
        
        .header {
            background: linear-gradient(135deg, #b3d9ff 0%, #87ceeb 100%);
            padding: 30px;
        }
        
        .logo {
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 24px;
            font-weight: 700;
            color: #2c5282;
            margin-bottom: 10px;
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
        
        .content {
            padding: 40px 30px;
        }
        
        .status-icon {
            width: 80px;
            height: 80px;
            border-radius: 50%;
            margin: 0 auto 30px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 36px;
            color: white;
        }
        
        .status-accepted {
            background: linear-gradient(135deg, #10b981, #059669);
        }
        
        .status-rejected {
            background: linear-gradient(135deg, #ef4444, #dc2626);
        }
        
        .status-error {
            background: linear-gradient(135deg, #f59e0b, #d97706);
        }
        
        .main-message {
            font-size: 24px;
            font-weight: 700;
            color: #2d3748;
            margin-bottom: 15px;
        }
        
        .sub-message {
            font-size: 16px;
            color: #4a5568;
            margin-bottom: 30px;
            line-height: 1.6;
        }
        
        .event-info {
            background: #f7fafc;
            border-radius: 8px;
            padding: 20px;
            margin: 25px 0;
            text-align: left;
        }
        
        .event-title {
            font-size: 18px;
            font-weight: 600;
            color: #2d3748;
            margin-bottom: 15px;
            text-align: center;
        }
        
        .event-detail {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 8px 0;
            border-bottom: 1px solid #e2e8f0;
        }
        
        .event-detail:last-child {
            border-bottom: none;
        }
        
        .detail-label {
            font-weight: 600;
            color: #4a5568;
        }
        
        .detail-value {
            font-weight: 500;
            color: #2d3748;
        }
        
        .actions {
            margin-top: 30px;
        }
        
        .btn {
            display: inline-block;
            padding: 12px 24px;
            border-radius: 8px;
            font-weight: 600;
            font-size: 14px;
            text-decoration: none;
            transition: all 0.3s ease;
            margin: 0 10px;
        }
        
        .btn-primary {
            background: #3182ce;
            color: white;
        }
        
        .btn-primary:hover {
            background: #2c5282;
        }
        
        .btn-secondary {
            background: #e2e8f0;
            color: #4a5568;
        }
        
        .btn-secondary:hover {
            background: #cbd5e0;
        }
        
        .footer {
            background: #1a365d;
            color: white;
            padding: 20px;
            text-align: center;
            font-size: 14px;
        }
        
        .footer-logo {
            display: flex;
            align-items: center;
            justify-content: center;
            margin-bottom: 10px;
        }
        
        .footer-logo-icon {
            width: 20px;
            height: 20px;
            background: white;
            border-radius: 4px;
            margin-right: 8px;
            display: flex;
            align-items: center;
            justify-content: center;
            color: #1a365d;
            font-size: 10px;
            font-weight: bold;
        }
        
        .footer-logo-text {
            font-size: 16px;
            font-weight: 700;
        }
        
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
            
            .main-message {
                font-size: 20px;
            }
        }
    </style>
</head>
<body>
    <div class="response-container">
        <div class="header">
            <div class="logo">
                <div class="logo-icon">🎫</div>
                TicketsForce
            </div>
        </div>
        
        <div class="content">
            <div class="status-icon status-{{ $status }}">
                @if($status === 'accepted')
                    ✅
                @elseif($status === 'rejected')
                    ❌
                @else
                    ⚠️
                @endif
            </div>
            
            <h1 class="main-message">{{ $message }}</h1>
            <p class="sub-message">{{ $submessage }}</p>
            
            @if($status === 'accepted')
                <div style="background: linear-gradient(135deg, #d4edda 0%, #c3e6cb 100%); border-radius: 8px; padding: 20px; margin: 25px 0; border-left: 4px solid #28a745;">
                    <h4 style="color: #155724; margin-bottom: 10px; font-weight: 600;">🎉 ¡Gracias por confirmar tu asistencia!</h4>
                    <p style="color: #155724; margin: 0; font-size: 14px; line-height: 1.5;">
                        Nos complace saber que nos acompañarás en este evento especial. Hemos registrado tu confirmación y pronto recibirás tu ticket de acceso por email.
                    </p>
                </div>
            @elseif($status === 'rejected')
                <div style="background: linear-gradient(135deg, #f8d7da 0%, #f1b0b7 100%); border-radius: 8px; padding: 20px; margin: 25px 0; border-left: 4px solid #dc3545;">
                    <h4 style="color: #721c24; margin-bottom: 10px; font-weight: 600;">😔 Lamentamos que no puedas acompañarnos</h4>
                    <p style="color: #721c24; margin: 0; font-size: 14px; line-height: 1.5;">
                        Entendemos que a veces surgen compromisos. Esperamos poder contar contigo en futuros eventos. ¡Mantente atento a nuestras próximas invitaciones!
                    </p>
                </div>
            @endif
            
            @if(isset($event))
            <div class="event-info">
                <div class="event-title">{{ $event->name }}</div>
                
                <div class="event-detail">
                    <span class="detail-label">Fecha:</span>
                    <span class="detail-value">{{ \Carbon\Carbon::parse($event->event_date)->format('d/m/Y') }}</span>
                </div>
                
                <div class="event-detail">
                    <span class="detail-label">Hora:</span>
                    <span class="detail-value">{{ \Carbon\Carbon::parse($event->event_time)->format('H:i') }}</span>
                </div>
                
                <div class="event-detail">
                    <span class="detail-label">Lugar:</span>
                    <span class="detail-value">{{ $event->venue }}</span>
                </div>
                
                @if(isset($invitation))
                <div class="event-detail">
                    <span class="detail-label">Código:</span>
                    <span class="detail-value" style="font-family: monospace; background: #e2e8f0; padding: 2px 6px; border-radius: 4px;">{{ $invitation->qr_code }}</span>
                </div>
                @endif
            </div>
            @endif
            
            <div class="actions">
                @if($status === 'accepted')
                    <p style="font-size: 14px; color: #4a5568; margin-bottom: 20px;">
                        Recibirás tu ticket PDF por email en los próximos minutos.
                    </p>
                @endif
                
                <a href="{{ config('app.url') }}" class="btn btn-primary">
                    Ir a TicketsForce
                </a>
                
                @if($status === 'error')
                <a href="mailto:soporte@ticketsforce.com" class="btn btn-secondary">
                    Contactar Soporte
                </a>
                @endif
            </div>
        </div>
        
        <div class="footer">
            <div class="footer-logo">
                <div class="footer-logo-icon">🎫</div>
                <div class="footer-logo-text">TicketsForce</div>
            </div>
            <p>Plataforma Profesional de Gestión de Eventos</p>
        </div>
    </div>
</body>
</html>
