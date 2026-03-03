--
-- PostgreSQL database dump
--

\restrict H9v9WPCiPCaLDilg0yjg7WPqsII4SjR3BzIdjy5lJ1wFCJOUcEnk85EuIt6B41V

-- Dumped from database version 18.3
-- Dumped by pg_dump version 18.3

-- Started on 2026-03-03 23:30:33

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

--
-- TOC entry 2 (class 3079 OID 24577)
-- Name: postgis; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS postgis WITH SCHEMA public;


--
-- TOC entry 5920 (class 0 OID 0)
-- Dependencies: 2
-- Name: EXTENSION postgis; Type: COMMENT; Schema: -; Owner: 
--

COMMENT ON EXTENSION postgis IS 'PostGIS geometry and geography spatial types and functions';


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- TOC entry 230 (class 1259 OID 25693)
-- Name: positions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.positions (
    id integer NOT NULL,
    vehicle_id integer,
    location public.geography(Point,4326) NOT NULL,
    recorded_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.positions OWNER TO postgres;

--
-- TOC entry 229 (class 1259 OID 25692)
-- Name: positions_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.positions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.positions_id_seq OWNER TO postgres;

--
-- TOC entry 5921 (class 0 OID 0)
-- Dependencies: 229
-- Name: positions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.positions_id_seq OWNED BY public.positions.id;


--
-- TOC entry 226 (class 1259 OID 25666)
-- Name: users; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.users (
    id integer NOT NULL,
    username character varying(50) NOT NULL,
    password character varying(255) NOT NULL,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.users OWNER TO postgres;

--
-- TOC entry 225 (class 1259 OID 25665)
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.users_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.users_id_seq OWNER TO postgres;

--
-- TOC entry 5922 (class 0 OID 0)
-- Dependencies: 225
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;


--
-- TOC entry 228 (class 1259 OID 25679)
-- Name: vehicles; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.vehicles (
    id integer NOT NULL,
    name character varying(100) NOT NULL,
    plate character varying(20) NOT NULL,
    status character varying(20) DEFAULT 'active'::character varying,
    created_at timestamp without time zone DEFAULT now(),
    type character varying(50),
    color character varying(50),
    driver_name character varying(100)
);


ALTER TABLE public.vehicles OWNER TO postgres;

--
-- TOC entry 227 (class 1259 OID 25678)
-- Name: vehicles_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.vehicles_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.vehicles_id_seq OWNER TO postgres;

--
-- TOC entry 5923 (class 0 OID 0)
-- Dependencies: 227
-- Name: vehicles_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.vehicles_id_seq OWNED BY public.vehicles.id;


--
-- TOC entry 5738 (class 2604 OID 25696)
-- Name: positions id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.positions ALTER COLUMN id SET DEFAULT nextval('public.positions_id_seq'::regclass);


--
-- TOC entry 5733 (class 2604 OID 25669)
-- Name: users id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- TOC entry 5735 (class 2604 OID 25682)
-- Name: vehicles id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vehicles ALTER COLUMN id SET DEFAULT nextval('public.vehicles_id_seq'::regclass);


--
-- TOC entry 5914 (class 0 OID 25693)
-- Dependencies: 230
-- Data for Name: positions; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.positions (id, vehicle_id, location, recorded_at) FROM stdin;
5	23	0101000020E610000000000000000000400000000000004840	2026-03-03 20:20:21.684993
6	33	0101000020E610000000000000000000400000000000004840	2026-03-03 20:25:18.355572
7	35	0101000020E610000000000000000000400000000000004840	2026-03-03 20:25:24.306977
8	33	0101000020E610000000000000000000400000000000004840	2026-03-03 20:25:29.200991
9	23	0101000020E610000000000000000000400000000000004840	2026-03-03 20:25:33.186462
10	23	0101000020E610000000000000000010400000000000004840	2026-03-03 20:26:08.63941
11	34	0101000020E6100000E17A14AE47E10240AE47E17A146E4840	2026-03-03 20:28:22.254848
12	31	0101000020E6100000A835CD3B4ED1024076E09C11A56D4840	2026-03-03 20:29:54.935003
13	31	0101000020E61000005C8FC2F5285C0240569FABADD86F4840	2026-03-03 20:30:16.132947
14	23	0101000020E61000005C8FC2F5285C0240569FABADD86F4840	2026-03-03 20:30:44.384211
15	32	0101000020E6100000F6285C8FC2F502405C8FC2F5286C4840	2026-03-03 20:31:00.206689
16	33	0101000020E6100000A4703D0AD7A30240AE47E17A146E4840	2026-03-03 20:31:26.279548
17	33	0101000020E6100000A4703D0AD7A30240AE47E17A146E4840	2026-03-03 20:31:43.001976
18	35	0101000020E61000002DB29DEFA7C60240545227A089704840	2026-03-03 20:34:42.841801
20	39	0101000020E610000000000000000008400000000000004840	2026-03-03 23:25:16.021056
21	38	0101000020E610000000000000000008400000000000004840	2026-03-03 23:26:07.859511
22	39	0101000020E610000000000000000008400000000000004840	2026-03-03 23:26:21.821111
\.


--
-- TOC entry 5732 (class 0 OID 24896)
-- Dependencies: 221
-- Data for Name: spatial_ref_sys; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.spatial_ref_sys (srid, auth_name, auth_srid, srtext, proj4text) FROM stdin;
\.


--
-- TOC entry 5910 (class 0 OID 25666)
-- Dependencies: 226
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.users (id, username, password, created_at) FROM stdin;
1	admin	admin123	2026-03-03 17:21:54.190863
\.


--
-- TOC entry 5912 (class 0 OID 25679)
-- Dependencies: 228
-- Data for Name: vehicles; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.vehicles (id, name, plate, status, created_at, type, color, driver_name) FROM stdin;
31	Peugeot 208	XY-456-EF	active	2026-03-03 20:23:00.25805	Citadine	Blanche	Marie Martin
32	BMW Serie 3	GH-789-IJ	active	2026-03-03 20:23:31.208154	Berline	Noire	Pierre Bernard
33	Mercedes Classe C	KL-012-MN	active	2026-03-03 20:24:02.399677	Berline	Grise	Sophie Durand
34	Toyota Corolla	OP-345-QR	active	2026-03-03 20:24:36.291116	Berline	Bleue	Lucas Moreau
35	Volkswagen Golf	ST-678-UV	active	2026-03-03 20:24:56.110354	Compacte	Verte	Emma Petit
23	Renault Clio	AB-123-CD	active	2026-03-03 20:19:35.000423	Berline	Rouge	Jean Dupont
36	rang over	AB-124-CD	stopped	2026-03-03 22:14:00.332347	\N	\N	\N
38	Ford Focus	AB-234-CD	active	2026-03-03 22:58:29.210968	\N	\N	\N
40	adjin	AB-345-GT	active	2026-03-03 23:24:02.771627	Moto	Bleu	Sanogo Mamadou
39	Nissan Qashqai	TY-567-UI	\N	2026-03-03 23:23:33.431614	\N	\N	stopped
\.


--
-- TOC entry 5924 (class 0 OID 0)
-- Dependencies: 229
-- Name: positions_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.positions_id_seq', 22, true);


--
-- TOC entry 5925 (class 0 OID 0)
-- Dependencies: 225
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.users_id_seq', 1, true);


--
-- TOC entry 5926 (class 0 OID 0)
-- Dependencies: 227
-- Name: vehicles_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.vehicles_id_seq', 40, true);


--
-- TOC entry 5755 (class 2606 OID 25703)
-- Name: positions positions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.positions
    ADD CONSTRAINT positions_pkey PRIMARY KEY (id);


--
-- TOC entry 5744 (class 2606 OID 25675)
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- TOC entry 5746 (class 2606 OID 25677)
-- Name: users users_username_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_username_key UNIQUE (username);


--
-- TOC entry 5748 (class 2606 OID 25689)
-- Name: vehicles vehicles_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vehicles
    ADD CONSTRAINT vehicles_pkey PRIMARY KEY (id);


--
-- TOC entry 5750 (class 2606 OID 25691)
-- Name: vehicles vehicles_plate_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.vehicles
    ADD CONSTRAINT vehicles_plate_key UNIQUE (plate);


--
-- TOC entry 5751 (class 1259 OID 25709)
-- Name: idx_positions_location; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_positions_location ON public.positions USING gist (location);


--
-- TOC entry 5752 (class 1259 OID 25711)
-- Name: idx_positions_time; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_positions_time ON public.positions USING btree (recorded_at);


--
-- TOC entry 5753 (class 1259 OID 25710)
-- Name: idx_positions_vehicle; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_positions_vehicle ON public.positions USING btree (vehicle_id);


--
-- TOC entry 5756 (class 2606 OID 25704)
-- Name: positions positions_vehicle_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.positions
    ADD CONSTRAINT positions_vehicle_id_fkey FOREIGN KEY (vehicle_id) REFERENCES public.vehicles(id) ON DELETE CASCADE;


-- Completed on 2026-03-03 23:30:34

--
-- PostgreSQL database dump complete
--

\unrestrict H9v9WPCiPCaLDilg0yjg7WPqsII4SjR3BzIdjy5lJ1wFCJOUcEnk85EuIt6B41V

