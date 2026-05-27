# Executive QA Report: Login Module Code Analysis & Test Case Portfolio

This document provides a comprehensive code-level analysis and a complete suite of test cases for the **POS Evergreen Login Module** from both the frontend React client and backend Node.js/Express service.

Additionally, a CSV file containing all 58 test cases has been generated directly in the workspace at:
[login_test_cases.csv](file:///c:/Users/suthr/OneDrive/Desktop/POS%20EVERGREEN/evergreen_automation/testdata/login_test_cases.csv)
You can directly upload/import this file into your [Google Sheet](https://docs.google.com/spreadsheets/d/1X_1g3114GFjwkxWGK556rBLBDNOWCk0vowaD1l0P0mc/edit?usp=sharing).

---

## 1. Codebase Architecture & Login Flow Analysis

The system contains two distinct login pathways:
1. **Standard POS Login (Single Tenant)**: Used for field technicians, staff, and system admins. Authenticates using plain username/password and calls the `/users/login` endpoint on the central database.
2. **Nursery POS Login (Multi-Tenant)**: Used for cashiers, accountants, nursery managers, and partners. Authenticates using a dynamic company `slug` matching tenant databases, using Email or Phone Number as the username and calling the `/nus-user/login` endpoint.

### Login Sequence Diagram

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant FE as Frontend Client (React)
    participant BE as Backend Server (Express)
    participant DB as MongoDB (Multi-Tenant)

    User->>FE: Enters credentials (email/phone, password, company slug)
    Note over FE: Validation: strips spaces from password,<br/>verifies email/phone format
    FE->>BE: POST /api/v1/nus-user/login (slug, username, password, timezone)
    
    Note over BE: Finds company in central DB by slug
    BE->>DB: Query central DB for company status (Active)
    DB-->>BE: Company Active, returns DB name (e.g. 'evergreen')
    
    Note over BE: Connects to tenant-specific DB dynamically
    BE->>DB: Query tenant DB for User (by email/phone)
    DB-->>BE: Returns hashed password, user status
    
    Note over BE: Compares password via bcrypt.compare()
    Note over BE: Generates JWT containing sessionId, role, dbName, slug
    
    BE->>DB: Write Login Activity Log (IP, device, session ID)
    BE->>DB: Update User lastLoginAt, lastSessionId, activeSessionIds
    DB-->>BE: DB Update Success
    
    BE-->>FE: 200 OK (JWT Token, User Object)
    Note over FE: Stores token, role, email in Cookies & localStorage
    Note over FE: Triggers FCM notification token registration
    FE->>User: Redirects to role-appropriate Dashboard
```

---

## 2. Key Code Findings & Vulnerabilities

During the static code analysis, several critical QA and security issues were identified:

> [!CAUTION]
> **1. Missing Brute-Force Rate Limiting**
> In [app.js](file:///c:/Users/suthr/OneDrive/Desktop/POS%20EVERGREEN/evergreen_pos_be/src/app.js#L5), the package `express-rate-limit` is imported but never applied to the `/login` or `/users` routes. This makes both login APIs vulnerable to automated dictionary or brute-force attacks.
>
> **2. Sanitization Middleware Bypass**
> A custom `sanitizeInputs` validation array is declared in [app.js](file:///c:/Users/suthr/OneDrive/Desktop/POS%20EVERGREEN/evergreen_pos_be/src/app.js#L142-L154) but is never actually registered with the router middleware via `app.use()`. Standard login input values are not HTML-sanitized on the backend.
>
> **3. Standard Login Token Generation Flaw**
> In [user-controller.js](file:///c:/Users/suthr/OneDrive/Desktop/POS%20EVERGREEN/evergreen_pos_be/src/controllers/user-controller.js#L12-L17), the function `signToken` expects two arguments: `(username, role)`. However, in the standard `login` controller, it is invoked with only one argument: `signToken(user.username)` ([L86](file:///c:/Users/suthr/OneDrive/Desktop/POS%20EVERGREEN/evergreen_pos_be/src/controllers/user-controller.js#L86)). As a result, the signed token contains a signature where the `role` is undefined, even though the client relies on the role to restrict features.
>
> **4. Space-stripping in Password Submission**
> In the Nursery Login component [Login.tsx](file:///c:/Users/suthr/OneDrive/Desktop/POS%20EVERGREEN/evergreen_pos_fe/src/pages/Nuresy/Auth/Login.tsx#L141), all spaces are stripped from the password using `password.replace(/\s+/g, "")` before submission. This means if a user registers a password containing a space (e.g. `my secret password`), they must enter it without spaces, or the frontend silently changes their entry. This can lead to UX confusion.

---

## 3. Test Cases Portfolio

### Portfolio Summary
- **Positive Scenarios**: 6 cases
- **Negative Scenarios**: 10 cases
- **Validation Scenarios**: 8 cases
- **UI Test Cases**: 8 cases
- **API Validation Test Cases**: 8 cases
- **Security Test Cases**: 8 cases
- **Session Management Test Cases**: 7 cases
- **Database Validation Scenarios**: 6 cases
- **Edge Cases**: 8 cases
- **Total Test Cases**: 58 cases

---

### Category 1: Positive Scenarios

| Test Case ID | Scenario | Preconditions | Steps | Expected Result | Priority | Severity | Automation |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **TC_POS_001** | Verify successful login to the Standard POS Portal using valid credentials | User exists in standard user collection with role 'admin' and status 'Active' | 1. Navigate to Standard Login screen.<br>2. Enter valid Username.<br>3. Enter valid Password.<br>4. Click 'Login' button. | User is successfully authenticated. JWT token is stored in localStorage. Redirected to /dashboard. | High | Critical | Yes |
| **TC_POS_002** | Verify successful login to Nursery POS Portal using valid Email and slug | Tenant company with slug 'nursery/evergreen' is 'Active' in central database. User exists in tenant database with status 'Active'. | 1. Navigate to Nursery Login page with company slug 'evergreen' in URL.<br>2. Enter valid Email in Email/Phone field.<br>3. Enter valid Password.<br>4. Click 'Login'. | User is authenticated against tenant DB. Session ID is generated, stored in activeSessionIds. User redirected to /dashboard. | High | Critical | Yes |
| **TC_POS_003** | Verify successful login to Nursery POS Portal using valid US Phone Number | Tenant company with slug 'nursery/evergreen' is 'Active'. User exists in tenant database with valid phone format '(555) 019-9283'. | 1. Navigate to Nursery Login page.<br>2. Enter valid US Phone Number in Email/Phone field.<br>3. Enter valid Password.<br>4. Click 'Login'. | User is authenticated against tenant DB. Redirected to /dashboard. | High | Critical | Yes |
| **TC_POS_004** | Verify redirection to Field Technician dashboard based on role | User has role 'field-technician' or 'field_staff' and status 'Active'. | 1. Open standard or nursery login screen.<br>2. Enter credentials for field staff user.<br>3. Click 'Login'. | User authenticated. Client application detects role and redirects user to /field-technician/dashboard. | High | Major | Yes |
| **TC_POS_005** | Verify Remember Me option persists credentials across page reloads | None | 1. Enter valid credentials on Nursery Login page.<br>2. Check the 'Remember Me' checkbox.<br>3. Click 'Login'.<br>4. Logout and close the browser.<br>5. Reopen login page. | Username is pre-populated in field. Password is decrypted from AES encryption and pre-populated. 'Remember Me' is checked. | Medium | Medium | Yes |
| **TC_POS_006** | Verify automatic redirection when valid session token exists in cookies/storage | Valid 'auth_token' cookie and role are stored. | 1. Open Nursery Login page with active session cookies. | System detects active token, bypasses login page, and redirects user to their appropriate role-based dashboard. | Medium | Medium | Yes |

---

### Category 2: Negative Scenarios

| Test Case ID | Scenario | Preconditions | Steps | Expected Result | Priority | Severity | Automation |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **TC_NEG_001** | Verify login fails with invalid password for existing username | User exists in database. | 1. Enter valid username/email.<br>2. Enter incorrect password.<br>3. Click 'Login'. | Login fails. Standard: error message 'Invalid username or password.'. Nursery: toast message 'The password you entered is incorrect'. Status code 401. | High | Critical | Yes |
| **TC_NEG_002** | Verify login fails with non-existent username/email | Username does not exist in database. | 1. Enter non-existent username/email.<br>2. Enter any password.<br>3. Click 'Login'. | Login fails. Standard: 401 'Invalid username or password.' Nursery: 404 'User not found'. No token generated. | High | Critical | Yes |
| **TC_NEG_003** | Verify login fails for deactivated user in Standard Portal | User exists but userActive = false in DB. | 1. Enter credentials for deactivated user.<br>2. Click 'Login'. | Login fails. API returns 400 with message 'Your Account is Deactived, Please contact Support Team'. No token generated. | High | Major | Yes |
| **TC_NEG_004** | Verify login fails for suspended/deleted user in Nursery Portal | User status = 'Suspended' or isDeleted = true in tenant DB. | 1. Enter credentials for suspended user.<br>2. Click 'Login'. | Login fails. API returns 400 with message 'your account has been suspended, Please contact Support Team'. | High | Major | Yes |
| **TC_NEG_005** | Verify login fails when company slug is invalid | Company slug does not exist in central DB. | 1. Open Nursery Login page with invalid company slug in URL params.<br>2. Enter credentials and click 'Login'. | API returns 400 with message 'Company database not found.' in the error notification. | High | Critical | Yes |
| **TC_NEG_006** | Verify login fails when company database status is inactive | Company exists but status is 'InActive' in central DB. | 1. Navigate to Nursery Login page.<br>2. Enter valid user credentials and click 'Login'. | API returns 400 with message 'Company database is Inactive.'. Login fails. | High | Critical | Yes |
| **TC_NEG_007** | Verify SQL/NoSQL injection payload is blocked in username and password fields | None | 1. Enter Injection payload in username: { "$gt": "" }<br>2. Enter arbitrary password.<br>3. Click 'Login'. | API rejects request or fails authentication. MongoDB query does not evaluate injection payload as a query operator. | High | Critical | Yes |
| **TC_NEG_008** | Verify blank submission is blocked by frontend validation | None | 1. Leave username and password empty.<br>2. Click 'Login' button. | Form submission is blocked. Inline warning shows 'Email/Phone Number is required.' and 'Password is required.'. | High | Minor | Yes |
| **TC_NEG_009** | Verify error handled when API server is down | API server is offline. | 1. Open Login page.<br>2. Enter credentials and click 'Login'. | Frontend displays graceful error message 'Network error. Please check your internet connection.' without crashing. | Medium | Major | Yes |
| **TC_NEG_010** | Verify login with expired temporary password is blocked (Force Reset) | User has temporaryPassword = true and temporaryPasswordCreatedAt is > 24 hours ago. | 1. Enter username and temporary password.<br>2. Click 'Login'. | API returns 403 Forbidden with message 'Temporary password has expired. Please reset your password.' and forceReset: true. | High | Major | Yes |

---

### Category 3: Validation Scenarios

| Test Case ID | Scenario | Preconditions | Steps | Expected Result | Priority | Severity | Automation |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **TC_VAL_001** | Verify real-time validation for invalid Email formats | None | 1. Type invalid email 'user@domain' or 'user.com' in username field. | System shows validation error: 'Enter a valid Email or Phone number.' | Medium | Minor | Yes |
| **TC_VAL_002** | Verify real-time validation for invalid US Phone formats | None | 1. Type invalid phone '12345' or '123-456-789' in username field. | System shows validation error: 'Enter a valid Email or Phone number.' | Medium | Minor | Yes |
| **TC_VAL_003** | Verify auto-trimming of leading/trailing spaces in username | None | 1. Enter '  validuser@evergreen.com  ' in username field.<br>2. Click 'Login'. | Frontend trims whitespace before calling API, or backend normalizes with username.trim(). Login succeeds. | Medium | Minor | Yes |
| **TC_VAL_004** | Verify stripping of all whitespace from password during submission | Password contains spaces which were typed or pasted. | 1. Enter 'my secret pass' in password field.<br>2. Click 'Login'. | Frontend replaces all spaces internally using password.replace(/\s+/g, '') and sends 'mysecretpass' to API. Login succeeds. | High | Medium | Yes |
| **TC_VAL_005** | Verify validation of timezone parameter in login payload | None | 1. Intercept request and send empty or invalid timeZone in payload. | API resolves timezone, but should handle invalid timezone strings gracefully without crashing. | Low | Minor | Yes |
| **TC_VAL_006** | Verify validation of required fields at the database schema level | Database schema validation is active. | 1. Trigger signup/login API with missing slug or email parameters. | Database or controller returns 400 Bad Request detailing missing fields. | High | Major | Yes |
| **TC_VAL_007** | Verify character limits on email and username inputs | None | 1. Enter extremely long string (e.g. 500+ chars) in Email field. | Input limits or regex fails cleanly, returning validation error rather than database error. | Low | Minor | Yes |
| **TC_VAL_008** | Verify real-time validation error clearing on valid inputs | Error messages are currently displayed. | 1. Enter invalid email to trigger error.<br>2. Change input to a valid email. | The validation error message 'Enter a valid Email or Phone number.' is cleared immediately. | Medium | Minor | Yes |

---

### Category 4: UI Test Cases

| Test Case ID | Scenario | Preconditions | Steps | Expected Result | Priority | Severity | Automation |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **TC_UI_001** | Verify login page matches UI design system and aesthetics | Design mockup exists. | 1. Render login screen.<br>2. Verify layout, company logo placement, text alignment, and colors. | Page displays correct company logo, title text 'Green Today, Brighter Tomorrow!', background login_bg, and responsive input card. | Medium | Minor | No |
| **TC_UI_002** | Verify password mask toggle (Visibility Icons) | None | 1. Type text in password field (default is masked).<br>2. Click Visibility icon.<br>3. Click VisibilityOff icon. | Clicking icon toggles password visibility (type='text' and type='password'). Visibility icon switches correctly. | High | Medium | Yes |
| **TC_UI_003** | Verify Login Button states (Active, Disabled/Loading) | Slow network connection profile. | 1. Click 'Login' with valid credentials.<br>2. Observe Login button state during request. | Button is disabled during API request, text changes to 'Logging in...', and a loading spinner may be shown. Prevents double-submit. | High | Minor | Yes |
| **TC_UI_004** | Verify company logo links back to landing page | None | 1. Click company logo inside login card. | User is redirected to the home path ('/'). | Medium | Minor | Yes |
| **TC_UI_005** | Verify Forgot Password link redirection | Forgot Password route exists. | 1. Click 'Forgot Password?' link on Nursery Login card. | User is redirected to '/nursery/evergreen/forgot-password'. | High | Medium | Yes |
| **TC_UI_006** | Verify responsive UI layout across mobile, tablet, and desktop viewports | None | 1. Change viewport widths (320px, 768px, 1024px, 1440px).<br>2. Check alignment of login card, logo, text, and inputs. | Elements scale gracefully. In mobile view, login card fits the screen width cleanly, without horizontal scrolling. | High | Minor | Yes |
| **TC_UI_007** | Verify display of alert notification for API-returned errors | None | 1. Trigger any API error (e.g. incorrect password).<br>2. Observe top right alert notification. | Antd notification error pops up in top-right with duration of 2 seconds, showing accurate description. | Medium | Minor | Yes |
| **TC_UI_008** | Verify placeholder text presence in input fields | None | 1. Load login page with empty fields. | Username field displays 'Enter Email/Phone Number' and Password field displays 'Enter password'. | Low | Trivial | Yes |

---

### Category 5: API Validation Test Cases

| Test Case ID | Scenario | Preconditions | Steps | Expected Result | Priority | Severity | Automation |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **TC_API_001** | Verify /nus-user/login API response schema for successful authentication | Valid request payload. | 1. Send POST request to /api/v1/nus-user/login with valid slug, username, password, timezone. | Returns 200 OK. Response has status: 'success', token (JWT string), and data: { user } details excluding password. | High | Critical | Yes |
| **TC_API_002** | Verify API response headers for Security controls | None | 1. Send POST request to login endpoint.<br>2. Inspect response headers. | Response includes X-Content-Type-Options: nosniff, X-Frame-Options: SAMEORIGIN, and strict CORS configuration. | High | Major | Yes |
| **TC_API_003** | Verify API response status when required request payload fields are missing | None | 1. Send login POST request with missing 'slug' or 'password'. | Returns 400 Bad Request with JSON error detailing missing required fields. | High | Major | Yes |
| **TC_API_004** | Verify API response time and latency SLA | System is running under normal load. | 1. Execute login POST request with valid credentials.<br>2. Measure API response time. | Response completes within acceptable SLA (e.g. < 500ms) despite password hashing overhead. | Medium | Minor | Yes |
| **TC_API_005** | Verify REST verbs constraints on login route | None | 1. Send GET/PUT/DELETE request to /api/v1/nus-user/login. | API rejects request with 404 Not Found or 405 Method Not Allowed error. | Medium | Medium | Yes |
| **TC_API_006** | Verify CORS config restricts unauthorized origins | None | 1. Send preflight OPTIONS request to login endpoint from untrusted origin. | Access-Control-Allow-Origin header is checked against allowed hosts (currently set to * or specific domains). | High | Major | Yes |
| **TC_API_007** | Verify response Content-Type is application/json | None | 1. Execute login request. | Response header 'content-type' is 'application/json; charset=utf-8'. | Medium | Minor | Yes |
| **TC_API_008** | Verify JWT token header signature structure and alg | None | 1. Obtain JWT token from successful login.<br>2. Decode the header. | Header is valid JSON. alg is 'HS256' and typ is 'JWT'. | High | Major | Yes |

---

### Category 6: Security Test Cases

| Test Case ID | Scenario | Preconditions | Steps | Expected Result | Priority | Severity | Automation |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **TC_SEC_001** | Verify password field values are hashed in DB and not readable as plain text | User is registered. | 1. Query user database record directly for password field. | Password value is a bcrypt-hashed string starting with $2a$ or $2b$, not plain text. | High | Critical | Yes |
| **TC_SEC_002** | Verify login endpoint rate limiting is applied (Brute-Force check) | None | 1. Submit 100 login requests within 1 minute with incorrect credentials. | API returns 429 Too Many Requests after threshold, temporarily blocking the IP. (Note: currently rateLimit is imported in app.js but not applied to routes - security gap!) | High | Critical | Yes |
| **TC_SEC_003** | Verify JWT tokens cannot be forged or altered | Valid token from login. | 1. Copy a valid JWT token.<br>2. Modify the payload data (e.g. change role to super-admin).<br>3. Send request to protected endpoint. | Token signature verification fails. Server returns 401 Unauthorized. Access is denied. | High | Critical | Yes |
| **TC_SEC_004** | Verify credentials transmission is secure (HTTPS) | Production deployment. | 1. Observe network logs during login. | All login payloads are transmitted over SSL/TLS (HTTPS) to prevent credential sniffing in transit. | High | Critical | Yes |
| **TC_SEC_005** | Verify XSS payloads in fields are sanitized or safely rendered | None | 1. Enter XSS script in username: `<script>alert('XSS')</script>`<br>2. Click 'Login'. | Input is sanitized/escaped or parsed as string literal. Script does not execute. | High | Major | Yes |
| **TC_SEC_006** | Verify sensitive parameters like passwords are not printed in console or server logs | None | 1. View server console logs or application log file after a login attempt. | Log file contains API hits but DOES NOT output plain-text passwords or JWT tokens. | High | Major | Yes |
| **TC_SEC_007** | Verify password comparison uses constant-time comparison to prevent timing attacks | None | 1. Perform timing analysis on bcrypt compare function. | Bcrypt comparison mitigates timing side-channel attacks by operating in constant-relative time. | Low | Minor | Yes |
| **TC_SEC_008** | Verify login response does not return sensitive properties in user object | User is authenticated. | 1. Check API response JSON user object keys. | Keys like 'password', 'passwordResetToken', 'verificationToken' are missing (set as select: false or undefined). | High | Critical | Yes |

---

### Category 7: Session Management Test Cases

| Test Case ID | Scenario | Preconditions | Steps | Expected Result | Priority | Severity | Automation |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **TC_SES_001** | Verify unique session ID (sessionId) generated and mapped in database per login | User logins. | 1. Send login request.<br>2. Query database for user record.<br>3. Check lastSessionId and activeSessionIds array. | Unique sessionId is created on login. stored under user.lastSessionId and pushed to activeSessionIds array. | Medium | Medium | Yes |
| **TC_SES_002** | Verify authentication activity log includes IP, session ID, and device info | None | 1. Perform successful login.<br>2. Inspect 'ActivityLog' collection in tenant database. | New log has action='LOGIN', userId, sessionId, ip (extracted from request/forwarded headers), timestamp, and parsed device details (browser, os, platform). | High | Major | Yes |
| **TC_SES_003** | Verify session cleanup on logout | User is logged in. | 1. Click 'Logout' in UI / call /nus-user/logout API.<br>2. Check cookie, localStorage and database status. | Cookies and localStorage items (token, user details) are cleared. API removes session from user.activeSessionIds and logs LOGOUT action in ActivityLog. | High | Major | Yes |
| **TC_SES_004** | Verify session token expiration forces user to log in again | JWT token has reached expiration time (LOGIN_EXPIRES). | 1. Send request to protected route using expired JWT token. | API returns 401 Unauthorized with token expired error. Client redirects to login screen. | High | Major | Yes |
| **TC_SES_005** | Verify concurrent session tracking in DB | Multiple devices logged into same user. | 1. Log into user from browser A.<br>2. Log into same user from browser B.<br>3. Check activeSessionIds in DB. | activeSessionIds contains both sessionIds. Server logs independent login activity records. | Medium | Medium | Yes |
| **TC_SES_006** | Verify session invalidation when user account status changes to suspended | User has active session. | 1. Administrator suspends the user account in admin panel.<br>2. User attempts an operation in their active session. | API checks active database status. Operation is rejected with error, token invalidated, and user is forced out. | High | Major | Yes |
| **TC_SES_007** | Verify session persistence across browser restarts | None | 1. Perform login.<br>2. Close the browser without logging out.<br>3. Open browser and navigate back to POS application. | If token is valid, dashboard page loads directly without asking for credentials. | Medium | Minor | Yes |

---

### Category 8: Database Validation Scenarios

| Test Case ID | Scenario | Preconditions | Steps | Expected Result | Priority | Severity | Automation |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **TC_DB_001** | Verify multi-tenant database routing based on company slug | Slugs 'nursery/evergreen' and 'nursery/another' exist pointing to different DBs. | 1. Log in with 'evergreen' slug.<br>2. Log in with 'another' slug. | System routes connection to corresponding tenant database (evergreen vs another) as mapped in central database. | High | Critical | Yes |
| **TC_DB_002** | Verify database update of login tracking fields on success | User is registered. | 1. Record user's lastLoginAt, previousLastLoginAt, and lastLoginIp values.<br>2. Log in.<br>3. Check database values. | DB fields updated: previousLastLoginAt takes previous value, lastLoginAt takes current time, lastLoginIp updates to current client IP. | High | Major | Yes |
| **TC_DB_003** | Verify correct retrieval of User model based on dynamic database context | Multi-tenant collections exist. | 1. Trigger dynamic connection mapping.<br>2. Perform login query. | System queries the correct tenant's user collection. Credentials from other tenants are not found. | High | Critical | Yes |
| **TC_DB_004** | Verify database transaction integrity during FCM token registration | None | 1. Log in and save FCM token.<br>2. Check user record in DB. | FCM token is added to 'fcmTokens' array via $addToSet without corrupting existing records. | Medium | Medium | Yes |
| **TC_DB_005** | Verify db.json local file changes or mock updates do not affect live DB collections | Production server is running. | 1. Modify db.json local mockup.<br>2. Attempt login in live application. | Authentication query is handled by MongoDB, not local json file mockups. | Low | Minor | Yes |
| **TC_DB_006** | Verify database index usage for username/email search | Index exists on username and email in User schema. | 1. Execute query explain plan for User.findOne matching username/email. | Search query uses indices (IXSCAN) rather than collection scan (COLLSCAN) for optimized login query performance. | Medium | Minor | Yes |

---

### Category 9: Edge Cases

| Test Case ID | Scenario | Preconditions | Steps | Expected Result | Priority | Severity | Automation |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **TC_EDG_001** | Verify login behavior during Mongo DB connection failure or timeout | MongoDB server is stopped or connection string is broken. | 1. Trigger login request.<br>2. Check API and UI response. | API returns 500 Internal Server Error with error details. UI shows graceful alert about database connection issue. | Medium | Major | Yes |
| **TC_EDG_002** | Verify login with password containing complex special characters and HTML tags | User registered with password: 'p@$$w0rd<script>alert(1)</script>' | 1. Enter password with tags/scripts.<br>2. Click 'Login'. | Authenticates successfully. Special chars do not disrupt hashing validation or execute code. | Medium | Medium | Yes |
| **TC_EDG_003** | Verify login behavior when client timezone offset is non-standard | Client timezone is set to non-standard or custom offset. | 1. Execute login request sending custom/unrecognized timezone string in payload. | API processes login, resolves fallback timezone, and writes activity log without throwing unhandled exceptions. | Low | Minor | Yes |
| **TC_EDG_004** | Verify credentials containing maximum database length limits | None | 1. Attempt to login with extremely long credentials inputs (e.g. 5000 characters). | Server handles long payload or rejects with 413 Payload Too Large, preventing heap buffer overflow or DoS. | Low | Minor | Yes |
| **TC_EDG_005** | Verify concurrent logins under high system load (Stress Test) | Load test harness is active. | 1. Simulate 500 concurrent logins to the system in 1 second. | Server handles requests, bcrypt comparison is queued, and logins complete within timeout limits without crash. | Low | Minor | Yes |
| **TC_EDG_006** | Verify login behavior with user role that has no redirection mapping | User role in DB is set to an unmapped value (e.g., 'marketing'). | 1. Enter credentials and click 'Login'. | API succeeds, returns role. Client UI handles unmapped role gracefully, displaying 'Unauthorized role.' error toast, clears token and remains on login page. | High | Medium | Yes |
| **TC_EDG_007** | Verify session state when browser storage (localStorage) is disabled or blocked by user | Browser privacy settings block third-party cookies and localStorage. | 1. Attempt to login with valid credentials. | Login request goes through, but application displays warning that local storage is disabled and session cannot be maintained. | Low | Minor | No |
| **TC_EDG_008** | Verify force password change workflow on first login (Temporary Password) | User has temporaryPassword = true in DB, and temporaryPasswordCreatedAt is within 24 hours. | 1. Log in with valid credentials.<br>2. Observe response payload. | Login succeeds, returns 200 OK. Response data contains forcePasswordChange: true. User is routed immediately to password change form in UI. | High | Major | Yes |

---

## 4. Instructions for Uploading to Google Sheets

Since the test cases are exported as a comma-separated-value (CSV) file, you can upload them to your Google Sheet:

1. Locate the file in your workspace directory:
   `c:\Users\suthr\OneDrive\Desktop\POS EVERGREEN\evergreen_automation\testdata\login_test_cases.csv`
2. Open your Google Sheet: [Link to Google Sheet](https://docs.google.com/spreadsheets/d/1X_1g3114GFjwkxWGK556rBLBDNOWCk0vowaD1l0P0mc/edit?usp=sharing).
3. Click **File** -> **Import**.
4. Choose the **Upload** tab and drag-and-drop the `login_test_cases.csv` file from your desktop.
5. In the Import settings dialog:
   - Select **Replace current sheet** or **Insert new sheet(s)**.
   - Set **Separator type** to **Detect automatically** or **Comma**.
   - Ensure **Convert text to numbers, dates, and formulas** is checked.
6. Click **Import data**.

This completes the QA assessment and test case portfolio. All requested categories, priorities, and configurations are represented.
