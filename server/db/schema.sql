-- ============================================================
--  DisasterConnect — MySQL schema
--  Run with:  mysql -u root -p < db/schema.sql
--  (or use `npm run db:init` which executes this file)
-- ============================================================

CREATE DATABASE IF NOT EXISTS disasterconnect
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE disasterconnect;

-- ── Users ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(120)  NOT NULL,
  email         VARCHAR(160)  NOT NULL UNIQUE,
  password      VARCHAR(255)  NOT NULL,
  role          ENUM('victim','volunteer','admin') NOT NULL DEFAULT 'victim',
  phone         VARCHAR(40),
  -- volunteer live position (nullable for victims/admins)
  latitude      DECIMAL(10,7),
  longitude     DECIMAL(10,7),
  is_available  TINYINT(1)    NOT NULL DEFAULT 1,
  avatar_url    VARCHAR(255),
  created_at    TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_users_role (role)
);

-- ── Requests (disaster reports) ────────────────────────────
CREATE TABLE IF NOT EXISTS requests (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  victim_id     INT NOT NULL,
  title         VARCHAR(180) NOT NULL,
  description   TEXT NOT NULL,
  location      VARCHAR(255),
  latitude      DECIMAL(10,7) NOT NULL,
  longitude     DECIMAL(10,7) NOT NULL,
  image_url     VARCHAR(255),
  severity      ENUM('Low','Medium','High','Critical') DEFAULT 'Medium',
  status        ENUM('pending','assigned','in_progress','completed','cancelled')
                  NOT NULL DEFAULT 'pending',
  ai_resources  TEXT,            -- JSON array of suggested resources
  ai_recommend  TEXT,            -- AI response recommendation
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_requests_victim FOREIGN KEY (victim_id)
    REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_requests_status (status),
  INDEX idx_requests_severity (severity)
);

-- ── Assignments (volunteer ↔ request) ──────────────────────
CREATE TABLE IF NOT EXISTS assignments (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  request_id    INT NOT NULL,
  volunteer_id  INT NOT NULL,
  status        ENUM('accepted','in_progress','completed','cancelled')
                  NOT NULL DEFAULT 'accepted',
  progress_note TEXT,
  accepted_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  completed_at  TIMESTAMP NULL,
  CONSTRAINT fk_assign_request FOREIGN KEY (request_id)
    REFERENCES requests(id) ON DELETE CASCADE,
  CONSTRAINT fk_assign_volunteer FOREIGN KEY (volunteer_id)
    REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE KEY uq_request (request_id),
  INDEX idx_assign_volunteer (volunteer_id)
);

-- ── Notifications ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS notifications (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  user_id     INT NOT NULL,
  title       VARCHAR(160) NOT NULL,
  message     TEXT NOT NULL,
  type        VARCHAR(40) DEFAULT 'info',
  is_read     TINYINT(1) NOT NULL DEFAULT 0,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_notif_user FOREIGN KEY (user_id)
    REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_notif_user (user_id, is_read)
);
