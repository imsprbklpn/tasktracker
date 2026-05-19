import emailjs from '@emailjs/browser';

const SERVICE_ID  = 'service_4gg6atm';
const TEMPLATE_ID = 'template_fcaztkr';
const PUBLIC_KEY  = 'O4WUe6Lds7yuUxWE9';

export function sendVerificationCode(toEmail, code) {
  return emailjs.send(
    SERVICE_ID,
    TEMPLATE_ID,
    { email: toEmail, code },
    PUBLIC_KEY
  );
}