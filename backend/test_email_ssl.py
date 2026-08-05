import smtplib
from email.mime.text import MIMEText

try:
    server = smtplib.SMTP_SSL('smtp.gmail.com', 465, timeout=10)
    server.login('chennareddychandra88@gmail.com', 'ihaablijcporcrkh')
    server.quit()
    print("Success with 465 without spaces!")
except Exception as e:
    print(f"Error with 465: {e}")
