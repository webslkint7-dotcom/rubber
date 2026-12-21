-- Least-Privilege MySQL Application Account Setup
-- Run as DBA / root during initial provisioning ONLY.
-- Never configure the Node.js application .env to use root.

CREATE USER IF NOT EXISTS 'rubber_app'@'localhost'
  IDENTIFIED BY 'ChangeMe_StrongAppPassword_2026!';

CREATE USER IF NOT EXISTS 'rubber_app'@'127.0.0.1'
  IDENTIFIED BY 'ChangeMe_StrongAppPassword_2026!';

GRANT SELECT, INSERT, UPDATE, DELETE
  ON rubber_platform.*
  TO 'rubber_app'@'localhost';

GRANT SELECT, INSERT, UPDATE, DELETE
  ON rubber_platform.*
  TO 'rubber_app'@'127.0.0.1';

FLUSH PRIVILEGES;
