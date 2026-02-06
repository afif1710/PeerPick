from abc import ABC, abstractmethod
from typing import Optional
from config import get_settings

settings = get_settings()

class EmailServiceInterface(ABC):
    @abstractmethod
    async def send_verification_email(self, to_email: str, name: str, token: str) -> bool:
        pass
    
    @abstractmethod
    async def send_notification_email(self, to_email: str, subject: str, body: str) -> bool:
        pass

class ConsoleEmailService(EmailServiceInterface):
    """Mock email service that prints to console for development"""
    
    async def send_verification_email(self, to_email: str, name: str, token: str) -> bool:
        verification_url = f"{settings.frontend_url}/verify?token={token}"
        print("\n" + "="*60)
        print("📧 MOCK EMAIL - VERIFICATION")
        print("="*60)
        print(f"To: {to_email}")
        print(f"Subject: Verify your PeerPick account")
        print("-"*60)
        print(f"Hello {name},")
        print("")
        print("Welcome to PeerPick! Please verify your email address by clicking the link below:")
        print("")
        print(f"🔗 {verification_url}")
        print("")
        print("This link will expire in 24 hours.")
        print("")
        print("If you didn't create an account, please ignore this email.")
        print("")
        print("Best regards,")
        print("The PeerPick Team")
        print("="*60 + "\n")
        return True
    
    async def send_notification_email(self, to_email: str, subject: str, body: str) -> bool:
        print("\n" + "="*60)
        print("📧 MOCK EMAIL - NOTIFICATION")
        print("="*60)
        print(f"To: {to_email}")
        print(f"Subject: {subject}")
        print("-"*60)
        print(body)
        print("="*60 + "\n")
        return True

import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart

class SMTPEmailService(EmailServiceInterface):
    def __init__(self):
        self.host = settings.smtp_host
        self.port = int(settings.smtp_port)
        self.user = settings.smtp_user
        self.password = settings.smtp_password
        self.from_email = settings.smtp_from or self.user

    def _send_sync(self, to_email: str, subject: str, html_content: str) -> bool:
        try:
            msg = MIMEMultipart()
            msg["From"] = self.from_email
            msg["To"] = to_email
            msg["Subject"] = subject
            msg.attach(MIMEText(html_content, "html"))

            with smtplib.SMTP(self.host, self.port) as server:
                server.starttls()
                server.login(self.user, self.password)
                server.send_message(msg)
            return True
        except Exception as e:
            print(f"SMTP Error: {e}")
            return False

    async def send_verification_email(self, to_email: str, name: str, token: str) -> bool:
        verification_url = f"{settings.frontend_url}/verify?token={token}"
        subject = "Verify your PeerPick account"
        
        # Fallback logging
        print(f"Sending verification email to {to_email} via SMTP...")
        
        html_content = f"""
        <html>
            <body>
                <h2>Hello {name},</h2>
                <p>Welcome to PeerPick! Please verify your email address by clicking the link below:</p>
                <p><a href="{verification_url}">Verify Email</a></p>
                <p>Or copy this link: {verification_url}</p>
                <p>This link will expire in 24 hours.</p>
            </body>
        </html>
        """
        success = self._send_sync(to_email, subject, html_content)
        if not success:
            print("SMTP Failed, falling back to Console Service")
            return await ConsoleEmailService().send_verification_email(to_email, name, token)
        return True

    async def send_notification_email(self, to_email: str, subject: str, body: str) -> bool:
        html_content = f"<html><body><p>{body}</p></body></html>"
        return self._send_sync(to_email, subject, html_content)

def get_email_service() -> EmailServiceInterface:
    if settings.smtp_host and settings.smtp_user and settings.smtp_password:
        return SMTPEmailService()
    return ConsoleEmailService()

email_service = get_email_service()
