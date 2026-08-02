-- ============================================================
--  HMS USER SETUP
--  Run this ONCE as SYSDBA inside FREEPDB1
--
--  From terminal (Docker):
--  docker exec -it <your_container_name> sqlplus SYS/"<your_sys_password>"@localhost:1521/FREEPDB1 AS SYSDBA
--
--  Then paste this script.
-- ============================================================

-- Switch to Pluggable DB (if not already in it)
ALTER SESSION SET CONTAINER = FREEPDB1;

-- Drop user if re-running (ignores error if not exists)
BEGIN
  EXECUTE IMMEDIATE 'DROP USER hms_user CASCADE';
EXCEPTION
  WHEN OTHERS THEN NULL;
END;
/

-- Create HMS user
CREATE USER hms_user IDENTIFIED BY "Hms@12345";
GRANT CONNECT, RESOURCE TO hms_user;
GRANT UNLIMITED TABLESPACE TO hms_user;
GRANT CREATE SESSION TO hms_user;

COMMIT;

-- Verify
SELECT username, account_status FROM dba_users WHERE username = 'HMS_USER';
