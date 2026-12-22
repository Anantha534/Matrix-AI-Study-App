import html
import logging
import smtplib
from email.message import EmailMessage

from app.core.config import (
    SMTP_FROM_EMAIL,
    SMTP_HOST,
    SMTP_PASSWORD,
    SMTP_PORT,
    SMTP_USE_TLS,
    SMTP_USERNAME,
)

logger = logging.getLogger(__name__)


def is_smtp_configured() -> bool:
    return bool(SMTP_HOST and (SMTP_FROM_EMAIL or SMTP_USERNAME))


def send_password_reset_email(
    to_email: str,
    user_name: str,
    reset_url: str,
    expire_minutes: int,
) -> bool:
    """Send a password reset email via SMTP when configured.

    Returns True if the email was sent successfully, False if SMTP is not configured.
    """
    if not is_smtp_configured():
        return False

    sender = SMTP_FROM_EMAIL or SMTP_USERNAME
    msg = EmailMessage()
    msg["Subject"] = "Reset your Matrix AI Study App password"
    msg["From"] = sender
    msg["To"] = to_email

    plain_body = (
        f"Hi {user_name or 'there'},\n\n"
        f"We received a request to reset your Matrix AI Study App password.\n"
        f"Open the link below within {expire_minutes} minutes to choose a new password:\n\n"
        f"{reset_url}\n\n"
        f"If you did not request this, you can safely ignore this email."
    )
    safe_name = html.escape(user_name or "there")
    safe_url = html.escape(reset_url, quote=True)
    html_body = f"""
    <html>
      <body style="font-family: Arial, sans-serif; background:#0A0E1A; color:#F9FAFB; padding:24px;">
        <div style="max-width:520px; margin:0 auto; background:#111827; border:1px solid #334155; border-radius:16px; padding:32px;">
          <h2 style="margin-top:0; color:#67E8F9;">Reset your password</h2>
          <p style="color:#CBD5E1; line-height:1.6;">
            Hi {safe_name}, we received a request to reset your Matrix AI Study App password.
          </p>
          <p style="margin:24px 0;">
            <a href="{safe_url}" style="display:inline-block; padding:12px 24px; border-radius:10px; background:#8B5CF6; color:#FFFFFF; text-decoration:none; font-weight:700;">
              Reset Password
            </a>
          </p>
          <p style="color:#94A3B8; font-size:13px; line-height:1.5;">
            This link expires in {expire_minutes} minutes and can only be used once.
            If you didn't request a password reset, you can safely ignore this email.
          </p>
        </div>
      </body>
    </html>
    """

    msg.set_content(plain_body)
    msg.add_alternative(html_body, subtype="html")

    with smtplib.SMTP(SMTP_HOST, SMTP_PORT, timeout=15) as server:
        if SMTP_USE_TLS:
            server.starttls()
        if SMTP_USERNAME and SMTP_PASSWORD:
            server.login(SMTP_USERNAME, SMTP_PASSWORD)
        server.send_message(msg)

    logger.info("Password reset email sent to %s", to_email)
    return True
