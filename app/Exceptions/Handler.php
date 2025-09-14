<?php

namespace App\Exceptions;

use Illuminate\Foundation\Exceptions\Handler as ExceptionHandler;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;
use Symfony\Component\HttpKernel\Exception\AccessDeniedHttpException;
use Throwable;

class Handler extends ExceptionHandler
{
    /**
     * A list of exception types with their corresponding custom log levels.
     *
     * @var array<class-string<\Throwable>, \Psr\Log\LogLevel::*>
     */
    protected $levels = [
        //
    ];

    /**
     * A list of the exception types that are not reported.
     *
     * @var array<int, class-string<\Throwable>>
     */
    protected $dontReport = [
        ValidationException::class,
    ];

    /**
     * A list of the inputs that are never flashed to the session on validation exceptions.
     *
     * @var array<int, string>
     */
    protected $dontFlash = [
        'current_password',
        'password',
        'password_confirmation',
    ];

    /**
     * Register the exception handling callbacks for the application.
     */
    public function register(): void
    {
        $this->reportable(function (Throwable $e) {
            // Log de seguridad para intentos de acceso no autorizado
            if ($e instanceof AuthenticationException || $e instanceof AccessDeniedHttpException) {
                Log::channel('security')->warning('Intento de acceso no autorizado', [
                    'exception' => get_class($e),
                    'message' => $e->getMessage(),
                    'ip' => request()->ip(),
                    'user_agent' => request()->userAgent(),
                    'url' => request()->fullUrl(),
                    'user_id' => auth()->id(),
                ]);
            }

            // Log específico para errores de usuarios
            if (str_contains($e->getFile(), 'UserController') || str_contains($e->getMessage(), 'user')) {
                Log::channel('users')->error('Error en gestión de usuarios', [
                    'exception' => get_class($e),
                    'message' => $e->getMessage(),
                    'file' => $e->getFile(),
                    'line' => $e->getLine(),
                    'user_id' => auth()->id(),
                ]);
            }

            // Log específico para errores de eventos
            if (str_contains($e->getFile(), 'EventController') || str_contains($e->getMessage(), 'event')) {
                Log::channel('events')->error('Error en gestión de eventos', [
                    'exception' => get_class($e),
                    'message' => $e->getMessage(),
                    'file' => $e->getFile(),
                    'line' => $e->getLine(),
                    'user_id' => auth()->id(),
                ]);
            }

            // Log específico para errores de tickets
            if (str_contains($e->getFile(), 'TicketController') || str_contains($e->getMessage(), 'ticket')) {
                Log::channel('tickets')->error('Error en gestión de tickets', [
                    'exception' => get_class($e),
                    'message' => $e->getMessage(),
                    'file' => $e->getFile(),
                    'line' => $e->getLine(),
                    'user_id' => auth()->id(),
                ]);
            }
        });
    }

    /**
     * Render an exception into an HTTP response.
     */
    public function render($request, Throwable $e)
    {
        // Manejo de errores para API
        if ($request->expectsJson()) {
            return $this->handleApiException($request, $e);
        }

        // Manejo de errores para web
        return $this->handleWebException($request, $e);
    }

    /**
     * Manejo de excepciones para API
     */
    private function handleApiException(Request $request, Throwable $e)
    {
        $status = 500;
        $message = 'Error interno del servidor';

        if ($e instanceof ValidationException) {
            $status = 422;
            return response()->json([
                'error' => 'Datos de validación incorrectos',
                'message' => 'Los datos proporcionados no son válidos',
                'errors' => $e->errors()
            ], $status);
        }

        if ($e instanceof AuthenticationException) {
            $status = 401;
            $message = 'No autenticado';
        }

        if ($e instanceof AccessDeniedHttpException) {
            $status = 403;
            $message = 'Acceso denegado';
        }

        if ($e instanceof ModelNotFoundException || $e instanceof NotFoundHttpException) {
            $status = 404;
            $message = 'Recurso no encontrado';
        }

        return response()->json([
            'error' => true,
            'message' => $message,
            'status' => $status,
            'timestamp' => now()->toISOString(),
        ], $status);
    }

    /**
     * Manejo de excepciones para web
     */
    private function handleWebException(Request $request, Throwable $e)
    {
        if ($e instanceof AuthenticationException) {
            return redirect()->route('login')->with('error', 'Debe iniciar sesión para acceder a esta página');
        }

        if ($e instanceof AccessDeniedHttpException) {
            return back()->with('error', 'No tiene permisos para realizar esta acción');
        }

        if ($e instanceof ModelNotFoundException || $e instanceof NotFoundHttpException) {
            return response()->view('errors.404', [], 404);
        }

        // Para otros errores, usar el handler por defecto
        return parent::render($request, $e);
    }
}
