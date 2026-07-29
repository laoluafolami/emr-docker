# Patient EMR Application - Azure VM Deployment Guide

## Overview
This guide will help you deploy the Patient EMR application on an Azure VM using Docker Compose, with SSL certificate, custom domain, and auto-restart on reboot.

**Your Setup:**
- VM Public IP: `135.119.53.62`
- Domain: `emr.benbolpharmacy.com`
- Project Directory: `/home/azureadmin/projects/emr-docker`
- VM User: `azureadmin`

---

## Prerequisites Checklist
Before starting, ensure you have:
- [x] Azure VM created and running
- [x] VM Public IP: 135.119.53.62
- [x] Domain `emr.benbolpharmacy.com` registered
- [ ] SSH access to your VM
- [ ] Root/sudo access on the VM

---

## Phase 1: Connect to Your Azure VM

### Step 1.1: Open Your Terminal or PowerShell
**Action:** Open a new terminal window (Linux/Mac) or PowerShell (Windows).

### Step 1.2: Connect via SSH
**Action:** Type the following command and press Enter:
```bash
ssh azureadmin@135.119.53.62
```

**Explanation:** This command connects you to your Azure VM using SSH (Secure Shell).

**Expected Output:** You'll be prompted for your password. After entering it, you should see a welcome message and a command prompt like:
```
azureadmin@rizconect:~$
```

### Step 1.3: Verify You're Connected
**Action:** Type this command and press Enter:
```bash
whoami
```

**Expected Output:** Should show `azureadmin`

**Action:** Type this command to see your current directory:
```bash
pwd
```

**Expected Output:** Should show `/home/azureadmin`

---

## Phase 2: Update Your Azure VM and Install Docker

### Step 2.1: Update System Packages
**Action:** Type the following command and press Enter:
```bash
sudo apt update
```

**Explanation:** This command updates the list of available packages and their versions. `sudo` means "run as administrator".

**Expected Output:** You'll see lines showing packages being fetched.

**Action:** Type your password if prompted.

### Step 2.2: Upgrade Installed Packages
**Action:** Type this command:
```bash
sudo apt upgrade -y
```

**Explanation:** This upgrades all installed packages to their latest versions. The `-y` flag automatically answers "yes" to prompts.

**Expected Output:** Packages will download and install. This may take 2-5 minutes.

### Step 2.3: Install Required Dependencies
**Action:** Type this command:
```bash
sudo apt install -y apt-transport-https ca-certificates curl software-properties-common
```

**Explanation:** These packages are needed for Docker installation:
- `apt-transport-https`: Allows apt to retrieve packages over HTTPS
- `ca-certificates`: Provides SSL certificates
- `curl`: Tool for downloading files
- `software-properties-common`: Manages software repositories

### Step 2.4: Add Docker's Official GPG Key
**Action:** Type this command:
```bash
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /usr/share/keyrings/docker-archive-keyring.gpg
```

**Explanation:** This downloads and installs Docker's security key to verify package authenticity.

### Step 2.5: Add Docker Repository
**Action:** Type this command (it's one long line):
```bash
echo "deb [arch=amd64 signed-by=/usr/share/keyrings/docker-archive-keyring.gpg] https://download.docker.com/linux/ubuntu $(lsb_release -cs) stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
```

**Explanation:** This adds Docker's official repository to your system's package sources.

### Step 2.6: Update Package List Again
**Action:** Type:
```bash
sudo apt update
```

**Explanation:** Updates the package list to include Docker packages from the new repository.

### Step 2.7: Install Docker
**Action:** Type:
```bash
sudo apt install -y docker-ce docker-ce-cli containerd.io
```

**Explanation:** This installs Docker Engine, Docker CLI (command-line interface), and Containerd (container runtime).

**Expected Output:** Docker will be installed. This takes 1-2 minutes.

### Step 2.8: Verify Docker Installation
**Action:** Type:
```bash
docker --version
```

**Expected Output:** Should show something like:
```
Docker version 24.0.7, build afdd53b
```

### Step 2.9: Add Your User to Docker Group
**Action:** Type:
```bash
sudo usermod -aG docker azureadmin
```

**Explanation:** This adds your user to the Docker group, allowing you to run Docker commands without `sudo`.

**Important:** After this command, you need to log out and log back in for the change to take effect.

### Step 2.10: Log Out and Log Back In
**Action:** Type:
```bash
exit
```

**Action:** Wait 2 seconds, then reconnect:
```bash
ssh azureadmin@135.119.53.62
```

### Step 2.11: Verify Docker Works Without Sudo
**Action:** Type:
```bash
docker ps
```

**Expected Output:** Should show an empty list of containers (no error about permissions):
```
CONTAINER ID   IMAGE     COMMAND   CREATED   STATUS    PORTS     NAMES
```

### Step 2.12: Install Docker Compose
**Action:** Type this command (it's one long line):
```bash
sudo curl -L "https://github.com/docker/compose/releases/download/v2.24.0/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
```

**Explanation:** This downloads Docker Compose version 2.24.0 from GitHub.

### Step 2.13: Make Docker Compose Executable
**Action:** Type:
```bash
sudo chmod +x /usr/local/bin/docker-compose
```

**Explanation:** This makes the Docker Compose file executable so you can run it.

### Step 2.14: Verify Docker Compose Installation
**Action:** Type:
```bash
docker-compose --version
```

**Expected Output:** Should show:
```
Docker Compose version v2.24.0
```

---

## Phase 3: Configure Azure Network Security Group (NSG)

### Step 3.1: Open Azure Portal
**Action:** Open your web browser and navigate to:
```
https://portal.azure.com
```

**Action:** Log in with your Azure credentials.

### Step 3.2: Navigate to Your VM
**Action:** In the search bar at the top, type the name of your VM and press Enter.

**Action:** Click on your VM name in the search results.

### Step 3.3: Open Networking Settings
**Action:** In the left sidebar menu, scroll down and click on **"Networking"** or **"Network settings"**.

**Explanation:** This is where you configure firewall rules to allow traffic to your application.

### Step 3.4: Add Inbound Port Rule for HTTP (Port 80)
**Action:** Click the button that says **"Add inbound port rule"** or **"Create port rule"**.

**Action:** Fill in the following fields:
- **Source:** `Any`
- **Source port ranges:** `*`
- **Destination:** `Any`
- **Service:** `Custom`
- **Destination port ranges:** `80`
- **Protocol:** `TCP`
- **Action:** `Allow`
- **Priority:** `1000` (or any number between 100-4096 that's not already used)
- **Name:** `Allow-HTTP`
- **Description:** `Allow HTTP traffic for web access`

**Action:** Click the **"Add"** button at the bottom.

**Explanation:** This rule allows HTTP traffic on port 80, which is needed for the SSL certificate verification process.

### Step 3.5: Add Inbound Port Rule for HTTPS (Port 443)
**Action:** Click **"Add inbound port rule"** again.

**Action:** Fill in these fields:
- **Source:** `Any`
- **Source port ranges:** `*`
- **Destination:** `Any`
- **Service:** `Custom`
- **Destination port ranges:** `443`
- **Protocol:** `TCP`
- **Action:** `Allow`
- **Priority:** `1010`
- **Name:** `Allow-HTTPS`
- **Description:** `Allow HTTPS traffic for secure web access`

**Action:** Click the **"Add"** button.

**Explanation:** This rule allows HTTPS traffic on port 443, which is needed for secure connections to your application.

### Step 3.6: Verify Both Rules Are Active
**Action:** Look at the list of inbound port rules.

**Expected:** You should see both `Allow-HTTP` and `Allow-HTTPS` rules listed with green checkmarks or "Active" status.

---

## Phase 4: Configure DNS for Your Domain

### Step 4.1: Access Your Domain Registrar
**Action:** Open a new browser tab and log into your domain registrar (where you registered `benbolpharmacy.com`).

**Examples:** GoDaddy, Namecheap, Google Domains, etc.

### Step 4.2: Navigate to DNS Settings
**Action:** Find and click on **"DNS Settings"**, **"Manage DNS"**, or **"DNS Management"** for your domain `benbolpharmacy.com`.

**Explanation:** This is where you tell the internet that `emr.benbolpharmacy.com` should point to your Azure VM's IP address.

### Step 4.3: Create or Update A Record
**Action:** Look for a button that says **"Add Record"**, **"Add DNS Record"**, or **"Create Record"**.

**Action:** Fill in these fields:
- **Type:** Select `A` or `A Record`
- **Host:** Type `emr` (this creates `emr.benbolpharmacy.com`)
- **Points to / Value / IP Address:** Type `135.119.53.62`
- **TTL:** Select `3600` (or `1 hour` or leave as default)

**Action:** Click **"Save"** or **"Add Record"**.

**Explanation:** An A record maps your domain name to an IP address. This tells browsers that `emr.benbolpharmacy.com` is located at `132.196.98.185`.

### Step 4.4: Wait for DNS Propagation
**Action:** Wait for 5-10 minutes for DNS changes to propagate.

**Explanation:** It takes time for DNS changes to spread across the internet. This is normal.

### Step 4.5: Verify DNS Configuration
**Action:** Go back to your terminal/SSH session connected to your VM.

**Action:** Type this command:
```bash
ping emr.benbolpharmacy.com -c 4
```

**Expected Output:** You should see responses from `135.119.53.62`:
```
PING emr.benbolpharmacy.com (135.119.53.62) 56(84) bytes of data.
64 bytes from 135.119.53.62: icmp_seq=1 ttl=64 time=0.034 ms
```

**If it doesn't work:** Wait another 5-10 minutes and try again. DNS can take up to 48 hours to fully propagate, but usually works within 15-30 minutes.

---

## Phase 5: Navigate to Project Directory

### Step 5.1: Navigate to Projects Directory
**Action:** Type:
```bash
cd ~/projects/emr-docker
```

**Explanation:** This changes your current directory to where your project files are stored. `~` means your home directory (`/home/azureadmin`).

### Step 5.2: Verify You're in the Right Directory
**Action:** Type:
```bash
pwd
```

**Expected Output:**
```
/home/azureadmin/projects/emr-docker
```

### Step 5.3: List Files in the Directory
**Action:** Type:
```bash
ls -la
```

**Expected Output:** You should see your project files, including:
- `docker-compose.yml`
- `patient-emr-backend/`
- `patient-emr-frontend/`
- `.env` (if you've created it)
- Other configuration files

**If the directory is empty or doesn't exist:** You need to upload your project files to the VM. See "Appendix A: Uploading Project Files" at the end of this guide.

---

## Phase 6: Configure Environment Variables

### Step 6.1: Create Root-Level .env File
**Action:** Type:
```bash
nano .env
```

**Explanation:** This opens a text editor called `nano` to create a new file called `.env`.

### Step 6.2: Add Environment Variables
**Action:** Type the following content exactly (press Enter after each line):
```
DB_PASSWORD=YourSecurePassword123!
JWT_SECRET=your-super-secret-jwt-key-minimum-32-characters-long-change-this
FRONTEND_URL=https://emr.benbolpharmacy.com
```

**Important:** Replace the values:
- **DB_PASSWORD:** Create a strong password (letters, numbers, symbols). Example: `SecureDB@2024!Pass`
- **JWT_SECRET:** Create a long random string (at least 32 characters). Example: `a9f8e7d6c5b4a3f2e1d0c9b8a7f6e5d4`
- Keep **FRONTEND_URL** as `https://emr.benbolpharmacy.com`

### Step 6.3: Save the File
**Action:** Press `Ctrl + O` (that's the letter O, not zero).

**Action:** Press `Enter` to confirm the filename.

**Action:** Press `Ctrl + X` to exit nano.

**Explanation:** `Ctrl + O` saves the file, and `Ctrl + X` exits the editor.

### Step 6.4: Verify the File Was Created
**Action:** Type:
```bash
cat .env
```

**Expected Output:** You should see the environment variables you just typed.

### Step 6.5: Update Backend .env File
**Action:** Type:
```bash
nano patient-emr-backend/.env
```

**Action:** Look for these lines and update them (use arrow keys to navigate):
```
NODE_ENV=production
DATABASE_URL=postgresql://emr_user:YourSecurePassword123!@database:5432/patient_emr_db
JWT_SECRET=your-super-secret-jwt-key-minimum-32-characters-long-change-this
CORS_ORIGIN=https://emr.benbolpharmacy.com
FRONTEND_URL=https://emr.benbolpharmacy.com
```

**Important:** Use the SAME password and JWT secret from Step 6.2.

**Action:** Press `Ctrl + O`, then `Enter`, then `Ctrl + X` to save and exit.

---

## Phase 7: Install and Configure Nginx with SSL

### Step 7.1: Install Nginx
**Action:** Type:
```bash
sudo apt install -y nginx
```

**Explanation:** Nginx is a web server that will act as a reverse proxy and handle SSL certificates for your application.

**Expected Output:** Nginx will be installed in about 1 minute.

### Step 7.2: Verify Nginx is Running
**Action:** Type:
```bash
sudo systemctl status nginx
```

**Expected Output:** You should see `active (running)` in green text.

**Action:** Press `q` to exit the status view.

### Step 7.3: Install Certbot (Let's Encrypt SSL Tool)
**Action:** Type:
```bash
sudo apt install -y certbot python3-certbot-nginx
```

**Explanation:** Certbot is a tool that automatically obtains and installs free SSL certificates from Let's Encrypt.

### Step 7.4: Stop Nginx Temporarily
**Action:** Type:
```bash
sudo systemctl stop nginx
```

**Explanation:** We need to stop Nginx so Docker can use port 80 temporarily for the application.

### Step 7.5: Create Nginx Configuration for Your Application
**Action:** Type:
```bash
sudo nano /etc/nginx/sites-available/emr.benbolpharmacy.com
```

**Explanation:** This creates a new Nginx configuration file specifically for your EMR application.

### Step 7.6: Add Configuration Content
**Action:** Copy and paste this entire configuration (or type it carefully):
```nginx
server {
    listen 80;
    server_name emr.benbolpharmacy.com;

    location /.well-known/acme-challenge/ {
        root /var/www/html;
    }

    location / {
        return 301 https://$server_name$request_uri;
    }
}

server {
    listen 443 ssl http2;
    server_name emr.benbolpharmacy.com;

    # SSL certificate paths (will be created by Certbot)
    ssl_certificate /etc/letsencrypt/live/emr.benbolpharmacy.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/emr.benbolpharmacy.com/privkey.pem;

    # SSL configuration
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_prefer_server_ciphers on;
    ssl_ciphers HIGH:!aNULL:!MD5;

    # Proxy settings
    location / {
        proxy_pass http://localhost:9000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

**Action:** Press `Ctrl + O`, then `Enter`, then `Ctrl + X` to save and exit.

### Step 7.7: Enable the Nginx Configuration
**Action:** Type:
```bash
sudo ln -s /etc/nginx/sites-available/emr.benbolpharmacy.com /etc/nginx/sites-enabled/
```

**Explanation:** This creates a symbolic link (shortcut) that enables your configuration.

### Step 7.8: Remove Default Nginx Configuration
**Action:** Type:
```bash
sudo rm /etc/nginx/sites-enabled/default
```

**Explanation:** This removes the default Nginx welcome page so it doesn't conflict with your application.

### Step 7.9: Test Nginx Configuration
**Action:** Type:
```bash
sudo nginx -t
```

**Expected Output:**
```
nginx: the configuration file /etc/nginx/nginx.conf syntax is ok
nginx: configuration file /etc/nginx/nginx.conf test is successful
```

**If you see errors:** Double-check the configuration file in Step 7.6. Look for missing semicolons or brackets.

### Step 7.10: Obtain SSL Certificate
**Action:** Type this command (it's one long line):
```bash
sudo certbot certonly --standalone -d emr.benbolpharmacy.com --preferred-challenges http --agree-tos --email your-email@example.com --non-interactive
```

**Important:** Replace `your-email@example.com` with your actual email address.

**Explanation:** This command:
- Uses Certbot to obtain an SSL certificate
- `--standalone`: Runs a temporary web server for verification
- `-d emr.benbolpharmacy.com`: Specifies your domain
- `--agree-tos`: Agrees to Let's Encrypt terms of service
- `--email`: Your email for renewal notifications

**Expected Output:** You should see:
```
Successfully received certificate.
Certificate is saved at: /etc/letsencrypt/live/emr.benbolpharmacy.com/fullchain.pem
Key is saved at: /etc/letsencrypt/live/emr.benbolpharmacy.com/privkey.pem
```

**If it fails:** 
- Check that DNS is properly configured (Step 4.5)
- Ensure ports 80 and 443 are open in Azure NSG (Phase 3)
- Wait a bit longer for DNS propagation

### Step 7.11: Start Nginx
**Action:** Type:
```bash
sudo systemctl start nginx
```

**Action:** Verify it started successfully:
```bash
sudo systemctl status nginx
```

**Expected:** Should show `active (running)`.

**Action:** Press `q` to exit.

---

## Phase 8: Start Your Application with Docker Compose

### Step 8.1: Navigate to Project Directory
**Action:** Type:
```bash
cd ~/projects/emr-docker
```

### Step 8.2: Stop Any Running Containers
**Action:** Type:
```bash
docker-compose down
```

**Explanation:** This ensures no old containers are running.

### Step 8.3: Pull Latest Images and Start Containers
**Action:** Type:
```bash
docker-compose up -d --build
```

**Explanation:** 
- `up`: Starts the containers
- `-d`: Runs in detached mode (background)
- `--build`: Rebuilds images if there are changes

**Expected Output:** You'll see messages like:
```
Building backend
Creating emr-database ... done
Creating emr-backend ... done
Creating emr-frontend ... done
Creating emr-proxy ... done
```

**This will take 3-5 minutes** as Docker builds the images.

### Step 8.4: Check Container Status
**Action:** Type:
```bash
docker-compose ps
```

**Expected Output:** All containers should show "Up" status:
```
NAME           STATUS
emr-database   Up
emr-backend    Up
emr-frontend   Up
emr-proxy      Up
```

### Step 8.5: Check Container Logs
**Action:** Type:
```bash
docker-compose logs backend
```

**Expected Output:** Should show "Ready to accept requests..." without errors.

**Action:** Press `Ctrl + C` to stop viewing logs.

### Step 8.6: Initialize Database (First Time Only)
**Action:** Type:
```bash
docker exec emr-backend npx prisma db push --accept-data-loss
```

**Expected Output:**
```
Your database is now in sync with your Prisma schema.
```

### Step 8.7: Seed Database with Initial Data
**Action:** Type:
```bash
docker exec emr-backend npx ts-node prisma/seed.ts
```

**Expected Output:** You should see:
```
✅ Database seeded successfully!
📋 Test Credentials:
  Admin:   admin@emr.health       / Admin@EMR2024!
  Doctor:  dr.smith@emr.health     / Doctor@EMR2024!
  Nurse:   nurse.johnson@emr.health / Nurse@EMR2024!
  Patient: patient.doe@example.com  / Patient@EMR2024!
```

**Important:** Save these credentials! You'll need them to log in.

---

## Phase 9: Configure Auto-Start on VM Reboot

### Step 9.1: Create Systemd Service File
**Action:** Type:
```bash
sudo nano /etc/systemd/system/emr-docker.service
```

**Explanation:** Systemd is Linux's service manager. This file tells it how to start your application automatically.

### Step 9.2: Add Service Configuration
**Action:** Copy and paste this content:
```ini
[Unit]
Description=Patient EMR Docker Compose Application
Requires=docker.service
After=docker.service

[Service]
Type=oneshot
RemainAfterExit=yes
WorkingDirectory=/home/azureadmin/projects/emr-docker
ExecStart=/usr/local/bin/docker-compose up -d
ExecStop=/usr/local/bin/docker-compose down
TimeoutStartSec=300

[Install]
WantedBy=multi-user.target
```

**Action:** Press `Ctrl + O`, then `Enter`, then `Ctrl + X` to save and exit.

**Explanation of the configuration:**
- `Description`: Human-readable name for the service
- `Requires/After`: Ensures Docker starts before your application
- `WorkingDirectory`: Where your docker-compose.yml file is located
- `ExecStart`: Command to start your application
- `ExecStop`: Command to stop your application
- `TimeoutStartSec`: Wait up to 5 minutes for startup (building images takes time)
- `WantedBy`: Start this service when the system reaches multi-user mode

### Step 9.3: Reload Systemd Daemon
**Action:** Type:
```bash
sudo systemctl daemon-reload
```

**Explanation:** This tells systemd to reload its configuration files, recognizing your new service.

### Step 9.4: Enable the Service to Start on Boot
**Action:** Type:
```bash
sudo systemctl enable emr-docker.service
```

**Expected Output:**
```
Created symlink /etc/systemd/system/multi-user.target.wants/emr-docker.service → /etc/systemd/system/emr-docker.service
```

**Explanation:** This enables your service to start automatically when the VM boots.

### Step 9.5: Test the Service Manually
**Action:** First, stop the current running containers:
```bash
cd ~/projects/emr-docker
docker-compose down
```

**Action:** Now start them using the systemd service:
```bash
sudo systemctl start emr-docker.service
```

**Action:** Check the service status:
```bash
sudo systemctl status emr-docker.service
```

**Expected Output:** Should show `active (exited)` with green text. This is normal for "oneshot" services.

**Action:** Press `q` to exit.

### Step 9.6: Verify Containers Started
**Action:** Type:
```bash
docker-compose ps
```

**Expected Output:** All containers should be "Up".

---

## Phase 10: Test Your Deployment

### Step 10.1: Test Local Access
**Action:** While still connected to your VM via SSH, type:
```bash
curl -I http://localhost:9000
```

**Expected Output:** Should show `HTTP/1.1 200 OK` or similar.

### Step 10.2: Test Domain Access from Your Computer
**Action:** Open a web browser on your local computer (not the VM).

**Action:** Navigate to:
```
https://emr.benbolpharmacy.com
```

**Expected Result:** You should see the Patient EMR login page with a valid SSL certificate (green padlock in browser).

### Step 10.3: Test Login
**Action:** On the login page, enter these credentials:
- **Email:** `admin@emr.health`
- **Password:** `Admin@EMR2024!`

**Action:** Click the **"Login"** button.

**Expected Result:** You should be redirected to the admin dashboard.

### Step 10.4: Test Auto-Restart (Optional but Recommended)
**Action:** Go back to your SSH terminal.

**Action:** Restart the VM:
```bash
sudo reboot
```

**Explanation:** This simulates a server crash or restart.

**Action:** Wait 2-3 minutes for the VM to reboot.

**Action:** Reconnect via SSH:
```bash
ssh azureadmin@135.119.53.62
```

**Action:** Check if containers are running:
```bash
docker ps
```

**Expected Output:** You should see all 4 EMR containers running (database, backend, frontend, proxy).

**Action:** Test the website again in your browser:
```
https://emr.benbolpharmacy.com
```

**Expected Result:** The application should be accessible and working.

---

## Phase 11: SSL Certificate Auto-Renewal Setup

### Step 11.1: Test Certificate Renewal
**Action:** Type:
```bash
sudo certbot renew --dry-run
```

**Explanation:** This simulates the renewal process without actually renewing the certificate. Let's Encrypt certificates expire after 90 days, so auto-renewal is important.

**Expected Output:** Should show:
```
Congratulations, all simulated renewals succeeded
```

### Step 11.2: Verify Certbot Auto-Renewal Timer
**Action:** Type:
```bash
sudo systemctl status certbot.timer
```

**Expected Output:** Should show `active (waiting)`.

**Explanation:** Ubuntu automatically creates a timer that checks for certificate renewal twice daily.

**Action:** Press `q` to exit.

### Step 11.3: Test Nginx Reload After Renewal
**Action:** Type:
```bash
sudo systemctl reload nginx
```

**Explanation:** When certificates renew, Nginx needs to reload to use the new certificates. This verifies Nginx can reload without errors.

---

## Phase 12: Configure Firewall on the VM (Optional but Recommended)

### Step 12.1: Check if UFW is Installed
**Action:** Type:
```bash
sudo ufw status
```

**Expected Output:** Either shows firewall status or says "command not found".

### Step 12.2: Install UFW if Not Present
**Action:** Type:
```bash
sudo apt install -y ufw
```

**Explanation:** UFW (Uncomplicated Firewall) is a user-friendly firewall for Ubuntu.

### Step 12.3: Allow SSH (CRITICAL - Do This First!)
**Action:** Type:
```bash
sudo ufw allow ssh
```

**WARNING:** If you skip this step, you'll lock yourself out of the VM when you enable the firewall!

**Expected Output:**
```
Rules updated
```

### Step 12.4: Allow HTTP Traffic
**Action:** Type:
```bash
sudo ufw allow 80/tcp
```

### Step 12.5: Allow HTTPS Traffic
**Action:** Type:
```bash
sudo ufw allow 443/tcp
```

### Step 12.6: Enable the Firewall
**Action:** Type:
```bash
sudo ufw enable
```

**Action:** Press `y` and then `Enter` when prompted.

**Expected Output:**
```
Firewall is active and enabled on system startup
```

### Step 12.7: Verify Firewall Rules
**Action:** Type:
```bash
sudo ufw status
```

**Expected Output:**
```
Status: active

To                         Action      From
--                         ------      ----
22/tcp                     ALLOW       Anywhere
80/tcp                     ALLOW       Anywhere
443/tcp                    ALLOW       Anywhere
```

---

## Phase 13: Monitoring and Maintenance Commands

### Step 13.1: View Application Logs
**Action:** To view all container logs:
```bash
cd ~/projects/emr-docker
docker-compose logs
```

**Action:** To view logs for a specific container:
```bash
docker-compose logs backend
```

**Action:** To follow logs in real-time:
```bash
docker-compose logs -f backend
```

**Action:** Press `Ctrl + C` to stop following logs.

### Step 13.2: Check Container Resource Usage
**Action:** Type:
```bash
docker stats
```

**Explanation:** Shows CPU, memory, and network usage for all running containers.

**Action:** Press `Ctrl + C` to exit.

### Step 13.3: Restart Specific Container
**Action:** To restart just the backend:
```bash
docker-compose restart backend
```

**Action:** To restart all containers:
```bash
docker-compose restart
```

### Step 13.4: Stop Application
**Action:** Type:
```bash
cd ~/projects/emr-docker
docker-compose stop
```

**Explanation:** Stops containers but doesn't remove them.

### Step 13.5: Start Application
**Action:** Type:
```bash
docker-compose start
```

### Step 13.6: Stop and Remove Containers
**Action:** Type:
```bash
docker-compose down
```

**Explanation:** Stops and removes containers (but keeps data volumes).

### Step 13.7: Check Disk Space
**Action:** Type:
```bash
df -h
```

**Explanation:** Shows disk usage. Watch for filesystems over 80% full.

### Step 13.8: Clean Up Unused Docker Resources
**Action:** Type:
```bash
docker system prune -a
```

**Action:** Type `y` when prompted.

**Explanation:** Removes unused containers, images, networks, and cache. Run this periodically to free space.

**WARNING:** Only run this when your application is running, as it removes unused images.

---

## Phase 14: Backup and Database Management

### Step 14.1: Create Database Backup
**Action:** Create a backup directory:
```bash
mkdir -p ~/backups
```

**Action:** Create a backup:
```bash
docker exec emr-database pg_dump -U emr_user patient_emr_db > ~/backups/emr-backup-$(date +%Y%m%d-%H%M%S).sql
```

**Explanation:** This creates a SQL dump file with the current date and time in the filename.

### Step 14.2: List Available Backups
**Action:** Type:
```bash
ls -lh ~/backups/
```

### Step 14.3: Restore Database from Backup
**Action:** First, find the backup file you want to restore:
```bash
ls ~/backups/
```

**Action:** Restore (replace `filename.sql` with your actual backup filename):
```bash
cat ~/backups/filename.sql | docker exec -i emr-database psql -U emr_user patient_emr_db
```

**WARNING:** This will overwrite your current database!

### Step 14.4: Create Automated Daily Backup Script
**Action:** Create a backup script:
```bash
nano ~/backup-emr.sh
```

**Action:** Add this content:
```bash
#!/bin/bash
# EMR Database Backup Script

BACKUP_DIR="/home/azureadmin/backups"
DATE=$(date +%Y%m%d-%H%M%S)
BACKUP_FILE="$BACKUP_DIR/emr-backup-$DATE.sql"

# Create backup
docker exec emr-database pg_dump -U emr_user patient_emr_db > "$BACKUP_FILE"

# Compress backup
gzip "$BACKUP_FILE"

# Delete backups older than 30 days
find "$BACKUP_DIR" -name "emr-backup-*.sql.gz" -type f -mtime +30 -delete

echo "Backup completed: $BACKUP_FILE.gz"
```

**Action:** Press `Ctrl + O`, then `Enter`, then `Ctrl + X`.

### Step 14.5: Make Backup Script Executable
**Action:** Type:
```bash
chmod +x ~/backup-emr.sh
```

### Step 14.6: Test the Backup Script
**Action:** Type:
```bash
~/backup-emr.sh
```

**Expected Output:**
```
Backup completed: /home/azureadmin/backups/emr-backup-20260728-120000.sql.gz
```

### Step 14.7: Schedule Daily Backups with Cron
**Action:** Open crontab:
```bash
crontab -e
```

**Action:** If asked to choose an editor, select `1` (nano) and press Enter.

**Action:** Add this line at the end of the file:
```
0 2 * * * /home/azureadmin/backup-emr.sh >> /home/azureadmin/backup.log 2>&1
```

**Explanation:** This runs the backup script daily at 2:00 AM and logs output to `backup.log`.

**Action:** Press `Ctrl + O`, then `Enter`, then `Ctrl + X`.

### Step 14.8: Verify Cron Job
**Action:** Type:
```bash
crontab -l
```

**Expected Output:** Should show your cron job.

---

## Troubleshooting Guide

### Problem 1: Cannot Connect via SSH
**Symptoms:** "Connection refused" or "Connection timed out"

**Solutions:**
1. Check VM is running in Azure Portal
2. Verify SSH (port 22) is allowed in NSG rules
3. Confirm you're using the correct IP address
4. Try: `ssh -v azureadmin@132.196.98.185` for verbose output

### Problem 2: Website Not Loading
**Symptoms:** Browser shows "This site can't be reached"

**Step 1:** Check if containers are running:
```bash
docker ps
```
All 4 containers should show "Up".

**Step 2:** Check Nginx status:
```bash
sudo systemctl status nginx
```
Should show "active (running)".

**Step 3:** Check firewall rules:
```bash
sudo ufw status
```
Ports 80 and 443 should be allowed.

**Step 4:** Check Azure NSG rules in portal - ensure ports 80 and 443 are open.

**Step 5:** Test locally on the VM:
```bash
curl -I http://localhost:9000
```
Should return HTTP 200 OK.

### Problem 3: SSL Certificate Error
**Symptoms:** "Your connection is not private" or "Certificate invalid"

**Solution 1:** Check certificate files exist:
```bash
sudo ls -la /etc/letsencrypt/live/emr.benbolpharmacy.com/
```
Should show `fullchain.pem` and `privkey.pem`.

**Solution 2:** Verify DNS is correct:
```bash
nslookup emr.benbolpharmacy.com
```
Should return `132.196.98.185`.

**Solution 3:** Regenerate certificate:
```bash
sudo certbot delete --cert-name emr.benbolpharmacy.com
sudo certbot certonly --standalone -d emr.benbolpharmacy.com --preferred-challenges http --agree-tos --email your-email@example.com
sudo systemctl restart nginx
```

### Problem 4: Database Connection Errors
**Symptoms:** Login fails or "Database connection error" in logs

**Step 1:** Check database container is running:
```bash
docker-compose ps database
```

**Step 2:** Check database logs:
```bash
docker-compose logs database
```

**Step 3:** Verify database password matches in:
- Root `.env` file
- `patient-emr-backend/.env` file

**Step 4:** Restart backend:
```bash
docker-compose restart backend
```

### Problem 5: Application Not Starting After Reboot
**Symptoms:** Containers not running after VM restart

**Step 1:** Check systemd service status:
```bash
sudo systemctl status emr-docker.service
```

**Step 2:** Check service logs:
```bash
sudo journalctl -u emr-docker.service -n 50
```

**Step 3:** Manually start service:
```bash
sudo systemctl start emr-docker.service
```

**Step 4:** Check if Docker service is running:
```bash
sudo systemctl status docker
```

**Step 5:** If Docker isn't running, start it:
```bash
sudo systemctl start docker
sudo systemctl start emr-docker.service
```

### Problem 6: Out of Disk Space
**Symptoms:** Containers failing to start, "no space left on device" errors

**Step 1:** Check disk usage:
```bash
df -h
```

**Step 2:** Clean Docker resources:
```bash
docker system prune -a
```

**Step 3:** Remove old backups:
```bash
rm ~/backups/emr-backup-202601*.sql.gz
```

**Step 4:** Check container logs size:
```bash
docker ps -q | xargs docker inspect --format='{{.LogPath}}' | xargs ls -lh
```

### Problem 7: High Memory Usage
**Symptoms:** VM slow or unresponsive

**Step 1:** Check memory usage:
```bash
free -h
```

**Step 2:** Check which containers are using most memory:
```bash
docker stats --no-stream
```

**Step 3:** Restart heavy containers:
```bash
docker-compose restart backend
```

**Step 4:** Consider upgrading VM size in Azure Portal if memory is consistently maxed out.

---

## Appendix A: Uploading Project Files to Azure VM

If you need to upload your project files from your local computer to the Azure VM, follow these steps:

### Option 1: Using SCP (Secure Copy) - Recommended

#### From Windows (PowerShell):
**Action:** Open PowerShell on your local computer.

**Action:** Navigate to your project directory:
```powershell
cd G:\projects\patient-emr
```

**Action:** Upload the entire project:
```powershell
scp -r * azureadmin@132.196.98.185:/home/azureadmin/projects/emr-docker/
```

**Explanation:** 
- `scp`: Secure copy command
- `-r`: Recursive (copies folders and files)
- `*`: All files in current directory
- Destination path on the VM

#### From Linux/Mac:
**Action:** Open Terminal.

**Action:** Navigate to your project directory:
```bash
cd /path/to/patient-emr
```

**Action:** Upload the entire project:
```bash
scp -r * azureadmin@132.196.98.185:/home/azureadmin/projects/emr-docker/
```

### Option 2: Using Git (If Project is in Repository)

**Action:** SSH into your VM:
```bash
ssh azureadmin@132.196.98.185
```

**Action:** Navigate to projects directory:
```bash
cd ~/projects
```

**Action:** Clone your repository (replace with your actual repository URL):
```bash
git clone https://github.com/yourusername/patient-emr.git emr-docker
```

**Action:** Navigate into the directory:
```bash
cd emr-docker
```

### Option 3: Using FileZilla (GUI Tool)

**Step 1:** Download and install FileZilla from: https://filezilla-project.org/

**Step 2:** Open FileZilla.

**Step 3:** Fill in connection details:
- **Host:** `sftp://132.196.98.185`
- **Username:** `azureadmin`
- **Password:** Your VM password
- **Port:** `22`

**Step 4:** Click "Quickconnect".

**Step 5:** On the left side (local), navigate to `G:\projects\patient-emr`.

**Step 6:** On the right side (remote), navigate to `/home/azureadmin/projects/`.

**Step 7:** Create folder `emr-docker` on the remote side (right-click → Create directory).

**Step 8:** Double-click to enter the `emr-docker` folder on the remote side.

**Step 9:** Select all files on the left side and drag them to the right side to upload.

---

## Appendix B: Security Best Practices

### 1. Change Default Passwords Immediately
**Action:** After first login to the application, change all default user passwords:
- Admin: `admin@emr.health`
- Doctor: `dr.smith@emr.health`
- Nurse: `nurse.johnson@emr.health`
- Patient: `patient.doe@example.com`

### 2. Secure SSH Access
**Action:** Disable password authentication and use SSH keys instead:

**Step 1:** On your local computer, generate SSH key if you don't have one:
```bash
ssh-keygen -t rsa -b 4096
```

**Step 2:** Copy key to server:
```bash
ssh-copy-id azureadmin@132.196.98.185
```

**Step 3:** On the VM, edit SSH config:
```bash
sudo nano /etc/ssh/sshd_config
```

**Step 4:** Find and change these lines:
```
PasswordAuthentication no
PermitRootLogin no
```

**Step 5:** Restart SSH:
```bash
sudo systemctl restart ssh
```

### 3. Set Up Fail2Ban (Prevents Brute Force Attacks)
**Action:** Install Fail2Ban:
```bash
sudo apt install -y fail2ban
```

**Action:** Create local configuration:
```bash
sudo nano /etc/fail2ban/jail.local
```

**Action:** Add this content:
```ini
[DEFAULT]
bantime = 3600
findtime = 600
maxretry = 5

[sshd]
enabled = true
port = ssh
logpath = %(sshd_log)s
backend = %(sshd_backend)s
```

**Action:** Start Fail2Ban:
```bash
sudo systemctl enable fail2ban
sudo systemctl start fail2ban
```

### 4. Regular Security Updates
**Action:** Enable automatic security updates:
```bash
sudo apt install -y unattended-upgrades
sudo dpkg-reconfigure -plow unattended-upgrades
```

**Action:** When prompted, select "Yes" to enable automatic updates.

### 5. Secure Environment Variables
**Action:** Ensure `.env` files are not exposed:
```bash
chmod 600 ~/projects/emr-docker/.env
chmod 600 ~/projects/emr-docker/patient-emr-backend/.env
```

### 6. Set Up Monitoring and Alerts
**Action:** Create a simple uptime monitoring script:
```bash
nano ~/monitor-emr.sh
```

**Action:** Add this content:
```bash
#!/bin/bash
STATUS=$(curl -s -o /dev/null -w "%{http_code}" https://emr.benbolpharmacy.com)
if [ "$STATUS" -ne 200 ]; then
    echo "EMR Application is DOWN! Status: $STATUS" | mail -s "EMR Alert" your-email@example.com
fi
```

**Action:** Make executable:
```bash
chmod +x ~/monitor-emr.sh
```

**Action:** Add to crontab to run every 5 minutes:
```bash
crontab -e
```

**Action:** Add this line:
```
*/5 * * * * /home/azureadmin/monitor-emr.sh
```

### 7. Database Security
**Action:** Ensure database is not exposed to the internet:
```bash
docker-compose ps
```

**Verify:** Database port 5432 should only be mapped to localhost, not `0.0.0.0:5432`.

### 8. Review Logs Regularly
**Action:** Set up a weekly reminder to check logs:
```bash
docker-compose logs backend | grep -i error
docker-compose logs database | grep -i error
sudo tail -n 100 /var/log/nginx/error.log
```

---

## Appendix C: Updating the Application

### Deploying Code Updates

**Step 1:** SSH into your VM:
```bash
ssh azureadmin@132.196.98.185
```

**Step 2:** Navigate to project directory:
```bash
cd ~/projects/emr-docker
```

**Step 3:** Pull latest code (if using Git):
```bash
git pull origin main
```

**Or upload new files using SCP from your local machine:**
```bash
scp -r * azureadmin@132.196.98.185:/home/azureadmin/projects/emr-docker/
```

**Step 4:** Rebuild and restart containers:
```bash
docker-compose down
docker-compose up -d --build
```

**Explanation:** 
- `down`: Stops and removes containers
- `up -d`: Starts containers in background
- `--build`: Forces rebuild of images with new code

**Step 5:** Check if everything is running:
```bash
docker-compose ps
```

**Step 6:** Check logs for errors:
```bash
docker-compose logs backend --tail=50
```

### Rolling Back to Previous Version

**Step 1:** If using Git, find the previous commit:
```bash
git log --oneline -n 10
```

**Step 2:** Checkout the previous version (replace `commit-hash` with actual hash):
```bash
git checkout commit-hash
```

**Step 3:** Rebuild:
```bash
docker-compose down
docker-compose up -d --build
```

### Database Migrations

If your update includes database schema changes:

**Step 1:** Create a backup first (IMPORTANT!):
```bash
~/backup-emr.sh
```

**Step 2:** Run migrations:
```bash
docker exec emr-backend npx prisma migrate deploy
```

**Step 3:** If migration fails, restore from backup:
```bash
# Find your latest backup
ls -lt ~/backups/ | head -5

# Restore it (replace filename)
gunzip -c ~/backups/emr-backup-20260728-020000.sql.gz | docker exec -i emr-database psql -U emr_user patient_emr_db
```

---

## Appendix D: Performance Optimization

### 1. Optimize Docker Compose for Production

**Action:** Update docker-compose.yml to add resource limits:
```bash
nano ~/projects/emr-docker/docker-compose.yml
```

**Action:** Add resource limits to each service:
```yaml
services:
  backend:
    # ... existing configuration ...
    deploy:
      resources:
        limits:
          cpus: '1'
          memory: 1G
        reservations:
          cpus: '0.5'
          memory: 512M
```

### 2. Enable Nginx Caching

**Action:** Edit Nginx configuration:
```bash
sudo nano /etc/nginx/sites-available/emr.benbolpharmacy.com
```

**Action:** Add caching directives inside the `server` block for port 443:
```nginx
    # Add these inside the server block (after ssl_ciphers line)
    
    # Cache static files
    location ~* \.(jpg|jpeg|png|gif|ico|css|js)$ {
        proxy_pass http://localhost:9000;
        proxy_cache_valid 200 1d;
        expires 1d;
        add_header Cache-Control "public, immutable";
    }
```

**Action:** Test and reload Nginx:
```bash
sudo nginx -t
sudo systemctl reload nginx
```

### 3. Set Up Log Rotation

**Action:** Create log rotation config:
```bash
sudo nano /etc/logrotate.d/docker-emr
```

**Action:** Add this content:
```
/var/lib/docker/containers/*/*.log {
    rotate 7
    daily
    compress
    delaycompress
    missingok
    notifempty
    maxsize 50M
}
```

### 4. Monitor Container Health

**Action:** Create a health check script:
```bash
nano ~/health-check-emr.sh
```

**Action:** Add this content:
```bash
#!/bin/bash
cd ~/projects/emr-docker

# Check if all containers are running
EXPECTED=4
RUNNING=$(docker-compose ps --services --filter "status=running" | wc -l)

if [ "$RUNNING" -ne "$EXPECTED" ]; then
    echo "WARNING: Only $RUNNING out of $EXPECTED containers are running"
    docker-compose ps
    exit 1
fi

# Check application health endpoint
STATUS=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:9000/health)
if [ "$STATUS" -ne 200 ]; then
    echo "WARNING: Health check failed with status $STATUS"
    exit 1
fi

echo "All health checks passed"
exit 0
```

**Action:** Make executable:
```bash
chmod +x ~/health-check-emr.sh
```

**Action:** Add to crontab to run every 10 minutes:
```bash
crontab -e
```

**Action:** Add:
```
*/10 * * * * /home/azureadmin/health-check-emr.sh >> /home/azureadmin/health-check.log 2>&1
```

---

## Appendix E: Common Commands Quick Reference

### Docker Commands
```bash
# View running containers
docker ps

# View all containers (including stopped)
docker ps -a

# View container logs
docker-compose logs [service-name]

# Follow logs in real-time
docker-compose logs -f [service-name]

# Restart a service
docker-compose restart [service-name]

# Rebuild and restart all services
docker-compose up -d --build

# Stop all services
docker-compose stop

# Stop and remove all services
docker-compose down

# View container resource usage
docker stats

# Execute command in running container
docker exec -it [container-name] [command]

# Clean up unused Docker resources
docker system prune -a
```

### Service Management
```bash
# Check service status
sudo systemctl status [service-name]

# Start a service
sudo systemctl start [service-name]

# Stop a service
sudo systemctl stop [service-name]

# Restart a service
sudo systemctl restart [service-name]

# Enable service on boot
sudo systemctl enable [service-name]

# Disable service on boot
sudo systemctl disable [service-name]

# View service logs
sudo journalctl -u [service-name] -n 50
```

### System Commands
```bash
# Check disk space
df -h

# Check memory usage
free -h

# Check CPU usage
top

# Check network connections
netstat -tulpn

# Test port connectivity
nc -zv localhost 9000

# View system logs
sudo tail -f /var/log/syslog

# Reboot server
sudo reboot

# Shutdown server
sudo shutdown -h now
```

### File Operations
```bash
# Create directory
mkdir -p /path/to/directory

# Change permissions
chmod 755 filename

# Change ownership
chown user:group filename

# View file contents
cat filename

# Edit file with nano
nano filename

# Search in files
grep -r "search term" /path

# Find files
find /path -name "filename"

# Compress files
tar -czf archive.tar.gz /path/to/directory

# Extract files
tar -xzf archive.tar.gz
```

### Network Commands
```bash
# Test DNS resolution
nslookup domain.com

# Test connectivity
ping domain.com

# Test SSL certificate
openssl s_client -connect domain.com:443

# View open ports
sudo ss -tulpn

# Test HTTP endpoint
curl -I https://domain.com
```

---

## Appendix F: Understanding the Architecture

### Application Components

```
┌─────────────────────────────────────────────────────┐
│                    Internet                          │
└────────────────────┬────────────────────────────────┘
                     │
                     ▼
┌────────────────────────────────────────────────────┐
│           emr.benbolpharmacy.com:443                │
│                   (SSL/HTTPS)                       │
└────────────────────┬───────────────────────────────┘
                     │
                     ▼
┌────────────────────────────────────────────────────┐
│                  NGINX                              │
│           (Reverse Proxy + SSL)                     │
│              Port 80 → 443 redirect                 │
│              Port 443 → localhost:9000              │
└────────────────────┬───────────────────────────────┘
                     │
                     ▼
┌────────────────────────────────────────────────────┐
│              Docker Compose Network                 │
│                                                     │
│  ┌─────────────┐  ┌──────────────┐  ┌───────────┐│
│  │   Proxy     │  │   Frontend   │  │  Backend  ││
│  │  (Nginx)    │◄─┤   (React)    │◄─┤ (Node.js) ││
│  │ Port 9000   │  │  Port 3000   │  │ Port 3001 ││
│  └─────────────┘  └──────────────┘  └─────┬─────┘│
│                                             │      │
│                                             ▼      │
│                                      ┌──────────┐ │
│                                      │ Database │ │
│                                      │(Postgres)│ │
│                                      │Port 5432 │ │
│                                      └──────────┘ │
└────────────────────────────────────────────────────┘
```

### Request Flow

1. **User visits** `https://emr.benbolpharmacy.com` in browser
2. **DNS resolves** to Azure VM IP `132.196.98.185`
3. **Azure NSG** allows traffic on port 443
4. **VM UFW** allows traffic on port 443
5. **Nginx** receives request on port 443
   - Verifies SSL certificate
   - Decrypts HTTPS traffic
6. **Nginx proxies** request to `localhost:9000`
7. **Docker Proxy** container receives request
   - Routes API calls to backend on port 3001
   - Routes page requests to frontend on port 3000
8. **Frontend** serves React application
9. **Backend** handles API requests
   - Authenticates users via JWT
   - Queries database on port 5432
10. **Database** returns data
11. **Response flows back** through the chain to user's browser

### Port Mapping Explained

**External Ports (accessible from internet):**
- `80`: HTTP (redirects to HTTPS)
- `443`: HTTPS (handled by Nginx)

**Internal Ports (only accessible within VM):**
- `9000`: Docker Proxy container
- `3000`: Frontend React app container
- `3001`: Backend API container
- `5432`: PostgreSQL database container

**Why this setup?**
- **Security**: Database is not exposed to internet
- **SSL Termination**: Nginx handles SSL, containers don't need to
- **Flexibility**: Can add more services on same VM
- **Performance**: Nginx caches and load balances

### File Structure on VM

```
/home/azureadmin/
├── projects/
│   └── emr-docker/
│       ├── .env                          # Environment variables
│       ├── docker-compose.yml            # Container orchestration
│       ├── docker-compose.override.yml   # Development overrides
│       ├── docker-compose.prod.yml       # Production config
│       ├── nginx.conf                    # Internal Nginx config
│       ├── patient-emr-backend/
│       │   ├── .env                      # Backend environment
│       │   ├── Dockerfile                # Backend image definition
│       │   ├── package.json              # Node.js dependencies
│       │   ├── prisma/
│       │   │   ├── schema.prisma         # Database schema
│       │   │   └── seed.ts               # Seed data
│       │   └── src/                      # Backend source code
│       └── patient-emr-frontend/
│           ├── Dockerfile.simple         # Frontend image definition
│           ├── package.json              # React dependencies
│           └── src/                      # Frontend source code
├── backups/                              # Database backups
│   └── emr-backup-*.sql.gz
├── backup-emr.sh                         # Backup script
├── health-check-emr.sh                   # Health monitoring
└── monitor-emr.sh                        # Uptime monitoring

/etc/
├── nginx/
│   └── sites-available/
│       └── emr.benbolpharmacy.com        # Nginx configuration
├── systemd/system/
│   └── emr-docker.service                # Auto-start service
└── letsencrypt/
    └── live/emr.benbolpharmacy.com/      # SSL certificates
        ├── fullchain.pem
        └── privkey.pem
```

---

## Appendix G: Scaling and Multiple Applications

### Running Multiple Applications on Same VM

Since you mentioned other applications will be hosted on the same VM, here's how to set them up:

### Application 1: EMR (Already Configured)
- Domain: `emr.benbolpharmacy.com`
- Internal Port: `9000`
- Directory: `/home/azureadmin/projects/emr-docker`

### Application 2: Example Setup

**Step 1:** Create directory for new application:
```bash
mkdir -p ~/projects/app2-docker
cd ~/projects/app2-docker
```

**Step 2:** Update docker-compose.yml to use different ports:
```yaml
services:
  proxy:
    ports:
      - "9001:80"  # Different port from EMR (9000)
```

**Step 3:** Create Nginx configuration:
```bash
sudo nano /etc/nginx/sites-available/app2.benbolpharmacy.com
```

**Step 4:** Add configuration:
```nginx
server {
    listen 80;
    server_name app2.benbolpharmacy.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name app2.benbolpharmacy.com;

    ssl_certificate /etc/letsencrypt/live/app2.benbolpharmacy.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/app2.benbolpharmacy.com/privkey.pem;

    location / {
        proxy_pass http://localhost:9001;  # Different port
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

**Step 5:** Enable configuration:
```bash
sudo ln -s /etc/nginx/sites-available/app2.benbolpharmacy.com /etc/nginx/sites-enabled/
```

**Step 6:** Get SSL certificate:
```bash
sudo certbot certonly --standalone -d app2.benbolpharmacy.com --preferred-challenges http --agree-tos --email your-email@example.com
```

**Step 7:** Reload Nginx:
```bash
sudo nginx -t
sudo systemctl reload nginx
```

**Step 8:** Create systemd service:
```bash
sudo nano /etc/systemd/system/app2-docker.service
```

```ini
[Unit]
Description=App2 Docker Compose Application
Requires=docker.service
After=docker.service

[Service]
Type=oneshot
RemainAfterExit=yes
WorkingDirectory=/home/azureadmin/projects/app2-docker
ExecStart=/usr/local/bin/docker-compose up -d
ExecStop=/usr/local/bin/docker-compose down
TimeoutStartSec=300

[Install]
WantedBy=multi-user.target
```

**Step 9:** Enable and start:
```bash
sudo systemctl daemon-reload
sudo systemctl enable app2-docker.service
sudo systemctl start app2-docker.service
```

### Port Allocation Strategy

Keep track of your ports to avoid conflicts:

| Application | Domain | Internal Port | Directory |
|------------|--------|---------------|-----------|
| EMR | emr.benbolpharmacy.com | 9000 | ~/projects/emr-docker |
| App2 | app2.benbolpharmacy.com | 9001 | ~/projects/app2-docker |
| App3 | app3.benbolpharmacy.com | 9002 | ~/projects/app3-docker |

**Note:** Each application's docker-compose.yml must use unique ports to avoid conflicts.

---

## Appendix H: Next Steps - CI/CD Preparation

When you're ready to implement CI/CD (Continuous Integration/Continuous Deployment), here's what you'll need:

### Prerequisites for CI/CD

1. **Git Repository**
   - Host your code on GitHub, GitLab, or Azure DevOps
   - Use branching strategy (e.g., `main` for production, `develop` for testing)

2. **Secrets Management**
   - Store sensitive values (passwords, keys) in CI/CD platform's secret management
   - Never commit `.env` files to repository

3. **Automated Testing**
   - Unit tests
   - Integration tests
   - End-to-end tests

4. **Container Registry**
   - Azure Container Registry (ACR)
   - Docker Hub
   - GitHub Container Registry

### CI/CD Workflow Overview

```
Developer pushes code
         ↓
    Git triggers CI/CD pipeline
         ↓
    Run tests
         ↓
    Build Docker images
         ↓
    Push images to registry
         ↓
    Deploy to Azure VM
         ↓
    Run smoke tests
         ↓
    Send notifications
```

### What You've Accomplished So Far

✅ Manual deployment process documented
✅ Docker Compose configuration
✅ SSL certificates configured
✅ Auto-restart on reboot
✅ Backup automation
✅ Basic monitoring
✅ Security hardening

### What CI/CD Will Add

- Automated deployments on code push
- Automated testing before deployment
- Rollback capabilities
- Deployment approvals
- Deployment history tracking
- Zero-downtime deployments (blue-green)

### Preparation Steps for CI/CD

1. **Version Control**
   ```bash
   cd ~/projects/emr-docker
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/yourusername/patient-emr.git
   git push -u origin main
   ```

2. **Environment Variables Template**
   Create `.env.example` (without actual secrets):
   ```bash
   DB_PASSWORD=change_this_password
   JWT_SECRET=change_this_secret
   FRONTEND_URL=https://your-domain.com
   ```

3. **Add .gitignore**
   ```bash
   nano .gitignore
   ```
   
   Add:
   ```
   .env
   .env.local
   node_modules/
   dist/
   *.log
   ```

4. **Document Build Process**
   - All steps in this guide serve as your deployment documentation
   - CI/CD will automate these steps

---

## Summary and Final Checklist

### What You've Deployed

✅ **Infrastructure:**
- Azure VM with public IP (132.196.98.185)
- Ubuntu operating system with Docker and Docker Compose
- Network Security Groups configured for HTTP/HTTPS
- VM-level firewall (UFW) configured

✅ **Application:**
- Patient EMR system running in Docker containers
- PostgreSQL database with encrypted data
- React frontend and Node.js backend
- Internal Nginx proxy for container communication

✅ **Security:**
- SSL/TLS certificate from Let's Encrypt
- HTTPS-only access (HTTP redirects to HTTPS)
- Auto-renewal for SSL certificates
- Secure environment variable management
- Firewall protection on multiple layers

✅ **Reliability:**
- Auto-start on VM reboot via systemd
- Automated daily database backups
- Health monitoring scripts
- Log rotation configured

✅ **Domain:**
- Custom domain (emr.benbolpharmacy.com) pointing to VM
- Valid SSL certificate for secure access

### Test Your Deployment

**Critical Tests:**

1. ✅ **Access Website:**
   - Visit: `https://emr.benbolpharmacy.com`
   - Should see login page with valid SSL certificate

2. ✅ **Login:**
   - Use: `admin@emr.health` / `Admin@EMR2024!`
   - Should access admin dashboard

3. ✅ **Reboot Test:**
   - Run: `sudo reboot`
   - Wait 3 minutes
   - Check: Application should be running automatically

4. ✅ **Backup Test:**
   - Run: `~/backup-emr.sh`
   - Check: Backup file created in `~/backups/`

### Daily Operations

**Daily Checks:**
- [ ] Application is accessible
- [ ] No error messages on login page
- [ ] Disk space above 20% free

**Weekly Tasks:**
- [ ] Review error logs: `docker-compose logs | grep -i error`
- [ ] Check backup files exist: `ls ~/backups/`
- [ ] Verify SSL certificate expiry: `sudo certbot certificates`

**Monthly Tasks:**
- [ ] Apply security updates: `sudo apt update && sudo apt upgrade`
- [ ] Review and clean old backups
- [ ] Check resource usage: `docker stats`
- [ ] Review firewall logs: `sudo ufw status verbose`

### Getting Help

**If something goes wrong:**
1. Check the **Troubleshooting Guide** (earlier in this document)
2. View container logs: `docker-compose logs`
3. Check service status: `sudo systemctl status emr-docker.service`
4. Verify all containers running: `docker ps`

**Useful Commands:**
- Restart application: `docker-compose restart`
- View logs: `docker-compose logs -f backend`
- Check disk space: `df -h`
- Check memory: `free -h`

### Important Files and Locations

**Configuration Files:**
- Application: `~/projects/emr-docker/`
- Environment: `~/projects/emr-docker/.env`
- Nginx: `/etc/nginx/sites-available/emr.benbolpharmacy.com`
- Systemd: `/etc/systemd/system/emr-docker.service`
- SSL Certs: `/etc/letsencrypt/live/emr.benbolpharmacy.com/`

**Log Files:**
- Container logs: `docker-compose logs`
- Nginx logs: `/var/log/nginx/`
- System logs: `/var/log/syslog`
- Backup log: `~/backup.log`

**Backup Location:**
- Database backups: `~/backups/`

### Contact Information

**Default Application Credentials:**
- Admin: `admin@emr.health` / `Admin@EMR2024!`
- Doctor: `dr.smith@emr.health` / `Doctor@EMR2024!`
- Nurse: `nurse.johnson@emr.health` / `Nurse@EMR2024!`
- Patient: `patient.doe@example.com` / `Patient@EMR2024!`

**⚠️ IMPORTANT: Change all default passwords after first login!**

### Success!

🎉 **Congratulations!** You have successfully deployed the Patient EMR application on Azure VM with:
- Custom domain
- Valid SSL certificate
- Auto-restart capability
- Automated backups
- Security hardening
- Monitoring scripts

Your application is now ready for production use. Remember to change default passwords and follow the security best practices outlined in Appendix B.

---

## Document Information

**Version:** 1.0
**Last Updated:** 2026-07-28
**Target VM:** 132.196.98.185
**Domain:** emr.benbolpharmacy.com
**Created for:** Azure VM Manual Deployment

**Next Steps:** CI/CD Implementation (See Appendix H)

---

**End of Deployment Guide**
## Phase 11: SSL Certificate Auto-Renewal

### Step 11.1: Verify Certbot Auto-Renewal Timer
**Action:** Type:
```bash
sudo systemctl status certbot.timer
```

**Expected Output:** Should show `active (waiting)`.

**Explanation:** Let's Encrypt certificates expire after 90 days. Certbot automatically renews them.

**Action:** Press `q` to exit.

### Step 11.2: Test Certificate Renewal (Dry Run)
**Action:** Type:
```bash
sudo certbot renew --dry-run
```

**Expected Output:** Should show "The dry run was successful" without errors.

**Explanation:** This tests the renewal process without actually renewing the certificate.

---

## Phase 12: Monitor Your Application

### Step 12.1: View Container Logs
**Action:** To see all logs:
```bash
cd ~/projects/emr-docker
docker-compose logs
```

**Action:** To see logs from a specific container:
```bash
docker-compose logs backend
```
or
```bash
docker-compose logs database
```

**Action:** Press `Ctrl + C` to stop viewing logs.

### Step 12.2: Follow Logs in Real-Time
**Action:** To see logs as they happen:
```bash
docker-compose logs -f
```

**Explanation:** The `-f` flag follows the logs in real-time (like `tail -f`).

**Action:** Press `Ctrl + C` to stop.

### Step 12.3: Check Container Resource Usage
**Action:** Type:
```bash
docker stats
```

**Explanation:** Shows CPU, memory, and network usage for all containers.

**Action:** Press `Ctrl + C` to exit.

### Step 12.4: Check Disk Space
**Action:** Type:
```bash
df -h
```

**Expected Output:** Shows disk usage. Ensure you have at least 20% free space.

---

## Common Operations & Maintenance

### Stopping the Application
**Action:** Type:
```bash
cd ~/projects/emr-docker
docker-compose down
```

**Explanation:** Stops and removes all containers but keeps your data (database volume is preserved).

### Starting the Application
**Action:** Type:
```bash
cd ~/projects/emr-docker
docker-compose up -d
```

### Restarting the Application
**Action:** Type:
```bash
cd ~/projects/emr-docker
docker-compose restart
```

### Updating the Application (After Code Changes)
**Action:** Type:
```bash
cd ~/projects/emr-docker
docker-compose down
docker-compose up -d --build
```

**Explanation:** `--build` rebuilds the Docker images with your new code.

### Backing Up the Database
**Action:** Type:
```bash
docker exec emr-database pg_dump -U emr_user patient_emr_db > backup_$(date +%Y%m%d_%H%M%S).sql
```

**Explanation:** Creates a database backup file with a timestamp in the filename.

### Viewing Container Names
**Action:** Type:
```bash
docker ps
```

**Explanation:** Shows all running containers with their names, status, and ports.

### Accessing a Container's Shell
**Action:** Type (for backend container):
```bash
docker exec -it emr-backend sh
```

**Explanation:** Opens a shell inside the backend container for debugging.

**Action:** Type `exit` to leave the container shell.

---

## Troubleshooting Guide

### Problem: Cannot SSH to VM
**Symptoms:** Connection timeout or refused when trying to SSH.

**Solutions:**
1. Check if VM is running in Azure Portal
2. Verify you're using the correct IP: `135.119.53.62`
3. Check NSG rules allow port 22 (SSH)
4. Try restarting the VM from Azure Portal

### Problem: Website Not Loading
**Symptoms:** Browser shows "Connection refused" or "Site can't be reached"

**Solutions:**
1. Check if containers are running:
   ```bash
   docker ps
   ```
   
2. Check Nginx is running:
   ```bash
   sudo systemctl status nginx
   ```
   
3. Check Azure NSG allows ports 80 and 443
   
4. Verify DNS is pointing to correct IP:
   ```bash
   ping emr.benbolpharmacy.com
   ```

### Problem: SSL Certificate Errors
**Symptoms:** Browser shows "Not Secure" or certificate warnings

**Solutions:**
1. Check certificate was created successfully:
   ```bash
   sudo ls -la /etc/letsencrypt/live/emr.benbolpharmacy.com/
   ```
   
2. Try obtaining certificate again:
   ```bash
   sudo certbot certonly --standalone -d emr.benbolpharmacy.com --preferred-challenges http --agree-tos --email your-email@example.com --force-renewal
   ```
   
3. Restart Nginx:
   ```bash
   sudo systemctl restart nginx
   ```

### Problem: Login Not Working
**Symptoms:** Can see login page but authentication fails

**Solutions:**
1. Check backend logs:
   ```bash
   docker-compose logs backend
   ```
   
2. Check database is running:
   ```bash
   docker-compose ps database
   ```
   
3. Verify database was seeded:
   ```bash
   docker exec emr-database psql -U emr_user -d patient_emr_db -c "SELECT COUNT(*) FROM users;"
   ```
   Expected: Should show at least 4 users

4. Re-seed database if needed:
   ```bash
   docker exec emr-backend npx ts-node prisma/seed.ts
   ```

### Problem: Containers Keep Restarting
**Symptoms:** Containers show "Restarting" status

**Solutions:**
1. Check logs for errors:
   ```bash
   docker-compose logs --tail=100
   ```
   
2. Check environment variables are set correctly:
   ```bash
   cat ~/projects/emr-docker/.env
   ```
   
3. Rebuild containers:
   ```bash
   docker-compose down
   docker-compose up -d --build
   ```

### Problem: Application Not Starting After VM Reboot
**Symptoms:** Containers not running after VM restart

**Solutions:**
1. Check systemd service status:
   ```bash
   sudo systemctl status emr-docker.service
   ```
   
2. Start service manually:
   ```bash
   sudo systemctl start emr-docker.service
   ```
   
3. Check if service is enabled:
   ```bash
   sudo systemctl is-enabled emr-docker.service
   ```
   Should show "enabled"

4. View service logs:
   ```bash
   sudo journalctl -u emr-docker.service -n 50
   ```

---

## Security Best Practices

### Change Default Passwords
**Action:** After first login, immediately change the default user passwords through the application interface.

### Update Environment Variables
**Action:** Change the default JWT_SECRET and DB_PASSWORD in your `.env` files to strong, unique values.

### Keep System Updated
**Action:** Regularly update your system:
```bash
sudo apt update && sudo apt upgrade -y
```

### Monitor Failed Login Attempts
**Action:** Check auth logs periodically:
```bash
docker-compose logs backend | grep "Login failed"
```

### Enable Automatic Security Updates
**Action:** Type:
```bash
sudo apt install -y unattended-upgrades
sudo dpkg-reconfigure -plow unattended-upgrades
```

**Action:** Select "Yes" when prompted.

### Backup Database Regularly
**Action:** Create a cron job for daily backups:
```bash
crontab -e
```

**Action:** Add this line (backups at 2 AM daily):
```
0 2 * * * docker exec emr-database pg_dump -U emr_user patient_emr_db > /home/azureadmin/backups/emr_backup_$(date +\%Y\%m\%d).sql
```

**Action:** Create backups directory:
```bash
mkdir -p ~/backups
```

### Configure Firewall on VM (Optional but Recommended)
**Action:** Install UFW (Uncomplicated Firewall):
```bash
sudo apt install -y ufw
```

**Action:** Allow necessary ports:
```bash
sudo ufw allow 22/tcp   # SSH
sudo ufw allow 80/tcp   # HTTP
sudo ufw allow 443/tcp  # HTTPS
```

**Action:** Enable firewall:
```bash
sudo ufw enable
```

**Action:** Check status:
```bash
sudo ufw status
```

---

## Appendix A: Uploading Project Files to VM

### Method 1: Using SCP (Secure Copy) from Your Local Machine

#### Step A1.1: Open Terminal on Your Local Computer
**Action:** Open a new terminal/PowerShell window on your LOCAL computer (not the VM).

#### Step A1.2: Navigate to Your Project Directory
**Action:** Type:
```bash
cd g:\projects\patient-emr
```

#### Step A1.3: Copy Files to VM
**Action:** Type (this is one long command):
```bash
scp -r docker-compose.yml docker-compose.override.yml docker-compose.prod.yml .env nginx.conf patient-emr-backend patient-emr-frontend azureadmin@135.119.53.62:~/projects/emr-docker/
```

**Explanation:** 
- `scp`: Secure copy command
- `-r`: Copy directories recursively
- Lists all files and folders to copy
- `azureadmin@135.119.53.62:~/projects/emr-docker/`: Destination

**Action:** Enter your password when prompted.

**Expected:** Files will transfer. This may take 2-5 minutes depending on your internet speed.

---

### Method 2: Using Git (If Your Project is in a Repository)

#### Step B1.1: Connect to Your VM
**Action:** SSH into your VM:
```bash
ssh azureadmin@135.119.53.62
```

#### Step B1.2: Install Git
**Action:** Type:
```bash
sudo apt install -y git
```

#### Step B1.3: Navigate to Projects Directory
**Action:** Type:
```bash
cd ~/projects
```

#### Step B1.4: Clone Your Repository
**Action:** Type (replace with your repository URL):
```bash
git clone https://github.com/yourusername/patient-emr.git emr-docker
```

**Action:** If it's a private repository, enter your GitHub username and personal access token when prompted.

#### Step B1.5: Verify Files
**Action:** Type:
```bash
cd emr-docker
ls -la
```

**Expected:** You should see all your project files.

---

### Method 3: Using SFTP Client (FileZilla, WinSCP)

#### Step C1.1: Download FileZilla or WinSCP
**Action:** Download FileZilla from https://filezilla-project.org/ or WinSCP from https://winscp.net/

#### Step C1.2: Install and Open the Application
**Action:** Install the downloaded application and open it.

#### Step C1.3: Configure Connection
**Action:** Enter these details:
- **Host:** `135.119.53.62`
- **Port:** `22`
- **Protocol:** `SFTP`
- **Username:** `azureadmin`
- **Password:** Your VM password

**Action:** Click "Connect" or "Login"

#### Step C1.4: Navigate to Destination
**Action:** In the remote (right) panel, navigate to `/home/azureadmin/projects/emr-docker`

**Action:** Create the directory if it doesn't exist (right-click → Create Directory)

#### Step C1.5: Upload Files
**Action:** In the local (left) panel, navigate to `g:\projects\patient-emr`

**Action:** Select all project files and folders

**Action:** Drag and drop them to the remote panel

**Expected:** Files will upload. Progress bar will show transfer status.

---

## Appendix B: Important Commands Reference

### Docker Commands
```bash
# View running containers
docker ps

# View all containers (including stopped)
docker ps -a

# View container logs
docker logs <container-name>

# Follow logs in real-time
docker logs -f <container-name>

# Execute command in container
docker exec <container-name> <command>

# Access container shell
docker exec -it <container-name> sh

# Remove stopped containers
docker container prune

# Remove unused images
docker image prune

# View disk usage
docker system df
```

### Docker Compose Commands
```bash
# Start containers
docker-compose up -d

# Stop containers
docker-compose down

# Restart containers
docker-compose restart

# View logs
docker-compose logs

# View specific service logs
docker-compose logs <service-name>

# Rebuild and start
docker-compose up -d --build

# View container status
docker-compose ps

# Pull latest images
docker-compose pull
```

### Systemd Service Commands
```bash
# Start service
sudo systemctl start emr-docker.service

# Stop service
sudo systemctl stop emr-docker.service

# Restart service
sudo systemctl restart emr-docker.service

# Check service status
sudo systemctl status emr-docker.service

# Enable service (auto-start on boot)
sudo systemctl enable emr-docker.service

# Disable service
sudo systemctl disable emr-docker.service

# View service logs
sudo journalctl -u emr-docker.service
```

### Nginx Commands
```bash
# Start Nginx
sudo systemctl start nginx

# Stop Nginx
sudo systemctl stop nginx

# Restart Nginx
sudo systemctl restart nginx

# Reload configuration (no downtime)
sudo systemctl reload nginx

# Test configuration
sudo nginx -t

# View Nginx status
sudo systemctl status nginx

# View Nginx access logs
sudo tail -f /var/log/nginx/access.log

# View Nginx error logs
sudo tail -f /var/log/nginx/error.log
```

### SSL Certificate Commands
```bash
# Obtain new certificate
sudo certbot certonly --standalone -d emr.benbolpharmacy.com

# Renew certificates (dry run)
sudo certbot renew --dry-run

# Renew certificates (for real)
sudo certbot renew

# List certificates
sudo certbot certificates

# Revoke certificate
sudo certbot revoke --cert-path /etc/letsencrypt/live/emr.benbolpharmacy.com/cert.pem
```

### System Monitoring Commands
```bash
# View disk usage
df -h

# View directory sizes
du -sh *

# View memory usage
free -h

# View CPU and process info
top

# View network connections
netstat -tulpn

# Test network connectivity
ping google.com

# Check if port is open
sudo netstat -tulpn | grep :80
```

---

## Appendix C: Default Login Credentials

After successful deployment and database seeding, use these credentials to log in:

| Role | Email | Password | Access Level |
|------|-------|----------|--------------|
| **Admin** | `admin@emr.health` | `Admin@EMR2024!` | Full system access |
| **Doctor** | `dr.smith@emr.health` | `Doctor@EMR2024!` | Patient records, appointments |
| **Nurse** | `nurse.johnson@emr.health` | `Nurse@EMR2024!` | Patient care, vital signs |
| **Patient** | `patient.doe@example.com` | `Patient@EMR2024!` | Personal records only |

**⚠️ IMPORTANT SECURITY WARNING:**
- Change these default passwords immediately after first login
- Use strong, unique passwords for production
- Never share these credentials
- Consider enabling two-factor authentication in the future

---

## Appendix D: File and Directory Structure

```
/home/azureadmin/projects/emr-docker/
├── .env                              # Root environment variables
├── docker-compose.yml                # Main Docker Compose configuration
├── docker-compose.override.yml       # Development overrides
├── docker-compose.prod.yml           # Production configuration
├── nginx.conf                        # Nginx reverse proxy config
├── patient-emr-backend/
│   ├── .env                          # Backend environment variables
│   ├── Dockerfile                    # Backend Docker image definition
│   ├── package.json                  # Backend dependencies
│   ├── prisma/
│   │   ├── schema.prisma            # Database schema
│   │   ├── seed.ts                  # Database seed script
│   │   └── migrations/              # Database migrations
│   ├── src/                         # Backend source code
│   │   ├── index.ts                 # Application entry point
│   │   ├── controllers/             # Request handlers
│   │   ├── routes/                  # API routes
│   │   ├── middleware/              # Express middleware
│   │   └── utils/                   # Utility functions
│   └── dist/                        # Compiled JavaScript (generated)
└── patient-emr-frontend/
    ├── Dockerfile.simple            # Frontend Docker image definition
    ├── package.json                 # Frontend dependencies
    ├── public/                      # Static assets
    └── src/                         # React source code
        ├── App.tsx                  # Main React component
        ├── pages/                   # Page components
        ├── components/              # Reusable components
        └── services/                # API service layer
```

---

## Appendix E: Quick Deployment Checklist

Use this checklist to ensure you've completed all steps:

### Infrastructure Setup
- [ ] Azure VM created and running (IP: 135.119.53.62)
- [ ] Can SSH to VM successfully
- [ ] NSG allows ports 22, 80, and 443
- [ ] DNS A record points to 135.119.53.62
- [ ] DNS propagation verified with ping

### Software Installation
- [ ] System packages updated (apt update && upgrade)
- [ ] Docker installed and working
- [ ] Docker Compose installed
- [ ] User added to docker group
- [ ] Nginx installed
- [ ] Certbot installed

### Configuration
- [ ] Project files uploaded to `/home/azureadmin/projects/emr-docker`
- [ ] Root `.env` file created with DB_PASSWORD, JWT_SECRET, FRONTEND_URL
- [ ] Backend `.env` file updated with correct values
- [ ] Nginx configuration created at `/etc/nginx/sites-available/emr.benbolpharmacy.com`
- [ ] Nginx configuration enabled (symlink created)
- [ ] Default Nginx site disabled

### SSL Certificate
- [ ] SSL certificate obtained from Let's Encrypt
- [ ] Certificate files exist at `/etc/letsencrypt/live/emr.benbolpharmacy.com/`
- [ ] Nginx restarted after certificate creation
- [ ] Website accessible via HTTPS

### Application Deployment
- [ ] Docker containers built and started
- [ ] All 4 containers running (database, backend, frontend, proxy)
- [ ] Database schema applied (`prisma db push`)
- [ ] Database seeded with initial data
- [ ] Application accessible at https://emr.benbolpharmacy.com
- [ ] Can log in with default credentials

### Auto-Start Configuration
- [ ] Systemd service file created at `/etc/systemd/system/emr-docker.service`
- [ ] Service enabled for auto-start
- [ ] Service tested manually
- [ ] VM reboot test performed (optional but recommended)

### Security & Maintenance
- [ ] Default passwords changed
- [ ] Firewall configured (optional)
- [ ] Backup strategy in place
- [ ] Monitoring setup (viewing logs)
- [ ] SSL auto-renewal verified

---

## Appendix F: Next Steps & Future Enhancements

### Immediate Next Steps
1. **Change Default Passwords:** Log in and change all default user passwords
2. **Configure Email:** Set up SMTP settings in backend `.env` for password reset functionality
3. **Test All Features:** Verify appointments, patient records, and user management work correctly
4. **Create Backups:** Set up automated database backups

### Performance Optimization
- **Add Redis Caching:** Speed up API responses
- **Enable Gzip Compression:** Reduce bandwidth usage
- **Optimize Docker Images:** Use multi-stage builds to reduce image size
- **Add CDN:** Serve static assets faster globally

### Security Enhancements
- **Enable Two-Factor Authentication (2FA):** Extra login security
- **Add Rate Limiting:** Prevent brute-force attacks
- **Implement IP Whitelisting:** Restrict admin access by IP
- **Set up Fail2Ban:** Automatically block malicious IPs
- **Add Application Firewall (WAF):** Azure Application Gateway or Cloudflare

### Monitoring & Logging
- **Set up Application Insights:** Azure's monitoring service
- **Configure Log Aggregation:** Centralize logs from all containers
- **Add Uptime Monitoring:** Get alerts if site goes down
- **Set up Performance Monitoring:** Track response times and errors

### CI/CD Pipeline (Future Phase)
- **GitHub Actions or Azure DevOps:** Automate deployments
- **Automated Testing:** Run tests before deployment
- **Staged Deployments:** Test in staging before production
- **Automated Rollbacks:** Revert if deployment fails

### Scaling Considerations
- **Azure Load Balancer:** Distribute traffic across multiple VMs
- **Azure Database for PostgreSQL:** Managed database service
- **Azure Container Instances:** Serverless container option
- **Azure Kubernetes Service (AKS):** For complex orchestration

---

## Appendix G: Frequently Asked Questions

### Q: How do I update the application after making code changes?

**A:** Follow these steps:
1. Upload new files to the VM (using SCP, Git, or SFTP)
2. SSH into your VM
3. Navigate to project directory: `cd ~/projects/emr-docker`
4. Stop containers: `docker-compose down`
5. Rebuild and start: `docker-compose up -d --build`

---

### Q: What if I need to change my domain name?

**A:** You'll need to:
1. Update DNS A record to point new domain to 135.119.53.62
2. Obtain new SSL certificate: `sudo certbot certonly --standalone -d new-domain.com`
3. Update Nginx configuration: `sudo nano /etc/nginx/sites-available/emr.benbolpharmacy.com`
4. Update `FRONTEND_URL` in `.env` files
5. Restart services: `sudo systemctl restart nginx && docker-compose restart`

---

### Q: How do I add another application to the same VM?

**A:** Create a separate directory and Docker Compose setup:
1. Create new directory: `mkdir ~/projects/other-app`
2. Use different ports in docker-compose.yml (not 9000)
3. Create separate Nginx configuration with different domain
4. Obtain separate SSL certificate for new domain
5. Create separate systemd service file

---

### Q: Can I use a different database than the Docker one?

**A:** Yes, you can use Azure Database for PostgreSQL:
1. Create Azure Database for PostgreSQL in Azure Portal
2. Update `DATABASE_URL` in backend `.env` to use Azure database connection string
3. Remove or comment out the database service in `docker-compose.yml`
4. Run migrations and seed against Azure database

---

### Q: How do I increase VM resources if the application is slow?

**A:** In Azure Portal:
1. Navigate to your VM
2. Click "Size" in the left menu
3. Choose a larger VM size with more CPU/RAM
4. Click "Resize"
5. Wait for VM to restart

---

### Q: What if I lose SSH access to my VM?

**A:** Use Azure Portal:
1. Navigate to your VM in Azure Portal
2. Click "Reset password" in left menu
3. Reset password or SSH key
4. Try connecting again

---

### Q: How do I view what's using port 80 or 443?

**A:** Type:
```bash
sudo netstat -tulpn | grep :80
sudo netstat -tulpn | grep :443
```

Or use:
```bash
sudo lsof -i :80
sudo lsof -i :443
```

---

### Q: How do I completely start fresh?

**A:** To reset everything:
```bash
# Stop and remove containers
docker-compose down -v

# Remove all Docker data
docker system prune -a --volumes

# Remove uploaded files
rm -rf ~/projects/emr-docker/*

# Start from Phase 5 of this guide
```

---

## Support & Resources

### Official Documentation
- **Docker:** https://docs.docker.com/
- **Docker Compose:** https://docs.docker.com/compose/
- **Nginx:** https://nginx.org/en/docs/
- **Let's Encrypt:** https://letsencrypt.org/docs/
- **Azure:** https://docs.microsoft.com/en-us/azure/

### Useful Links
- **Docker Hub:** https://hub.docker.com/ (Find Docker images)
- **Certbot:** https://certbot.eff.org/ (SSL certificate tool)
- **Linux Commands:** https://linux.die.net/ (Command reference)

### Getting Help
- Check container logs: `docker-compose logs`
- Check system logs: `sudo journalctl -xe`
- Review this guide's Troubleshooting section
- Search error messages online with "Docker" or "Nginx" keywords

---

## Conclusion

Congratulations! You've successfully deployed the Patient EMR application on Azure VM with:

✅ Docker containerization for easy deployment
✅ SSL certificate for secure HTTPS access  
✅ Custom domain name (emr.benbolpharmacy.com)
✅ Auto-start on VM reboot
✅ Production-ready configuration

Your application is now accessible at: **https://emr.benbolpharmacy.com**

Remember to:
- Change default passwords immediately
- Set up regular database backups
- Monitor your application logs
- Keep your system updated

For future CI/CD setup and additional enhancements, refer to Appendix F.

---

**Document Version:** 1.0  
**Last Updated:** 2026-07-28  
**VM IP:** 135.119.53.62  
**Domain:** emr.benbolpharmacy.com
