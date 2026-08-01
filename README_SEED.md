# Additional Seed Data for Inventory Management System

This folder contains optional SQL files you can run to extend the demo data set.

## Files

- `extra_products.sql` – Adds 10 sample products across various categories.
- `extra_users.sql` – Adds 5 test users (password = `TestPass123`).  
  **Note:** The password column expects a BCrypt hash. Replace the placeholder hash (`$2b$10$PLACEHOLDER...`) with a real hash generated from `TestPass123` using a BCrypt generator (cost 10).

## How to apply

1. Ensure your MySQL server is running and the `inventory_db` database exists.
2. Open a MySQL client (you can use the temporary‑option‑file technique to avoid exposing your password on the command line).

   ```powershell
   $tmp = [System.IO.Path]::GetTempPath()
   $conf = Join-Path $tmp "mysql_creds.cnf"
   @"
   [client]
   user=root
   password=MyNewPassword123
   "@ | Set-Content -Path $conf -Encoding ASCII
   icacls $conf /inheritance:r /grant:r "$($env:USERNAME):(R)"

   mysql --defaults-extra-file="$conf" -e "SOURCE C:\Users\Admin\Desktop\inventory-management-system\extra_products.sql;"
   mysql --defaults-extra-file="$conf" -e "SOURCE C:\Users\Admin\Desktop\inventory-management-system\extra_users.sql;"

   Remove-Item $conf
   ```

3. After running the scripts, restart the backend (`mvn spring-boot:run`) if it was already running, so the new data is picked up.
4. You can now log in with any of the `test_user*` accounts using password `TestPass123`.

## Customisation

Feel free to adjust the `supplier_id` values in `extra_products.sql` to match the IDs present in your `suppliers` table, or add additional `INSERT INTO suppliers` statements before the product inserts.

Enjoy testing!