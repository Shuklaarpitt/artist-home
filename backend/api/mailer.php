<?php
use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

require_once __DIR__ . '/../vendor/autoload.php';

function send_studio_alert($to_email, $to_name, $subject, $html_body) {
    $mail = new PHPMailer(true);
    try {
        $mail->isSMTP();
        $mail->Host       = 'smtp.zoho.in'; 
        $mail->SMTPAuth   = true;
        // Read directly from the environment variables
        $mail->Username   = $_ENV['SMTP_USER'];
        $mail->Password   = $_ENV['SMTP_PASS']; 
        $mail->SMTPSecure = PHPMailer::ENCRYPTION_SMTPS;
        $mail->Port       = 465;

        // Use the env variable for the "From" address as well
        $mail->setFrom($_ENV['SMTP_USER'], 'Artist Home');
        $mail->addAddress($to_email, $to_name);

        $mail->isHTML(true);
        $mail->Subject = $subject;
        
        $mail->Body = "
            <div style='font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 12px;'>
                <div style='text-align: center; margin-bottom: 20px;'>
                    <h1 style='color: #4f46e5; margin: 0;'>Artist Home</h1>
                </div>
                <div style='color: #1e293b; font-size: 16px; line-height: 1.5;'>
                    {$html_body}
                </div>
                <div style='margin-top: 30px; padding-top: 20px; border-top: 1px solid #e2e8f0; text-align: center; color: #64748b; font-size: 12px;'>
                    This is an automated alert from your studio dashboard.
                </div>
            </div>
        ";

        $mail->send();
        return true;
    } catch (Exception $e) {
        error_log("Mail failed to send to {$to_email}: {$mail->ErrorInfo}");
        return false;
    }
}
?>