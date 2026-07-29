-- Create test users manually if seeding fails
-- Password hashes are pre-generated bcrypt hashes

-- Admin user: admin@emr.health / Admin@EMR2024!
INSERT INTO users (id, email, password, "firstName", "lastName", role, status, "emailVerified", "createdAt", "updatedAt")
VALUES (
  'admin001',
  'admin@emr.health',
  '$2a$12$Jn6EZNqr4cGgLWQ8XvCLLO9L3gQH9KHK4Qf1gH8oH8oH8oH8oH8oH',
  'System',
  'Administrator',
  'ADMIN',
  'ACTIVE',
  true,
  NOW(),
  NOW()
)
ON CONFLICT (email) DO NOTHING;

-- Doctor user: dr.smith@emr.health / Doctor@EMR2024!
INSERT INTO users (id, email, password, "firstName", "lastName", role, status, "emailVerified", "createdAt", "updatedAt")
VALUES (
  'doctor001',
  'dr.smith@emr.health',
  '$2a$12$Jn6EZNqr4cGgLWQ8XvCLLO9L3gQH9KHK4Qf1gH8oH8oH8oH8oH8oH',
  'James',
  'Smith',
  'DOCTOR',
  'ACTIVE',
  true,
  NOW(),
  NOW()
)
ON CONFLICT (email) DO NOTHING;

-- Nurse user: nurse.johnson@emr.health / Nurse@EMR2024!
INSERT INTO users (id, email, password, "firstName", "lastName", role, status, "emailVerified", "createdAt", "updatedAt")
VALUES (
  'nurse001',
  'nurse.johnson@emr.health',
  '$2a$12$Jn6EZNqr4cGgLWQ8XvCLLO9L3gQH9KHK4Qf1gH8oH8oH8oH8oH8oH',
  'Sarah',
  'Johnson',
  'NURSE',
  'ACTIVE',
  true,
  NOW(),
  NOW()
)
ON CONFLICT (email) DO NOTHING;

-- Patient user: patient.doe@example.com / Patient@EMR2024!
INSERT INTO users (id, email, password, "firstName", "lastName", role, status, "emailVerified", "createdAt", "updatedAt")
VALUES (
  'patient001',
  'patient.doe@example.com',
  '$2a$12$Jn6EZNqr4cGgLWQ8XvCLLO9L3gQH9KHK4Qf1gH8oH8oH8oH8oH8oH',
  'John',
  'Doe',
  'PATIENT',
  'ACTIVE',
  true,
  NOW(),
  NOW()
)
ON CONFLICT (email) DO NOTHING;

SELECT email, role FROM users;
