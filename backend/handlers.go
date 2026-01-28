package main

import (
	"errors"
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"gorm.io/gorm"
	"gorm.io/gorm/clause"
)

// ==================== AVAILABILITY SERVICE ====================
// Fast GET queries for dates, timeslots, and courts

// GET /api/dates
func GetDates(c *gin.Context) {
	var dates []Date
	result := db.Where("is_active = ?", true).Order("date ASC").Find(&dates)
	if result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch dates"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": dates})
}

// GET /api/timeslots?date_id=X
func GetTimeslots(c *gin.Context) {
	dateIDStr := c.Query("date_id")
	if dateIDStr == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "date_id is required"})
		return
	}

	dateID, err := strconv.ParseUint(dateIDStr, 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid date_id"})
		return
	}

	var date Date
	if err := db.First(&date, dateID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Date not found"})
		return
	}

	var timeslots []Timeslot
	db.Order("start_time ASC").Find(&timeslots)

	var responses []AvailableTimeslotResponse
	for _, ts := range timeslots {
		var bookedCount int64
		db.Model(&Reservation{}).
			Where("date_id = ? AND timeslot_id = ? AND deleted_at IS NULL", dateID, ts.ID).
			Count(&bookedCount)

		var totalCourts int64
		db.Model(&Court{}).Where("is_active = ?", true).Count(&totalCourts)

		responses = append(responses, AvailableTimeslotResponse{
			Timeslot:        ts,
			AvailableCourts: int(totalCourts - bookedCount),
		})
	}

	c.JSON(http.StatusOK, gin.H{"data": responses})
}

// GET /api/courts?date_id=X&timeslot_id=Y
func GetCourts(c *gin.Context) {
	dateIDStr := c.Query("date_id")
	timeslotIDStr := c.Query("timeslot_id")

	if dateIDStr == "" || timeslotIDStr == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "date_id and timeslot_id are required"})
		return
	}

	dateID, err := strconv.ParseUint(dateIDStr, 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid date_id"})
		return
	}

	timeslotID, err := strconv.ParseUint(timeslotIDStr, 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid timeslot_id"})
		return
	}

	var courts []Court
	db.Where("is_active = ?", true).Order("position ASC").Find(&courts)

	var bookedCourtIDs []uint
	db.Model(&Reservation{}).
		Where("date_id = ? AND timeslot_id = ? AND deleted_at IS NULL", dateID, timeslotID).
		Pluck("court_id", &bookedCourtIDs)

	bookedMap := make(map[uint]bool)
	for _, id := range bookedCourtIDs {
		bookedMap[id] = true
	}

	var responses []AvailableCourtResponse
	for _, court := range courts {
		responses = append(responses, AvailableCourtResponse{
			Court:       court,
			IsAvailable: !bookedMap[court.ID],
		})
	}

	c.JSON(http.StatusOK, gin.H{"data": responses})
}

// ==================== BOOKING SERVICE ====================
// POST reservations with locking and payment integration

// POST /api/reservations
func CreateReservation(c *gin.Context) {
	var req CreateReservationRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Get or generate idempotency key
	idempotencyKey := c.GetHeader("Idempotency-Key")
	if idempotencyKey == "" {
		idempotencyKey = uuid.New().String()
	}

	// Check for existing reservation with same idempotency key
	var existingReservation Reservation
	if err := db.Where("idempotency_key = ?", idempotencyKey).First(&existingReservation).Error; err == nil {
		// Return existing reservation (idempotent behavior)
		db.Preload("Date").Preload("Timeslot").Preload("Court").First(&existingReservation, existingReservation.ID)
		c.JSON(http.StatusOK, gin.H{
			"message":     "Reservation already exists",
			"data":        existingReservation,
			"is_existing": true,
		})
		return
	}

	var reservation Reservation

	// Use database transaction with pessimistic locking
	err := db.Transaction(func(tx *gorm.DB) error {
		// Verify date exists and is active
		var date Date
		if err := tx.First(&date, req.DateID).Error; err != nil {
			return errors.New("date not found")
		}
		if !date.IsActive {
			return errors.New("date is not available")
		}

		// Verify timeslot exists
		var timeslot Timeslot
		if err := tx.First(&timeslot, req.TimeslotID).Error; err != nil {
			return errors.New("timeslot not found")
		}

		// Lock the court row for update (pessimistic locking)
		var court Court
		if err := tx.Clauses(clause.Locking{Strength: "UPDATE"}).
			First(&court, req.CourtID).Error; err != nil {
			return errors.New("court not found")
		}
		if !court.IsActive {
			return errors.New("court is not available")
		}

		// Check if this slot is already booked
		var existingBooking Reservation
		if err := tx.Where("date_id = ? AND timeslot_id = ? AND court_id = ? AND deleted_at IS NULL",
			req.DateID, req.TimeslotID, req.CourtID).First(&existingBooking).Error; err == nil {
			return errors.New("this court is already booked for the selected time")
		}

		// Get authenticated user
		userID, exists := c.Get("user_id")
		if !exists {
			return errors.New("user not authenticated")
		}

		var user User
		if err := tx.First(&user, userID).Error; err != nil {
			return errors.New("user not found")
		}

		// Create the reservation with PENDING status
		userIDUint := userID.(uint)
		reservation = Reservation{
			DateID:         req.DateID,
			TimeslotID:     req.TimeslotID,
			CourtID:        req.CourtID,
			UserID:         &userIDUint,
			UserName:       user.Name,
			PaymentStatus:  "Pending",
			IdempotencyKey: idempotencyKey,
		}

		if err := tx.Create(&reservation).Error; err != nil {
			return errors.New("failed to create reservation")
		}

		return nil
	})

	if err != nil {
		c.JSON(http.StatusConflict, gin.H{"error": err.Error()})
		return
	}

	// Load relations for response
	db.Preload("Date").Preload("Timeslot").Preload("Court").Preload("User").First(&reservation, reservation.ID)

	c.JSON(http.StatusCreated, gin.H{
		"message": "Reservation created successfully",
		"data":    reservation,
	})
}

// GET /api/reservations 
func GetUserReservations(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	var reservations []Reservation
	if err := db.Where("user_id = ?", userID).
		Preload("Date").
		Preload("Timeslot").
		Preload("Court").
		Order("created_at DESC").
		Find(&reservations).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch reservations"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": reservations})
}

// GET /api/reservations/:id
func GetReservation(c *gin.Context) {
	id := c.Param("id")

	var reservation Reservation
	if err := db.Preload("Date").Preload("Timeslot").Preload("Court").First(&reservation, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Reservation not found"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": reservation})
}

// POST /api/payment/callback
func MockPaymentCallback(c *gin.Context) {
	var req PaymentCallbackRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Validate status
	if req.Status != "Success" && req.Status != "Failed" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Status must be 'Success' or 'Failed'"})
		return
	}

	// Update reservation status
	var reservation Reservation
	if err := db.First(&reservation, req.ReservationID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Reservation not found"})
		return
	}

	reservation.PaymentStatus = req.Status
	db.Save(&reservation)

	// Load relations for response
	db.Preload("Date").Preload("Timeslot").Preload("Court").First(&reservation, reservation.ID)

	c.JSON(http.StatusOK, gin.H{
		"message": "Payment status updated",
		"data":    reservation,
	})
}

// POST /api/payment/process
func ProcessMockPayment(c *gin.Context) {
	var req struct {
		ReservationID uint `json:"reservation_id" binding:"required"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Verify reservation exists and is pending
	var reservation Reservation
	if err := db.First(&reservation, req.ReservationID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Reservation not found"})
		return
	}

	if reservation.PaymentStatus != "Pending" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Reservation is not in pending status"})
		return
	}

	// Simulate payment processing (always succeeds in mock)
	reservation.PaymentStatus = "Success"
	db.Save(&reservation)

	// Load relations for response
	db.Preload("Date").Preload("Timeslot").Preload("Court").First(&reservation, reservation.ID)

	c.JSON(http.StatusOK, gin.H{
		"message":        "Payment processed successfully",
		"data":           reservation,
		"transaction_id": uuid.New().String(),
	})
}

// DELETE /api/reservations/:id
func CancelReservation(c *gin.Context) {
	id := c.Param("id")

	var reservation Reservation
	if err := db.First(&reservation, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Reservation not found"})
		return
	}

	// Soft delete
	db.Delete(&reservation)

	c.JSON(http.StatusOK, gin.H{"message": "Reservation cancelled successfully"})
}
