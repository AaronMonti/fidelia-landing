<?php
declare(strict_types=1);

/*
 * Endpoint del formulario de contacto. Sin dependencias: usa mail(), que está
 * disponible en la mayoría de los hosting compartidos.
 * Reemplazar la configuración de abajo por datos reales antes de publicar.
 */
$to = 'montiveroaaron@gmail.com';
$from = 'aaronvoley@gmail.com';
$fromName = 'Fidelia';
$siteUrl = 'https://fidelia.ar';
$subjectPrefix = 'Consulta — Fidelia';
$maxMessageLength = 4000;

$topics = [
    'diagnostico' => 'Diagnóstico',
    'consulta' => 'Consulta general',
    'otro' => 'Otro',
];

function isAjaxRequest()
{
    $requestedWith = isset($_SERVER['HTTP_X_REQUESTED_WITH']) ? $_SERVER['HTTP_X_REQUESTED_WITH'] : '';
    $accept = isset($_SERVER['HTTP_ACCEPT']) ? $_SERVER['HTTP_ACCEPT'] : '';

    return stripos($requestedWith, 'XMLHttpRequest') !== false
        || stripos($accept, 'application/json') !== false;
}

function postString($key)
{
    if (!isset($_POST[$key]) || !is_string($_POST[$key])) {
        return '';
    }

    return trim($_POST[$key]);
}

function renderPage($title, $message, $ok, $siteUrl)
{
    $accent = $ok ? '#423a75' : '#a3372d';
    $safeTitle = htmlspecialchars($title, ENT_QUOTES, 'UTF-8');
    $safeMessage = htmlspecialchars($message, ENT_QUOTES, 'UTF-8');
    $safeUrl = htmlspecialchars($siteUrl, ENT_QUOTES, 'UTF-8');

    return '<!doctype html><html lang="es"><head><meta charset="utf-8">'
        . '<meta name="viewport" content="width=device-width,initial-scale=1">'
        . '<title>' . $safeTitle . '</title>'
        . '<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#f1ede4;'
        . 'color:#14120f;font:16px/1.6 system-ui,sans-serif;padding:24px}main{max-width:34rem}'
        . 'h1{font-family:Georgia,serif;font-size:2rem;line-height:1.1;margin:0 0 12px}'
        . 'p{margin:0 0 24px}a{color:' . $accent . '}</style></head><body><main>'
        . '<h1>' . $safeTitle . '</h1><p>' . $safeMessage . '</p>'
        . '<a href="' . $safeUrl . '/#contacto">Volver al sitio</a>'
        . '</main></body></html>';
}

function respond($isAjax, $status, $payload, $html)
{
    http_response_code($status);
    if ($isAjax) {
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    } else {
        header('Content-Type: text/html; charset=utf-8');
        echo $html;
    }
    exit;
}

$isAjax = isAjaxRequest();
header('X-Content-Type-Options: nosniff');

$requestMethod = isset($_SERVER['REQUEST_METHOD']) ? $_SERVER['REQUEST_METHOD'] : '';
if ($requestMethod !== 'POST') {
    header('Allow: POST');
    $message = 'Método no permitido.';
    respond($isAjax, 405, ['ok' => false, 'message' => $message], renderPage('Método no permitido', $message, false, $siteUrl));
}

// Honeypot: los bots la completan; una persona nunca la ve.
if (postString('website') !== '') {
    $message = 'Gracias. Tu mensaje llegó y te respondemos en breve.';
    respond($isAjax, 200, ['ok' => true, 'message' => $message], renderPage('Mensaje enviado', $message, true, $siteUrl));
}

$name = postString('name');
$email = postString('email');
$topic = postString('topic');
$messageText = postString('message');

$errors = [];
if ($name === '' || strlen($name) > 100) {
    $errors['name'] = 'Escribí tu nombre.';
}
if ($email === '' || strlen($email) > 254 || filter_var($email, FILTER_VALIDATE_EMAIL) === false) {
    $errors['email'] = 'Escribí un email válido.';
}
if (!array_key_exists($topic, $topics)) {
    $errors['topic'] = 'Elegí un motivo.';
}
if ($messageText === '' || strlen($messageText) > $maxMessageLength) {
    $errors['message'] = 'Escribí el mensaje (máximo 4000 caracteres).';
}

if ($errors) {
    $message = 'Revisá los campos marcados.';
    respond($isAjax, 422, ['ok' => false, 'message' => $message, 'errors' => $errors], renderPage('Revisá el formulario', $message, false, $siteUrl));
}

$subject = $subjectPrefix . ' · ' . $topics[$topic];
$encodedSubject = '=?UTF-8?B?' . base64_encode($subject) . '?=';

$lines = [
    'Nombre: ' . $name,
    'Email: ' . $email,
    'Motivo: ' . $topics[$topic],
    '',
    $messageText,
];
$body = str_replace(["\r\n", "\r", "\n"], "\r\n", implode("\n", $lines)) . "\r\n";

// El nombre no va en las cabeceras: así no hay forma de inyectarlas.
$headers = implode("\r\n", [
    'From: ' . $fromName . ' <' . $from . '>',
    'Reply-To: ' . $email,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: 8bit',
]);

// Algunos hosting exigen el remitente también en el envelope.
$sent = mail($to, $encodedSubject, $body, $headers);
if (!$sent) {
    $sent = mail($to, $encodedSubject, $body, $headers, '-f' . $from);
}

if (!$sent) {
    error_log('Fidelia: no se pudo enviar el correo de contacto.');
    $message = 'No pudimos enviar el mensaje. Probá de nuevo o escribinos por WhatsApp.';
    respond($isAjax, 500, ['ok' => false, 'message' => $message], renderPage('No se pudo enviar', $message, false, $siteUrl));
}

$message = 'Gracias. Tu mensaje llegó y te respondemos en breve.';
respond($isAjax, 200, ['ok' => true, 'message' => $message], renderPage('Mensaje enviado', $message, true, $siteUrl));
