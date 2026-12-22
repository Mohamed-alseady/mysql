--14. Create a SQL script or secure administrative endpoint to create a MySQL user named store_manager and grant the following permissions on all tables:
-- SELECT
-- INSERT
-- UPDATE


CREATE USER 'store_manager'@'localhost'
IDENTIFIED BY '1234';

GRANT SELECT , INSERT , UPDATE
ON retail_store.*
TO 'store_manager'@'localhost'


--15. Revoke the UPDATE permission from “store_manager”. 

REVOKE UPDATE ON retail_store.* FROM 'store_manager'@'localhost'

--16. Grant DELETE permission to “store_manager” only on the Sales table.

GRANT DELETE ON retail_store.sales TO 'store_manager'@'localhost'