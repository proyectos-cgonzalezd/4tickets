<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Credenciales de Acceso - TicketsForce</title>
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
        
        .login-badge {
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
        
        .security-icon {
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
        
        /* Credentials card similar a Fin Flow */
        .credentials-card {
            background: linear-gradient(135deg, #b3d9ff 0%, #87ceeb 100%);
            border-radius: 12px;
            padding: 30px;
            margin: 30px 0;
            text-align: center;
        }
        
        .temp-password {
            font-size: 32px;
            font-weight: 700;
            color: #2c5282;
            letter-spacing: 4px;
            margin-bottom: 15px;
            font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
        }
        
        .expiry-notice {
            font-size: 14px;
            color: #2c5282;
            font-weight: 500;
        }
        
        /* User details */
        .user-details {
            background: #f7fafc;
            border-radius: 8px;
            padding: 20px;
            margin: 25px 0;
            text-align: left;
        }
        
        .detail-row {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 10px 0;
            border-bottom: 1px solid #e2e8f0;
        }
        
        .detail-row:last-child {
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
        
        /* Instructions */
        .instructions {
            text-align: left;
            margin: 30px 0;
            font-size: 14px;
            color: #4a5568;
            line-height: 1.6;
        }
        
        /* CTA Button */
        .cta-section {
            text-align: center;
            margin: 40px 0;
        }
        
        .cta-button {
            display: inline-block;
            background: #3182ce;
            color: white;
            text-decoration: none;
            padding: 14px 28px;
            border-radius: 8px;
            font-weight: 600;
            font-size: 16px;
            transition: background-color 0.3s ease;
        }
        
        .cta-button:hover {
            background: #2c5282;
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
            
            .temp-password {
                font-size: 24px;
                letter-spacing: 2px;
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
                <a href="{{ config('app.url') }}/login" class="login-badge">Acceder</a>
            </div>
        </div>
        
        <div class="content">
            <!-- Security icon -->
            <div class="security-icon">🔐</div>
            
            <h1 class="main-title">Asegura tu Cuenta con</h1>
            <h2 class="subtitle">Credenciales de Acceso</h2>
            
            <p class="description">
                Hola <strong>{{ $user->name }}</strong>,<br>
                Para mejorar la seguridad de tu cuenta, necesitamos que uses estas credenciales de acceso. Aquí están tus datos de inicio de sesión:
            </p>
            
            <!-- Credentials card similar a Fin Flow -->
            <div class="credentials-card">
                <div class="temp-password">{{ $password }}</div>
                <div class="expiry-notice">Contraseña temporal válida</div>
            </div>
            
            <!-- User details -->
            <div class="user-details">
                <div class="detail-row">
                    <span class="detail-label">Email:</span>
                    <span class="detail-value">{{ $user->email }}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Rol:</span>
                    <span class="detail-value">
                        @switch($user->role)
                            @case('super_admin')
                                Super Administrador
                                @break
                            @case('client')
                                Cliente / Productor
                                @break
                            @case('umbrella_guest')
                                Invitado Paraguas
                                @break
                            @case('guest')
                                Invitado
                                @break
                            @default
                                {{ $user->role }}
                        @endswitch
                    </span>
                </div>
                @if($user->company_name)
                <div class="detail-row">
                    <span class="detail-label">Empresa:</span>
                    <span class="detail-value">{{ $user->company_name }}</span>
                </div>
                @endif
            </div>
            
            <div class="instructions">
                Por favor, ingresa esta contraseña en el formulario de inicio de sesión para acceder a tu cuenta. Si no solicitaste esta contraseña o si tienes problemas para acceder a tu cuenta, por favor contáctanos inmediatamente para obtener soporte.
                <br><br>
                Para mayor seguridad, considera actualizar tu contraseña y revisar la configuración de tu cuenta regularmente.
            </div>
            
            <div class="cta-section">
                <a href="{{ config('app.url') }}/login" class="cta-button">Acceder a tu cuenta</a>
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
