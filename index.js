require('dotenv').config();
const express = require('express');
const axios = require('axios');
const app = express();

app.set('view engine', 'pug');
app.use(express.static(__dirname + '/public'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// * Please DO NOT INCLUDE the private app access token in your repo. Don't do this practicum in your normal account.
const PRIVATE_APP_ACCESS = process.env.ACCESS_TOKEN;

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
        res.render('companies-alt', { title: 'Companies | HubSpot APIs', data });      
    } catch (error) {
        console.error(error);
    }
});

app.get('/update-company', async (req, res) => {
    const url = `https://api.hubapi.com/crm/v3/objects/2-75433697/${req.query.id}`;
    const headers = { Authorization: `Bearer ${PRIVATE_APP_ACCESS}` };
    const params = { properties: 'entity_name,theme_song' };
    try {
        const resp = await axios.get(url, { headers, params });
        res.render('update-company', { title: 'Update Company | HubSpot APIs', company: resp.data });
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

app.get('/add-company', async (req, res) => {
    res.render('add-company', { title: 'Add Company | HubSpot APIs' });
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

/** 
* * This is sample code to give you a reference for how you should structure your calls. 

* * App.get sample
app.get('/contacts', async (req, res) => {
    const contacts = 'https://api.hubspot.com/crm/v3/objects/contacts';
    const headers = {
        Authorization: `Bearer ${PRIVATE_APP_ACCESS}`,
        'Content-Type': 'application/json'
    }
    try {
        const resp = await axios.get(contacts, { headers });
        const data = resp.data.results;
        res.render('contacts', { title: 'Contacts | HubSpot APIs', data });      
    } catch (error) {
        console.error(error);
    }
});

* * App.post sample
app.post('/update', async (req, res) => {
    const update = {
        properties: {
            "favorite_book": req.body.newVal
        }
    }

    const email = req.query.email;
    const updateContact = `https://api.hubapi.com/crm/v3/objects/contacts/${email}?idProperty=email`;
    const headers = {
        Authorization: `Bearer ${PRIVATE_APP_ACCESS}`,
        'Content-Type': 'application/json'
    };

    try { 
        await axios.patch(updateContact, update, { headers } );
        res.redirect('back');
    } catch(err) {
        console.error(err);
    }

});
*/


// * Localhost
app.listen(3000, () => console.log('Listening on http://localhost:3000'));