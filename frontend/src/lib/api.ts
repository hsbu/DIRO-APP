import axios from 'axios';
import {
    DateModel,
    AvailableTimeslot,
    AvailableCourt,
    Reservation,
    CreateReservationRequest,
    ApiResponse,
    PaymentResponse,
} from '@/types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Availability Service
export const getDates = async (): Promise<DateModel[]> => {
    const response = await api.get<ApiResponse<DateModel[]>>('/dates');
    return response.data.data;
};

export const getTimeslots = async (dateId: number): Promise<AvailableTimeslot[]> => {
    const response = await api.get<ApiResponse<AvailableTimeslot[]>>('/timeslots', {
        params: { date_id: dateId },
    });
    return response.data.data;
};

export const getCourts = async (dateId: number, timeslotId: number): Promise<AvailableCourt[]> => {
    const response = await api.get<ApiResponse<AvailableCourt[]>>('/courts', {
        params: { date_id: dateId, timeslot_id: timeslotId },
    });
    return response.data.data;
};

// Booking Service
export const createReservation = async (
    data: CreateReservationRequest,
    idempotencyKey?: string
): Promise<ApiResponse<Reservation>> => {
    const response = await api.post<ApiResponse<Reservation>>('/reservations', data, {
        headers: idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {},
    });
    return response.data;
};

export const getReservation = async (id: number): Promise<Reservation> => {
    const response = await api.get<ApiResponse<Reservation>>(`/reservations/${id}`);
    return response.data.data;
};

// Payment Service
export const processPayment = async (reservationId: number): Promise<PaymentResponse> => {
    const response = await api.post<PaymentResponse>('/payment/process', {
        reservation_id: reservationId,
    });
    return response.data;
};
