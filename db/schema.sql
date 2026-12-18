-- ============================================================================
-- BONGDAPHUI (SAN 7 VIET NAM) - POSTGRESQL SCHEMA (15 CORE TABLES)
-- Compatible with PostgreSQL 15+ (Local, Docker, Supabase, Neon)
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- 1. ENUM TYPES
-- ============================================================================

CREATE TYPE player_position AS ENUM ('GK', 'CB', 'W', 'CM', 'ST');
CREATE TYPE club_role AS ENUM ('CAPTAIN', 'VICE', 'MEMBER');
CREATE TYPE rank_tier AS ENUM ('BRONZE', 'SILVER', 'GOLD', 'PLATINUM', 'DIAMOND', 'MASTER');
CREATE TYPE cost_split_type AS ENUM ('50-50', '60-40', '70-30', '80-20', '3-4-5', '2-3-4', 'WINNER_FREE', 'HOST_PAYS', 'WATER');
CREATE TYPE match_request_status AS ENUM ('OPEN', 'MATCHED', 'CANCELLED', 'EXPIRED');
CREATE TYPE match_type_enum AS ENUM ('FRIENDLY', 'TOURNAMENT');
CREATE TYPE match_status AS ENUM ('SCHEDULED', 'PENDING_CONFIRM', 'CONFIRMED', 'DISPUTED', 'CANCELLED');
CREATE TYPE rsvp_status_enum AS ENUM ('GOING', 'ABSENT', 'MAYBE');
CREATE TYPE pitch_type_enum AS ENUM ('7v7', '11v11');
CREATE TYPE day_type_enum AS ENUM ('WEEKDAY', 'WEEKEND', 'ALL');
CREATE TYPE booking_purpose_enum AS ENUM ('FINDING_OPPONENT', 'HAS_OPPONENT', 'INTERNAL');
CREATE TYPE booking_status_enum AS ENUM ('PENDING', 'CONFIRMED', 'CANCELLED');

-- ============================================================================
-- 2. CORE TABLES (15 TABLES)
-- ============================================================================

-- 1. users: Tai khoan cau thu va chu san (dinh danh bang SDT)
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name VARCHAR(120) NOT NULL,
    nickname VARCHAR(80),
    phone VARCHAR(20) NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    avatar_url TEXT,
    position player_position NOT NULL DEFAULT 'CM',
    is_venue_owner BOOLEAN NOT NULL DEFAULT FALSE,
    unpaid_debt_amount INT NOT NULL DEFAULT 0 CHECK (unpaid_debt_amount >= 0),
    guest_ban_until TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. seasons: Mua giai (chu ky 3 thang de reset/nen Rank & vinh danh)
CREATE TABLE seasons (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT FALSE,
    CONSTRAINT chk_seasons_date_range CHECK (end_date > start_date)
);

-- 3. player_stats: Chi so The cau thu (OVR 40-99) theo tung mua giai
CREATE TABLE player_stats (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    season_id UUID NOT NULL REFERENCES seasons(id) ON DELETE CASCADE,
    ovr SMALLINT NOT NULL DEFAULT 60 CHECK (ovr BETWEEN 40 AND 99),
    att SMALLINT NOT NULL DEFAULT 60 CHECK (att BETWEEN 40 AND 99),
    frm SMALLINT NOT NULL DEFAULT 60 CHECK (frm BETWEEN 40 AND 99),
    attn SMALLINT NOT NULL DEFAULT 60 CHECK (attn BETWEEN 40 AND 99),
    fair SMALLINT NOT NULL DEFAULT 80 CHECK (fair BETWEEN 40 AND 99),
    imp SMALLINT NOT NULL DEFAULT 60 CHECK (imp BETWEEN 40 AND 99),
    clu SMALLINT NOT NULL DEFAULT 60 CHECK (clu BETWEEN 40 AND 99),
    matches_played INT NOT NULL DEFAULT 0 CHECK (matches_played >= 0),
    goals INT NOT NULL DEFAULT 0 CHECK (goals >= 0),
    assists INT NOT NULL DEFAULT 0 CHECK (assists >= 0),
    clean_sheets INT NOT NULL DEFAULT 0 CHECK (clean_sheets >= 0),
    mvp_count INT NOT NULL DEFAULT 0 CHECK (mvp_count >= 0),
    unlocked_badges JSONB NOT NULL DEFAULT '[]'::jsonb,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_player_stats_user_season UNIQUE (user_id, season_id)
);

-- 4. clubs: Ho so CLB (Rank Elo, Fair-play & Tai khoan quy VietQR)
CREATE TABLE clubs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(120) NOT NULL,
    logo_url TEXT,
    district VARCHAR(100) NOT NULL,
    elo_points INT NOT NULL DEFAULT 1000 CHECK (elo_points >= 0),
    rank_tier rank_tier NOT NULL DEFAULT 'SILVER',
    fair_play_avg NUMERIC(3, 2) NOT NULL DEFAULT 5.00 CHECK (fair_play_avg BETWEEN 1.00 AND 5.00),
    late_cancel_until TIMESTAMPTZ,
    bank_bin VARCHAR(16),
    bank_account_no VARCHAR(40),
    bank_account_name VARCHAR(120),
    invite_code VARCHAR(10) NOT NULL DEFAULT '100000',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. club_members: Thanh vien CLB (1 cau thu co the tham gia nhieu FC)
CREATE TABLE club_members (
    club_id UUID NOT NULL REFERENCES clubs(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role club_role NOT NULL DEFAULT 'MEMBER',
    is_primary_club BOOLEAN NOT NULL DEFAULT FALSE,
    joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (club_id, user_id)
);

-- 6. venues: Cum san bong (GPS, Google Maps metadata, anh & tien ich)
CREATE TABLE venues (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    name VARCHAR(150) NOT NULL,
    address VARCHAR(255) NOT NULL,
    district VARCHAR(100) NOT NULL,
    latitude DOUBLE PRECISION NOT NULL CHECK (latitude BETWEEN -90 AND 90),
    longitude DOUBLE PRECISION NOT NULL CHECK (longitude BETWEEN -180 AND 180),
    phone VARCHAR(20),
    google_place_id VARCHAR(120),
    google_maps_url TEXT,
    photos JSONB NOT NULL DEFAULT '[]'::jsonb,
    amenities JSONB NOT NULL DEFAULT '[]'::jsonb,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. pitches: San con & lien ket ghep san 7 <-> san 11
CREATE TABLE pitches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    venue_id UUID NOT NULL REFERENCES venues(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    pitch_type pitch_type_enum NOT NULL,
    parent_pitch_id UUID REFERENCES pitches(id) ON DELETE SET NULL,
    surface_type VARCHAR(80) NOT NULL DEFAULT 'Cỏ nhân tạo',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT chk_pitches_no_self_parent CHECK (parent_pitch_id IS NULL OR parent_pitch_id <> id)
);

-- 8. pitch_pricing_rules: Bang gia theo khung gio & khung gio co dinh san 11
CREATE TABLE pitch_pricing_rules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pitch_id UUID NOT NULL REFERENCES pitches(id) ON DELETE CASCADE,
    day_type day_type_enum NOT NULL DEFAULT 'ALL',
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    price_per_slot INT NOT NULL CHECK (price_per_slot >= 0),
    is_exclusive_slot BOOLEAN NOT NULL DEFAULT FALSE,
    CONSTRAINT chk_pricing_time_range CHECK (end_time > start_time)
);

-- 9. bookings: Lich dat san (Tim doi / Da noi bo)
CREATE TABLE bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pitch_id UUID NOT NULL REFERENCES pitches(id) ON DELETE RESTRICT,
    club_id UUID NOT NULL REFERENCES clubs(id) ON DELETE CASCADE,
    booked_by_user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    booking_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    booking_purpose booking_purpose_enum NOT NULL DEFAULT 'FINDING_OPPONENT',
    total_price INT NOT NULL CHECK (total_price >= 0),
    status booking_status_enum NOT NULL DEFAULT 'CONFIRMED',
    note TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_bookings_time_range CHECK (end_time > start_time)
);

-- 10. match_requests: Keo ghep doi (co the gan voi booking san that hoac san ngoai)
CREATE TABLE match_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    host_club_id UUID NOT NULL REFERENCES clubs(id) ON DELETE CASCADE,
    booking_id UUID UNIQUE REFERENCES bookings(id) ON DELETE SET NULL,
    venue_name VARCHAR(150) NOT NULL,
    district VARCHAR(100) NOT NULL,
    kickoff_time TIMESTAMPTZ NOT NULL,
    cost_split cost_split_type NOT NULL DEFAULT '50-50',
    desired_tier rank_tier,
    estimated_pitch_fee INT CHECK (estimated_pitch_fee IS NULL OR estimated_pitch_fee >= 0),
    status match_request_status NOT NULL DEFAULT 'OPEN',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. matches: Tran dau da chot keo, ty so, tien san sau tran & xac nhan 2 chieu
CREATE TABLE matches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    season_id UUID NOT NULL REFERENCES seasons(id) ON DELETE RESTRICT,
    match_request_id UUID UNIQUE REFERENCES match_requests(id) ON DELETE SET NULL,
    booking_id UUID REFERENCES bookings(id) ON DELETE SET NULL,
    home_club_id UUID NOT NULL REFERENCES clubs(id) ON DELETE RESTRICT,
    away_club_id UUID NOT NULL REFERENCES clubs(id) ON DELETE RESTRICT,
    match_type match_type_enum NOT NULL DEFAULT 'FRIENDLY',
    cost_split cost_split_type NOT NULL DEFAULT '50-50',
    kickoff_time TIMESTAMPTZ NOT NULL,
    home_score SMALLINT CHECK (home_score IS NULL OR home_score >= 0),
    away_score SMALLINT CHECK (away_score IS NULL OR away_score >= 0),
    total_pitch_fee INT NOT NULL DEFAULT 0 CHECK (total_pitch_fee >= 0),
    home_fee_due INT CHECK (home_fee_due IS NULL OR home_fee_due >= 0),
    away_fee_due INT CHECK (away_fee_due IS NULL OR away_fee_due >= 0),
    is_ranked BOOLEAN NOT NULL DEFAULT TRUE,
    status match_status NOT NULL DEFAULT 'SCHEDULED',
    confirmed_by_away BOOLEAN NOT NULL DEFAULT FALSE,
    auto_confirm_at TIMESTAMPTZ,
    cancelled_by_club_id UUID REFERENCES clubs(id) ON DELETE SET NULL,
    cancelled_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_matches_distinct_clubs CHECK (home_club_id <> away_club_id)
);

-- 12. club_elo_history: Nhat ky bien dong Elo (cong/tru tran hoac phat huy keo < 6h)
CREATE TABLE club_elo_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    club_id UUID NOT NULL REFERENCES clubs(id) ON DELETE CASCADE,
    match_id UUID REFERENCES matches(id) ON DELETE SET NULL,
    elo_before INT NOT NULL CHECK (elo_before >= 0),
    elo_change INT NOT NULL,
    elo_after INT NOT NULL CHECK (elo_after >= 0),
    reason VARCHAR(120) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 13. match_attendances: Diem danh 1 cham & chia tien VietQR sau tran
-- PK (match_id, user_id) chan cung viec 1 cau thu da cho ca 2 FC trong cung 1 tran
CREATE TABLE match_attendances (
    match_id UUID NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    club_id UUID NOT NULL REFERENCES clubs(id) ON DELETE CASCADE,
    rsvp_status rsvp_status_enum NOT NULL DEFAULT 'GOING',
    goals SMALLINT NOT NULL DEFAULT 0 CHECK (goals >= 0),
    assists SMALLINT NOT NULL DEFAULT 0 CHECK (assists >= 0),
    is_mvp BOOLEAN NOT NULL DEFAULT FALSE,
    fee_share_amount INT NOT NULL DEFAULT 0 CHECK (fee_share_amount >= 0),
    is_paid BOOLEAN NOT NULL DEFAULT FALSE,
    paid_at TIMESTAMPTZ,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (match_id, user_id)
);

-- 14. match_votes: Binh chon MVP & tang Tag ky nang sau tran
CREATE TABLE match_votes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    match_id UUID NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
    voter_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    target_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    vote_type VARCHAR(40) NOT NULL CHECK (
        vote_type IN (
            'MVP',
            'TAG_MAY_CHAY',
            'TAG_TUONG_THEP',
            'TAG_VUA_KIEN_TAO',
            'TAG_SAT_THU',
            'TAG_NGUOI_NHEN',
            'TAG_NHAC_TRUONG'
        )
    ),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_match_votes_once_per_type UNIQUE (match_id, voter_id, vote_type),
    CONSTRAINT chk_match_votes_no_self CHECK (voter_id <> target_user_id)
);

-- 15. club_reviews: Cham diem Fair-play (1-5 sao) cheo giua 2 CLB sau tran
CREATE TABLE club_reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    match_id UUID NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
    reviewer_club_id UUID NOT NULL REFERENCES clubs(id) ON DELETE CASCADE,
    target_club_id UUID NOT NULL REFERENCES clubs(id) ON DELETE CASCADE,
    fair_play_score SMALLINT NOT NULL CHECK (fair_play_score BETWEEN 1 AND 5),
    comment TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_club_reviews_once UNIQUE (match_id, reviewer_club_id, target_club_id),
    CONSTRAINT chk_club_reviews_distinct CHECK (reviewer_club_id <> target_club_id)
);

-- ============================================================================
-- 3. PRIORITY INDEXES
-- ============================================================================

-- Priority indexes requested for matchmaking & club leaderboard
CREATE INDEX idx_match_requests_district_status_kickoff
    ON match_requests (district, status, kickoff_time);

CREATE INDEX idx_clubs_district_elo
    ON clubs (district, elo_points DESC);

-- Guarantee at most 1 active season
CREATE UNIQUE INDEX idx_seasons_single_active
    ON seasons (is_active)
    WHERE is_active = TRUE;

-- Multi-club membership lookup & strictly 1 Captain per club
CREATE INDEX idx_club_members_user
    ON club_members (user_id);

CREATE UNIQUE INDEX idx_club_members_single_captain
    ON club_members (club_id)
    WHERE role = 'CAPTAIN';

-- Geo bounding-box & district search for venues
CREATE INDEX idx_venues_district_geo
    ON venues (district, latitude, longitude)
    WHERE is_active = TRUE;

-- Pitch hierarchy (7v7 <-> 11v11) & pricing rules
CREATE INDEX idx_pitches_venue_parent
    ON pitches (venue_id, parent_pitch_id);

CREATE INDEX idx_pitch_pricing_pitch_day
    ON pitch_pricing_rules (pitch_id, day_type, start_time, end_time);

-- Fast slot availability lookup
CREATE INDEX idx_bookings_pitch_date_slot
    ON bookings (pitch_id, booking_date, start_time, end_time)
    WHERE status <> 'CANCELLED';

-- Anti-cheat: max 2 ranked matches/month between any 2 clubs & 24h auto-confirm cron
CREATE INDEX idx_matches_clubs_kickoff
    ON matches (home_club_id, away_club_id, kickoff_time);

CREATE INDEX idx_matches_auto_confirm
    ON matches (auto_confirm_at)
    WHERE status = 'PENDING_CONFIRM';

-- Attendance counting (>= 7 GOING rule) & Elo history timeline
CREATE INDEX idx_match_attendances_match_club_rsvp
    ON match_attendances (match_id, club_id, rsvp_status);

CREATE INDEX idx_club_elo_history_club_created
    ON club_elo_history (club_id, created_at DESC);

-- ============================================================================
-- 4. UTILITY SQL FUNCTIONS (GPS RADIUS & 7v7/11v11 CROSS-LOCK)
-- ============================================================================

-- Calculate distance in kilometers between 2 GPS coordinates (Haversine formula)
CREATE OR REPLACE FUNCTION calculate_distance_km(
    lat1 DOUBLE PRECISION,
    lon1 DOUBLE PRECISION,
    lat2 DOUBLE PRECISION,
    lon2 DOUBLE PRECISION
)
RETURNS DOUBLE PRECISION
LANGUAGE sql
IMMUTABLE
STRICT
AS $$
    SELECT 2.0 * 6371.0 * ASIN(
        SQRT(
            LEAST(
                1.0,
                POWER(SIN(RADIANS(lat2 - lat1) / 2.0), 2)
                + COS(RADIANS(lat1))
                * COS(RADIANS(lat2))
                * POWER(SIN(RADIANS(lon2 - lon1) / 2.0), 2)
            )
        )
    );
$$;

-- Check pitch availability with 7v7 <-> 11v11 cross-locking and exclusive 11v11 slots
CREATE OR REPLACE FUNCTION check_pitch_availability(
    p_pitch_id UUID,
    p_date DATE,
    p_start TIME,
    p_end TIME
)
RETURNS BOOLEAN
LANGUAGE plpgsql
STABLE
STRICT
AS $$
DECLARE
    v_pitch pitches%ROWTYPE;
    v_day_type day_type_enum;
    v_has_conflict BOOLEAN := FALSE;
BEGIN
    IF p_end <= p_start THEN
        RETURN FALSE;
    END IF;

    SELECT p.*
    INTO v_pitch
    FROM pitches p
    JOIN venues v ON v.id = p.venue_id
    WHERE p.id = p_pitch_id
      AND p.is_active = TRUE
      AND v.is_active = TRUE;

    IF NOT FOUND THEN
        RETURN FALSE;
    END IF;

    v_day_type := CASE
        WHEN EXTRACT(ISODOW FROM p_date) IN (6, 7) THEN 'WEEKEND'::day_type_enum
        ELSE 'WEEKDAY'::day_type_enum
    END;

    -- 1. Check direct booking conflict on the requested pitch
    SELECT EXISTS (
        SELECT 1
        FROM bookings b
        WHERE b.pitch_id = p_pitch_id
          AND b.booking_date = p_date
          AND b.status <> 'CANCELLED'
          AND b.start_time < p_end
          AND b.end_time > p_start
    ) INTO v_has_conflict;

    IF v_has_conflict THEN
        RETURN FALSE;
    END IF;

    -- 2. If booking 11v11, ensure none of its child 7v7 pitches are booked in that slot
    IF v_pitch.pitch_type = '11v11' THEN
        SELECT EXISTS (
            SELECT 1
            FROM bookings b
            JOIN pitches child ON child.id = b.pitch_id
            WHERE child.parent_pitch_id = p_pitch_id
              AND b.booking_date = p_date
              AND b.status <> 'CANCELLED'
              AND b.start_time < p_end
              AND b.end_time > p_start
        ) INTO v_has_conflict;

        IF v_has_conflict THEN
            RETURN FALSE;
        END IF;
    END IF;

    -- 3. If booking 7v7 linked to a parent 11v11 pitch, check parent booking & exclusive 11v11 slots
    IF v_pitch.pitch_type = '7v7' AND v_pitch.parent_pitch_id IS NOT NULL THEN
        SELECT EXISTS (
            SELECT 1
            FROM bookings b
            WHERE b.pitch_id = v_pitch.parent_pitch_id
              AND b.booking_date = p_date
              AND b.status <> 'CANCELLED'
              AND b.start_time < p_end
              AND b.end_time > p_start
        ) INTO v_has_conflict;

        IF v_has_conflict THEN
            RETURN FALSE;
        END IF;

        SELECT EXISTS (
            SELECT 1
            FROM pitch_pricing_rules r
            WHERE r.pitch_id = v_pitch.parent_pitch_id
              AND r.is_exclusive_slot = TRUE
              AND r.day_type IN (v_day_type, 'ALL')
              AND r.start_time < p_end
              AND r.end_time > p_start
        ) INTO v_has_conflict;

        IF v_has_conflict THEN
            RETURN FALSE;
        END IF;
    END IF;

    RETURN TRUE;
END;
$$;
