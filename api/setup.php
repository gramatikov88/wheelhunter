<?php
require_once 'db.php';

try {
    $sql = file_get_contents(__DIR__ . '/../database/schema.sql');
    $pdo->exec($sql);
    echo "Database and tables created successfully.";
} catch (PDOException $e) {
    echo "Error creating database/tables: " . $e->getMessage();
}
?>