const fs = require('fs');
const path = require('path');

const testCases = [
  // --- POSITIVE SCENARIOS ---
  {
    id: "TC_POS_001",
    scenario: "Verify successful login to the Standard POS Portal using valid credentials",
    preconditions: "User exists in standard user collection with role 'admin' and status 'Active'",
    steps: "1. Navigate to Standard Login screen.\n2. Enter valid Username.\n3. Enter valid Password.\n4. Click 'Login' button.",
    expected: "User is successfully authenticated. JWT token is stored in localStorage. Redirected to /dashboard.",
    priority: "High",
    severity: "Critical",
    automation: "Yes"
  },
  {
    id: "TC_POS_002",
    scenario: "Verify successful login to Nursery POS Portal using valid Email and slug",
    preconditions: "Tenant company with slug 'nursery/evergreen' is 'Active' in central database. User exists in tenant database with status 'Active'.",
    steps: "1. Navigate to Nursery Login page with company slug 'evergreen' in URL.\n2. Enter valid Email in Email/Phone field.\n3. Enter valid Password.\n4. Click 'Login'.",
    expected: "User is authenticated against tenant DB. Session ID is generated, stored in activeSessionIds. User redirected to /dashboard.",
    priority: "High",
    severity: "Critical",
    automation: "Yes"
  },
  {
    id: "TC_POS_003",
    scenario: "Verify successful login to Nursery POS Portal using valid US Phone Number",
    preconditions: "Tenant company with slug 'nursery/evergreen' is 'Active'. User exists in tenant database with valid phone format '(555) 019-9283'.",
    steps: "1. Navigate to Nursery Login page.\n2. Enter valid US Phone Number in Email/Phone field.\n3. Enter valid Password.\n4. Click 'Login'.",
    expected: "User is authenticated against tenant DB. Redirected to /dashboard.",
    priority: "High",
    severity: "Critical",
    automation: "Yes"
  },
  {
    id: "TC_POS_004",
    scenario: "Verify redirection to Field Technician dashboard based on role",
    preconditions: "User has role 'field-technician' or 'field_staff' and status 'Active'.",
    steps: "1. Open standard or nursery login screen.\n2. Enter credentials for field staff user.\n3. Click 'Login'.",
    expected: "User authenticated. Client application detects role and redirects user to /field-technician/dashboard.",
    priority: "High",
    severity: "Major",
    automation: "Yes"
  },
  {
    id: "TC_POS_005",
    scenario: "Verify Remember Me option persists credentials across page reloads",
    preconditions: "None",
    steps: "1. Enter valid credentials on Nursery Login page.\n2. Check the 'Remember Me' checkbox.\n3. Click 'Login'.\n4. Logout and close the browser.\n5. Reopen login page.",
    expected: "Username is pre-populated in field. Password is decrypted from AES encryption and pre-populated. 'Remember Me' is checked.",
    priority: "Medium",
    severity: "Medium",
    automation: "Yes"
  },
  {
    id: "TC_POS_006",
    scenario: "Verify automatic redirection when valid session token exists in cookies/storage",
    preconditions: "Valid 'auth_token' cookie and role are stored.",
    steps: "1. Open Nursery Login page with active session cookies.",
    expected: "System detects active token, bypasses login page, and redirects user to their appropriate role-based dashboard.",
    priority: "Medium",
    severity: "Medium",
    automation: "Yes"
  },

  // --- NEGATIVE SCENARIOS ---
  {
    id: "TC_NEG_001",
    scenario: "Verify login fails with invalid password for existing username",
    preconditions: "User exists in database.",
    steps: "1. Enter valid username/email.\n2. Enter incorrect password.\n3. Click 'Login'.",
    expected: "Login fails. Standard: error message 'Invalid username or password.'. Nursery: toast message 'The password you entered is incorrect'. Status code 401.",
    priority: "High",
    severity: "Critical",
    automation: "Yes"
  },
  {
    id: "TC_NEG_002",
    scenario: "Verify login fails with non-existent username/email",
    preconditions: "Username does not exist in database.",
    steps: "1. Enter non-existent username/email.\n2. Enter any password.\n3. Click 'Login'.",
    expected: "Login fails. Standard: 401 'Invalid username or password.' Nursery: 404 'User not found'. No token generated.",
    priority: "High",
    severity: "Critical",
    automation: "Yes"
  },
  {
    id: "TC_NEG_003",
    scenario: "Verify login fails for deactivated user in Standard Portal",
    preconditions: "User exists but userActive = false in DB.",
    steps: "1. Enter credentials for deactivated user.\n2. Click 'Login'.",
    expected: "Login fails. API returns 400 with message 'Your Account is Deactived, Please contact Support Team'. No token generated.",
    priority: "High",
    severity: "Major",
    automation: "Yes"
  },
  {
    id: "TC_NEG_004",
    scenario: "Verify login fails for suspended/deleted user in Nursery Portal",
    preconditions: "User status = 'Suspended' or isDeleted = true in tenant DB.",
    steps: "1. Enter credentials for suspended user.\n2. Click 'Login'.",
    expected: "Login fails. API returns 400 with message 'your account has been suspended, Please contact Support Team'.",
    priority: "High",
    severity: "Major",
    automation: "Yes"
  },
  {
    id: "TC_NEG_005",
    scenario: "Verify login fails when company slug is invalid",
    preconditions: "Company slug does not exist in central DB.",
    steps: "1. Open Nursery Login page with invalid company slug in URL params.\n2. Enter credentials and click 'Login'.",
    expected: "API returns 400 with message 'Company database not found.' in the error notification.",
    priority: "High",
    severity: "Critical",
    automation: "Yes"
  },
  {
    id: "TC_NEG_006",
    scenario: "Verify login fails when company database status is inactive",
    preconditions: "Company exists but status is 'InActive' in central DB.",
    steps: "1. Navigate to Nursery Login page.\n2. Enter valid user credentials and click 'Login'.",
    expected: "API returns 400 with message 'Company database is Inactive.'. Login fails.",
    priority: "High",
    severity: "Critical",
    automation: "Yes"
  },
  {
    id: "TC_NEG_007",
    scenario: "Verify SQL/NoSQL injection payload is blocked in username and password fields",
    preconditions: "None",
    steps: "1. Enter Injection payload in username: { \"$gt\": \"\" }\n2. Enter arbitrary password.\n3. Click 'Login'.",
    expected: "API rejects request or fails authentication. MongoDB query does not evaluate injection payload as a query operator.",
    priority: "High",
    severity: "Critical",
    automation: "Yes"
  },
  {
    id: "TC_NEG_008",
    scenario: "Verify blank submission is blocked by frontend validation",
    preconditions: "None",
    steps: "1. Leave username and password empty.\n2. Click 'Login' button.",
    expected: "Form submission is blocked. Inline warning shows 'Email/Phone Number is required.' and 'Password is required.'.",
    priority: "High",
    severity: "Minor",
    automation: "Yes"
  },
  {
    id: "TC_NEG_009",
    scenario: "Verify error handled when API server is down",
    preconditions: "API server is offline.",
    steps: "1. Open Login page.\n2. Enter credentials and click 'Login'.",
    expected: "Frontend displays graceful error message 'Network error. Please check your internet connection.' without crashing.",
    priority: "Medium",
    severity: "Major",
    automation: "Yes"
  },
  {
    id: "TC_NEG_010",
    scenario: "Verify login with expired temporary password is blocked (Force Reset)",
    preconditions: "User has temporaryPassword = true and temporaryPasswordCreatedAt is > 24 hours ago.",
    steps: "1. Enter username and temporary password.\n2. Click 'Login'.",
    expected: "API returns 403 Forbidden with message 'Temporary password has expired. Please reset your password.' and forceReset: true.",
    priority: "High",
    severity: "Major",
    automation: "Yes"
  },

  // --- VALIDATION SCENARIOS ---
  {
    id: "TC_VAL_001",
    scenario: "Verify real-time validation for invalid Email formats",
    preconditions: "None",
    steps: "1. Type invalid email 'user@domain' or 'user.com' in username field.",
    expected: "System shows validation error: 'Enter a valid Email or Phone number.'",
    priority: "Medium",
    severity: "Minor",
    automation: "Yes"
  },
  {
    id: "TC_VAL_002",
    scenario: "Verify real-time validation for invalid US Phone formats",
    preconditions: "None",
    steps: "1. Type invalid phone '12345' or '123-456-789' in username field.",
    expected: "System shows validation error: 'Enter a valid Email or Phone number.'",
    priority: "Medium",
    severity: "Minor",
    automation: "Yes"
  },
  {
    id: "TC_VAL_003",
    scenario: "Verify auto-trimming of leading/trailing spaces in username",
    preconditions: "None",
    steps: "1. Enter '  validuser@evergreen.com  ' in username field.\n2. Click 'Login'.",
    expected: "Frontend trims whitespace before calling API, or backend normalizes with username.trim(). Login succeeds.",
    priority: "Medium",
    severity: "Minor",
    automation: "Yes"
  },
  {
    id: "TC_VAL_004",
    scenario: "Verify stripping of all whitespace from password during submission",
    preconditions: "Password contains spaces which were typed or pasted.",
    steps: "1. Enter 'my secret pass' in password field.\n2. Click 'Login'.",
    expected: "Frontend replaces all spaces internally using password.replace(/\\s+/g, '') and sends 'mysecretpass' to API. Login succeeds.",
    priority: "High",
    severity: "Medium",
    automation: "Yes"
  },
  {
    id: "TC_VAL_005",
    scenario: "Verify validation of timezone parameter in login payload",
    preconditions: "None",
    steps: "1. Intercept request and send empty or invalid timeZone in payload.",
    expected: "API resolves timezone, but should handle invalid timezone strings gracefully without crashing.",
    priority: "Low",
    severity: "Minor",
    automation: "Yes"
  },
  {
    id: "TC_VAL_006",
    scenario: "Verify validation of required fields at the database schema level",
    preconditions: "Database schema validation is active.",
    steps: "1. Trigger signup/login API with missing slug or email parameters.",
    expected: "Database or controller returns 400 Bad Request detailing missing fields.",
    priority: "High",
    severity: "Major",
    automation: "Yes"
  },
  {
    id: "TC_VAL_007",
    scenario: "Verify character limits on email and username inputs",
    preconditions: "None",
    steps: "1. Enter extremely long string (e.g. 500+ chars) in Email field.",
    expected: "Input limits or regex fails cleanly, returning validation error rather than database error.",
    priority: "Low",
    severity: "Minor",
    automation: "Yes"
  },
  {
    id: "TC_VAL_008",
    scenario: "Verify real-time validation error clearing on valid inputs",
    preconditions: "Error messages are currently displayed.",
    steps: "1. Enter invalid email to trigger error.\n2. Change input to a valid email.",
    expected: "The validation error message 'Enter a valid Email or Phone number.' is cleared immediately.",
    priority: "Medium",
    severity: "Minor",
    automation: "Yes"
  },

  // --- UI TEST CASES ---
  {
    id: "TC_UI_001",
    scenario: "Verify login page matches UI design system and aesthetics",
    preconditions: "Design mockup exists.",
    steps: "1. Render login screen.\n2. Verify layout, company logo placement, text alignment, and colors.",
    expected: "Page displays correct company logo, title text 'Green Today, Brighter Tomorrow!', background login_bg, and responsive input card.",
    priority: "Medium",
    severity: "Minor",
    automation: "No"
  },
  {
    id: "TC_UI_002",
    scenario: "Verify password mask toggle (Visibility Icons)",
    preconditions: "None",
    steps: "1. Type text in password field (default is masked).\n2. Click Visibility icon.\n3. Click VisibilityOff icon.",
    expected: "Clicking icon toggles password visibility (type='text' and type='password'). Visibility icon switches correctly.",
    priority: "High",
    severity: "Medium",
    automation: "Yes"
  },
  {
    id: "TC_UI_003",
    scenario: "Verify Login Button states (Active, Disabled/Loading)",
    preconditions: "Slow network connection profile.",
    steps: "1. Click 'Login' with valid credentials.\n2. Observe Login button state during request.",
    expected: "Button is disabled during API request, text changes to 'Logging in...', and a loading spinner may be shown. Prevents double-submit.",
    priority: "High",
    severity: "Minor",
    automation: "Yes"
  },
  {
    id: "TC_UI_004",
    scenario: "Verify company logo links back to landing page",
    preconditions: "None",
    steps: "1. Click company logo inside login card.",
    expected: "User is redirected to the home path ('/').",
    priority: "Medium",
    severity: "Minor",
    automation: "Yes"
  },
  {
    id: "TC_UI_005",
    scenario: "Verify Forgot Password link redirection",
    preconditions: "Forgot Password route exists.",
    steps: "1. Click 'Forgot Password?' link on Nursery Login card.",
    expected: "User is redirected to '/nursery/evergreen/forgot-password'.",
    priority: "High",
    severity: "Medium",
    automation: "Yes"
  },
  {
    id: "TC_UI_006",
    scenario: "Verify responsive UI layout across mobile, tablet, and desktop viewports",
    preconditions: "None",
    steps: "1. Change viewport widths (320px, 768px, 1024px, 1440px).\n2. Check alignment of login card, logo, text, and inputs.",
    expected: "Elements scale gracefully. In mobile view, login card fits the screen width cleanly, without horizontal scrolling.",
    priority: "High",
    severity: "Minor",
    automation: "Yes"
  },
  {
    id: "TC_UI_007",
    scenario: "Verify display of alert notification for API-returned errors",
    preconditions: "None",
    steps: "1. Trigger any API error (e.g. incorrect password).\n2. Observe top right alert notification.",
    expected: "Antd notification error pops up in top-right with duration of 2 seconds, showing accurate description.",
    priority: "Medium",
    severity: "Minor",
    automation: "Yes"
  },
  {
    id: "TC_UI_008",
    scenario: "Verify placeholder text presence in input fields",
    preconditions: "None",
    steps: "1. Load login page with empty fields.",
    expected: "Username field displays 'Enter Email/Phone Number' and Password field displays 'Enter password'.",
    priority: "Low",
    severity: "Trivial",
    automation: "Yes"
  },

  // --- API VALIDATION TEST CASES ---
  {
    id: "TC_API_001",
    scenario: "Verify /nus-user/login API response schema for successful authentication",
    preconditions: "Valid request payload.",
    steps: "1. Send POST request to /api/v1/nus-user/login with valid slug, username, password, timezone.",
    expected: "Returns 200 OK. Response has status: 'success', token (JWT string), and data: { user } details excluding password.",
    priority: "High",
    severity: "Critical",
    automation: "Yes"
  },
  {
    id: "TC_API_002",
    scenario: "Verify API response headers for Security controls",
    preconditions: "None",
    steps: "1. Send POST request to login endpoint.\n2. Inspect response headers.",
    expected: "Response includes X-Content-Type-Options: nosniff, X-Frame-Options: SAMEORIGIN, and strict CORS configuration.",
    priority: "High",
    severity: "Major",
    automation: "Yes"
  },
  {
    id: "TC_API_003",
    scenario: "Verify API response status when required request payload fields are missing",
    preconditions: "None",
    steps: "1. Send login POST request with missing 'slug' or 'password'.",
    expected: "Returns 400 Bad Request with JSON error detailing missing required fields.",
    priority: "High",
    severity: "Major",
    automation: "Yes"
  },
  {
    id: "TC_API_004",
    scenario: "Verify API response time and latency SLA",
    preconditions: "System is running under normal load.",
    steps: "1. Execute login POST request with valid credentials.\n2. Measure API response time.",
    expected: "Response completes within acceptable SLA (e.g. < 500ms) despite password hashing overhead.",
    priority: "Medium",
    severity: "Minor",
    automation: "Yes"
  },
  {
    id: "TC_API_005",
    scenario: "Verify REST verbs constraints on login route",
    preconditions: "None",
    steps: "1. Send GET/PUT/DELETE request to /api/v1/nus-user/login.",
    expected: "API rejects request with 404 Not Found or 405 Method Not Allowed error.",
    priority: "Medium",
    severity: "Medium",
    automation: "Yes"
  },
  {
    id: "TC_API_006",
    scenario: "Verify CORS config restricts unauthorized origins",
    preconditions: "None",
    steps: "1. Send preflight OPTIONS request to login endpoint from untrusted origin.",
    expected: "Access-Control-Allow-Origin header is checked against allowed hosts (currently set to * or specific domains).",
    priority: "High",
    severity: "Major",
    automation: "Yes"
  },
  {
    id: "TC_API_007",
    scenario: "Verify response Content-Type is application/json",
    preconditions: "None",
    steps: "1. Execute login request.",
    expected: "Response header 'content-type' is 'application/json; charset=utf-8'.",
    priority: "Medium",
    severity: "Minor",
    automation: "Yes"
  },
  {
    id: "TC_API_008",
    scenario: "Verify JWT token header signature structure and alg",
    preconditions: "None",
    steps: "1. Obtain JWT token from successful login.\n2. Decode the header.",
    expected: "Header is valid JSON. alg is 'HS256' and typ is 'JWT'.",
    priority: "High",
    severity: "Major",
    automation: "Yes"
  },

  // --- SECURITY TEST CASES ---
  {
    id: "TC_SEC_001",
    scenario: "Verify password field values are hashed in DB and not readable as plain text",
    preconditions: "User is registered.",
    steps: "1. Query user database record directly for password field.",
    expected: "Password value is a bcrypt-hashed string starting with $2a$ or $2b$, not plain text.",
    priority: "High",
    severity: "Critical",
    automation: "Yes"
  },
  {
    id: "TC_SEC_002",
    scenario: "Verify login endpoint rate limiting is applied (Brute-Force check)",
    preconditions: "None",
    steps: "1. Submit 100 login requests within 1 minute with incorrect credentials.",
    expected: "API returns 429 Too Many Requests after threshold, temporarily blocking the IP. (Note: currently rateLimit is imported in app.js but not applied to routes - security gap!)",
    priority: "High",
    severity: "Critical",
    automation: "Yes"
  },
  {
    id: "TC_SEC_003",
    scenario: "Verify JWT tokens cannot be forged or altered",
    preconditions: "Valid token from login.",
    steps: "1. Copy a valid JWT token.\n2. Modify the payload data (e.g. change role to super-admin).\n3. Send request to protected endpoint.",
    expected: "Token signature verification fails. Server returns 401 Unauthorized. Access is denied.",
    priority: "High",
    severity: "Critical",
    automation: "Yes"
  },
  {
    id: "TC_SEC_004",
    scenario: "Verify credentials transmission is secure (HTTPS)",
    preconditions: "Production deployment.",
    steps: "1. Observe network logs during login.",
    expected: "All login payloads are transmitted over SSL/TLS (HTTPS) to prevent credential sniffing in transit.",
    priority: "High",
    severity: "Critical",
    automation: "Yes"
  },
  {
    id: "TC_SEC_005",
    scenario: "Verify XSS payloads in fields are sanitized or safely rendered",
    preconditions: "None",
    steps: "1. Enter XSS script in username: <script>alert('XSS')</script>\n2. Click 'Login'.",
    expected: "Input is sanitized/escaped or parsed as string literal. Script does not execute.",
    priority: "High",
    severity: "Major",
    automation: "Yes"
  },
  {
    id: "TC_SEC_006",
    scenario: "Verify sensitive parameters like passwords are not printed in console or server logs",
    preconditions: "None",
    steps: "1. View server console logs or application log file after a login attempt.",
    expected: "Log file contains API hits but DOES NOT output plain-text passwords or JWT tokens.",
    priority: "High",
    severity: "Major",
    automation: "Yes"
  },
  {
    id: "TC_SEC_007",
    scenario: "Verify password comparison uses constant-time comparison to prevent timing attacks",
    preconditions: "None",
    steps: "1. Perform timing analysis on bcrypt compare function.",
    expected: "Bcrypt comparison mitigates timing side-channel attacks by operating in constant-relative time.",
    priority: "Low",
    severity: "Minor",
    automation: "Yes"
  },
  {
    id: "TC_SEC_008",
    scenario: "Verify login response does not return sensitive properties in user object",
    preconditions: "User is authenticated.",
    steps: "1. Check API response JSON user object keys.",
    expected: "Keys like 'password', 'passwordResetToken', 'verificationToken' are missing (set as select: false or undefined).",
    priority: "High",
    severity: "Critical",
    automation: "Yes"
  },

  // --- SESSION MANAGEMENT TEST CASES ---
  {
    id: "TC_SES_001",
    scenario: "Verify unique session ID (sessionId) generated and mapped in database per login",
    preconditions: "User logins.",
    steps: "1. Send login request.\n2. Query database for user record.\n3. Check lastSessionId and activeSessionIds array.",
    expected: "Unique sessionId is created on login. stored under user.lastSessionId and pushed to activeSessionIds array.",
    priority: "Medium",
    severity: "Medium",
    automation: "Yes"
  },
  {
    id: "TC_SES_002",
    scenario: "Verify authentication activity log includes IP, session ID, and device info",
    preconditions: "None",
    steps: "1. Perform successful login.\n2. Inspect 'ActivityLog' collection in tenant database.",
    expected: "New log has action='LOGIN', userId, sessionId, ip (extracted from request/forwarded headers), timestamp, and parsed device details (browser, os, platform).",
    priority: "High",
    severity: "Major",
    automation: "Yes"
  },
  {
    id: "TC_SES_003",
    scenario: "Verify session cleanup on logout",
    preconditions: "User is logged in.",
    steps: "1. Click 'Logout' in UI / call /nus-user/logout API.\n2. Check cookie, localStorage and database status.",
    expected: "Cookies and localStorage items (token, user details) are cleared. API removes session from user.activeSessionIds and logs LOGOUT action in ActivityLog.",
    priority: "High",
    severity: "Major",
    automation: "Yes"
  },
  {
    id: "TC_SES_004",
    scenario: "Verify session token expiration forces user to log in again",
    preconditions: "JWT token has reached expiration time (LOGIN_EXPIRES).",
    steps: "1. Send request to protected route using expired JWT token.",
    expected: "API returns 401 Unauthorized with token expired error. Client redirects to login screen.",
    priority: "High",
    severity: "Major",
    automation: "Yes"
  },
  {
    id: "TC_SES_005",
    scenario: "Verify concurrent session tracking in DB",
    preconditions: "Multiple devices logged into same user.",
    steps: "1. Log into user from browser A.\n2. Log into same user from browser B.\n3. Check activeSessionIds in DB.",
    expected: "activeSessionIds contains both sessionIds. Server logs independent login activity records.",
    priority: "Medium",
    severity: "Medium",
    automation: "Yes"
  },
  {
    id: "TC_SES_006",
    scenario: "Verify session invalidation when user account status changes to suspended",
    preconditions: "User has active session.",
    steps: "1. Administrator suspends the user account in admin panel.\n2. User attempts an operation in their active session.",
    expected: "API checks active database status. Operation is rejected with error, token invalidated, and user is forced out.",
    priority: "High",
    severity: "Major",
    automation: "Yes"
  },
  {
    id: "TC_SES_007",
    scenario: "Verify session persistence across browser restarts",
    preconditions: "None",
    steps: "1. Perform login.\n2. Close the browser without logging out.\n3. Open browser and navigate back to POS application.",
    expected: "If token is valid, dashboard page loads directly without asking for credentials.",
    priority: "Medium",
    severity: "Minor",
    automation: "Yes"
  },

  // --- DATABASE VALIDATION SCENARIOS ---
  {
    id: "TC_DB_001",
    scenario: "Verify multi-tenant database routing based on company slug",
    preconditions: "Slugs 'nursery/evergreen' and 'nursery/another' exist pointing to different DBs.",
    steps: "1. Log in with 'evergreen' slug.\n2. Log in with 'another' slug.",
    expected: "System routes connection to corresponding tenant database (evergreen vs another) as mapped in central database.",
    priority: "High",
    severity: "Critical",
    automation: "Yes"
  },
  {
    id: "TC_DB_002",
    scenario: "Verify database update of login tracking fields on success",
    preconditions: "User is registered.",
    steps: "1. Record user's lastLoginAt, previousLastLoginAt, and lastLoginIp values.\n2. Log in.\n3. Check database values.",
    expected: "DB fields updated: previousLastLoginAt takes previous value, lastLoginAt takes current time, lastLoginIp updates to current client IP.",
    priority: "High",
    severity: "Major",
    automation: "Yes"
  },
  {
    id: "TC_DB_003",
    scenario: "Verify correct retrieval of User model based on dynamic database context",
    preconditions: "Multi-tenant collections exist.",
    steps: "1. Trigger dynamic connection mapping.\n2. Perform login query.",
    expected: "System queries the correct tenant's user collection. Credentials from other tenants are not found.",
    priority: "High",
    severity: "Critical",
    automation: "Yes"
  },
  {
    id: "TC_DB_004",
    scenario: "Verify database transaction integrity during FCM token registration",
    preconditions: "None",
    steps: "1. Log in and save FCM token.\n2. Check user record in DB.",
    expected: "FCM token is added to 'fcmTokens' array via $addToSet without corrupting existing records.",
    priority: "Medium",
    severity: "Medium",
    automation: "Yes"
  },
  {
    id: "TC_DB_005",
    scenario: "Verify db.json local file changes or mock updates do not affect live DB collections",
    preconditions: "Production server is running.",
    steps: "1. Modify db.json local mockup.\n2. Attempt login in live application.",
    expected: "Authentication query is handled by MongoDB, not local json file mockups.",
    priority: "Low",
    severity: "Minor",
    automation: "Yes"
  },
  {
    id: "TC_DB_006",
    scenario: "Verify database index usage for username/email search",
    preconditions: "Index exists on username and email in User schema.",
    steps: "1. Execute query explain plan for User.findOne matching username/email.",
    expected: "Search query uses indices (IXSCAN) rather than collection scan (COLLSCAN) for optimized login query performance.",
    priority: "Medium",
    severity: "Minor",
    automation: "Yes"
  },

  // --- EDGE CASES ---
  {
    id: "TC_EDG_001",
    scenario: "Verify login behavior during Mongo DB connection failure or timeout",
    preconditions: "MongoDB server is stopped or connection string is broken.",
    steps: "1. Trigger login request.\n2. Check API and UI response.",
    expected: "API returns 500 Internal Server Error with error details. UI shows graceful alert about database connection issue.",
    priority: "Medium",
    severity: "Major",
    automation: "Yes"
  },
  {
    id: "TC_EDG_002",
    scenario: "Verify login with password containing complex special characters and HTML tags",
    preconditions: "User registered with password: 'p@$$w0rd<script>alert(1)</script>'",
    steps: "1. Enter password with tags/scripts.\n2. Click 'Login'.",
    expected: "Authenticates successfully. Special chars do not disrupt hashing validation or execute code.",
    priority: "Medium",
    severity: "Medium",
    automation: "Yes"
  },
  {
    id: "TC_EDG_003",
    scenario: "Verify login behavior when client timezone offset is non-standard",
    preconditions: "Client timezone is set to non-standard or custom offset.",
    steps: "1. Execute login request sending custom/unrecognized timezone string in payload.",
    expected: "API processes login, resolves fallback timezone, and writes activity log without throwing unhandled exceptions.",
    priority: "Low",
    severity: "Minor",
    automation: "Yes"
  },
  {
    id: "TC_EDG_004",
    scenario: "Verify credentials containing maximum database length limits",
    preconditions: "None",
    steps: "1. Attempt to login with extremely long credentials inputs (e.g. 5000 characters).",
    expected: "Server handles long payload or rejects with 413 Payload Too Large, preventing heap buffer overflow or DoS.",
    priority: "Low",
    severity: "Minor",
    automation: "Yes"
  },
  {
    id: "TC_EDG_005",
    scenario: "Verify concurrent logins under high system load (Stress Test)",
    preconditions: "Load test harness is active.",
    steps: "1. Simulate 500 concurrent logins to the system in 1 second.",
    expected: "Server handles requests, bcrypt comparison is queued, and logins complete within timeout limits without crash.",
    priority: "Low",
    severity: "Minor",
    automation: "Yes"
  },
  {
    id: "TC_EDG_006",
    scenario: "Verify login behavior with user role that has no redirection mapping",
    preconditions: "User role in DB is set to an unmapped value (e.g., 'marketing').",
    steps: "1. Enter credentials and click 'Login'.",
    expected: "API succeeds, returns role. Client UI handles unmapped role gracefully, displaying 'Unauthorized role.' error toast, clears token and remains on login page.",
    priority: "High",
    severity: "Medium",
    automation: "Yes"
  },
  {
    id: "TC_EDG_007",
    scenario: "Verify session state when browser storage (localStorage) is disabled or blocked by user",
    preconditions: "Browser privacy settings block third-party cookies and localStorage.",
    steps: "1. Attempt to login with valid credentials.",
    expected: "Login request goes through, but application displays warning that local storage is disabled and session cannot be maintained.",
    priority: "Low",
    severity: "Minor",
    automation: "No"
  },
  {
    id: "TC_EDG_008",
    scenario: "Verify force password change workflow on first login (Temporary Password)",
    preconditions: "User has temporaryPassword = true in DB, and temporaryPasswordCreatedAt is within 24 hours.",
    steps: "1. Log in with valid credentials.\n2. Observe response payload.",
    expected: "Login succeeds, returns 200 OK. Response data contains forcePasswordChange: true. User is routed immediately to password change form in UI.",
    priority: "High",
    severity: "Major",
    automation: "Yes"
  }
];

// Generate CSV string
const headers = ["Test Case ID", "Scenario", "Preconditions", "Steps", "Expected Result", "Priority", "Severity", "Automation Possible (Yes/No)"];
const escapeCsv = (str) => `"${str.replace(/"/g, '""').replace(/\n/g, '\\n')}"`;

let csvContent = headers.join(",") + "\n";
testCases.forEach(tc => {
  const row = [
    tc.id,
    tc.scenario,
    tc.preconditions,
    tc.steps,
    tc.expected,
    tc.priority,
    tc.severity,
    tc.automation
  ].map(escapeCsv).join(",");
  csvContent += row + "\n";
});

// Target directory
const targetDir = path.resolve('c:/Users/suthr/OneDrive/Desktop/POS EVERGREEN/evergreen_automation/testdata');
const targetFile = path.join(targetDir, 'login_test_cases.csv');

if (!fs.existsSync(targetDir)) {
  fs.mkdirSync(targetDir, { recursive: true });
}

fs.writeFileSync(targetFile, csvContent, 'utf8');
console.log(`Successfully generated CSV at: ${targetFile}`);
