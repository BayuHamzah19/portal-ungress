--
-- PostgreSQL database dump
--

\restrict XoQWlNtisr0jSG4tbIi39mT2fUFYcTXJbYcV9g6OMj5YvcnZQLtGN4e2M0bcM8v

-- Dumped from database version 18.1
-- Dumped by pg_dump version 18.1

-- Started on 2026-01-12 17:41:39

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- TOC entry 246 (class 1259 OID 18245)
-- Name: academic_periods; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.academic_periods (
    id uuid NOT NULL,
    academic_year_id uuid NOT NULL,
    semester character varying(255) NOT NULL,
    code character varying(255) NOT NULL,
    is_active boolean DEFAULT false NOT NULL,
    start_date date,
    end_date date,
    created_at timestamp(0) without time zone,
    updated_at timestamp(0) without time zone
);


ALTER TABLE public.academic_periods OWNER TO postgres;

--
-- TOC entry 245 (class 1259 OID 18234)
-- Name: academic_years; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.academic_years (
    id uuid NOT NULL,
    year character varying(255) NOT NULL,
    is_active boolean DEFAULT false NOT NULL,
    created_at timestamp(0) without time zone,
    updated_at timestamp(0) without time zone
);


ALTER TABLE public.academic_years OWNER TO postgres;

--
-- TOC entry 241 (class 1259 OID 18140)
-- Name: announcements; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.announcements (
    id uuid NOT NULL,
    title character varying(255) NOT NULL,
    content text NOT NULL,
    target character varying(255),
    created_at timestamp(0) without time zone,
    updated_at timestamp(0) without time zone
);


ALTER TABLE public.announcements OWNER TO postgres;

--
-- TOC entry 225 (class 1259 OID 17920)
-- Name: cache; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.cache (
    key character varying(255) NOT NULL,
    value text NOT NULL,
    expiration integer NOT NULL
);


ALTER TABLE public.cache OWNER TO postgres;

--
-- TOC entry 226 (class 1259 OID 17930)
-- Name: cache_locks; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.cache_locks (
    key character varying(255) NOT NULL,
    owner character varying(255) NOT NULL,
    expiration integer NOT NULL
);


ALTER TABLE public.cache_locks OWNER TO postgres;

--
-- TOC entry 238 (class 1259 OID 18077)
-- Name: courses; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.courses (
    id uuid NOT NULL,
    code character varying(255) NOT NULL,
    name character varying(255) NOT NULL,
    sks integer NOT NULL,
    department_id uuid NOT NULL,
    created_at timestamp(0) without time zone,
    updated_at timestamp(0) without time zone,
    major_id uuid
);


ALTER TABLE public.courses OWNER TO postgres;

--
-- TOC entry 235 (class 1259 OID 18016)
-- Name: departments; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.departments (
    id uuid NOT NULL,
    name character varying(255) NOT NULL,
    faculty_id uuid NOT NULL,
    created_at timestamp(0) without time zone,
    updated_at timestamp(0) without time zone
);


ALTER TABLE public.departments OWNER TO postgres;

--
-- TOC entry 240 (class 1259 OID 18120)
-- Name: enrollments; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.enrollments (
    id uuid NOT NULL,
    student_id uuid NOT NULL,
    schedule_id uuid NOT NULL,
    grade double precision,
    created_at timestamp(0) without time zone,
    updated_at timestamp(0) without time zone
);


ALTER TABLE public.enrollments OWNER TO postgres;

--
-- TOC entry 234 (class 1259 OID 18007)
-- Name: faculties; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.faculties (
    id uuid NOT NULL,
    name character varying(255) NOT NULL,
    created_at timestamp(0) without time zone,
    updated_at timestamp(0) without time zone
);


ALTER TABLE public.faculties OWNER TO postgres;

--
-- TOC entry 231 (class 1259 OID 17971)
-- Name: failed_jobs; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.failed_jobs (
    id bigint NOT NULL,
    uuid character varying(255) NOT NULL,
    connection text NOT NULL,
    queue text NOT NULL,
    payload text NOT NULL,
    exception text NOT NULL,
    failed_at timestamp(0) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.failed_jobs OWNER TO postgres;

--
-- TOC entry 230 (class 1259 OID 17970)
-- Name: failed_jobs_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.failed_jobs_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.failed_jobs_id_seq OWNER TO postgres;

--
-- TOC entry 5248 (class 0 OID 0)
-- Dependencies: 230
-- Name: failed_jobs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.failed_jobs_id_seq OWNED BY public.failed_jobs.id;


--
-- TOC entry 229 (class 1259 OID 17956)
-- Name: job_batches; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.job_batches (
    id character varying(255) NOT NULL,
    name character varying(255) NOT NULL,
    total_jobs integer NOT NULL,
    pending_jobs integer NOT NULL,
    failed_jobs integer NOT NULL,
    failed_job_ids text NOT NULL,
    options text,
    cancelled_at integer,
    created_at integer NOT NULL,
    finished_at integer
);


ALTER TABLE public.job_batches OWNER TO postgres;

--
-- TOC entry 228 (class 1259 OID 17941)
-- Name: jobs; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.jobs (
    id bigint NOT NULL,
    queue character varying(255) NOT NULL,
    payload text NOT NULL,
    attempts smallint NOT NULL,
    reserved_at integer,
    available_at integer NOT NULL,
    created_at integer NOT NULL
);


ALTER TABLE public.jobs OWNER TO postgres;

--
-- TOC entry 227 (class 1259 OID 17940)
-- Name: jobs_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.jobs_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.jobs_id_seq OWNER TO postgres;

--
-- TOC entry 5249 (class 0 OID 0)
-- Dependencies: 227
-- Name: jobs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.jobs_id_seq OWNED BY public.jobs.id;


--
-- TOC entry 236 (class 1259 OID 18031)
-- Name: lecturers; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.lecturers (
    id uuid NOT NULL,
    nidn character varying(255) NOT NULL,
    name character varying(255) NOT NULL,
    user_id bigint NOT NULL,
    created_at timestamp(0) without time zone,
    updated_at timestamp(0) without time zone,
    phone character varying(255),
    address text
);


ALTER TABLE public.lecturers OWNER TO postgres;

--
-- TOC entry 244 (class 1259 OID 18211)
-- Name: majors; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.majors (
    id uuid NOT NULL,
    name character varying(255) NOT NULL,
    department_id uuid NOT NULL,
    created_at timestamp(0) without time zone,
    updated_at timestamp(0) without time zone
);


ALTER TABLE public.majors OWNER TO postgres;

--
-- TOC entry 243 (class 1259 OID 18188)
-- Name: managers; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.managers (
    id uuid NOT NULL,
    name character varying(255) NOT NULL,
    user_id bigint NOT NULL,
    department_id uuid NOT NULL,
    created_at timestamp(0) without time zone,
    updated_at timestamp(0) without time zone,
    phone character varying(255),
    address text
);


ALTER TABLE public.managers OWNER TO postgres;

--
-- TOC entry 220 (class 1259 OID 17874)
-- Name: migrations; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.migrations (
    id integer NOT NULL,
    migration character varying(255) NOT NULL,
    batch integer NOT NULL
);


ALTER TABLE public.migrations OWNER TO postgres;

--
-- TOC entry 219 (class 1259 OID 17873)
-- Name: migrations_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.migrations_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.migrations_id_seq OWNER TO postgres;

--
-- TOC entry 5250 (class 0 OID 0)
-- Dependencies: 219
-- Name: migrations_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.migrations_id_seq OWNED BY public.migrations.id;


--
-- TOC entry 223 (class 1259 OID 17899)
-- Name: password_reset_tokens; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.password_reset_tokens (
    email character varying(255) NOT NULL,
    token character varying(255) NOT NULL,
    created_at timestamp(0) without time zone
);


ALTER TABLE public.password_reset_tokens OWNER TO postgres;

--
-- TOC entry 233 (class 1259 OID 17990)
-- Name: personal_access_tokens; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.personal_access_tokens (
    id bigint NOT NULL,
    tokenable_type character varying(255) NOT NULL,
    tokenable_id bigint NOT NULL,
    name text NOT NULL,
    token character varying(64) NOT NULL,
    abilities text,
    last_used_at timestamp(0) without time zone,
    expires_at timestamp(0) without time zone,
    created_at timestamp(0) without time zone,
    updated_at timestamp(0) without time zone
);


ALTER TABLE public.personal_access_tokens OWNER TO postgres;

--
-- TOC entry 232 (class 1259 OID 17989)
-- Name: personal_access_tokens_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.personal_access_tokens_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.personal_access_tokens_id_seq OWNER TO postgres;

--
-- TOC entry 5251 (class 0 OID 0)
-- Dependencies: 232
-- Name: personal_access_tokens_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.personal_access_tokens_id_seq OWNED BY public.personal_access_tokens.id;


--
-- TOC entry 239 (class 1259 OID 18096)
-- Name: schedules; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.schedules (
    id uuid NOT NULL,
    course_id uuid NOT NULL,
    lecturer_id uuid NOT NULL,
    day character varying(255) NOT NULL,
    start_time character varying(255) NOT NULL,
    end_time character varying(255) NOT NULL,
    room character varying(255) NOT NULL,
    created_at timestamp(0) without time zone,
    updated_at timestamp(0) without time zone
);


ALTER TABLE public.schedules OWNER TO postgres;

--
-- TOC entry 224 (class 1259 OID 17908)
-- Name: sessions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.sessions (
    id character varying(255) NOT NULL,
    user_id bigint,
    ip_address character varying(45),
    user_agent text,
    payload text NOT NULL,
    last_activity integer NOT NULL
);


ALTER TABLE public.sessions OWNER TO postgres;

--
-- TOC entry 237 (class 1259 OID 18051)
-- Name: students; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.students (
    id uuid NOT NULL,
    nim character varying(255) NOT NULL,
    name character varying(255) NOT NULL,
    user_id bigint NOT NULL,
    department_id uuid NOT NULL,
    created_at timestamp(0) without time zone,
    updated_at timestamp(0) without time zone,
    enrollment_year integer DEFAULT 2026 NOT NULL,
    faculty_id uuid,
    major_id uuid,
    status character varying(255) DEFAULT 'AKTIF'::character varying NOT NULL,
    mentor_id uuid,
    phone character varying(255),
    address text
);


ALTER TABLE public.students OWNER TO postgres;

--
-- TOC entry 242 (class 1259 OID 18161)
-- Name: tuition_bills; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.tuition_bills (
    id uuid NOT NULL,
    student_id uuid NOT NULL,
    semester character varying(255) NOT NULL,
    amount numeric(15,2) NOT NULL,
    status character varying(255) DEFAULT 'unpaid'::character varying NOT NULL,
    va_number character varying(255),
    payment_channel character varying(255),
    paid_at timestamp(0) without time zone,
    created_at timestamp(0) without time zone,
    updated_at timestamp(0) without time zone
);


ALTER TABLE public.tuition_bills OWNER TO postgres;

--
-- TOC entry 222 (class 1259 OID 17884)
-- Name: users; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.users (
    id bigint NOT NULL,
    email character varying(255) NOT NULL,
    email_verified_at timestamp(0) without time zone,
    password character varying(255) NOT NULL,
    role character varying(255) DEFAULT 'MAHASISWA'::character varying NOT NULL,
    remember_token character varying(100),
    created_at timestamp(0) without time zone,
    updated_at timestamp(0) without time zone,
    username character varying(255),
    password_plain character varying(255)
);


ALTER TABLE public.users OWNER TO postgres;

--
-- TOC entry 221 (class 1259 OID 17883)
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.users_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.users_id_seq OWNER TO postgres;

--
-- TOC entry 5252 (class 0 OID 0)
-- Dependencies: 221
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;


--
-- TOC entry 4952 (class 2604 OID 17974)
-- Name: failed_jobs id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.failed_jobs ALTER COLUMN id SET DEFAULT nextval('public.failed_jobs_id_seq'::regclass);


--
-- TOC entry 4951 (class 2604 OID 17944)
-- Name: jobs id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.jobs ALTER COLUMN id SET DEFAULT nextval('public.jobs_id_seq'::regclass);


--
-- TOC entry 4948 (class 2604 OID 17877)
-- Name: migrations id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.migrations ALTER COLUMN id SET DEFAULT nextval('public.migrations_id_seq'::regclass);


--
-- TOC entry 4954 (class 2604 OID 17993)
-- Name: personal_access_tokens id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.personal_access_tokens ALTER COLUMN id SET DEFAULT nextval('public.personal_access_tokens_id_seq'::regclass);


--
-- TOC entry 4949 (class 2604 OID 17887)
-- Name: users id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- TOC entry 5242 (class 0 OID 18245)
-- Dependencies: 246
-- Data for Name: academic_periods; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.academic_periods (id, academic_year_id, semester, code, is_active, start_date, end_date, created_at, updated_at) FROM stdin;
a0d032d3-5e95-42a7-b078-2095ee8fd664	a0d03135-8110-483c-abf1-cddfca7fb825	Ganjil	02	f	2026-01-12	2026-05-28	2026-01-11 19:44:23	2026-01-11 19:44:32
a0d0327a-cb0c-49e3-92d2-e60c967ebd2f	a0d03135-8110-483c-abf1-cddfca7fb825	Ganjil	01	t	2025-08-04	2025-12-23	2026-01-11 19:43:25	2026-01-11 19:44:32
\.


--
-- TOC entry 5241 (class 0 OID 18234)
-- Dependencies: 245
-- Data for Name: academic_years; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.academic_years (id, year, is_active, created_at, updated_at) FROM stdin;
a0d03135-8110-483c-abf1-cddfca7fb825	2025/2026	f	2026-01-11 19:39:52	2026-01-11 19:40:23
a0d0314b-2afa-4960-b278-d43d26dd14df	2026	t	2026-01-11 19:40:06	2026-01-11 19:40:23
\.


--
-- TOC entry 5237 (class 0 OID 18140)
-- Dependencies: 241
-- Data for Name: announcements; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.announcements (id, title, content, target, created_at, updated_at) FROM stdin;
a0cf66d2-8f25-48a5-87c8-f14d68b34f5c	Selamat Datang di Portal UNGRES	Selamat datang di sistem informasi akademik Universitas Gresik yang baru.	SEMUA	2026-01-11 10:13:57	2026-01-11 10:13:57
a0cf66d2-9086-4093-b6a7-05c039403223	Batas Akhir Input KRS	Segera lakukan perwalian dan input KRS sebelum 15 Januari 2026.	MAHASISWA	2026-01-11 10:13:57	2026-01-11 10:13:57
\.


--
-- TOC entry 5221 (class 0 OID 17920)
-- Dependencies: 225
-- Data for Name: cache; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.cache (key, value, expiration) FROM stdin;
\.


--
-- TOC entry 5222 (class 0 OID 17930)
-- Dependencies: 226
-- Data for Name: cache_locks; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.cache_locks (key, owner, expiration) FROM stdin;
\.


--
-- TOC entry 5234 (class 0 OID 18077)
-- Dependencies: 238
-- Data for Name: courses; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.courses (id, code, name, sks, department_id, created_at, updated_at, major_id) FROM stdin;
a0cf66d2-8220-4ab0-9a5c-e08c0979469f	MK01	Pancasila	2	a0cf66d2-690f-4532-84f5-ee5320ffe8e2	2026-01-11 10:13:57	2026-01-11 10:13:57	\N
a0cf66d2-8711-4415-84eb-e234c7b9e044	MK02	Bahasa Indonesia	2	a0cf66d2-690f-4532-84f5-ee5320ffe8e2	2026-01-11 10:13:57	2026-01-11 10:13:57	\N
a0cf66d2-88cf-4330-8e29-4a065ab7180a	TIF401	Pemrograman Web II	3	a0cf66d2-690f-4532-84f5-ee5320ffe8e2	2026-01-11 10:13:57	2026-01-11 10:13:57	\N
a0cf66d2-8a7b-4a6f-a990-0a1f45e56439	TIF402	Sistem Operasi	3	a0cf66d2-690f-4532-84f5-ee5320ffe8e2	2026-01-11 10:13:57	2026-01-11 10:13:57	\N
a0cf66d2-8c5a-4f7c-b286-79d4c9f62b50	TIF403	Basis Data	3	a0cf66d2-690f-4532-84f5-ee5320ffe8e2	2026-01-11 10:13:57	2026-01-11 10:13:57	\N
a0cf8bc7-2fd3-41f9-bcfc-958a94a405e1	MK 01	Pemrograman Dasar	3	a0cf66d2-717e-4448-a68d-7a5b1916e19a	2026-01-11 11:57:17	2026-01-11 11:57:17	\N
a0cf95e9-7d07-41a6-8c98-32f88230d104	MK07	Pemdas	3	a0cf66d2-717e-4448-a68d-7a5b1916e19a	2026-01-11 12:25:37	2026-01-11 12:25:37	\N
a0cf97ea-af34-4808-88b1-2188932f55d0	MK09	IMPLEMENTASI KOMPUTER	3	a0cf66d2-717e-4448-a68d-7a5b1916e19a	2026-01-11 12:31:14	2026-01-11 12:31:14	\N
\.


--
-- TOC entry 5231 (class 0 OID 18016)
-- Dependencies: 235
-- Data for Name: departments; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.departments (id, name, faculty_id, created_at, updated_at) FROM stdin;
a0cf66d2-690f-4532-84f5-ee5320ffe8e2	Manajemen	a0cf66d2-62fd-4366-bcff-f7409db113b5	2026-01-11 10:13:57	2026-01-11 10:13:57
a0cf66d2-6b38-4fa3-a9dc-ad6cfe2932e1	Akuntansi	a0cf66d2-62fd-4366-bcff-f7409db113b5	2026-01-11 10:13:57	2026-01-11 10:13:57
a0cf66d2-6cee-4c40-ae7a-ed0710165383	Ilmu Hukum	a0cf66d2-6c27-44f9-bd9d-c68c026f0b81	2026-01-11 10:13:57	2026-01-11 10:13:57
a0cf66d2-6e84-4266-91de-a28eb25519b3	Teknik Sipil	a0cf66d2-6dca-4ae8-8f36-bcb99eac0c35	2026-01-11 10:13:57	2026-01-11 10:13:57
a0cf66d2-6f45-4404-8116-e018dbb6cfbb	Teknik Mesin	a0cf66d2-6dca-4ae8-8f36-bcb99eac0c35	2026-01-11 10:13:57	2026-01-11 10:13:57
a0cf66d2-7003-41d1-bb34-ac482720db63	Teknik Elektro	a0cf66d2-6dca-4ae8-8f36-bcb99eac0c35	2026-01-11 10:13:57	2026-01-11 10:13:57
a0cf66d2-70c4-4f0f-ab9f-3e64235cad90	Teknik Industri	a0cf66d2-6dca-4ae8-8f36-bcb99eac0c35	2026-01-11 10:13:57	2026-01-11 10:13:57
a0cf66d2-72e6-4360-b64b-d203ee4bbcc3	Pendidikan Matematika	a0cf66d2-723d-4e58-a73f-a8f6d9047ea7	2026-01-11 10:13:57	2026-01-11 10:13:57
a0cf66d2-7397-45ef-af60-d2f8dc1f6d26	Pendidikan Bahasa Inggris	a0cf66d2-723d-4e58-a73f-a8f6d9047ea7	2026-01-11 10:13:57	2026-01-11 10:13:57
a0cf66d2-74eb-489e-8b00-da10dc11323b	Agroteknologi	a0cf66d2-7444-4770-b400-4b06261db609	2026-01-11 10:13:57	2026-01-11 10:13:57
a0cf66d2-7640-45c6-9d67-3773d4d3f614	S1 Keperawatan	a0cf66d2-7597-4b4a-a4c3-a87a46ba145e	2026-01-11 10:13:57	2026-01-11 10:13:57
a0cf66d2-76ea-47f2-91ac-4b59e8566e01	Profesi Ners	a0cf66d2-7597-4b4a-a4c3-a87a46ba145e	2026-01-11 10:13:57	2026-01-11 10:13:57
a0cf66d2-77aa-4b39-bcdc-bf29c7de7490	D3 Kebidanan	a0cf66d2-7597-4b4a-a4c3-a87a46ba145e	2026-01-11 10:13:57	2026-01-11 10:13:57
a0cf66d2-791b-4654-af9a-e0572b17f55a	Ilmu Administrasi Negara	a0cf66d2-786d-4baa-a4d4-dae546e180f3	2026-01-11 10:13:57	2026-01-11 10:13:57
a0cf66d2-717e-4448-a68d-7a5b1916e19a	Teknik Informatika	a0cf66d2-6dca-4ae8-8f36-bcb99eac0c35	2026-01-11 10:13:57	2026-01-11 17:22:43
\.


--
-- TOC entry 5236 (class 0 OID 18120)
-- Dependencies: 240
-- Data for Name: enrollments; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.enrollments (id, student_id, schedule_id, grade, created_at, updated_at) FROM stdin;
\.


--
-- TOC entry 5230 (class 0 OID 18007)
-- Dependencies: 234
-- Data for Name: faculties; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.faculties (id, name, created_at, updated_at) FROM stdin;
a0cf66d2-62fd-4366-bcff-f7409db113b5	Fakultas Ekonomi	2026-01-11 10:13:57	2026-01-11 10:13:57
a0cf66d2-6c27-44f9-bd9d-c68c026f0b81	Fakultas Hukum	2026-01-11 10:13:57	2026-01-11 10:13:57
a0cf66d2-6dca-4ae8-8f36-bcb99eac0c35	Fakultas Teknik	2026-01-11 10:13:57	2026-01-11 10:13:57
a0cf66d2-723d-4e58-a73f-a8f6d9047ea7	Fakultas Keguruan dan Ilmu Pendidikan	2026-01-11 10:13:57	2026-01-11 10:13:57
a0cf66d2-7444-4770-b400-4b06261db609	Fakultas Pertanian	2026-01-11 10:13:57	2026-01-11 10:13:57
a0cf66d2-7597-4b4a-a4c3-a87a46ba145e	Fakultas Kesehatan	2026-01-11 10:13:57	2026-01-11 10:13:57
a0cf66d2-786d-4baa-a4d4-dae546e180f3	Fakultas Ilmu Sosial dan Ilmu Politik	2026-01-11 10:13:57	2026-01-11 10:13:57
\.


--
-- TOC entry 5227 (class 0 OID 17971)
-- Dependencies: 231
-- Data for Name: failed_jobs; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.failed_jobs (id, uuid, connection, queue, payload, exception, failed_at) FROM stdin;
\.


--
-- TOC entry 5225 (class 0 OID 17956)
-- Dependencies: 229
-- Data for Name: job_batches; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.job_batches (id, name, total_jobs, pending_jobs, failed_jobs, failed_job_ids, options, cancelled_at, created_at, finished_at) FROM stdin;
\.


--
-- TOC entry 5224 (class 0 OID 17941)
-- Dependencies: 228
-- Data for Name: jobs; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.jobs (id, queue, payload, attempts, reserved_at, available_at, created_at) FROM stdin;
\.


--
-- TOC entry 5232 (class 0 OID 18031)
-- Dependencies: 236
-- Data for Name: lecturers; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.lecturers (id, nidn, name, user_id, created_at, updated_at, phone, address) FROM stdin;
a0cf66d2-7adc-47d3-9fd9-30007254eb7f	12345678	Dr. Ahmad Fauzi, M.T.	2	2026-01-11 10:13:57	2026-01-11 10:13:57	\N	\N
\.


--
-- TOC entry 5240 (class 0 OID 18211)
-- Dependencies: 244
-- Data for Name: majors; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.majors (id, name, department_id, created_at, updated_at) FROM stdin;
a0d00074-c146-47bc-8bae-6985a129be3d	S1 Teknik Informatika	a0cf66d2-717e-4448-a68d-7a5b1916e19a	2026-01-11 17:23:32	2026-01-11 17:23:32
a0d0009e-a003-4890-9713-3493fcdab9e6	S1 Sistem Informasi	a0cf66d2-717e-4448-a68d-7a5b1916e19a	2026-01-11 17:24:00	2026-01-11 17:24:00
a0d000ce-644c-452a-9bec-e52263350d52	S1 Pendidikan Teknologi Informasi	a0cf66d2-717e-4448-a68d-7a5b1916e19a	2026-01-11 17:24:31	2026-01-12 09:27:24
a0d16a86-56ac-4dd6-b019-235c4f37fbac	S1 Manajemen	a0cf66d2-690f-4532-84f5-ee5320ffe8e2	2026-01-12 10:15:57	2026-01-12 10:15:57
\.


--
-- TOC entry 5239 (class 0 OID 18188)
-- Dependencies: 243
-- Data for Name: managers; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.managers (id, name, user_id, department_id, created_at, updated_at, phone, address) FROM stdin;
a0cf855e-8635-40a7-94d4-690b98f8afcd	BAYU	6	a0cf66d2-717e-4448-a68d-7a5b1916e19a	2026-01-11 11:39:22	2026-01-11 19:30:02	087734044019	KALANGAN
\.


--
-- TOC entry 5216 (class 0 OID 17874)
-- Dependencies: 220
-- Data for Name: migrations; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.migrations (id, migration, batch) FROM stdin;
1	0001_01_01_000000_create_users_table	1
2	0001_01_01_000001_create_cache_table	1
3	0001_01_01_000002_create_jobs_table	1
4	2026_01_10_051203_create_personal_access_tokens_table	1
5	2026_01_10_051220_create_academic_tables	1
6	2026_01_10_103858_add_enrollment_year_to_students_table	1
7	2026_01_10_113723_add_indexes_to_tables	1
8	2026_01_10_114019_add_course_dept_index	1
9	2026_01_10_191447_create_tuition_bills_table	1
10	2026_01_11_105834_modify_nim_uniqueness_on_students_table	2
11	2026_01_11_110337_create_managers_table	3
12	2026_01_11_113518_add_username_to_users_table	4
13	2026_01_11_123333_create_majors_table	5
14	2026_01_11_174309_create_academic_managements_table	6
15	2026_01_11_190541_add_status_to_students_table	7
16	2026_01_11_191408_add_mentor_id_to_students_table	8
17	2026_01_11_192522_add_contact_info_to_profiles	9
18	2026_01_11_195023_change_nim_uniqueness_to_department	10
19	2026_01_11_203352_change_nim_uniqueness_to_major	11
20	2026_01_12_080235_add_password_plain_to_users_table	12
\.


--
-- TOC entry 5219 (class 0 OID 17899)
-- Dependencies: 223
-- Data for Name: password_reset_tokens; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.password_reset_tokens (email, token, created_at) FROM stdin;
\.


--
-- TOC entry 5229 (class 0 OID 17990)
-- Dependencies: 233
-- Data for Name: personal_access_tokens; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.personal_access_tokens (id, tokenable_type, tokenable_id, name, token, abilities, last_used_at, expires_at, created_at, updated_at) FROM stdin;
5	App\\Models\\User	1	gu-token	38c582776ddeddc84d9376bfc3da85191f3ad768ed2000e5f6228e8de4012cbf	["*"]	2026-01-12 10:30:30	\N	2026-01-12 07:54:38	2026-01-12 10:30:30
4	App\\Models\\User	6	gu-token	2d4648b99a372201a5f77715e0271b233e08db623297f81b76fe3fd9a36f98e3	["*"]	2026-01-12 10:09:40	\N	2026-01-11 21:29:39	2026-01-12 10:09:40
1	App\\Models\\User	1	ungres-token	f307c535cb68286de1384063e984bac193a0e2ec7b036a12f22c336e10ff219d	["*"]	2026-01-11 21:25:33	\N	2026-01-11 10:36:45	2026-01-11 21:25:33
3	App\\Models\\User	1	ungres-token	1d6556c90aa9706c27b564ee8e53c29b8fe485750ff5e40ea2758d63f4883617	["*"]	2026-01-11 21:25:34	\N	2026-01-11 18:49:44	2026-01-11 21:25:34
2	App\\Models\\User	6	ungres-token	14304041e564fff738a64e6ea52e51f8d67b41a1d8abae6fdac051d03fa8978c	["*"]	2026-01-11 21:25:38	\N	2026-01-11 11:45:33	2026-01-11 21:25:38
\.


--
-- TOC entry 5235 (class 0 OID 18096)
-- Dependencies: 239
-- Data for Name: schedules; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.schedules (id, course_id, lecturer_id, day, start_time, end_time, room, created_at, updated_at) FROM stdin;
a0cf66d2-84a0-40aa-b275-f4f31a0ae808	a0cf66d2-8220-4ab0-9a5c-e08c0979469f	a0cf66d2-7adc-47d3-9fd9-30007254eb7f	Senin	08:00	10:30	Gedung A R.302	2026-01-11 10:13:57	2026-01-11 10:13:57
a0cf66d2-87f1-4f72-aeea-4eec069d9738	a0cf66d2-8711-4415-84eb-e234c7b9e044	a0cf66d2-7adc-47d3-9fd9-30007254eb7f	Senin	08:00	10:30	Gedung A R.302	2026-01-11 10:13:57	2026-01-11 10:13:57
a0cf66d2-899e-4168-a66b-786d5e3bcaa5	a0cf66d2-88cf-4330-8e29-4a065ab7180a	a0cf66d2-7adc-47d3-9fd9-30007254eb7f	Senin	08:00	10:30	Gedung A R.302	2026-01-11 10:13:57	2026-01-11 10:13:57
a0cf66d2-8b50-43c6-a3fd-327c5ad31db1	a0cf66d2-8a7b-4a6f-a990-0a1f45e56439	a0cf66d2-7adc-47d3-9fd9-30007254eb7f	Senin	08:00	10:30	Gedung A R.302	2026-01-11 10:13:57	2026-01-11 10:13:57
a0cf66d2-8d4c-4f1e-934b-cb996a59d3a7	a0cf66d2-8c5a-4f7c-b286-79d4c9f62b50	a0cf66d2-7adc-47d3-9fd9-30007254eb7f	Senin	08:00	10:30	Gedung A R.302	2026-01-11 10:13:57	2026-01-11 10:13:57
\.


--
-- TOC entry 5220 (class 0 OID 17908)
-- Dependencies: 224
-- Data for Name: sessions; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.sessions (id, user_id, ip_address, user_agent, payload, last_activity) FROM stdin;
zb8TDcfCQ6ra0URhv7BvD04YVPwJylwExIvqkFvQ	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	YTozOntzOjY6Il90b2tlbiI7czo0MDoib0xDT1FhcGFsUUZUZ1VKcXpob1pVbTBaWWZ2bDVldkhWclB3ZVl1MyI7czo5OiJfcHJldmlvdXMiO2E6MTp7czozOiJ1cmwiO3M6MjE6Imh0dHA6Ly9sb2NhbGhvc3Q6ODAwMCI7fXM6NjoiX2ZsYXNoIjthOjI6e3M6Mzoib2xkIjthOjA6e31zOjM6Im5ldyI7YTowOnt9fX0=	1768131579
nIUUPUyVCmYcJdrugxFbUddgOEgEThv4KwBGi0t0	\N	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	YTozOntzOjY6Il90b2tlbiI7czo0MDoiTkhFZExFZUhmQjNEc3JFY1F1bW1YREpjdm9kQnpIalVYaUxzTkZRdCI7czo5OiJfcHJldmlvdXMiO2E6MTp7czozOiJ1cmwiO3M6MjE6Imh0dHA6Ly9sb2NhbGhvc3Q6ODAwMCI7fXM6NjoiX2ZsYXNoIjthOjI6e3M6Mzoib2xkIjthOjA6e31zOjM6Im5ldyI7YTowOnt9fX0=	1768156396
\.


--
-- TOC entry 5233 (class 0 OID 18051)
-- Dependencies: 237
-- Data for Name: students; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.students (id, nim, name, user_id, department_id, created_at, updated_at, enrollment_year, faculty_id, major_id, status, mentor_id, phone, address) FROM stdin;
\.


--
-- TOC entry 5238 (class 0 OID 18161)
-- Dependencies: 242
-- Data for Name: tuition_bills; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.tuition_bills (id, student_id, semester, amount, status, va_number, payment_channel, paid_at, created_at, updated_at) FROM stdin;
\.


--
-- TOC entry 5218 (class 0 OID 17884)
-- Dependencies: 222
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.users (id, email, email_verified_at, password, role, remember_token, created_at, updated_at, username, password_plain) FROM stdin;
1	admin@ungres.ac.id	\N	$2y$12$8xnH27nczHM9aaAZLDDuu.TQP3i1lj2fQ.Ei5/fUlgoYr9ow41H0K	ADMIN	\N	2026-01-11 10:13:57	2026-01-12 08:08:04	\N	password123
2	dosen@ungres.ac.id	\N	$2y$12$qh0onxBptvStfWD6zmIn4eZjCn58ZtFsIOhktnMbaJqFyVOFbjuhm	DOSEN	\N	2026-01-11 10:13:57	2026-01-12 08:08:04	\N	password123
3	mahasiswa@ungres.ac.id	\N	$2y$12$ifJGAEPLcDRCNyqo18DHJuhyoFCJkcZrLc8pVBH7c1s1blC/Gocim	MAHASISWA	\N	2026-01-11 10:13:57	2026-01-12 08:08:05	\N	password123
6	tinformatika@manager.ungres.ac.id	\N	$2y$12$1EI0s4WRuFpFLHw7GCSsmeEmldd4TAsp9d2qJWi/QpSplbm2LxxPq	PENGELOLA	\N	2026-01-11 11:39:22	2026-01-12 08:08:06	tinformatika	password123
\.


--
-- TOC entry 5253 (class 0 OID 0)
-- Dependencies: 230
-- Name: failed_jobs_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.failed_jobs_id_seq', 1, false);


--
-- TOC entry 5254 (class 0 OID 0)
-- Dependencies: 227
-- Name: jobs_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.jobs_id_seq', 1, false);


--
-- TOC entry 5255 (class 0 OID 0)
-- Dependencies: 219
-- Name: migrations_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.migrations_id_seq', 20, true);


--
-- TOC entry 5256 (class 0 OID 0)
-- Dependencies: 232
-- Name: personal_access_tokens_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.personal_access_tokens_id_seq', 5, true);


--
-- TOC entry 5257 (class 0 OID 0)
-- Dependencies: 221
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.users_id_seq', 19, true);


--
-- TOC entry 5047 (class 2606 OID 18264)
-- Name: academic_periods academic_periods_code_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.academic_periods
    ADD CONSTRAINT academic_periods_code_unique UNIQUE (code);


--
-- TOC entry 5049 (class 2606 OID 18262)
-- Name: academic_periods academic_periods_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.academic_periods
    ADD CONSTRAINT academic_periods_pkey PRIMARY KEY (id);


--
-- TOC entry 5043 (class 2606 OID 18242)
-- Name: academic_years academic_years_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.academic_years
    ADD CONSTRAINT academic_years_pkey PRIMARY KEY (id);


--
-- TOC entry 5045 (class 2606 OID 18244)
-- Name: academic_years academic_years_year_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.academic_years
    ADD CONSTRAINT academic_years_year_unique UNIQUE (year);


--
-- TOC entry 5033 (class 2606 OID 18149)
-- Name: announcements announcements_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.announcements
    ADD CONSTRAINT announcements_pkey PRIMARY KEY (id);


--
-- TOC entry 4978 (class 2606 OID 17939)
-- Name: cache_locks cache_locks_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cache_locks
    ADD CONSTRAINT cache_locks_pkey PRIMARY KEY (key);


--
-- TOC entry 4976 (class 2606 OID 17929)
-- Name: cache cache_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cache
    ADD CONSTRAINT cache_pkey PRIMARY KEY (key);


--
-- TOC entry 5018 (class 2606 OID 18095)
-- Name: courses courses_code_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.courses
    ADD CONSTRAINT courses_code_unique UNIQUE (code);


--
-- TOC entry 5021 (class 2606 OID 18093)
-- Name: courses courses_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.courses
    ADD CONSTRAINT courses_pkey PRIMARY KEY (id);


--
-- TOC entry 5000 (class 2606 OID 18028)
-- Name: departments departments_name_faculty_id_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.departments
    ADD CONSTRAINT departments_name_faculty_id_unique UNIQUE (name, faculty_id);


--
-- TOC entry 5002 (class 2606 OID 18030)
-- Name: departments departments_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.departments
    ADD CONSTRAINT departments_pkey PRIMARY KEY (id);


--
-- TOC entry 5027 (class 2606 OID 18139)
-- Name: enrollments enrollments_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.enrollments
    ADD CONSTRAINT enrollments_pkey PRIMARY KEY (id);


--
-- TOC entry 5031 (class 2606 OID 18137)
-- Name: enrollments enrollments_student_id_schedule_id_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.enrollments
    ADD CONSTRAINT enrollments_student_id_schedule_id_unique UNIQUE (student_id, schedule_id);


--
-- TOC entry 4995 (class 2606 OID 18015)
-- Name: faculties faculties_name_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.faculties
    ADD CONSTRAINT faculties_name_unique UNIQUE (name);


--
-- TOC entry 4997 (class 2606 OID 18013)
-- Name: faculties faculties_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.faculties
    ADD CONSTRAINT faculties_pkey PRIMARY KEY (id);


--
-- TOC entry 4985 (class 2606 OID 17986)
-- Name: failed_jobs failed_jobs_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.failed_jobs
    ADD CONSTRAINT failed_jobs_pkey PRIMARY KEY (id);


--
-- TOC entry 4987 (class 2606 OID 17988)
-- Name: failed_jobs failed_jobs_uuid_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.failed_jobs
    ADD CONSTRAINT failed_jobs_uuid_unique UNIQUE (uuid);


--
-- TOC entry 4983 (class 2606 OID 17969)
-- Name: job_batches job_batches_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.job_batches
    ADD CONSTRAINT job_batches_pkey PRIMARY KEY (id);


--
-- TOC entry 4980 (class 2606 OID 17954)
-- Name: jobs jobs_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.jobs
    ADD CONSTRAINT jobs_pkey PRIMARY KEY (id);


--
-- TOC entry 5004 (class 2606 OID 18048)
-- Name: lecturers lecturers_nidn_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lecturers
    ADD CONSTRAINT lecturers_nidn_unique UNIQUE (nidn);


--
-- TOC entry 5006 (class 2606 OID 18046)
-- Name: lecturers lecturers_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lecturers
    ADD CONSTRAINT lecturers_pkey PRIMARY KEY (id);


--
-- TOC entry 5008 (class 2606 OID 18050)
-- Name: lecturers lecturers_user_id_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lecturers
    ADD CONSTRAINT lecturers_user_id_unique UNIQUE (user_id);


--
-- TOC entry 5041 (class 2606 OID 18223)
-- Name: majors majors_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.majors
    ADD CONSTRAINT majors_pkey PRIMARY KEY (id);


--
-- TOC entry 5037 (class 2606 OID 18206)
-- Name: managers managers_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.managers
    ADD CONSTRAINT managers_pkey PRIMARY KEY (id);


--
-- TOC entry 5039 (class 2606 OID 18208)
-- Name: managers managers_user_id_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.managers
    ADD CONSTRAINT managers_user_id_unique UNIQUE (user_id);


--
-- TOC entry 4961 (class 2606 OID 17882)
-- Name: migrations migrations_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.migrations
    ADD CONSTRAINT migrations_pkey PRIMARY KEY (id);


--
-- TOC entry 4970 (class 2606 OID 17907)
-- Name: password_reset_tokens password_reset_tokens_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.password_reset_tokens
    ADD CONSTRAINT password_reset_tokens_pkey PRIMARY KEY (email);


--
-- TOC entry 4990 (class 2606 OID 18002)
-- Name: personal_access_tokens personal_access_tokens_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.personal_access_tokens
    ADD CONSTRAINT personal_access_tokens_pkey PRIMARY KEY (id);


--
-- TOC entry 4992 (class 2606 OID 18005)
-- Name: personal_access_tokens personal_access_tokens_token_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.personal_access_tokens
    ADD CONSTRAINT personal_access_tokens_token_unique UNIQUE (token);


--
-- TOC entry 5025 (class 2606 OID 18119)
-- Name: schedules schedules_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.schedules
    ADD CONSTRAINT schedules_pkey PRIMARY KEY (id);


--
-- TOC entry 4973 (class 2606 OID 17917)
-- Name: sessions sessions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.sessions
    ADD CONSTRAINT sessions_pkey PRIMARY KEY (id);


--
-- TOC entry 5012 (class 2606 OID 18277)
-- Name: students students_nim_major_id_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.students
    ADD CONSTRAINT students_nim_major_id_unique UNIQUE (nim, major_id);


--
-- TOC entry 5014 (class 2606 OID 18072)
-- Name: students students_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.students
    ADD CONSTRAINT students_pkey PRIMARY KEY (id);


--
-- TOC entry 5016 (class 2606 OID 18076)
-- Name: students students_user_id_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.students
    ADD CONSTRAINT students_user_id_unique UNIQUE (user_id);


--
-- TOC entry 5035 (class 2606 OID 18178)
-- Name: tuition_bills tuition_bills_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tuition_bills
    ADD CONSTRAINT tuition_bills_pkey PRIMARY KEY (id);


--
-- TOC entry 4963 (class 2606 OID 17898)
-- Name: users users_email_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_unique UNIQUE (email);


--
-- TOC entry 4965 (class 2606 OID 17896)
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- TOC entry 4968 (class 2606 OID 18210)
-- Name: users users_username_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_username_unique UNIQUE (username);


--
-- TOC entry 5019 (class 1259 OID 18160)
-- Name: courses_department_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX courses_department_id_index ON public.courses USING btree (department_id);


--
-- TOC entry 4998 (class 1259 OID 18155)
-- Name: departments_faculty_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX departments_faculty_id_index ON public.departments USING btree (faculty_id);


--
-- TOC entry 5028 (class 1259 OID 18159)
-- Name: enrollments_schedule_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX enrollments_schedule_id_index ON public.enrollments USING btree (schedule_id);


--
-- TOC entry 5029 (class 1259 OID 18158)
-- Name: enrollments_student_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX enrollments_student_id_index ON public.enrollments USING btree (student_id);


--
-- TOC entry 4981 (class 1259 OID 17955)
-- Name: jobs_queue_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX jobs_queue_index ON public.jobs USING btree (queue);


--
-- TOC entry 4988 (class 1259 OID 18006)
-- Name: personal_access_tokens_expires_at_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX personal_access_tokens_expires_at_index ON public.personal_access_tokens USING btree (expires_at);


--
-- TOC entry 4993 (class 1259 OID 18003)
-- Name: personal_access_tokens_tokenable_type_tokenable_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX personal_access_tokens_tokenable_type_tokenable_id_index ON public.personal_access_tokens USING btree (tokenable_type, tokenable_id);


--
-- TOC entry 5022 (class 1259 OID 18156)
-- Name: schedules_course_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX schedules_course_id_index ON public.schedules USING btree (course_id);


--
-- TOC entry 5023 (class 1259 OID 18157)
-- Name: schedules_lecturer_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX schedules_lecturer_id_index ON public.schedules USING btree (lecturer_id);


--
-- TOC entry 4971 (class 1259 OID 17919)
-- Name: sessions_last_activity_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX sessions_last_activity_index ON public.sessions USING btree (last_activity);


--
-- TOC entry 4974 (class 1259 OID 17918)
-- Name: sessions_user_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX sessions_user_id_index ON public.sessions USING btree (user_id);


--
-- TOC entry 5009 (class 1259 OID 18154)
-- Name: students_department_id_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX students_department_id_index ON public.students USING btree (department_id);


--
-- TOC entry 5010 (class 1259 OID 18153)
-- Name: students_enrollment_year_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX students_enrollment_year_index ON public.students USING btree (enrollment_year);


--
-- TOC entry 4966 (class 1259 OID 18152)
-- Name: users_role_index; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX users_role_index ON public.users USING btree (role);


--
-- TOC entry 5067 (class 2606 OID 18256)
-- Name: academic_periods academic_periods_academic_year_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.academic_periods
    ADD CONSTRAINT academic_periods_academic_year_id_foreign FOREIGN KEY (academic_year_id) REFERENCES public.academic_years(id) ON DELETE CASCADE;


--
-- TOC entry 5057 (class 2606 OID 18087)
-- Name: courses courses_department_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.courses
    ADD CONSTRAINT courses_department_id_foreign FOREIGN KEY (department_id) REFERENCES public.departments(id) ON DELETE CASCADE;


--
-- TOC entry 5058 (class 2606 OID 18229)
-- Name: courses courses_major_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.courses
    ADD CONSTRAINT courses_major_id_foreign FOREIGN KEY (major_id) REFERENCES public.majors(id) ON DELETE SET NULL;


--
-- TOC entry 5050 (class 2606 OID 18022)
-- Name: departments departments_faculty_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.departments
    ADD CONSTRAINT departments_faculty_id_foreign FOREIGN KEY (faculty_id) REFERENCES public.faculties(id) ON DELETE CASCADE;


--
-- TOC entry 5061 (class 2606 OID 18131)
-- Name: enrollments enrollments_schedule_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.enrollments
    ADD CONSTRAINT enrollments_schedule_id_foreign FOREIGN KEY (schedule_id) REFERENCES public.schedules(id) ON DELETE CASCADE;


--
-- TOC entry 5062 (class 2606 OID 18126)
-- Name: enrollments enrollments_student_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.enrollments
    ADD CONSTRAINT enrollments_student_id_foreign FOREIGN KEY (student_id) REFERENCES public.students(id) ON DELETE CASCADE;


--
-- TOC entry 5051 (class 2606 OID 18040)
-- Name: lecturers lecturers_user_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lecturers
    ADD CONSTRAINT lecturers_user_id_foreign FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- TOC entry 5066 (class 2606 OID 18217)
-- Name: majors majors_department_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.majors
    ADD CONSTRAINT majors_department_id_foreign FOREIGN KEY (department_id) REFERENCES public.departments(id) ON DELETE CASCADE;


--
-- TOC entry 5064 (class 2606 OID 18200)
-- Name: managers managers_department_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.managers
    ADD CONSTRAINT managers_department_id_foreign FOREIGN KEY (department_id) REFERENCES public.departments(id) ON DELETE CASCADE;


--
-- TOC entry 5065 (class 2606 OID 18195)
-- Name: managers managers_user_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.managers
    ADD CONSTRAINT managers_user_id_foreign FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- TOC entry 5059 (class 2606 OID 18108)
-- Name: schedules schedules_course_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.schedules
    ADD CONSTRAINT schedules_course_id_foreign FOREIGN KEY (course_id) REFERENCES public.courses(id) ON DELETE CASCADE;


--
-- TOC entry 5060 (class 2606 OID 18113)
-- Name: schedules schedules_lecturer_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.schedules
    ADD CONSTRAINT schedules_lecturer_id_foreign FOREIGN KEY (lecturer_id) REFERENCES public.lecturers(id) ON DELETE CASCADE;


--
-- TOC entry 5052 (class 2606 OID 18066)
-- Name: students students_department_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.students
    ADD CONSTRAINT students_department_id_foreign FOREIGN KEY (department_id) REFERENCES public.departments(id) ON DELETE CASCADE;


--
-- TOC entry 5053 (class 2606 OID 18181)
-- Name: students students_faculty_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.students
    ADD CONSTRAINT students_faculty_id_foreign FOREIGN KEY (faculty_id) REFERENCES public.faculties(id) ON DELETE CASCADE;


--
-- TOC entry 5054 (class 2606 OID 18224)
-- Name: students students_major_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.students
    ADD CONSTRAINT students_major_id_foreign FOREIGN KEY (major_id) REFERENCES public.majors(id) ON DELETE SET NULL;


--
-- TOC entry 5055 (class 2606 OID 18267)
-- Name: students students_mentor_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.students
    ADD CONSTRAINT students_mentor_id_foreign FOREIGN KEY (mentor_id) REFERENCES public.lecturers(id) ON DELETE SET NULL;


--
-- TOC entry 5056 (class 2606 OID 18061)
-- Name: students students_user_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.students
    ADD CONSTRAINT students_user_id_foreign FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- TOC entry 5063 (class 2606 OID 18172)
-- Name: tuition_bills tuition_bills_student_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tuition_bills
    ADD CONSTRAINT tuition_bills_student_id_foreign FOREIGN KEY (student_id) REFERENCES public.students(id) ON DELETE CASCADE;


-- Completed on 2026-01-12 17:41:40

--
-- PostgreSQL database dump complete
--

\unrestrict XoQWlNtisr0jSG4tbIi39mT2fUFYcTXJbYcV9g6OMj5YvcnZQLtGN4e2M0bcM8v

