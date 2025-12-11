<?php

/**
 * Script pour créer la base de données MySQL "ouma"
 * 
 * Usage: php create_database.php
 */

$host = '127.0.0.1';
$port = '3306';
$username = 'root';
$password = ''; // Modifiez si nécessaire
$database = 'ouma';

try {
    // Connexion sans spécifier de base de données
    $pdo = new PDO(
        "mysql:host={$host};port={$port}",
        $username,
        $password,
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        ]
    );

    // Créer la base de données
    $sql = "CREATE DATABASE IF NOT EXISTS `{$database}` 
            CHARACTER SET utf8mb4 
            COLLATE utf8mb4_unicode_ci";

    $pdo->exec($sql);

    echo "✅ Base de données '{$database}' créée avec succès !\n";
    echo "📊 Charset: utf8mb4\n";
    echo "📊 Collation: utf8mb4_unicode_ci\n";

} catch (PDOException $e) {
    echo "❌ Erreur lors de la création de la base de données:\n";
    echo "   " . $e->getMessage() . "\n";
    echo "\n";
    echo "💡 Vérifiez que:\n";
    echo "   - MySQL est démarré\n";
    echo "   - Les identifiants dans ce script sont corrects\n";
    echo "   - Vous avez les permissions nécessaires\n";
    exit(1);
}

