import smtplib
from email.mime.text import MIMEText

EMAIL = "chennaredychandra88@gmail.com"
APP_PASSWORD = "azxdlhlxjqtvamukk"

receiver = "chennaredychandra88@gmail.com"

msg = MIMEText("Your OTP is 123456")
msg["Subject"] = "PsychCure OTP"
msg["From"] = EMAIL
msg["To"] = receiver

try:
    server = smtplib.SMTP("smtp.gmail.com", 587)
    server.starttls()

    server.login(EMAIL, APP_PASSWORD)

    server.sendmail(
        EMAIL,
        receiver,
        msg.as_string()
    )

    server.quit()

    print("MAIL SENT SUCCESSFULLY")

except Exception as e:
    print("ERROR:")
    print(e)