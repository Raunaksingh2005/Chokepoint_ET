# CHOKEPOINT Deployment Guide

## Option 1: Deploy Frontend (Vercel) + Backend (Railway)

### Frontend Deployment (Vercel)

1. **Push code to GitHub** (see instructions below)

2. **Connect to Vercel**
   - Go to vercel.com
   - Click "New Project"
   - Select your GitHub repository
   - Vercel auto-detects Vite setup
   - Click "Deploy"

3. **Build settings (should auto-fill)**
   ```
   Framework: Vite
   Build Command: npm run build
   Output Directory: dist
   ```

4. **Environment Variables** (if needed)
   ```
   VITE_API_URL=https://your-railway-app.up.railway.app
   ```

5. **Deploy** - takes ~2 minutes

### Backend Deployment (Railway)

1. **Create Railway account** at railway.app

2. **Connect to GitHub repository**
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Choose your chokepoint repo

3. **Set up Node.js service**
   - Select "Node.js" template
   - Railway auto-detects from package.json

4. **Configure**
   ```
   Root Directory: server
   Start Command: node dist/index.js
   Build Command: npm run build
   ```

5. **Environment Variables**
   ```
   NODE_ENV=production
   PORT=8787
   ```

6. **Deploy** - takes ~3 minutes

### Connect Frontend to Backend

1. After Railway deployment, copy your backend URL (looks like: `https://chokepoint-prod.up.railway.app`)

2. In Vercel, add Environment Variable:
   ```
   VITE_API_URL=https://chokepoint-prod.up.railway.app
   ```

3. Redeploy frontend

---

## Option 2: Deploy on Single Server (AWS/DigitalOcean)

### Quick Setup

1. **SSH into your server**
   ```bash
   ssh ubuntu@your-server-ip
   ```

2. **Install dependencies**
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
   sudo apt-get install -y nodejs
   sudo apt-get install -y git
   ```

3. **Clone repository**
   ```bash
   cd /var/www
   git clone https://github.com/YOUR_USERNAME/chokepoint.git
   cd chokepoint
   npm install
   npm --prefix server install
   ```

4. **Build**
   ```bash
   npm run build
   npm --prefix server run build
   ```

5. **Install PM2 (process manager)**
   ```bash
   npm install -g pm2
   ```

6. **Start services**
   ```bash
   # Frontend (static files served by nginx)
   sudo apt-get install nginx
   sudo cp -r dist/* /var/www/html/
   sudo systemctl restart nginx
   
   # Backend (Node.js via PM2)
   pm2 start server/dist/index.js --name chokepoint-api
   pm2 save
   pm2 startup
   ```

7. **Configure reverse proxy (nginx)**
   ```bash
   sudo nano /etc/nginx/sites-available/default
   ```
   
   Add:
   ```
   location /api {
       proxy_pass http://localhost:8787;
       proxy_http_version 1.1;
       proxy_set_header Upgrade $http_upgrade;
       proxy_set_header Connection 'upgrade';
   }
   ```
   
   Then:
   ```bash
   sudo systemctl restart nginx
   ```

---

## Option 3: Docker Deployment

### Build Docker Image

1. **Create Dockerfile** (already in repo root)

2. **Build image**
   ```bash
   docker build -t chokepoint .
   ```

3. **Run container**
   ```bash
   docker run -p 3000:5173 -p 8787:8787 chokepoint
   ```

4. **Deploy to Docker Hub / AWS ECR**
   ```bash
   docker tag chokepoint YOUR_DOCKER_USERNAME/chokepoint:latest
   docker push YOUR_DOCKER_USERNAME/chokepoint:latest
   ```

---

## Verify Deployment

After deploying, test all endpoints:

```bash
# Health check
curl https://your-domain.com/api/health

# Get agent status
curl https://your-domain.com/api/agents/status

# Get procurement recommendations
curl https://your-domain.com/api/agents/procurement

# Trigger scenario
curl -X POST https://your-domain.com/api/scenarios/hormuz_closure/trigger
```

---

## Production Checklist

- [ ] Environment variables set (API keys, if any)
- [ ] CORS enabled for frontend domain
- [ ] HTTPS/SSL certificate installed
- [ ] Database credentials secured
- [ ] Error logging enabled
- [ ] Rate limiting configured
- [ ] Monitoring set up (Sentry, New Relic, etc.)
- [ ] Backup strategy in place
- [ ] Domain DNS configured

---

## Support

For issues, check:
1. Server logs: `pm2 logs chokepoint-api`
2. Nginx logs: `sudo tail -f /var/log/nginx/error.log`
3. GitHub issues: Your repo/issues

