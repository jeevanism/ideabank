<?php
// Pure PHP 8 API Configuration & Multi-Database Connection Example

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");
header("Content-Type: application/json; charset=UTF-8");

if (isset($_SERVER['REQUEST_METHOD']) && $_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

class Database {
    private string $driver   = 'mysql';

    // --- Hostinger MySQL Settings ---
    private string $host     = 'localhost';
    private string $db_name  = 'YOUR_DATABASE_NAME';
    private string $username = 'YOUR_DATABASE_USERNAME';
    private string $password = 'YOUR_DATABASE_PASSWORD';

    // SQLite fallback file for local development
    private string $sqlite_file = __DIR__ . '/../ideabank.sqlite';
    
    private ?PDO $conn = null;

    public function __construct() {
        if (getenv('DB_HOST')) $this->host = getenv('DB_HOST');
        if (getenv('DB_NAME')) $this->db_name = getenv('DB_NAME');
        if (getenv('DB_USER')) $this->username = getenv('DB_USER');
        if (getenv('DB_PASS')) $this->password = getenv('DB_PASS');
        if (getenv('DB_DRIVER')) {
            $this->driver = getenv('DB_DRIVER');
        } elseif ($this->password === 'YOUR_DATABASE_PASSWORD' && file_exists($this->sqlite_file)) {
            $this->driver = 'sqlite';
        }
    }

    public function getConnection(): ?PDO {
        $this->conn = null;

        try {
            if ($this->driver === 'mysql') {
                $dsn = "mysql:host=" . $this->host . ";dbname=" . $this->db_name . ";charset=utf8mb4";
                $this->conn = new PDO($dsn, $this->username, $this->password, [
                    PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
                    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                    PDO::ATTR_EMULATE_PREPARES   => false,
                ]);
            } else {
                $this->conn = new PDO("sqlite:" . $this->sqlite_file, null, null, [
                    PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
                    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                ]);
                $this->conn->exec("PRAGMA foreign_keys = ON;");
            }
        } catch (PDOException $exception) {
            http_response_code(500);
            echo json_encode([
                "error" => "Database connection error: " . $exception->getMessage()
            ]);
            exit();
        }

        return $this->conn;
    }
}
