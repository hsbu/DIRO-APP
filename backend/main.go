package main

import (
	"fmt"
	"log"
	"os"
	"time"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
	"gorm.io/driver/postgres"
	"gorm.io/gorm"
	"gorm.io/gorm/logger"
)

var db *gorm.DB

func main() {
	// Initialize database connection
	initDB()

	// Auto-migrate models
	db.AutoMigrate(&Date{}, &Timeslot{}, &Court{}, &Reservation{}, &User{})

	// Seed initial data
	seedData()

	// Initialize Gin router
	r := gin.Default()

	// Configure CORS for frontend
	r.Use(cors.New(cors.Config{
		AllowOrigins:     []string{"http://localhost:3000", "http://127.0.0.1:3000"},
		AllowMethods:     []string{"GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Accept", "Authorization", "Idempotency-Key"},
		ExposeHeaders:    []string{"Content-Length"},
		AllowCredentials: true,
		MaxAge:           12 * time.Hour,
	}))

	// API Routes
	api := r.Group("/api")
	{
		// Auth routes (public)
		auth := api.Group("/auth")
		{
			auth.POST("/signup", Signup)
			auth.POST("/login", Login)
			auth.GET("/me", AuthMiddleware(), GetCurrentUser)
		}

		// Availability Service - Fast GET queries (public)
		api.GET("/dates", GetDates)
		api.GET("/timeslots", GetTimeslots)
		api.GET("/courts", GetCourts)

		// Booking Service
		api.POST("/reservations", AuthMiddleware(), CreateReservation)
		api.GET("/reservations", AuthMiddleware(), GetUserReservations)
		api.GET("/reservations/:id", GetReservation)
		api.DELETE("/reservations/:id", AuthMiddleware(), CancelReservation)

		// Payment Service (mock payment gateway)
		api.POST("/payment/process", ProcessMockPayment)
		api.POST("/payment/callback", MockPaymentCallback)
	}

	// Health check endpoint
	r.GET("/health", func(c *gin.Context) {
		c.JSON(200, gin.H{"status": "healthy", "time": time.Now()})
	})

	// Start server
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	log.Printf("DIRO Pilates Backend starting on port %s", port)
	r.Run(":" + port)
}

func initDB() {
	dsn := os.Getenv("DATABASE_URL")
	if dsn == "" {
		host := getEnv("DB_HOST", "localhost")
		port := getEnv("DB_PORT", "5432")
		user := getEnv("DB_USER", "postgres")
		password := getEnv("DB_PASSWORD", "postgres")
		dbname := getEnv("DB_NAME", "diro_pilates")

		dsn = fmt.Sprintf("host=%s port=%s user=%s password=%s dbname=%s sslmode=disable",
			host, port, user, password, dbname)
	}

	var err error
	db, err = gorm.Open(postgres.Open(dsn), &gorm.Config{
		Logger: logger.Default.LogMode(logger.Info),
	})
	if err != nil {
		log.Fatalf("Failed to connect to database: %v", err)
	}

	log.Println("Database connected successfully")
}

func getEnv(key, defaultValue string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return defaultValue
}

func seedData() {
	var timeslotCount int64
	db.Model(&Timeslot{}).Count(&timeslotCount)
	if timeslotCount == 0 {
		timeslots := []Timeslot{
			{StartTime: "07:00", EndTime: "08:00", Period: "Morning"},
			{StartTime: "08:00", EndTime: "09:00", Period: "Morning"},
			{StartTime: "09:00", EndTime: "10:00", Period: "Morning"},
			{StartTime: "10:00", EndTime: "11:00", Period: "Morning"},
			{StartTime: "11:00", EndTime: "12:00", Period: "Morning"},
			{StartTime: "13:00", EndTime: "14:00", Period: "Afternoon"},
			{StartTime: "14:00", EndTime: "15:00", Period: "Afternoon"},
			{StartTime: "15:00", EndTime: "16:00", Period: "Afternoon"},
			{StartTime: "16:00", EndTime: "17:00", Period: "Afternoon"},
			{StartTime: "18:00", EndTime: "19:00", Period: "Evening"},
			{StartTime: "19:00", EndTime: "20:00", Period: "Evening"},
			{StartTime: "20:00", EndTime: "21:00", Period: "Evening"},
		}
		db.Create(&timeslots)
		log.Println("Seeded timeslots")
	}

	var courtCount int64
	db.Model(&Court{}).Count(&courtCount)
	if courtCount == 0 {
		courts := []Court{
			{Name: "Court A", Position: 1, IsActive: true},
			{Name: "Court B", Position: 2, IsActive: true},
			{Name: "Court C", Position: 3, IsActive: true},
			{Name: "Court D", Position: 4, IsActive: true},
			{Name: "Court E", Position: 5, IsActive: true},
			{Name: "Court F", Position: 6, IsActive: true},
		}
		db.Create(&courts)
		log.Println("Seeded courts")
	}

	var dateCount int64
	db.Model(&Date{}).Count(&dateCount)
	if dateCount == 0 {
		today := time.Now().Truncate(24 * time.Hour)
		var dates []Date
		for i := 0; i < 14; i++ {
			dates = append(dates, Date{
				Date:     today.AddDate(0, 0, i),
				IsActive: true,
			})
		}
		db.Create(&dates)
		log.Println("Seeded dates for next 14 days")
	}
}
