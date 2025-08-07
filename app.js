const express = require('express')
const app = express()

const dotenv = require('dotenv')

dotenv.config()

const mysql = require('mysql');

app.use(express.json())



app.use((req, res, next) => {
    if (req.method == 'POST') {
        const batteryDetails = req.body;
        const isempty = Object.keys(batteryDetails).length === 0;
        if (isempty) {
            res.status(404).json(
                {
                    status: 'failure',
                    message: 'Battery Details Are Empty'
                }

            )

        }
        else {
            next()


        }
        // const { battery_id } = req.body;
        // const isuniq = Object.keys(batteryDetails).map((id) => battery_id !== id)
        // if (isuniq) {
        //     res.status(500).json({
        //         status: 'failure',
        //         message: 'Battery id should be unique'
        //     })
        // } else {
        //     next()
        // }
    } else {
        next()
    }
})


//database schema to store battery data

const connection = mysql.createConnection({

    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB

});

//Database connection
connection.connect((e) => {
    if (e) {
        console.error("Error in connecting to Mysql", e);
        return
    }
    console.log('Connected to mysql')
})


//************ RESTful APIs to handle data storage and retrieval*************//


// Accepts battery data from user

app.post('/api/battery/data', (req, res) => {
    try {
        const { battery_id, current, voltage, temperature } = req.body;
        const query = "INSERT INTO BatteryDetails (battery_id, current, voltage, temperature) VALUES (?, ?, ?, ?)";
        connection.query(query, [battery_id, current, voltage, temperature], (err, results, fields) => {
            if (err) {
                console.error("Error in inserting data", err);
                res.status(500).send({ message: "Error in inserting data" })
            }
            else {
                res.status(200).send({ message: "Data inserted successfully" })
            }
        })


    } catch (e) {
        console.error(e)
        res.status(500).json({ message: e.message })
    }
})


app.get("/", (req, res) => {

    try {

        res.status(200).json({
            status: "success",
            message: "Welcome to the BATTERY MANAGEMENT API",
        })

    } catch (err) {
        res.status(500).json({ message: err.message })
    }
})

//Retrieves all the batteries information

app.get("/api/battery", (req, res) => {

    try {
        const query = "SELECT * FROM BatteryDetails";
        connection.query(query, (e, result) => {
            if (e) {
                console.error("Error executing query", e);
                return res.status(500).json({ message: "Error executing query" });
            }
            res.status(200).json(result);

        });
    }
    catch (e) {
        res.status(500).json({ message: e.message })
    }
})


//Retrieves all the infromation related to a specific battery

app.get("/api/battery/:id", (req, res) => {
    try {

        const battery_id = req.params.id;
        const query = `select * from BatteryDetails where battery_id= ?`
        connection.query(query, [battery_id], (err, result) => {
            if (err) {

                return res.status(500).json({
                    message: "Error in executing query"
                })
            }
            res.status(200).json(

                result
            )
        })

    } catch (e) {
        console.error(e)
        res.status(500).json({ e })
    }
})


//Retrieves  specific infromation of a particular battery Eg : Temperature, current.

app.get('/api/battery/:id/:field', (req, res) => {

    try {

        const battery_id = req.params.id
        const field = req.params.field.toLowerCase()
        const allowedFields = ['voltage', 'temperature', 'current']
        if (!allowedFields.includes(field)) {
            return res.status(400).json({ error: 'Invalid field requested' })
        }

        const query = `SELECT ${field} FROM BatteryDetails where battery_id=?`
        connection.query(query, [battery_id], (e, result) => {
            if (e) {
                console.log(e)
                return res.status(500).json({
                    e
                })
            }
            res.status(200).json(
                result
            )
        })
    } catch (e) {
        console.error(e)
        res.status(500).json({ e })
    }
})

//Retrieves specific information for a particular battery between a given start and end time.
app.get('/api/battery/:id/:field/:start/:end', (req, res) => {

    try {
        const battery_id = req.params.id;
        const field = req.params.field.toLowerCase();
        const start = req.params.start;
        const end = req.params.end;
        const allowedFields = ['voltage', 'temperature', 'current'];
        if (!allowedFields.includes(field)) {
            return res.status(400).json({ error: 'Invalid field requested' })
        }
        const query = `SELECT ${field} FROM BatteryDetails where battery_id=? and ${field} between ?`
        connection.query(query, [battery_id, start, end], (e, result) => {
            if (e) {
                console.log(e)
                return res.status(500).json({
                    e
                })
            }
            res.status(200).json(result)
        })



    } catch (e) {
        console.error(e)
    }
})


app.listen(process.env.PORT, () => {
    console.log(`Server is running on port ${process.env.PORT}`)
})

