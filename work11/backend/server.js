const express = require('express');
const cors = require('cors');
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Initialize Supabase Client with robust variable names and URL cleanup
let supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
let supabaseKey = process.env.SUPABASE_KEY || process.env.VITE_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// Normalize URL (automatically remove /rest/v1 or trailing slashes)
if (supabaseUrl) {
  supabaseUrl = supabaseUrl.trim().replace(/\/rest\/v1\/?$/, '').replace(/\/$/, '');
}

let supabase;
if (supabaseUrl && supabaseKey && !supabaseUrl.includes('your-project-id') && !supabaseUrl.includes('placeholder')) {
  supabase = createClient(supabaseUrl, supabaseKey);
  console.log(`[Supabase] Client initialized successfully for: ${supabaseUrl}`);
} else {
  console.warn('\n⚠️  [Supabase] Running in Mock/Placeholder mode. Set real credentials in .env to connect.');
  supabase = createClient(
    supabaseUrl || 'https://placeholder.supabase.co', 
    supabaseKey || 'placeholder'
  );
}

app.use(cors());
app.use(express.json());

// CREATE / REGISTER user
app.post('/api/users', async (req, res) => {
  const { name, age } = req.body;
  if (!name || isNaN(age)) {
    return res.status(400).send('Invalid user data');
  }
  
  try {
    const { data, error } = await supabase
      .from('users')
      .insert([{ name, age: parseInt(age) }])
      .select();

    if (error) throw error;
    res.status(201).json(data[0]);
  } catch (err) {
    console.error('[API Error]:', err.message);
    res.status(500).send(err.message || 'Server Error');
  }
});

// GET all users
app.get('/api/users', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .order('id', { ascending: false });

    if (error) throw error;
    res.json(data || []);
  } catch (err) {
    console.error('[API Error]:', err.message);
    res.status(500).send(err.message || 'Server Error');
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
