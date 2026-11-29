<?php
/*
 * Form mailer for a static site on shared hosting (Apache + PHP mail()).
 *
 * The page posts JSON to /api/enquiry or /api/charity; .htaccess rewrites that to send.php?form=<name>.
 * Upload to public_html/send.php. Change the settings block below; nothing else needs editing.
 *
 *  - POST only, and only from this site (other sites cannot use it to send spam)
 *  - every field checked again on the server
 *  - hidden "website" field catches bots (they get a fake success)
 *  - at most MAX_MESSAGES per visitor per WINDOW_SECONDS
 *  - routes the "Bookings" topic to TO_TOURS, everything else to TO_GROUP
 *  - Reply-To is the customer, so Reply answers them
 *  - JSON reply with a real status, so the page can say "sent" or fall back to the email app
 */

// ---------- settings: change these if an address changes ----------
const TO_GROUP = 'enquiries@example.co.za';   // CHANGE: main inbox (ask the owner)
const TO_TOURS = 'bookings@example.co.za';    // CHANGE: inbox for the routed topic below
const FROM     = 'noreply@example.co.za';   // a sender on this website's own domain
const SITE     = 'example.co.za';           // CHANGE: requests must come from this site
const SITE_NAME = 'Example Ltd';             // CHANGE: the business name shown as the sender
const MAX_MESSAGES = 5;                        // per visitor ...
const WINDOW_SECONDS = 600;                    // ... per 10 minutes
// -------------------------------------------------------------------

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function reply(int $status, array $body): void {
    http_response_code($status);
    echo json_encode($body);
    exit;
}

// 1. Only a POST from this website
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    reply(405, ['ok' => false]);
}
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origin !== '' && !preg_match('#^https?://(www\.)?' . preg_quote(SITE, '#') . '$#i', $origin)) {
    reply(403, ['ok' => false]);
}

// 2. Read the form: the page sends JSON; a plain HTML form post works too
$raw = file_get_contents('php://input', false, null, 0, 10000);
$data = json_decode($raw ?: '', true);
if (!is_array($data)) {
    $data = $_POST;
}
$field = function (string $name, int $max) use ($data): string {
    $v = isset($data[$name]) && is_scalar($data[$name]) ? (string) $data[$name] : '';
    $v = trim(str_replace("\0", '', $v));
    return function_exists('mb_substr') ? mb_substr($v, 0, $max, 'UTF-8') : substr($v, 0, $max);
};
// one line only: names and addresses must never carry line breaks into the email headers
$oneLine = fn (string $v): string => trim(preg_replace('/[\r\n\t]+/', ' ', $v));

$form = ($_GET['form'] ?? '') === 'charity' ? 'charity' : 'enquiry';

// 3. Spam trap: people never see the "website" field, bots fill it in. Pretend it worked.
if ($field('website', 200) !== '') {
    reply(200, ['ok' => true]);
}

// 4. Check the fields
$emailOk = fn (string $v): bool => filter_var($v, FILTER_VALIDATE_EMAIL) !== false;
$phoneOk = fn (string $v): bool => strlen(preg_replace('/\D/', '', $v)) >= 9;

$name = $oneLine($field('name', 100));
if ($form === 'charity') {
    $contact = $oneLine($field('contact', 120));
    if ($name === '' || $contact === '' || !($emailOk($contact) || $phoneOk($contact))) {
        reply(400, ['ok' => false, 'error' => 'Please check the form.']);
    }
    $to = TO_GROUP;
    $subject = 'Charity: register interest';
    $lines = ["Name: $name", "Contact: $contact", '', 'I would like to hear about the charity event.'];
    $replyTo = $emailOk($contact) ? $contact : '';
} else {
    $phone   = $oneLine($field('phone', 30));
    $email   = $oneLine($field('email', 120));
    $brand   = $oneLine($field('brand', 60)) ?: 'General enquiry';
    $message = $field('message', 3000);
    if ($name === '' || $message === '' || ($phone === '' && $email === '')
        || ($email !== '' && !$emailOk($email)) || ($phone !== '' && !$phoneOk($phone))) {
        reply(400, ['ok' => false, 'error' => 'Please check the form.']);
    }
    $to = $brand === 'Bookings' ? TO_TOURS : TO_GROUP;
    $subject = "Website enquiry: $brand";
    $lines = ["Name: $name", $phone !== '' ? "Phone: $phone" : null, $email !== '' ? "Email: $email" : null, "About: $brand", '', $message];
    $replyTo = $email;
}

// 5. At most MAX_MESSAGES per visitor per WINDOW_SECONDS (stored in a small temp file, by a hash of the address)
$ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
$store = sys_get_temp_dir() . '/site-forms-' . hash('sha256', $ip . __FILE__);
$now = time();
$hits = @json_decode((string) @file_get_contents($store), true);
$hits = array_values(array_filter(is_array($hits) ? $hits : [], fn ($t) => is_int($t) && $t > $now - WINDOW_SECONDS));
if (count($hits) >= MAX_MESSAGES) {
    reply(429, ['ok' => false, 'error' => 'Too many messages. Please try again later or call us.']);
}
$hits[] = $now;
@file_put_contents($store, json_encode($hits), LOCK_EX);

// 6. Send
$body = implode("\r\n", array_filter($lines, fn ($l) => $l !== null))
      . "\r\n\r\n--\r\nSent from the contact form on " . SITE . ' at ' . date('Y-m-d H:i') . "\r\n";
$headers = [
    'From: ' . SITE_NAME . ' website <' . FROM . '>',
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: 8bit',
    'X-Mailer: site form',
];
if ($replyTo !== '') {
    $headers[] = 'Reply-To: ' . ($name !== '' ? '"' . str_replace('"', '', $name) . '" ' : '') . "<$replyTo>";
}
$encodedSubject = '=?UTF-8?B?' . base64_encode($subject) . '?=';

$sent = mail($to, $encodedSubject, $body, implode("\r\n", $headers), '-f' . FROM);
if (!$sent) {
    error_log('Site form: mail() failed for ' . $form);
    reply(502, ['ok' => false]); // the page then opens the visitor's email app instead
}
reply(200, ['ok' => true]);
