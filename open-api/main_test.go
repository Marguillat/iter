package main

import (
	"context"
	"errors"
	"io"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"iter-api/database"
	"iter-api/utils"

	"github.com/jackc/pgx/v5"
)

func TestAppBaseRoutes(t *testing.T) {
	app := newApp(
		func() (*database.DBConnection, error) {
			t.Fatal("base route must not connect to the database")
			return nil, nil
		},
		func(database.PassportQuerier, string, string) (database.DigitalProductPassport, error) {
			t.Fatal("base route must not fetch a passport")
			return database.DigitalProductPassport{}, nil
		},
	)

	for _, path := range []string{"/", "/api", "/health", "/metrics"} {
		t.Run(path, func(t *testing.T) {
			response, err := app.Test(httptest.NewRequest(http.MethodGet, path, nil))
			if err != nil {
				t.Fatalf("request failed: %v", err)
			}
			defer response.Body.Close()
			if response.StatusCode != http.StatusOK {
				body, _ := io.ReadAll(response.Body)
				t.Fatalf("expected status %d, got %d: %s", http.StatusOK, response.StatusCode, body)
			}
			if path == "/" || path == "/api" {
				var body string
				data, err := io.ReadAll(response.Body)
				if err != nil {
					t.Fatalf("read response: %v", err)
				}
				body = string(data)
				if !strings.Contains(body, `"status":"ok"`) {
					t.Errorf("expected welcome payload, got %s", body)
				}
			}
		})
	}
}

func TestAppDPPRoute(t *testing.T) {
	queryer := &testDBQuerier{}
	tests := []struct {
		name        string
		path        string
		connectErr  error
		passportErr error
		passport    database.DigitalProductPassport
		wantStatus  int
		wantMessage string
		wantConnect int
		wantFetch   int
		wantGTIN    string
		wantSerial  string
	}{
		{
			name:        "missing GTIN",
			path:        "/api/dpp",
			wantStatus:  http.StatusNotFound,
			wantMessage: "Nothing on this route",
		},
		{
			name:        "database connection error",
			path:        "/api/dpp/12345678",
			connectErr:  errors.New("connection failed"),
			wantStatus:  http.StatusServiceUnavailable,
			wantMessage: utils.InternalServerError["messages"].(string),
			wantConnect: 1,
		},
		{
			name:        "passport not found",
			path:        "/api/dpp/12345678",
			passportErr: pgx.ErrNoRows,
			wantStatus:  http.StatusNotFound,
			wantMessage: "No passport found",
			wantConnect: 1,
			wantFetch:   1,
			wantGTIN:    "12345678",
		},
		{
			name:        "passport query error",
			path:        "/api/dpp/12345678",
			passportErr: errors.New("database query failed"),
			wantStatus:  http.StatusServiceUnavailable,
			wantMessage: utils.InternalServerError["messages"].(string),
			wantConnect: 1,
			wantFetch:   1,
			wantGTIN:    "12345678",
		},
		{
			name:        "passport returned",
			path:        "/api/dpp/12345678?serial=serial-1",
			passport:    database.DigitalProductPassport{PassportId: "passport-1"},
			wantStatus:  http.StatusOK,
			wantConnect: 1,
			wantFetch:   1,
			wantGTIN:    "12345678",
			wantSerial:  "serial-1",
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			connectCalls := 0
			fetchCalls := 0
			app := newApp(
				func() (*database.DBConnection, error) {
					connectCalls++
					if tt.connectErr != nil {
						return nil, tt.connectErr
					}
					return &database.DBConnection{CurrentConn: queryer}, nil
				},
				func(_ database.PassportQuerier, gtin, serial string) (database.DigitalProductPassport, error) {
					fetchCalls++
					if gtin != tt.wantGTIN || serial != tt.wantSerial {
						t.Errorf("got GTIN %q and serial %q", gtin, serial)
					}
					return tt.passport, tt.passportErr
				},
			)

			response, err := app.Test(httptest.NewRequest(http.MethodGet, tt.path, nil))
			if err != nil {
				t.Fatalf("request failed: %v", err)
			}
			defer response.Body.Close()
			body, err := io.ReadAll(response.Body)
			if err != nil {
				t.Fatalf("read response: %v", err)
			}
			if response.StatusCode != tt.wantStatus {
				t.Errorf("expected status %d, got %d: %s", tt.wantStatus, response.StatusCode, body)
			}
			if tt.wantMessage != "" && !strings.Contains(string(body), tt.wantMessage) {
				t.Errorf("expected response to contain %q, got %s", tt.wantMessage, body)
			}
			if connectCalls != tt.wantConnect || fetchCalls != tt.wantFetch {
				t.Errorf("expected connect/fetch calls %d/%d, got %d/%d", tt.wantConnect, tt.wantFetch, connectCalls, fetchCalls)
			}
			if tt.wantStatus == http.StatusOK && !strings.Contains(string(body), `"passportId":"passport-1"`) {
				t.Errorf("expected serialized passport, got %s", body)
			}
		})
	}
}

type testDBQuerier struct{}

func (testDBQuerier) QueryRow(context.Context, string, ...any) pgx.Row {
	return nil
}
