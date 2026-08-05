# Dependency & Vulnerability Audit Report

## 1. Core Dependency Manifest
The application relies on standard Python packages listed in `requirements.txt`:
- `fastapi==0.109.0`
- `uvicorn==0.27.0`
- `SQLAlchemy==2.0.44`
- `python-jose==3.3.0`
- `APScheduler==3.10.1`
- `firebase-admin==6.5.0`
- `scikit-learn==1.3.2`

---

## 2. Identified Vulnerabilities & Remediation
1. **Missing Runtime Dependency (`passlib`)**:
   - *Impact*: Importing `passlib.context` without explicit requirement definition risks deployment failures in minimal container images.
   - *Remediation*: Add `passlib==1.7.4` to `requirements.txt`.

2. **Deprecated JWT Library (`python-jose`)**:
   - *Impact*: `python-jose` is unmaintained and carries cryptographic vulnerabilities.
   - *Remediation*: Migrate to `PyJWT>=2.8.0`.

3. **Wildcard / Unpinned Versions**:
   - *Impact*: Sub-dependencies without strict pinning may introduce breaking changes.
   - *Remediation*: Freeze lockfile via `pip-compile` or `poetry.lock`.
