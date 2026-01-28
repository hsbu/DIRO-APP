const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api';

export interface User {
    id: number;
    email: string;
    name: string;
    created_at: string;
    updated_at: string;
}

export interface AuthResponse {
    token: string;
    user: User;
}

export const authAPI = {
    signup: async (email: string, password: string, name: string): Promise<AuthResponse> => {
        const res = await fetch(`${API_URL}/auth/signup`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password, name })
        });

        const data = await res.json();

        if (!res.ok) {
            throw new Error(data.error || 'Signup failed');
        }

        return data;
    },

    login: async (email: string, password: string): Promise<AuthResponse> => {
        const res = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        const data = await res.json();

        if (!res.ok) {
            throw new Error(data.error || 'Login failed');
        }

        return data;
    },

    getCurrentUser: async (token: string): Promise<{ user: User }> => {
        const res = await fetch(`${API_URL}/auth/me`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        const data = await res.json();

        if (!res.ok) {
            throw new Error(data.error || 'Failed to get user');
        }

        return data;
    }
};

const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    return {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
    };
};

export interface Reservation {
    id: number;
    date_id: number;
    timeslot_id: number;
    court_id: number;
    user_id: number;
    user_name: string;
    payment_status: string;
    created_at: string;
    updated_at: string;
    date: {
        id: number;
        date: string;
        is_active: boolean;
    };
    timeslot: {
        id: number;
        start_time: string;
        end_time: string;
        period: string;
    };
    court: {
        id: number;
        name: string;
        position: number;
        is_active: boolean;
    };
}

export const bookingAPI = {
    getUserBookings: async (): Promise<{ data: Reservation[] }> => {
        const res = await fetch(`${API_URL}/reservations`, {
            headers: getAuthHeaders(),
        });

        const data = await res.json();

        if (!res.ok) {
            throw new Error(data.error || 'Failed to fetch bookings');
        }

        return data;
    },

    getBookingById: async (id: string): Promise<{ data: Reservation }> => {
        const res = await fetch(`${API_URL}/reservations/${id}`, {
            headers: getAuthHeaders(),
        });

        const data = await res.json();

        if (!res.ok) {
            throw new Error(data.error || 'Failed to fetch booking');
        }

        return data;
    },

    cancelBooking: async (id: string): Promise<{ message: string }> => {
        const res = await fetch(`${API_URL}/reservations/${id}`, {
            method: 'DELETE',
            headers: getAuthHeaders(),
        });

        const data = await res.json();

        if (!res.ok) {
            throw new Error(data.error || 'Failed to cancel booking');
        }

        return data;
    },
};
