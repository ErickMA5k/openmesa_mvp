-- Run as the table owner only after confirming the LOCAL column is absent.
ALTER TABLE FICHAS ADD LOCAL VARCHAR2(100);

-- The API derives TOTAL from QUANTIDADE * VALOR. If the existing TOTAL column
-- is a stored NUMBER(10, 2), review existing data and widen it before use:
-- ALTER TABLE FICHAS MODIFY TOTAL NUMBER(16, 2);
