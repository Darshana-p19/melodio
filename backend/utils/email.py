"""
Email utilities for authentication
"""

import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from flask import current_app, url_for
from threading import Thread

def send_email_async(app, msg):
    """Send email asynchronously"""
    with app.app_context():
        try:
            # Configure SMTP server
            smtp_server = current_app.config['MAIL_SERVER']
            smtp_port = current_app.config['MAIL_PORT']
            smtp_username = current_app.config['MAIL_USERNAME']
            smtp_password = current_app.config['MAIL_PASSWORD']
            use_tls = current_app.config['MAIL_USE_TLS']
            
            # Create SMTP connection
            if use_tls:
                server = smtplib.SMTP(smtp_server, smtp_port)
                server.starttls()
            else:
                server = smtplib.SMTP(smtp_server, smtp_port)
            
            if smtp_username and smtp_password:
                server.login(smtp_username, smtp_password)
            
            # Send email
            server.send_message(msg)
            server.quit()
            
            current_app.logger.info(f"Email sent successfully to {msg['To']}")
            
        except Exception as e:
            current_app.logger.error(f"Failed to send email: {e}")

def send_email(to, subject, html_body, text_body=None):
    """Send an email"""
    try:
        # Create message
        msg = MIMEMultipart('alternative')
        msg['Subject'] = subject
        msg['From'] = current_app.config['MAIL_DEFAULT_SENDER']
        msg['To'] = to
        
        # Attach HTML and text parts
        part1 = MIMEText(text_body or html_body, 'plain')
        part2 = MIMEText(html_body, 'html')
        
        msg.attach(part1)
        msg.attach(part2)
        
        # Send email asynchronously
        Thread(target=send_email_async, args=(current_app._get_current_object(), msg)).start()
        
        return True
        
    except Exception as e:
        current_app.logger.error(f"Failed to prepare email: {e}")
        return False

def send_welcome_email(email, username):
    """Send welcome email to new user"""
    subject = "Welcome to Melodio Music Streaming!"
    
    html_body = f"""
    <!DOCTYPE html>
    <html>
    <head>
        <style>
            body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
            .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
            .header {{ background: linear-gradient(135deg, #1DB954 0%, #1AA34A 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }}
            .content {{ background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }}
            .button {{ display: inline-block; background: #1DB954; color: white; padding: 12px 24px; text-decoration: none; border-radius: 25px; margin: 20px 0; }}
            .footer {{ text-align: center; margin-top: 30px; color: #666; font-size: 12px; }}
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>🎵 Welcome to Melodio!</h1>
            </div>
            <div class="content">
                <h2>Hello {username},</h2>
                <p>Welcome to Melodio Music Streaming! We're excited to have you on board.</p>
                <p>With Melodio, you can:</p>
                <ul>
                    <li>🎧 Stream millions of songs and podcasts</li>
                    <li>📱 Create and manage your playlists</li>
                    <li>🌟 Discover new music tailored to your taste</li>
                    <li>📊 Track your listening history</li>
                </ul>
                <p>Start exploring by logging into your account:</p>
                <div style="text-align: center;">
                    <a href="http://localhost:3000/login" class="button">Start Listening Now</a>
                </div>
                <p>If you have any questions or need help, please don't hesitate to contact our support team.</p>
                <p>Happy listening! 🎶</p>
                <p><strong>The Melodio Team</strong></p>
            </div>
            <div class="footer">
                <p>© 2024 Melodio Music Streaming. All rights reserved.</p>
                <p>This email was sent to {email}</p>
            </div>
        </div>
    </body>
    </html>
    """
    
    return send_email(email, subject, html_body)

def send_password_reset_email(email, username, reset_token):
    """Send password reset email"""
    subject = "Reset Your Melodio Password"
    
    reset_url = f"http://localhost:3000/reset-password?token={reset_token}"
    
    html_body = f"""
    <!DOCTYPE html>
    <html>
    <head>
        <style>
            body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
            .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
            .header {{ background: linear-gradient(135deg, #1DB954 0%, #1AA34A 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }}
            .content {{ background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }}
            .button {{ display: inline-block; background: #1DB954; color: white; padding: 12px 24px; text-decoration: none; border-radius: 25px; margin: 20px 0; }}
            .footer {{ text-align: center; margin-top: 30px; color: #666; font-size: 12px; }}
            .warning {{ background: #fff3cd; border: 1px solid #ffc107; padding: 15px; border-radius: 5px; margin: 20px 0; }}
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>🔒 Password Reset</h1>
            </div>
            <div class="content">
                <h2>Hello {username},</h2>
                <p>We received a request to reset your password for your Melodio account.</p>
                <p>Click the button below to reset your password:</p>
                <div style="text-align: center;">
                    <a href="{reset_url}" class="button">Reset Password</a>
                </div>
                <p>Or copy and paste this link in your browser:</p>
                <p style="word-break: break-all; background: #eee; padding: 10px; border-radius: 5px;">
                    {reset_url}
                </p>
                <div class="warning">
                    <p><strong>⚠️ Important:</strong></p>
                    <p>This link will expire in 24 hours.</p>
                    <p>If you didn't request a password reset, please ignore this email or contact support if you're concerned.</p>
                </div>
                <p>If you have any questions, please contact our support team.</p>
                <p><strong>The Melodio Team</strong></p>
            </div>
            <div class="footer">
                <p>© 2024 Melodio Music Streaming. All rights reserved.</p>
                <p>This email was sent to {email}</p>
            </div>
        </div>
    </body>
    </html>
    """
    
    text_body = f"""
    Hello {username},
    
    We received a request to reset your password for your Melodio account.
    
    Reset your password here: {reset_url}
    
    This link will expire in 24 hours.
    
    If you didn't request a password reset, please ignore this email.
    
    The Melodio Team
    """
    
    return send_email(email, subject, html_body, text_body)

def send_email_verification(email, username, verification_token):
    """Send email verification email"""
    # Similar to password reset but for email verification
    pass