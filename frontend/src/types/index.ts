// API Types matching Go backend models

export interface DateModel {
  id: number;
  date: string;
  is_active: boolean;
  created_at: string;
}

export interface Timeslot {
  id: number;
  start_time: string;
  end_time: string;
  period: 'Morning' | 'Afternoon' | 'Evening';
  created_at: string;
}

export interface AvailableTimeslot extends Timeslot {
  available_courts: number;
}

export interface Court {
  id: number;
  name: string;
  position: number;
  is_active: boolean;
  created_at: string;
}

export interface AvailableCourt extends Court {
  is_available: boolean;
}

export interface Reservation {
  id: number;
  date_id: number;
  timeslot_id: number;
  court_id: number;
  user_name: string;
  payment_status: 'Pending' | 'Success' | 'Failed';
  idempotency_key: string;
  created_at: string;
  updated_at: string;
  date: DateModel;
  timeslot: Timeslot;
  court: Court;
}

export interface CreateReservationRequest {
  date_id: number;
  timeslot_id: number;
  court_id: number;
  user_name: string;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
  is_existing?: boolean;
}

export interface PaymentResponse {
  message: string;
  data: Reservation;
  transaction_id: string;
}

// Booking state for multi-step flow
export interface BookingState {
  step: 1 | 2 | 3 | 4;
  selectedDate: DateModel | null;
  selectedTimeslot: AvailableTimeslot | null;
  selectedCourt: AvailableCourt | null;
  userName: string;
  reservation: Reservation | null;
}
