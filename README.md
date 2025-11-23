# Podcast Crawler

A Node.js application for crawling and analyzing podcast data from xiaoyuzhoufm.com.

**(The tutorial for this project is coming soon)**

## Prerequisites

Before running this application, make sure you have the following installed:

- **Node.js** (version 16 or higher)
- **MySQL** (version 8.0 or higher)
- **Git**

## Environment Variables

Create a `.env` file in the root directory with the following variables:

### Required Environment Variables

```bash
# Database Configuration
MYSQL_HOST=localhost
MYSQL_PORT=3306
MYSQL_USER=your_mysql_username
MYSQL_PWD=your_mysql_password
MYSQL_DB=podcast_crawler

# Node Environment
NODE_ENV=development  # or production

# Queue Configuration
queueName=your_queue_name
sqlQueueName=your_sql_queue_name
```

## Hardcoded Configuration Values

The following hardcoded values must be updated in the source code before running the application:

### 1. Azure Service Bus Connection String
**Files to modify:**
- `common/queue-service.js` (line 2)
- `common/sql-queue-service.js` (line 2)

**Current value:**
```javascript
const connectionString = "Endpoint=sb://xxx.servicebus.windows.net/;SharedAccessKeyName=RootManageSharedAccessKey;SharedAccessKey=xxx"
```

**Action required:** Replace the placeholder values (`xxx`) with your actual Azure Service Bus connection string.

### 2. Proxy Credentials
**File to modify:**
- `common/proxy-fetch.js` (line 5)

**Current value:**
```javascript
const proxy = `http://geonode_xxx@premium-residential.geonode.com:${port}`;
```

**Action required:** Replace `geonode_xxx` with your actual proxy credentials.

### 3. Device Properties and App Configuration
**File to modify:**
- `xyz/common.js` (lines 16-18)

**Current values:**
```javascript
"x-jike-device-properties": { "idfv": "xxx-xxx-xxx-xxx-xxx", "idfa": "xxx-xxx-xxx-xxx-xxx" },
"x-jike-device-id": "xxx-xxx-xxx-xxx-xxx",
"x-custom-xiaoyuzhou-app-dev": "xxx",
```

**Action required:** Replace all `xxx` placeholder values with your actual device properties and app development keys.

## Complete Setup Instructions

### Step 1: Clone the Repository
```bash
git clone <repository-url>
cd podcast-crawler
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Set Up MySQL Database
1. **Create MySQL Database:**
   ```sql
   CREATE DATABASE podcast_crawler;
   ```

2. **Run Database Migrations:**
   ```bash
   node database-migration/index.js
   ```
   This will create all necessary tables and indexes.

### Step 4: Configure Authentication
1. **Create `xyz/token.json` file:**
   ```bash
   touch xyz/token.json
   ```

2. **Update `xyz/token.json` with your actual tokens:**
   
   The file must contain the following JSON structure:
   ```json
   {
     "accessToken": "your_actual_access_token_here",
     "refreshToken": "your_actual_refresh_token_here",
     "lastRefreshTime": 1727618536600
   }
   ```
   
   - `accessToken`: Your access token from xiaoyuzhoufm.com
   - `refreshToken`: Your refresh token from xiaoyuzhoufm.com
   - `lastRefreshTime`: Timestamp in milliseconds (epoch time). The code will automatically update this when tokens are refreshed.

3. **Update `xyz/common.js` with your actual device properties and app dev:**
   - Replace the placeholder values with your actual device properties

### Step 5: Set Environment Variables
Create a `.env` file in the root directory with your configuration (see Environment Variables section above).

### Step 6: Test the Setup
Run individual test files to verify everything is working:

```bash
# Test authentication
node xyz/refresh-token.test.js

# Test API connections
node xyz/discovery-list.test.js
node xyz/episode-info.test.js
node xyz/program-info.test.js
```

### Step 7: Run the Application

#### Development Mode
```bash
# Start the main application (includes web server and cron jobs)
node entry/index.js
```

#### Production Mode
```bash
# Set NODE_ENV to production
NODE_ENV=production node entry/index.js
```

## Running Individual Components

### Web Server Only
```bash
node web-server/index.js
```
The web server runs on port 80 by default.


## Cron Jobs

The main application (`entry/index.js`) includes several scheduled tasks:

- **Daily at 1 AM & 1 PM**: Extract info from discovery list
- **Every hour**: Process dead letter queue
- **Every 48 hours**: Update episodes published in last 24 hours
- **Every 72 hours**: Update latest episodes
- **Daily at midnight**: Update thumbnails and program info
- **Every 2 hours**: Update ranking statistics
- **Every 30 minutes**: Update keyword-related episodes
- **Every 10 minutes**: Update counters

## API Endpoints

The web server provides the following API endpoints:

- `GET /api/v1/health` - Health check
- `GET /api/v1/stats` - Statistics
- `GET /api/v1/page` - Page data
- `GET /api/v1/topic` - Topic data
- `GET /api/v1/tool` - Tool endpoints
