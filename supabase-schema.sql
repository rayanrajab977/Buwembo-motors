-- Supabase Database Schema for Buwembo Motors

-- 1. Create Cars Table
CREATE TABLE public.cars (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    make TEXT NOT NULL,
    model TEXT NOT NULL,
    year INTEGER NOT NULL,
    price_ugx BIGINT NOT NULL,
    mileage_km INTEGER NOT NULL,
    fuel_type TEXT NOT NULL,
    transmission TEXT NOT NULL,
    body_type TEXT NOT NULL,
    status TEXT DEFAULT 'Available' CHECK (status IN ('Available', 'Sold')),
    history TEXT,
    refurbishment_notes TEXT,
    images TEXT[], -- Array of image URLs
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Create Inquiries Table
CREATE TABLE public.inquiries (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT,
    car_id UUID REFERENCES public.cars(id) ON DELETE SET NULL,
    preferred_date DATE,
    message TEXT,
    status TEXT DEFAULT 'New' CHECK (status IN ('New', 'Contacted', 'Closed')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Row Level Security (RLS) setup
ALTER TABLE public.cars ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inquiries ENABLE ROW LEVEL SECURITY;

-- Allow public read access to cars
CREATE POLICY "Allow public read access on cars" 
ON public.cars FOR SELECT USING (true);

-- Allow public insert to inquiries
CREATE POLICY "Allow public insert on inquiries" 
ON public.inquiries FOR INSERT WITH CHECK (true);

-- Allow authenticated admins full access to cars
CREATE POLICY "Allow admin full access on cars" 
ON public.cars FOR ALL USING (auth.role() = 'authenticated');

-- Allow authenticated admins full access to inquiries
CREATE POLICY "Allow admin full access on inquiries" 
ON public.inquiries FOR ALL USING (auth.role() = 'authenticated');

-- Optional: Insert Mock Data
INSERT INTO public.cars (make, model, year, price_ugx, mileage_km, fuel_type, transmission, body_type, status, history, refurbishment_notes, images)
VALUES 
('Toyota', 'Harrier', 2003, 9000000, 75000, 'Petrol', 'Automatic', 'SUV', 'Available', 'Locally used in Kampala for 4 years.', 'Full body respray, interior detailing, suspension overhaul, new tyres.', ARRAY['images/car1.png']),
('Subaru', 'Forester', 2015, 65000000, 92000, 'Petrol', 'Automatic', 'SUV', 'Available', 'One previous owner, used mainly for city commuting.', 'Engine servicing, replaced spark plugs, AC gas refill, full buffing.', ARRAY['images/car2.png']),
('Toyota', 'RAV4', 2013, 60000000, 110000, 'Petrol', 'Automatic', 'SUV', 'Available', 'Bought from a corporate company fleet.', 'New shock absorbers, replaced brake pads, deep cleaned interior.', ARRAY['images/car3.png']);
