# Database Import Guide

## Option 1: Migrate from Local MongoDB
If you have data in your local MongoDB installation (localhost:27017) and want to move it to Docker:

1.  **Stop Docker Containers** (to free up port 27017):
    ```powershell
    docker-compose down
    ```
2.  **Start your Local MongoDB** (if not running).
3.  **Dump Local Data**:
    ```powershell
    mongodump --uri="mongodb://localhost:27017" --out="mongo-seed"
    ```
    (This creates a `mongo-seed` folder with your data).
4.  **Start Docker Containers**:
    ```powershell
    docker-compose up -d
    ```
5.  **Restore to Docker**:
    ```powershell
    mongorestore --uri="mongodb://localhost:27017" mongo-seed
    ```

## Option 2: Import from JSON/Backup Files
If you have a data backup (e.g., in a `mongo-seed` folder or `.json` files):

1.  **Start Docker Containers**:
    ```powershell
    docker-compose up -d
    ```
2.  **Restore Data**:
    ```powershell
    mongorestore --uri="mongodb://localhost:27017" <path-to-your-backup-folder>
    ```

## Notes
- The Docker container `presentia-mongo` exposes port `27017` to your host machine.
- You configure `mongorestore` or `mongodump` using the tools installed on your host machine (if you have MongoDB Tools installed).
- If you don't have MongoDB Tools installed locally, you can use the container to restore:
    ```powershell
    docker cp <path-to-your-backup-folder> presentia-mongo:/tmp/dump
    docker exec -it presentia-mongo mongorestore /tmp/dump
    ```
