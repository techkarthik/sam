# Deployment Guide: APK & Turso

This guide covers how to convert your Marketing Expenses Web App into an Android APK and migrate your local SQLite database to Turso.

## Part 1: Android APK with Capacitor

We will use Capacitor to wrap your React/Vite app into a native Android application.

### Prerequisites
-   Android Studio installed on your machine.
-   Node.js installed (which you have).

### Steps (Automated Scripts available below)

1.  **Install Capacitor Dependencies**:
    Navigate to `frontend` folder and run:
    ```bash
    npm install @capacitor/core @capacitor/cli @capacitor/android
    ```

2.  **Initialize Capacitor**:
    ```bash
    npx cap init "MarketingExp" "com.sakscode.marketingexp" --web-dir dist
    ```

3.  **Build Frontend**:
    ```bash
    npm run build
    ```
    This creates the `dist` folder with your compiled web app.

4.  **Add Android Platform**:
    ```bash
    npx cap add android
    ```

5.  **Sync & Open**:
    ```bash
    npx cap sync
    npx cap open android
    ```
    This will open Android Studio. From there, you can run the app on an emulator or connect your physical device and click "Run" (Play button). To generate a signed APK, use `Build > Build Bundle(s) / APK(s) > Build APK(s)`.

## Part 2: Migrate to Turso (Cloud SQLite)

Turso is a distributed database compatible with LibSQL (fork of SQLite).

### Prerequisites
-   Turso CLI installed (`curl -sSfL https://get.tur.so/install.sh | bash` on Linux/Mac, or via Winget/WSL on Windows).
-   A Turso account.

### Steps

1.  **Create Database**:
    ```bash
    turso db create marketing-exp
    ```

2.  **Get Credentials**:
    ```bash
    turso db show marketing-exp --url
    turso db tokens create marketing-exp
    ```
    Copy the `URL` (starts with `libsql://`) and `TOKEN`.

3.  **Update Configuration**:
    Create a `.env` file in `backend`:
    ```
    TURSO_DATABASE_URL=libsql://your-db-url.turso.io
    TURSO_AUTH_TOKEN=your-auth-token
    PORT=5000
    ```

4.  **Install LibSQL Client**:
    ```bash
    cd backend
    npm install @libsql/client
    ```

5.  **Migrate Data**:
    Run the migration script (which I will create for you):
    ```bash
    node migrate-to-turso.js
    ```
    This script will:
    -   Read your local `marketingexp.db`.
    -   Connect to your Turso DB.
    -   Recreate the schema (tables).
    -   Upload all existing data (Users, Expenses, Attendance).

6.  **Switch Backend to Turso**:
    I will update `database.js` to automatically use Turso if the `.env` variables are present.

---

## Action Plan (I will do these for you now)

1.  **Frontend**: Install Capacitor packages and initialize configuration.
2.  **Backend**: Install LibSQL client and update `database.js`.
3.  **Migration**: Create `migrate-to-turso.js` script.
