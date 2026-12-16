package database

import (
	"context"
	"encoding/json"
	"errors"
	"os"
	"strings"
	"sync"
	"sync/atomic"
	"testing"

	"github.com/jackc/pgx/v5"
)

type testRow struct {
	data []byte
	err  error
}

func (r testRow) Scan(dest ...any) error {
	if r.err != nil {
		return r.err
	}
	*dest[0].(*[]byte) = r.data
	return nil
}

type testQuerier struct {
	row   pgx.Row
	query string
	args  []any
	calls int
}

func (q *testQuerier) QueryRow(_ context.Context, query string, args ...any) pgx.Row {
	q.query = query
	q.args = args
	q.calls++
	return q.row
}

func TestPassportExampleDecodesFromJSON(t *testing.T) {
	data, err := os.ReadFile("../docs/patagonial.example.json")
	if err != nil {
		t.Fatalf("read passport example: %v", err)
	}

	var passport DigitalProductPassport
	if err := json.Unmarshal(data, &passport); err != nil {
		t.Fatalf("decode passport example: %v", err)
	}

	if passport.Product.Gtin != "884993074531" {
		t.Errorf("expected GTIN 884993074531, got %q", passport.Product.Gtin)
	}
	if passport.Commercial.PurchasePrice.Amount != 129 {
		t.Errorf("expected purchase amount 129, got %v", passport.Commercial.PurchasePrice.Amount)
	}
	if len(passport.MaterialComposition.Outer) != 1 {
		t.Errorf("expected one outer material, got %d", len(passport.MaterialComposition.Outer))
	}
	if len(passport.Lifecycle.StatusHistory) != 3 {
		t.Errorf("expected three lifecycle events, got %d", len(passport.Lifecycle.StatusHistory))
	}
}

// Helper to reset the global state between independent test runs
func resetSingleton() {
	lock.Lock()
	defer lock.Unlock()
	DB = nil
}

// TestConnectToDB_Singleton ensures that concurrent calls safely return
// the exact same instance pointer (Thread-Safe Singleton)
func TestConnectToDB_Singleton(t *testing.T) {
	resetSingleton()
	originalOpenConnection := openConnection
	t.Cleanup(func() {
		openConnection = originalOpenConnection
		resetSingleton()
	})

	t.Setenv("ITER_DATABASE_URL", "postgres://user:pass@localhost:5432/dbname")
	queryer := &testQuerier{}
	var calls atomic.Int32
	openConnection = func(context.Context, string) (PassportQuerier, error) {
		calls.Add(1)
		return queryer, nil
	}

	var wg sync.WaitGroup
	instances := make([]*DBConnection, 10)
	errs := make([]error, len(instances))

	for i := range 10 {
		wg.Add(1)
		go func(index int) {
			defer wg.Done()
			conn, err := ConnectToDB()
			instances[index] = conn
			errs[index] = err
		}(i)
	}
	wg.Wait()

	firstInstance := instances[0]
	for i, v := range instances {
		if errs[i] != nil {
			t.Fatalf("ConnectToDB returned an error: %v", errs[i])
		}
		if v != firstInstance || v.CurrentConn != queryer {
			t.Errorf("call %d did not return the same initialized singleton", i)
		}
	}
	if calls.Load() != 1 {
		t.Errorf("expected one connection attempt, got %d", calls.Load())
	}
}

func TestConnectToDB_ErrorWrapping(t *testing.T) {
	resetSingleton()
	originalOpenConnection := openConnection
	t.Cleanup(func() {
		openConnection = originalOpenConnection
		resetSingleton()
	})

	t.Setenv("ITER_DATABASE_URL", "postgres://invalid")
	connectErr := errors.New("connection refused")
	openConnection = func(context.Context, string) (PassportQuerier, error) {
		return nil, connectErr
	}

	_, err := ConnectToDB()
	if err == nil {
		t.Fatal("expected a connection error, got nil")
	}
	if !strings.HasPrefix(err.Error(), "unable to connect to database:") {
		t.Errorf("expected wrapped connection error, got %q", err)
	}
	if !errors.Is(err, connectErr) {
		t.Errorf("expected connection error to be unwrapped, got %v", err)
	}
	if DB != nil {
		t.Error("failed connection must not populate the singleton")
	}
}

func TestGetProductByGTIN(t *testing.T) {
	const validGTIN = "12345678"
	passportJSON := []byte(`{"passportId":"passport-1","product":{"gtin":"12345678"}}`)

	tests := []struct {
		name      string
		gtin      string
		serial    string
		row       pgx.Row
		wantErr   error
		wantText  string
		wantQuery string
		wantArgs  []any
		wantCalls int
		wantID    string
	}{
		{
			name:      "invalid GTIN skips query",
			gtin:      "bad",
			row:       testRow{data: passportJSON},
			wantText:  "GTIN is not in the correct format",
			wantCalls: 0,
		},
		{
			name:      "query without serial",
			gtin:      validGTIN,
			row:       testRow{data: passportJSON},
			wantQuery: "WHERE passport_data #>> '{product,gtin}' = $1\n\t\tORDER BY",
			wantArgs:  []any{validGTIN},
			wantCalls: 1,
			wantID:    "passport-1",
		},
		{
			name:      "query with serial",
			gtin:      validGTIN,
			serial:    "serial-1",
			row:       testRow{data: passportJSON},
			wantQuery: "AND passport_data #>> '{product,serialNumber}' = $2",
			wantArgs:  []any{validGTIN, "serial-1"},
			wantCalls: 1,
			wantID:    "passport-1",
		},
		{
			name:      "query error is wrapped",
			gtin:      validGTIN,
			row:       testRow{err: pgx.ErrNoRows},
			wantErr:   pgx.ErrNoRows,
			wantText:  "query passport failed:",
			wantArgs:  []any{validGTIN},
			wantCalls: 1,
		},
		{
			name:      "invalid passport JSON",
			gtin:      validGTIN,
			row:       testRow{data: []byte("{")},
			wantText:  "decode passport JSON failed:",
			wantArgs:  []any{validGTIN},
			wantCalls: 1,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			queryer := &testQuerier{row: tt.row}
			passport, err := GetProductByGTIN(queryer, tt.gtin, tt.serial)
			if tt.wantErr != nil && !errors.Is(err, tt.wantErr) {
				t.Errorf("expected error %v, got %v", tt.wantErr, err)
			}
			if tt.wantText != "" && (err == nil || !strings.Contains(err.Error(), tt.wantText)) {
				t.Errorf("expected error containing %q, got %v", tt.wantText, err)
			}
			if tt.wantErr == nil && tt.wantText == "" && err != nil {
				t.Fatalf("unexpected error: %v", err)
			}
			if queryer.calls != tt.wantCalls {
				t.Errorf("expected %d query calls, got %d", tt.wantCalls, queryer.calls)
			}
			if tt.wantQuery != "" && !strings.Contains(queryer.query, tt.wantQuery) {
				t.Errorf("query %q does not contain %q", queryer.query, tt.wantQuery)
			}
			if len(queryer.args) != len(tt.wantArgs) {
				t.Errorf("expected query arguments %v, got %v", tt.wantArgs, queryer.args)
			} else {
				for i := range tt.wantArgs {
					if queryer.args[i] != tt.wantArgs[i] {
						t.Errorf("expected query arguments %v, got %v", tt.wantArgs, queryer.args)
						break
					}
				}
			}
			if passport.PassportId != tt.wantID {
				t.Errorf("expected passport ID %q, got %q", tt.wantID, passport.PassportId)
			}
		})
	}
}
