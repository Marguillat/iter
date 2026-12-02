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

func GetProductByGTIN(conn *pgx.Conn, gtin, serial string) (DigitalProductPassport, error) {
	passed := utils.CheckIsGTIN(&gtin)
	if !passed {
		return DigitalProductPassport{}, fmt.Errorf("GTIN is not in the correct format")
	}

	query := `SELECT passport_data
		FROM dpp.passports
		WHERE passport_data #>> '{product,gtin}' = $1
		ORDER BY passport_data->>'passportId'
		LIMIT 1`
	args := []any{gtin}
	if serial != "" {
		query = `SELECT passport_data
			FROM dpp.passports
			WHERE passport_data #>> '{product,gtin}' = $1
			  AND passport_data #>> '{product,serialNumber}' = $2
			ORDER BY passport_data->>'passportId'
			LIMIT 1`
		args = append(args, serial)
	}

	var passportJSON []byte
	if err := conn.QueryRow(context.Background(), query, args...).Scan(&passportJSON); err != nil {
		return DigitalProductPassport{}, fmt.Errorf("query passport failed: %w", err)
	}

	var passport DigitalProductPassport
	if err := json.Unmarshal(passportJSON, &passport); err != nil {
		return DigitalProductPassport{}, fmt.Errorf("decode passport JSON failed: %w", err)
	}

	return passport, nil
}
