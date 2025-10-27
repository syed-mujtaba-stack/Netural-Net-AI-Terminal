# 🚀 Deployment Guide

This guide covers various deployment options for Neural-Net AI Terminal.

## 🌐 GitHub Pages (Recommended)

### Automatic Deployment
1. **Fork/Clone** the repository
2. **Enable GitHub Pages** in repository settings
3. **Select source**: Deploy from a branch → `main`
4. **Custom domain** (optional): Add your domain in settings
5. **HTTPS**: Automatically enabled

### Manual Deployment
```bash
# Build and deploy to gh-pages branch
npm run build
git checkout -b gh-pages
git add dist/
git commit -m "Deploy to GitHub Pages"
git push origin gh-pages
```

## 🔧 Local Development

### Option 1: Python Server
```bash
# Python 3
python -m http.server 8000

# Python 2
python -m SimpleHTTPServer 8000

# Access at http://localhost:8000
```

### Option 2: Node.js Server
```bash
# Install serve globally
npm install -g serve

# Serve current directory
serve -s . -l 8000

# Access at http://localhost:8000
```

### Option 3: PowerShell (Windows)
```powershell
# Use included script
.\start-server.ps1

# Or manual PowerShell
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:8000/")
$listener.Start()
```

## ☁️ Cloud Platforms

### Netlify
1. **Connect repository** to Netlify
2. **Build settings**:
   - Build command: `echo "No build required"`
   - Publish directory: `.`
3. **Deploy**: Automatic on git push
4. **Custom domain**: Available on all plans

### Vercel
1. **Import project** from GitHub
2. **Framework preset**: Other
3. **Build settings**:
   - Build command: (leave empty)
   - Output directory: `.`
4. **Deploy**: Automatic deployment

### Firebase Hosting
```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login and initialize
firebase login
firebase init hosting

# Configure firebase.json
{
  "hosting": {
    "public": ".",
    "ignore": [
      "firebase.json",
      "**/.*",
      "**/node_modules/**"
    ],
    "rewrites": [
      {
        "source": "**",
        "destination": "/index.html"
      }
    ]
  }
}

# Deploy
firebase deploy
```

### AWS S3 + CloudFront
```bash
# Install AWS CLI
aws configure

# Create S3 bucket
aws s3 mb s3://neural-net-ai-terminal

# Upload files
aws s3 sync . s3://neural-net-ai-terminal --exclude "*.md" --exclude ".git/*"

# Enable static website hosting
aws s3 website s3://neural-net-ai-terminal --index-document index.html
```

## 🐳 Docker Deployment

### Dockerfile
```dockerfile
FROM nginx:alpine

# Copy files to nginx directory
COPY . /usr/share/nginx/html/

# Copy custom nginx config
COPY nginx.conf /etc/nginx/nginx.conf

# Expose port 80
EXPOSE 80

# Start nginx
CMD ["nginx", "-g", "daemon off;"]
```

### Docker Commands
```bash
# Build image
docker build -t neural-net-ai-terminal .

# Run container
docker run -p 8000:80 neural-net-ai-terminal

# Access at http://localhost:8000
```

### Docker Compose
```yaml
version: '3.8'
services:
  neural-net:
    build: .
    ports:
      - "8000:80"
    environment:
      - NODE_ENV=production
    volumes:
      - ./logs:/var/log/nginx
```

## 🔒 Security Configuration

### HTTPS Setup
```nginx
server {
    listen 443 ssl http2;
    server_name your-domain.com;
    
    ssl_certificate /path/to/certificate.crt;
    ssl_certificate_key /path/to/private.key;
    
    # Security headers
    add_header X-Frame-Options DENY;
    add_header X-Content-Type-Options nosniff;
    add_header X-XSS-Protection "1; mode=block";
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains";
    
    location / {
        root /usr/share/nginx/html;
        index index.html;
        try_files $uri $uri/ /index.html;
    }
}
```

### Content Security Policy
```html
<meta http-equiv="Content-Security-Policy" content="
    default-src 'self';
    script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net;
    style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
    font-src 'self' https://fonts.gstatic.com;
    connect-src 'self' https://openrouter.ai;
    img-src 'self' data: https:;
">
```

## 🌍 CDN Configuration

### Cloudflare
1. **Add site** to Cloudflare
2. **Update nameservers** at domain registrar
3. **SSL/TLS**: Full (strict)
4. **Page Rules**:
   - Cache everything for static assets
   - Browser cache TTL: 1 month
5. **Security**:
   - Enable DDoS protection
   - Configure firewall rules

### AWS CloudFront
```json
{
  "DistributionConfig": {
    "CallerReference": "neural-net-ai-terminal",
    "Comment": "Neural-Net AI Terminal CDN",
    "DefaultRootObject": "index.html",
    "Origins": {
      "Quantity": 1,
      "Items": [
        {
          "Id": "S3-neural-net-ai-terminal",
          "DomainName": "neural-net-ai-terminal.s3.amazonaws.com",
          "S3OriginConfig": {
            "OriginAccessIdentity": ""
          }
        }
      ]
    },
    "DefaultCacheBehavior": {
      "TargetOriginId": "S3-neural-net-ai-terminal",
      "ViewerProtocolPolicy": "redirect-to-https",
      "Compress": true,
      "CachePolicyId": "4135ea2d-6df8-44a3-9df3-4b5a84be39ad"
    }
  }
}
```

## 📊 Performance Optimization

### Nginx Configuration
```nginx
# Enable gzip compression
gzip on;
gzip_vary on;
gzip_min_length 1024;
gzip_types
    text/plain
    text/css
    text/xml
    text/javascript
    application/javascript
    application/xml+rss
    application/json;

# Cache static assets
location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
}

# Cache HTML with shorter expiry
location ~* \.html$ {
    expires 1h;
    add_header Cache-Control "public";
}
```

### Apache Configuration
```apache
# Enable compression
<IfModule mod_deflate.c>
    AddOutputFilterByType DEFLATE text/plain
    AddOutputFilterByType DEFLATE text/html
    AddOutputFilterByType DEFLATE text/xml
    AddOutputFilterByType DEFLATE text/css
    AddOutputFilterByType DEFLATE application/xml
    AddOutputFilterByType DEFLATE application/xhtml+xml
    AddOutputFilterByType DEFLATE application/rss+xml
    AddOutputFilterByType DEFLATE application/javascript
    AddOutputFilterByType DEFLATE application/x-javascript
</IfModule>

# Set cache headers
<IfModule mod_expires.c>
    ExpiresActive On
    ExpiresByType text/css "access plus 1 year"
    ExpiresByType application/javascript "access plus 1 year"
    ExpiresByType image/png "access plus 1 year"
    ExpiresByType image/jpg "access plus 1 year"
    ExpiresByType image/jpeg "access plus 1 year"
    ExpiresByType image/gif "access plus 1 year"
    ExpiresByType image/ico "access plus 1 year"
    ExpiresByType image/svg+xml "access plus 1 year"
</IfModule>
```

## 🔍 Monitoring & Analytics

### Google Analytics 4
```html
<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=GA_MEASUREMENT_ID"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'GA_MEASUREMENT_ID');
</script>
```

### Plausible Analytics (Privacy-focused)
```html
<script defer data-domain="yourdomain.com" src="https://plausible.io/js/script.js"></script>
```

### Uptime Monitoring
- **UptimeRobot**: Free monitoring with alerts
- **Pingdom**: Comprehensive monitoring suite
- **StatusCake**: Global monitoring network

## 🚨 Troubleshooting

### Common Issues

**CORS Errors**
```nginx
# Add CORS headers
add_header Access-Control-Allow-Origin *;
add_header Access-Control-Allow-Methods 'GET, POST, OPTIONS';
add_header Access-Control-Allow-Headers 'DNT,User-Agent,X-Requested-With,If-Modified-Since,Cache-Control,Content-Type,Range';
```

**404 Errors on Refresh**
```nginx
# SPA fallback
location / {
    try_files $uri $uri/ /index.html;
}
```

**SSL Certificate Issues**
```bash
# Let's Encrypt with Certbot
sudo certbot --nginx -d yourdomain.com
```

**Performance Issues**
- Enable compression (gzip/brotli)
- Optimize images
- Minify CSS/JS
- Use CDN for static assets
- Enable browser caching

## 📞 Support

For deployment issues:
- 📧 **Email**: deployment@neural-net-terminal.com
- 💬 **Discord**: #deployment channel
- 📖 **Docs**: [Deployment Wiki](https://github.com/yourusername/neural-net-ai-terminal/wiki/deployment)

---

**Happy Deploying!** 🚀✨
