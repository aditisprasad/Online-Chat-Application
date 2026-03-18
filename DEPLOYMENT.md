# Deployment Guide

## Prerequisites
- Git
- Node.js and npm
- Docker (optional)

---

## Backend Deployment

### Option 1: Heroku

1. **Install Heroku CLI**
   ```bash
   npm install -g heroku
   ```

2. **Create Heroku App**
   ```bash
   heroku login
   heroku create your-app-name
   ```

3. **Add MongoDB Atlas**
   ```bash
   heroku addons:create mongolab:sandbox
   ```
   Or set environment variable:
   ```bash
   heroku config:set MONGO_URI=mongodb+srv://...
   ```

4. **Deploy**
   ```bash
   git push heroku main
   ```

### Option 2: Railway

1. **Connect GitHub**
   - Go to https://railway.app
   - Create new project
   - Connect your GitHub repository

2. **Add Environment Variables**
   - MONGO_URI=your_mongodb_connection_string
   - PORT=5000

3. **Deploy**
   - Railroad automatically deploys on push

### Option 3: AWS EC2

1. **Launch EC2 Instance**
   ```bash
   # SSH into instance
   ssh -i key.pem ec2-user@your-instance-ip
   
   # Install Node.js
   curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
   sudo apt-get install -y nodejs
   
   # Install MongoDB (or use Atlas)
   ```

2. **Deploy Application**
   ```bash
   git clone your-repo-url
   cd server
   npm install
   npm start
   ```

3. **Use PM2 for Process Management**
   ```bash
   npm install -g pm2
   pm2 start src/server.js
   pm2 save
   pm2 startup
   ```

---

## Frontend Deployment

### Option 1: Vercel

1. **Connect GitHub**
   - Go to https://vercel.com
   - Import your repository
   - Select client folder as root

2. **Environment Variables**
   - REACT_APP_SERVER_URL=your_backend_url

3. **Deploy**
   - Vercel automatically deploys on push

### Option 2: Netlify

1. **Build Command**
   ```bash
   npm run build
   ```

2. **Build Folder**
   ```
   client/build
   ```

3. **Environment Variables**
   - REACT_APP_SERVER_URL=your_backend_url

4. **Deploy via Netlify UI** or using Netlify CLI:
   ```bash
   npm install -g netlify-cli
   netlify deploy
   ```

### Option 3: AWS S3 + CloudFront

1. **Build React App**
   ```bash
   cd client
   npm run build
   ```

2. **Create S3 Bucket**
   ```bash
   aws s3 mb s3://your-bucket-name
   ```

3. **Upload Build**
   ```bash
   aws s3 cp build/ s3://your-bucket-name --recursive
   ```

4. **Setup CloudFront**
   - Create distribution pointing to S3 bucket
   - Enable caching

---

## Database Deployment

### MongoDB Atlas (Recommended)

1. **Create Account**
   - Go to https://www.mongodb.com/cloud/atlas
   - Sign up for free tier

2. **Create Cluster**
   - Select region close to your users
   - Choose M0 (free tier) for development

3. **Create Database User**
   - Add username and password
   - Save connection string

4. **Whitelist IP**
   - Add your server IP to IP Whitelist
   - Or allow 0.0.0.0/0 for development only

5. **Update Connection String**
   ```
   mongodb+srv://username:password@cluster.mongodb.net/database_name?retryWrites=true&w=majority
   ```

---

## Full Stack Deployment Example (Using Railway)

### Step 1: Repository Setup
```bash
git init
git add .
git commit -m "Initial commit"
git push origin main
```

### Step 2: Create Railway Project
1. Connect GitHub account to Railway
2. Create new project from GitHub
3. Select your repository

### Step 3: Configure Services

**Backend Service:**
- Root: `server`
- Build command: `npm install`
- Start command: `npm start`

**Frontend Service:**
- Root: `client`
- Build command: `npm install && npm run build`
- Start command: (none - static files)

### Step 4: Add Environment Variables

**Backend:**
```
PORT=5000
MONGO_URI=your_mongodb_connection_string
CLIENT_URL=your_frontend_url
NODE_ENV=production
```

**Frontend:**
```
REACT_APP_SERVER_URL=your_backend_url
```

### Step 5: Deploy
Push code to main branch, Railway auto-deploys!

---

## Docker Deployment

### Build Docker Image

```dockerfile
# Create Dockerfile in root
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

WORKDIR /app/server
EXPOSE 5000

CMD ["npm", "start"]
```

### Build and Run
```bash
docker build -t chatapp-backend .
docker run -p 5000:5000 \
  -e MONGO_URI=your_mongo_uri \
  chatapp-backend
```

### Docker Compose Production
```yaml
version: '3.8'
services:
  backend:
    build: ./server
    ports:
      - "5000:5000"
    environment:
      - MONGO_URI=mongodb_connection_string
      - NODE_ENV=production
    restart: always

  frontend:
    build: ./client
    ports:
      - "3000:3000"
    environment:
      - REACT_APP_SERVER_URL=http://your-backend-url:5000
    restart: always
```

---

## SSL/HTTPS Setup

### Using Let's Encrypt with Nginx

```bash
# Install Certbot
sudo apt-get install certbot python3-certbot-nginx

# Get certificate
sudo certbot certonly --standalone -d your-domain.com

# Configure Nginx
sudo nano /etc/nginx/sites-available/default

# Add SSL configuration
server {
    listen 443 ssl http2;
    server_name your-domain.com;
    
    ssl_certificate /etc/letsencrypt/live/your-domain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/your-domain.com/privkey.pem;
    
    location / {
        proxy_pass http://localhost:5000;
    }
}

# Renew certificate
sudo certbot renew --dry-run
```

---

## Environment Checklist

### Production Variables
- [ ] NODE_ENV=production
- [ ] MONGO_URI=production_mongodb_url
- [ ] JWT_SECRET=strong_random_string
- [ ] CLIENT_URL=production_frontend_url
- [ ] REACT_APP_SERVER_URL=production_backend_url

### Security Checklist
- [ ] Enable HTTPS/SSL
- [ ] Add CORS whitelist
- [ ] Validate all inputs
- [ ] Use environment variables for secrets
- [ ] Enable rate limiting
- [ ] Setup authentication
- [ ] Regular security updates

### Performance Checklist
- [ ] Enable compression
- [ ] Setup CDN
- [ ] Database backups
- [ ] Monitor error logs
- [ ] Setup uptime monitoring
- [ ] Cache strategy

---

## Monitoring & Maintenance

### Log Monitoring
```bash
# Heroku
heroku logs --tail

# Railway
railway logs

# AWS EC2
tail -f /var/log/application.log
```

### Uptime Monitoring
- Use UptimeRobot for monitoring
- Setup alerts for downtime
- Regular health checks

### Database Backups
```bash
# MongoDB Atlas - automatic
# Configure backup retention period

# Local backup
mongodump --uri "mongodb://..." --out /backup/
mongorestores --uri "mongodb://..." /backup/
```

---

## Rollback Procedure

### Heroku
```bash
heroku releases
heroku rollback v123
```

### Git-based
```bash
git revert <commit-hash>
git push origin main
```

### Docker
```bash
docker run -p 5000:5000 previous-image:tag
```

---

## Performance Tips

1. **Database Indexing**: Add indexes on frequently queried fields
2. **Caching**: Implement Redis for caching
3. **CDN**: Use CloudFlare or similar for static assets
4. **Compression**: Enable gzip compression
5. **Load Balancing**: Use load balancers for traffic distribution

---

## Cost Optimization

1. **Free Tier Services**: Heroku free tier, MongoDB Atlas free tier
2. **Spot Instances**: AWS EC2 spot instances for cost savings
3. **Resource Limits**: Set memory and CPU limits appropriately
4. **Auto-scaling**: Enable auto-scaling to handle traffic spikes

---

## Support & Documentation

- [Heroku Documentation](https://devcenter.heroku.com/)
- [Railway Documentation](https://docs.railway.app/)
- [MongoDB Atlas Documentation](https://docs.atlas.mongodb.com/)
- [Vercel Documentation](https://vercel.com/docs)
- [AWS Documentation](https://docs.aws.amazon.com/)
