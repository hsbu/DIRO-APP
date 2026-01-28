package main

import (
	"time"

	"gorm.io/gorm"
)

type Date struct {
	ID        uint      `json:"id" gorm:"primaryKey"`
	Date      time.Time `json:"date" gorm:"type:date;uniqueIndex"`
	IsActive  bool      `json:"is_active" gorm:"default:true"`
	CreatedAt time.Time `json:"created_at"`
}

type Timeslot struct {
	ID        uint      `json:"id" gorm:"primaryKey"`
	StartTime string    `json:"start_time" gorm:"size:5"`
	EndTime   string    `json:"end_time" gorm:"size:5"`
	Period    string    `json:"period" gorm:"size:20"` 
	CreatedAt time.Time `json:"created_at"`
}

type Court struct {
	ID        uint      `json:"id" gorm:"primaryKey"`
	Name      string    `json:"name" gorm:"size:50"`
	Position  int       `json:"position"` 
	IsActive  bool      `json:"is_active" gorm:"default:true"`
	CreatedAt time.Time `json:"created_at"`
}

type Reservation struct {
	ID             uint           `json:"id" gorm:"primaryKey"`
	DateID         uint           `json:"date_id" gorm:"index"`
	TimeslotID     uint           `json:"timeslot_id" gorm:"index"`
	CourtID        uint           `json:"court_id"`
	UserID         *uint          `json:"user_id" gorm:"index"` 
	UserName       string         `json:"user_name" gorm:"size:100"`
	PaymentStatus  string         `json:"payment_status" gorm:"size:20;default:Pending"` // Pending, Success, Failed
	IdempotencyKey string         `json:"idempotency_key" gorm:"size:255;uniqueIndex"`
	DeletedAt      gorm.DeletedAt `json:"deleted_at" gorm:"index"` 
	CreatedAt      time.Time      `json:"created_at"`
	UpdatedAt      time.Time      `json:"updated_at"`

	Date     Date     `json:"date" gorm:"foreignKey:DateID"`
	Timeslot Timeslot `json:"timeslot" gorm:"foreignKey:TimeslotID"`
	Court    Court    `json:"court" gorm:"foreignKey:CourtID"`
	User     *User    `json:"user,omitempty" gorm:"foreignKey:UserID"`
}

type CreateReservationRequest struct {
	DateID     uint   `json:"date_id" binding:"required"`
	TimeslotID uint   `json:"timeslot_id" binding:"required"`
	CourtID    uint   `json:"court_id" binding:"required"`
	UserName   string `json:"user_name" binding:"required"`
}

type PaymentCallbackRequest struct {
	ReservationID uint   `json:"reservation_id" binding:"required"`
	Status        string `json:"status" binding:"required"` // Success, Failed
	TransactionID string `json:"transaction_id"`
}

type AvailableTimeslotResponse struct {
	Timeslot
	AvailableCourts int `json:"available_courts"`
}
type AvailableCourtResponse struct {
	Court
	IsAvailable bool `json:"is_available"`
}

type User struct {
	ID           uint      `json:"id" gorm:"primaryKey"`
	Email        string    `json:"email" gorm:"size:255;uniqueIndex;not null"`
	PasswordHash string    `json:"-" gorm:"size:255;not null"` // Never expose in JSON
	Name         string    `json:"name" gorm:"size:100;not null"`
	CreatedAt    time.Time `json:"created_at"`
	UpdatedAt    time.Time `json:"updated_at"`
}

type SignupRequest struct {
	Email    string `json:"email" binding:"required,email"`
	Password string `json:"password" binding:"required,min=6"`
	Name     string `json:"name" binding:"required"`
}

type LoginRequest struct {
	Email    string `json:"email" binding:"required,email"`
	Password string `json:"password" binding:"required"`
}

type AuthResponse struct {
	Token string `json:"token"`
	User  User   `json:"user"`
}
