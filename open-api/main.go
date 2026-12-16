package main

import (
	"errors"
	"fmt"
	"iter-api/database"
	"iter-api/utils"
	"log"
	"time"

	"github.com/gofiber/contrib/v3/monitor"
	"github.com/gofiber/fiber/v3"
	"github.com/gofiber/fiber/v3/middleware/cors"
	"github.com/gofiber/fiber/v3/middleware/healthcheck"
	"github.com/gofiber/fiber/v3/middleware/logger"
	"github.com/jackc/pgx/v5"
)

func main() {
	app := newApp(database.ConnectToDB, database.GetProductByGTIN)

	// Démarrer le serveur sur le port 7000
	port := 7000
	log.Printf("Starting server on port %d...", port)
	log.Fatal(app.Listen(fmt.Sprintf(":%d", port)))
}

func newApp(
	connectToDB func() (*database.DBConnection, error),
	getPassport func(database.PassportQuerier, string, string) (database.DigitalProductPassport, error),
) *fiber.App {
	app := fiber.New()
	app.Use(logger.New())
	app.Use(cors.New())

	app.Get("/health", healthcheck.New())
	app.Get("/metrics", monitor.New(monitor.Config{APIOnly: true}))

	app.Get("/", func(c fiber.Ctx) error {
		return c.JSON(utils.DefaultMessage)
	})

	app.Get("/api", func(c fiber.Ctx) error {
		return c.JSON(utils.DefaultMessage)
	})

	app.Get("/api/dpp/:gtin?", func(c fiber.Ctx) error {
		gtin := c.Params("gtin")
		if gtin == "" {
			return c.Status(404).JSON(utils.NoRouteMessage)
		}

		db, err := connectToDB()
		if err != nil {
			log.Printf("Error while connecting to db: %e", err)
			return c.Status(503).JSON(utils.InternalServerError)
		}
		passport, err := getPassport(db.CurrentConn, gtin, c.Query("serial"))
		if err != nil {
			if errors.Is(err, pgx.ErrNoRows) {
				return c.Status(404).JSON(utils.NotFoundMessage)
			}
			log.Printf("Error while requesting passport to db: %e", err)
			return c.Status(503).JSON(utils.InternalServerError)
		}
		return c.JSON(passport)
	})

	return app
}
