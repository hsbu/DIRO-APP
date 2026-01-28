CREATE TABLE dates (
    id SERIAL PRIMARY KEY,
    date DATE NOT NULL UNIQUE,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


CREATE TABLE timeslots (
    id SERIAL PRIMARY KEY,
    start_time VARCHAR(5) NOT NULL,  
    end_time VARCHAR(5) NOT NULL,    
    period VARCHAR(20) NOT NULL,     
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE courts (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    position INT NOT NULL,  
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_email ON users(email);

CREATE TABLE reservations (
    id SERIAL PRIMARY KEY,
    date_id INT REFERENCES dates(id) ON DELETE CASCADE,
    timeslot_id INT REFERENCES timeslots(id) ON DELETE CASCADE,
    court_id INT REFERENCES courts(id) ON DELETE CASCADE,
    user_id INT REFERENCES users(id),
    user_name VARCHAR(100) NOT NULL,
    payment_status VARCHAR(20) DEFAULT 'Pending',
    idempotency_key VARCHAR(255) UNIQUE,
    deleted_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(date_id, timeslot_id, court_id)
);

CREATE INDEX idx_reservations_date ON reservations(date_id);
CREATE INDEX idx_reservations_timeslot ON reservations(timeslot_id);
CREATE INDEX idx_reservations_user ON reservations(user_id);
CREATE INDEX idx_reservations_deleted ON reservations(deleted_at);
CREATE INDEX idx_dates_date ON dates(date);
CREATE INDEX idx_dates_active ON dates(is_active);

INSERT INTO timeslots (start_time, end_time, period) VALUES
    ('07:00', '08:00', 'Morning'),
    ('08:00', '09:00', 'Morning'),
    ('09:00', '10:00', 'Morning'),
    ('10:00', '11:00', 'Morning'),
    ('11:00', '12:00', 'Morning'),
    ('13:00', '14:00', 'Afternoon'),
    ('14:00', '15:00', 'Afternoon'),
    ('15:00', '16:00', 'Afternoon'),
    ('16:00', '17:00', 'Afternoon'),
    ('18:00', '19:00', 'Evening'),
    ('19:00', '20:00', 'Evening'),
    ('20:00', '21:00', 'Evening');

INSERT INTO courts (name, position) VALUES
    ('Court A', 1),
    ('Court B', 2),
    ('Court C', 3),
    ('Court D', 4),
    ('Court E', 5),
    ('Court F', 6);

INSERT INTO dates (date) VALUES
    (CURRENT_DATE),
    (CURRENT_DATE + INTERVAL '1 day'),
    (CURRENT_DATE + INTERVAL '2 days'),
    (CURRENT_DATE + INTERVAL '3 days'),
    (CURRENT_DATE + INTERVAL '4 days'),
    (CURRENT_DATE + INTERVAL '5 days'),
    (CURRENT_DATE + INTERVAL '6 days'),
    (CURRENT_DATE + INTERVAL '7 days'),
    (CURRENT_DATE + INTERVAL '8 days'),
    (CURRENT_DATE + INTERVAL '9 days'),
    (CURRENT_DATE + INTERVAL '10 days'),
    (CURRENT_DATE + INTERVAL '11 days'),
    (CURRENT_DATE + INTERVAL '12 days'),
    (CURRENT_DATE + INTERVAL '13 days');
