package database

import (
	"context"
	"encoding/json"
	"fmt"
	"iter-api/utils"
	"os"
	"sync"

	"github.com/jackc/pgx/v5"
)

var lock = &sync.Mutex{}

type DBConnection struct {
	connectionString string
	CurrentConn      *pgx.Conn
}

var DB *DBConnection = nil

func ConnectToDB() (*DBConnection, error) {
	if DB == nil {
		lock.Lock()
		defer lock.Unlock()

		if DB == nil {
			fmt.Println("making new connection")
			connectionString := os.Getenv("ITER_DATABASE_URL")

			// 1. Connect using a local variable first
			conn, err := pgx.Connect(context.Background(), connectionString)
			if err != nil {
				return nil, fmt.Errorf("unable to connect to database: %w", err)
			}

			// 2. Only populate the global singleton if connection succeeds
			DB = &DBConnection{
				connectionString: connectionString,
				CurrentConn:      conn,
			}
		}
	}
	return DB, nil
}

// defer conn.Close(context.Background())

func GetProductByGTIN(conn *pgx.Conn, gtin, serial string) ([]DigitalProductPassport, error) {
	passed := utils.CheckIsGTIN(&gtin)
	if !passed {
		return nil, fmt.Errorf("GTIN is not in the correct format")
	}

	query := `SELECT passport_data
		FROM dpp.passports
		WHERE passport_data #>> '{product,gtin}' = $1
		ORDER BY passport_data->>'passportId'`
	args := []any{gtin}
	if serial != "" {
		query = `SELECT passport_data
			FROM dpp.passports
			WHERE passport_data #>> '{product,gtin}' = $1
			  AND passport_data #>> '{product,serialNumber}' = $2
			ORDER BY passport_data->>'passportId'`
		args = append(args, serial)
	}

	rows, err := conn.Query(context.Background(), query, args...)
	if err != nil {
		return nil, fmt.Errorf("query passports failed: %w", err)
	}

	defer rows.Close()
	products := make([]DigitalProductPassport, 0)
	for rows.Next() {
		var passportJSON []byte
		if err := rows.Scan(&passportJSON); err != nil {
			return nil, fmt.Errorf("scan passport JSON failed: %w", err)
		}

		var passport DigitalProductPassport
		if err := json.Unmarshal(passportJSON, &passport); err != nil {
			return nil, fmt.Errorf("decode passport JSON failed: %w", err)
		}
		products = append(products, passport)
	}
	if err := rows.Err(); err != nil {
		return nil, fmt.Errorf("iterate passports failed: %w", err)
	}

	return products, nil
}
