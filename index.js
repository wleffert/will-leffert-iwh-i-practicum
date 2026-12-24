require('dotenv').config();
const express = require('express');
const axios = require('axios');
const app = express();

app.set('view engine', 'pug');
app.use(express.static(__dirname + '/public'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

const PRIVATE_APP_ACCESS = process.env.ACCESS_TOKEN;

// To whomever is reading: I started using companies before I set up the custom object based on the initial instructions in the practicum introduction, and my custom object is just my own playful take on companies anyway, so I didn't bother changing var names here.
//Additionally: I opted to use the v3 API and a legacy private app since that was what was demonstrated in the course and everything else. Obv. easy enough to do something more recent (Service Worker & latest API), but didn't want to get dinged for not matching course materials or something like that. 
app.get('/', async (req, res) => {
    const companies = 'https://api.hubapi.com/crm/v3/objects/2-75433697';
    const params = {
        properties: 'entity_name,theme_song,survived_the_disco_era'
    };
    const headers = {
        Authorization: `Bearer ${PRIVATE_APP_ACCESS}`,
        'Content-Type': 'application/json'
    }
    try {
        const resp = await axios.get(companies, { headers, params });
        const data = resp.data.results;
        res.render('companies-alt', { title: 'Looming Corporate Entities | HubSpot APIs', data });      
    } catch (error) {
        console.error(error);
    }
});

//Update routes - note that these are separate from add, which I explain further down.
app.get('/update-company', async (req, res) => {
    const url = `https://api.hubapi.com/crm/v3/objects/2-75433697/${req.query.id}`;
    const headers = { Authorization: `Bearer ${PRIVATE_APP_ACCESS}` };
    const params = { properties: 'entity_name,theme_song' };
    try {
        const resp = await axios.get(url, { headers, params });
        res.render('update-company', { title: 'Update Looming Corporate Entity | HubSpot APIs', company: resp.data });
    } catch (error) {
        console.error(error);
    }
});

app.post('/update-company', async (req, res) => {
    const url = `https://api.hubapi.com/crm/v3/objects/2-75433697/${req.query.id}`;
    const headers = {
        Authorization: `Bearer ${PRIVATE_APP_ACCESS}`,
        'Content-Type': 'application/json'
    };
    const update = { properties: { theme_song: req.body.theme_song } };
    try {
        await axios.patch(url, update, { headers });
        res.redirect('/');
    } catch (error) {
        console.error(error);
    }
});

// Add company routes; I want to keep these separate because I prefer the separate context and avoiding excess conditionals and cramming everything into just one for a simple project here. Readability wins over fewer lines.
app.get('/add-company', async (req, res) => {
    res.render('add-company', { title: 'Add Looming Corporate Entity | HubSpot APIs' });
});

app.post('/add-company', async (req, res) => {
    const url = `https://api.hubapi.com/crm/v3/objects/2-75433697`;
    const headers = {
        Authorization: `Bearer ${PRIVATE_APP_ACCESS}`,
        'Content-Type': 'application/json'
    };
    const newRecord = { properties: { 
        entity_name: req.body.entity_name,
        theme_song: req.body.theme_song,
        survived_the_disco_era: req.body.survived_the_disco_era === 'true' ? 'true' : 'false'
    } };
    try {
        await axios.post(url, newRecord, { headers });
        res.redirect('/');
    } catch (error) {
        console.error(error);
    }
});

app.listen(3000, () => console.log('Listening on http://localhost:3000'));