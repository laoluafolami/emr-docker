# Azure VM Deployment Guide - Environment Configuration

## Backend Environment Configuration (.env)

Create this file as `patient-emr-backend/.env.production`:

```env
# Server Configuration
NODE_ENV=production
PORT=3001

# Database Configuration (PostgreSQL)
DATABASE_URL=postgresql://emr_user:your_secure_password@localhost:5432/patient_emr_db

# JWT Configuration - CHANGE THESE TO SECURE VALUES
JWT_SECRET=your-super-secure-jwt-secret-key-min-32-characters-long
JWT_EXPIRATION=8h

# CORS Configuration - Replace with your VM's public IP
CORS_ORIGIN=http://YOUR_VM_PUBLIC_IP

# Frontend URL - Replace with your VM's public IP  
FRONTEND_URL=http://YOUR_VM_PUBLIC_IP

# Email Configuration (Optional - for production setup)
SMTP_HOST=
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=
SMTP_PASSWORD=
SMTP_FROM="MediCore EMR <noreply@emr.health>"

# Session Configuration
SESSION_TIMEOUT=28800000
```

## Frontend Environment Configuration (.env.production)

Create this file as `patient-emr-frontend/.env.production`:

```env
# Backend API URL - Replace with your VM's public IP
REACT_APP_API_URL=http://YOUR_VM_PUBLIC_IP:3001/api

# Auth Configuration
REACT_APP_JWT_STORAGE_KEY=emr_auth_token

# Session Configuration  
REACT_APP_SESSION_TIMEOUT=1800000

# App Configuration
REACT_APP_APP_NAME=MediCore EMR
REACT_APP_APP_VERSION=1.0.0
REACT_APP_ENVIRONMENT=production
```

## Important Notes:

1. **Replace YOUR_VM_PUBLIC_IP** with your actual Azure VM public IP address
2. **Change JWT_SECRET** to a secure random string (minimum 32 characters)
3. **Change database password** from 'your_secure_password' to a strong password
4. **Save these credentials securely** - you'll need them during deployment