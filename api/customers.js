console.log("starting customers.js");
require("dotenv").config();

console.log('QB_REALM_ID:', process.env.QB_REALM_ID ? 'set' : 'missing');
console.log('QB_ACCESS_TOKEN:', process.env.QB_ACCESS_TOKEN ? `set (len ${process.env.QB_ACCESS_TOKEN.length})` : 'missing');

const express = require("express");
const axios = require("axios");

const app = express();


app.get("/customers", async(req,res)=>{

try {

const url =
`https://sandbox-quickbooks.api.intuit.com/v3/company/${process.env.QB_REALM_ID}/query`;



const response = await axios.post(
			url,
			"SELECT * FROM Customer As cust WHERE cust.Active = true", 
			{
				headers: {
					Authorization: `Bearer ${process.env.QB_ACCESS_TOKEN}`,
					Accept: "application/json",
					"Content-Type": "application/text",
				},
			}
		);

		res.json(response.data);


}
catch (error) {
		console.error('request error:', error.message);
		if (error.response) {
			console.error('QB response status:', error.response.status);
			console.error('QB response data:', error.response.data);
			return res.status(error.response.status).json(error.response.data);
		}

		res.status(500).json({ error: error.message });
	}

});


app.listen(3000,()=>{
console.log("API running");
});