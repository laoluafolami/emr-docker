# Patient EMR - Azure Deployment Quick Summary

## Your Configuration
- **VM IP:** 135.119.53.62
- **Domain:** emr.benbolpharmacy.com
- **Project Path:** /home/azureadmin/projects/emr-docker
- **SSH User:** azureadmin

---

## What Was Deployed

### Infrastructure
- ✅ Azure VM with public IP
- ✅ Network Security Group (ports 22, 80, 443)
- ✅ DNS A record pointing to VM
- ✅ SSL certificate from Let's Encrypt

### Software Stack
- ✅ Docker & Docker Compose
- ✅ Nginx reverse proxy
- ✅ PostgreSQL database (Docker container)
- ✅ Node.js backend API (Docker container)
- ✅ React frontend (Docker container)

### Features Configured
- ✅ HTTPS with valid SSL certificate
- ✅ Auto-start on VM reboot (systemd service)
- ✅ Automatic SSL certificate renewal
- ✅ Reverse proxy routing

---

## Access Your Application

**URL:** https://emr.benbolpharmacy.com

**SSH Access:**
```bash
ssh azureadmin@135.119.53.62
```

---

## Default Login Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@emr.health | Admin@EMR2024! |
| Doctor | dr.smith@emr.health | Doctor@EMR2024! |
| Nurse | nurse.johnson@emr.health | Nurse@EMR2024! |
| Patient | patient.doe@example.com | Patient@EMR2024! |

**⚠️ Change these passwords immediately after first login!**

---

## Common Commands

### Check Application Status
```bash
cd ~/projects/emr-docker
docker-compose ps
```

### View Logs
```bash
docker-compose logs -f
```

### Restart Application
```bash
docker-compose restart
```

### Stop Application
```bash
docker-compose down
```

### Start Application
```bash
docker-compose up -d
```

### Update After Code Changes
```bash
docker-compose down
docker-compose up -d --build
```

---

## File Locations

- **Main Config:** /home/azureadmin/projects/emr-docker/docker-compose.yml
- **Environment:** /home/azureadmin/projects/emr-docker/.env
- **Backend Env:** /home/azureadmin/projects/emr-docker/patient-emr-backend/.env
- **Nginx Config:** /etc/nginx/sites-available/emr.benbolpharmacy.com
- **SSL Certs:** /etc/letsencrypt/live/emr.benbolpharmacy.com/
- **Systemd Service:** /etc/systemd/system/emr-docker.service

---

## Troubleshooting Quick Fixes

**Website not loading?**
```bash
sudo systemctl status nginx
docker-compose ps
```

**Login not working?**
```bash
docker-compose logs backend
docker exec emr-backend npx ts-node prisma/seed.ts
```

**Containers not starting after reboot?**
```bash
sudo systemctl status emr-docker.service
sudo systemctl start emr-docker.service
```

**Check SSL certificate:**
```bash
sudo certbot certificates
```

---

## Important Notes

1. **DNS Propagation:** May take 5-30 minutes for domain to work
2. **First Deployment:** Run database migrations and seeding (covered in guide)
3. **Backups:** Set up automated database backups (instructions in main guide)
4. **Security:** Change default passwords and update environment secrets
5. **Monitoring:** Regularly check logs and container health

---

## Next Steps

1. ✅ Access https://emr.benbolpharmacy.com and verify it loads
2. ✅ Log in with admin credentials
3. ⚠️ Change all default passwords
4. 📝 Set up automated backups
5. 📊 Configure monitoring and alerts
6. 🔐 Review security settings

---

## Getting Help

- **Full Guide:** See AZURE_DEPLOYMENT_GUIDE.md (in this directory)
- **Logs:** `docker-compose logs` and `sudo journalctl -u emr-docker.service`
- **Azure Portal:** Check VM status, NSG rules, and resource metrics

---

**For detailed step-by-step instructions, refer to AZURE_DEPLOYMENT_GUIDE.md**
