from app.services import reminder_service
from datetime import datetime, timedelta


def test_compute_next_run_daily_future():
    # pick a time 1 minute ahead in 12-hour format
    now = datetime.utcnow()
    future = now + timedelta(minutes=1)
    hour = future.hour
    minute = future.minute
    am_pm = "AM"
    if hour == 0:
        display_hour = 12
        am_pm = "AM"
    elif hour < 12:
        display_hour = hour
        am_pm = "AM"
    elif hour == 12:
        display_hour = 12
        am_pm = "PM"
    else:
        display_hour = hour - 12
        am_pm = "PM"

    time_str = f"{display_hour:02d}:{minute:02d}"
    next_run = reminder_service.compute_next_run(time_str, am_pm, "daily")
    assert next_run > now


def test_compute_next_run_past_daily():
    # pick a time yesterday; ensure next_run is tomorrow
    now = datetime.utcnow()
    past = now - timedelta(days=1)
    hour = past.hour
    minute = past.minute
    am_pm = "AM"
    if hour == 0:
        display_hour = 12
        am_pm = "AM"
    elif hour < 12:
        display_hour = hour
        am_pm = "AM"
    elif hour == 12:
        display_hour = 12
        am_pm = "PM"
    else:
        display_hour = hour - 12
        am_pm = "PM"

    time_str = f"{display_hour:02d}:{minute:02d}"
    next_run = reminder_service.compute_next_run(time_str, am_pm, "daily")
    assert next_run > now

