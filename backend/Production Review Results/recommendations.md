# Production Hardening Recommendations

## 1. Short-Term Action Items (Immediate)
1. **Secure Direct Password Reset**:
   Remove or restrict `/api/v1/auth/reset-password-direct` so that password reset requires verified 6-digit OTP confirmation.
2. **Add Missing Dependencies**:
   Update `requirements.txt` to include `passlib==1.7.4`.
3. **Fix Storage Cleanup Logic**:
   Update `users.py` image deletion routine to correctly resolve local storage paths before removing old avatars.

---

## 2. Medium-Term Enhancements
1. **Database Session Transaction Scope**:
   Refactor `get_db` dependency to eliminate automatic commits on request exit, requiring explicit transaction handling per controller.
2. **Environment Variable Configuration**:
   Migrate `config.py` hardcoded values to `pydantic-settings` with `.env` file support.
3. **Rate Limiting**:
   Implement `slowapi` rate limiting on `/auth/login` and `/auth/forgot-password` to prevent brute-force attacks.

---

## 3. Long-Term Architectural Improvements
1. **Asynchronous I/O Support**:
   Migrate synchronous SQLAlchemy sessions to `AsyncSession` for high-concurrency throughput.
2. **Centralized Logging & Monitoring**:
   Integrate `structlog` and OpenTelemetry for APM observability.
