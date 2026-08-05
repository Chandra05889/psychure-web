import smtplib
from email.mime.text import MIMEText

try:
    msg = MIMEText('OTP is 445566')
    msg['Subject'] = 'Test App Password'
    msg['From'] = 'cobulreddy26@gmail.com'
    msg['To'] = 'cobulreddy26@gmail.com'

    server = smtplib.SMTP('smtp.gmail.com', 587, timeout=15)
    server.starttls()
    server.login('cobulreddy26@gmail.com', 'wqfhinwjqegjwuev')
    server.send_message(msg)
    server.quit()
    print("EMAIL SENT SUCCESSFULLY")
except Exception as e:
    print(f"EMAIL FAILED: {e}")
