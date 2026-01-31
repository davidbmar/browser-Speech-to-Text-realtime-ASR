# VoiceStream ASR - Deployment Guide

This guide covers deploying the VoiceStream ASR service locally or on EC2/cloud servers.

## Prerequisites

- Node.js 20+ 
- npm 9+

## Quick Start (Local Development)

```bash
# Clone the repository
git clone <your-repo-url>
cd voicestream-asr

# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be available at `http://localhost:5000`

## Production Deployment

### Option 1: Direct Node.js Deployment

```bash
# Install dependencies
npm install

# Build the application
npm run build

# Start production server
npm run start
```

### Option 2: Docker Deployment

```bash
# Build Docker image
docker build -t voicestream-asr .

# Run container
docker run -p 5000:5000 voicestream-asr
```

### Option 3: Docker Compose

```bash
docker-compose up -d
```

## EC2 Deployment

### 1. Launch EC2 Instance

- AMI: Amazon Linux 2023 or Ubuntu 22.04
- Instance type: t3.micro (minimum) or t3.small (recommended)
- Security group: Allow inbound TCP on ports 22 (SSH) and 5000 (or 80/443 with reverse proxy)

### 2. Connect and Setup

```bash
# SSH into your instance
ssh -i your-key.pem ec2-user@your-instance-ip

# Install Node.js (Amazon Linux 2023)
sudo dnf install -y nodejs npm

# Or for Ubuntu
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Clone your repository
git clone <your-repo-url>
cd voicestream-asr

# Install dependencies
npm install

# Build for production
npm run build
```

### 3. Run with PM2 (Recommended for Production)

```bash
# Install PM2 globally
sudo npm install -g pm2

# Start the application
pm2 start npm --name "voicestream-asr" -- run start

# Save PM2 configuration
pm2 save

# Setup PM2 to start on boot
pm2 startup
```

### 4. Setup Nginx Reverse Proxy (Optional, for port 80/443)

```bash
# Install nginx
sudo apt install nginx  # Ubuntu
# or
sudo dnf install nginx  # Amazon Linux

# Create nginx config
sudo nano /etc/nginx/sites-available/voicestream
```

Add this configuration:

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

```bash
# Enable the site
sudo ln -s /etc/nginx/sites-available/voicestream /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment mode | `development` |
| `PORT` | Server port | `5000` |
| `SESSION_SECRET` | Session encryption key | (required in production) |

Create a `.env` file for local development:

```bash
NODE_ENV=production
PORT=5000
SESSION_SECRET=your-secret-key-here
```

## Project Structure

```
voicestream-asr/
├── client/           # React frontend
│   └── src/
│       ├── components/
│       └── pages/
├── server/           # Express backend
│   ├── routes.ts     # API routes
│   └── storage.ts    # In-memory storage
├── shared/           # Shared types
│   └── schema.ts
├── dist/             # Production build (generated)
├── Dockerfile
├── docker-compose.yml
└── package.json
```

## API Endpoints

- `GET /api/stats` - Dashboard statistics
- `GET /api/sessions` - List all sessions
- `POST /api/sessions` - Create new session
- `GET /api/sessions/:id` - Get session details
- `POST /api/sessions/:id/end` - End session
- `GET /api/sessions/:id/transcripts` - Get transcripts
- `POST /api/sessions/:id/transcripts` - Add transcript

## WebSocket

- `/ws?sessionId={id}&type=audio` - Audio streaming
- `/ws?sessionId={id}&type=transcript` - Transcript updates

## Troubleshooting

### Microphone not working
- Ensure HTTPS is enabled (required for microphone access in most browsers)
- Check browser permissions

### WebSocket connection failed
- Verify nginx proxy_pass includes WebSocket headers
- Check firewall allows the port

### Build fails
- Ensure Node.js 20+ is installed
- Clear node_modules and reinstall: `rm -rf node_modules && npm install`
