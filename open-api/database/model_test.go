package database

import (
	"encoding/json"
	"errors"
	"os"
	"strings"
	"sync"
	"testing"
)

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

	// Setting a dummy connection string to allow the logic to run.
	os.Setenv("ITER_DATABASE_URL", "postgres://user:pass@localhost:5432/dbname")
	defer os.Unsetenv("ITER_DATABASE_URL")

	var wg sync.WaitGroup
	instances := make([]*DBConnection, 10)

	for i := range 10 {
		wg.Add(1)
		go func(index int) {
			defer wg.Done()
			// We ignore the error here because we are strictly verifying
			// that the singleton pointer assignment behaves correctly.
			conn, _ := ConnectToDB()
			instances[index] = conn
		}(i)
	}
	wg.Wait()

	// Verify all goroutines received the exact same memory address
	firstInstance := instances[0]
	for i, v := range instances {
		if v != firstInstance {
			t.Errorf("Expected singleton instances to be identical, but index %d differed", i)
		}
	}
}

// TestConnectToDB_ErrorWrapping verifies that connection failures
// are wrapped cleanly using fmt.Errorf with %w instead of crashing.
func TestConnectToDB_ErrorWrapping(t *testing.T) {
	resetSingleton()

	// Provide an intentionally unreachable/bad connection string
	os.Setenv("ITER_DATABASE_URL", "postgres://invalid_user:bad_pass@127.0.0.1:9999/fake_db")
	defer os.Unsetenv("ITER_DATABASE_URL")

	_, err := ConnectToDB()

	// 1. Assert that an error actually returned
	if err == nil {
		t.Fatal("Expected an error from an invalid database connection, but got nil")
	}

	// 2. Assert your custom prefix is present
	expectedPrefix := "unable to connect to database:"
	if !strings.HasPrefix(err.Error(), expectedPrefix) {
		t.Errorf("Expected error to start with %q, but got %q", expectedPrefix, err.Error())
	}

	// 3. Assert that %w worked by checking if the error can unwrap
	// or if it still contains underlying details (like connection refused)
	underlyingErr := errors.Unwrap(err)
	if underlyingErr == nil {
		t.Error("Expected error to be wrapped via %w, but errors.Unwrap returned nil")
	}
}
