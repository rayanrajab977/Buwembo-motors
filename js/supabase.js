// Supabase Configuration
// Replace these with your actual Supabase project URL and ANON KEY
const SUPABASE_URL = 'YOUR_SUPABASE_URL';
const SUPABASE_ANON_KEY = 'YOUR_SUPABASE_ANON_KEY';

// We will use the Supabase JS client via CDN in the HTML files
// <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>

let supabaseClient = null;

const initSupabase = () => {
    if (!supabaseClient && window.supabase) {
        supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    }
    return supabaseClient;
};

// --- Database Methods ---

// Get all cars with optional filters
const getCars = async (filters = {}) => {
    const supabase = initSupabase();
    if (!supabase) return [];

    let query = supabase.from('cars').select('*');

    // Apply basic filters
    if (filters.status) query = query.eq('status', filters.status);
    if (filters.make) query = query.ilike('make', `%${filters.make}%`);
    if (filters.maxPrice) query = query.lte('price_ugx', filters.maxPrice);

    const { data, error } = await query.order('created_at', { ascending: false });
    
    if (error) {
        console.error('Error fetching cars:', error);
        return [];
    }
    return data;
};

// Get single car by ID
const getCarById = async (id) => {
    const supabase = initSupabase();
    if (!supabase) return null;

    const { data, error } = await supabase.from('cars').select('*').eq('id', id).single();
    
    if (error) {
        console.error('Error fetching car:', error);
        return null;
    }
    return data;
};

// Submit an inquiry
const submitInquiry = async (inquiryData) => {
    const supabase = initSupabase();
    if (!supabase) return { error: 'Supabase not initialized' };

    const { data, error } = await supabase.from('inquiries').insert([inquiryData]);
    return { data, error };
};

// Make accessible globally
window.db = {
    initSupabase,
    getCars,
    getCarById,
    submitInquiry
};

// --- MOCK DATA FALLBACK ---
// If Supabase is not configured yet, use mock data so the prototype works immediately
const mockCars = [
    {
        id: '1',
        make: 'Toyota',
        model: 'Harrier',
        year: 2014,
        price_ugx: 85000000,
        mileage_km: 75000,
        fuel_type: 'Petrol',
        transmission: 'Automatic',
        body_type: 'SUV',
        status: 'Available',
        history: 'Locally used in Kampala for 4 years.',
        refurbishment_notes: 'Full body respray, interior detailing, suspension overhaul, new tyres.',
        images: ['images/car1.png']
    },
    {
        id: '2',
        make: 'Subaru',
        model: 'Forester',
        year: 2015,
        price_ugx: 65000000,
        mileage_km: 92000,
        fuel_type: 'Petrol',
        transmission: 'Automatic',
        body_type: 'SUV',
        status: 'Available',
        history: 'One previous owner, used mainly for city commuting.',
        refurbishment_notes: 'Engine servicing, replaced spark plugs, AC gas refill, full buffing.',
        images: ['images/car2.png']
    },
    {
        id: '3',
        make: 'Toyota',
        model: 'RAV4',
        year: 2013,
        price_ugx: 60000000,
        mileage_km: 110000,
        fuel_type: 'Petrol',
        transmission: 'Automatic',
        body_type: 'SUV',
        status: 'Available',
        history: 'Bought from a corporate company fleet.',
        refurbishment_notes: 'New shock absorbers, replaced brake pads, deep cleaned interior.',
        images: ['images/car3.png']
    }
];

window.dbMock = {
    getCars: async () => mockCars,
    getCarById: async (id) => mockCars.find(c => c.id === id),
    submitInquiry: async (data) => {
        console.log('Mock Inquiry Submitted:', data);
        return { data: 'Success', error: null };
    }
};

// Auto-switch to mock if Supabase URL is not set
window.dbClient = SUPABASE_URL === 'YOUR_SUPABASE_URL' ? window.dbMock : window.db;
