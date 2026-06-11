const express = require("express");
const con = require("./db3");
const cors = require("cors");
const bodyParser = require("body-parser");
const app = express();
require("dotenv").config();
// Middleware
app.use(cors());
app.use(bodyParser.json());

app.get("/", (req, res) => {
  res.send("✅ API working");
});
/////////////////////////////////GET///////////////////////////////////////////////////////
///////////////////////////////menu/////////////////////////////////////////////////////
app.get("/menu", async (req, res) => {
  try {
    const result = await con.query("SELECT * FROM menu");
    res.json({ menu: result.rows });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ status: 500, error: err.message });
  }
});
/////////////////////////////////post/////////////////////////////////////////////////////
app.post("/addmenu", async (req, res) => {
  try {
    const { fname, fprice, fcat, fdec } = req.body;
    const result = await con.query(
      "INSERT INTO menu (fname,fprice,fcat,fdec) VALUES ($1, $2, $3, $4)",
      [fname, fprice, fcat, fdec]
    );

    res.json({ status: 200, msg: "Insert Success" });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ status: 500, error: err.message });
  }
});
/////////////////////////////////put/////////////////////////////////////////////////////
app.put("/updt_menu", async (req, res) => {
  try {
    const { fname, fprice, fcat, fdec, fid } = req.body;
    const result = await con.query(
      "UPDATE menu SET fname=$1,fprice=$2, fcat=$3, fdec=$4 WHERE fid=$5",
      [fname, fprice, fcat, fdec, fid]
    );

    if (result.rowCount > 0) {
      res.json({ status: 200, msg: "Update Success" });
    } else {
      res.json({ status: 400, msg: "Update Fail - No record found" });
    }
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ status: 500, error: err.message });
  }
});
/////////////////////////////////delete/////////////////////////////////////////////////////
app.delete("/delById_menu", async (req, res) => {
  try {
    const { fid } = req.body;
    const result = await con.query("DELETE FROM menu WHERE fid = $1", [fid]);

    if (result.rowCount > 0) {
      res.json({ status: 200, msg: "Delete Success" });
    } else {
      res.json({ status: 400, msg: "Delete Fail - No record found" });
    }
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ status: 500, error: err.message });
  }
});
/////////////////////////////////cart/////////////////////////////////////////////////////
app.get("/cart", async (req, res) => {
  try {
    const result = await con.query("SELECT * FROM cart_items");
    res.json({ menu: result.rows });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ status: 500, error: err.message });
  }
});
// POST /api/cart – Add new cart item
/////////////////////////////////post/////////////////////////////////////////////////////
app.post("/cart_items", async (req, res) => {
  try {
    const {
      item_name,
      category,
      quantity,
      price,
      cottage_name,
      customer_name,
    } = req.body;
    const result = await con.query(
      "INSERT INTO cart_items (item_name, category, quantity, price, cottage_name,customer_name) VALUES ($1, $2, $3, $4,$5, $6)",
      [item_name, category, quantity,price, cottage_name, customer_name]
    );

    res.json({ status: 200, msg: "Insert Success" });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ status: 500, error: err.message });
  }
});
////////////////////////////////////register/////////////////////////////////////////////////////
app.get("/users", async (req, res) => {
  try {
    const result = await con.query("SELECT * FROM users");
    res.json({ users: result.rows });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ status: 500, error: err.message });
  }
});
/////////////////////////////////////post/////////////////////////////////////////////////////
app.post("/api/register", async (req, res) => {
  const { name, email, mobile, password } = req.body;

  try {
    const checkUser = await con.query("SELECT * FROM users WHERE email = $1", [
      email,
    ]);
    if (checkUser.rows.length > 0) {
      return res.status(400).json({ message: "Email already registered" });
    }

    await con.query(
      "INSERT INTO users (name, email, mobile, password) VALUES ($1, $2, $3, $4)",
      [name, email, mobile, password]
    );
    res.json({ message: "Registered successfully" });
  } catch (err) {
    console.error("Register error:", err);
    res.status(500).json({ message: "Server error" });
  }
});
/////////////////////////////////login/////////////////////////////////////////////////////
app.post("/api/login", async (req, res) => {
  const { email, password } = req.body;
  try {
    const result = await con.query(
      "SELECT * FROM users WHERE email=$1 AND password=$2",
      [email, password]
    );
    if (result.rows.length > 0) {
      res.json({ message: "Login successful", user: result.rows[0] });
    } else {
      res.status(401).json({ message: "Invalid credentials" });
    }
  } catch (err) {
    res.status(500).json({ message: "Error logging in" });
  }
});
/////////////////////////////////orders/////////////////////////////////////////////////////
app.get("/orders", async (req, res) => {
  try {
    const result = await con.query("SELECT * FROM orders");
    res.json({ users: result.rows });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ status: 500, error: err.message });
  }
});
/////////////////////////////////orders post/////////////////////////////////////////////////////
app.post("/api/orders", async (req, res) => {
  const { name, cottage, items, total } = req.body;

  try {
    // 🔐 Optional: validate required fields
    if (!name || !cottage || !items || items.length === 0 || !total) {
      return res.status(400).json({ message: "Missing required order fields" });
    }

    // 🧾 Insert into orders table
    await con.query(
      "INSERT INTO orders (name, cottage, items, total) VALUES ($1, $2, $3, $4)",
      [name, cottage, JSON.stringify(items), total]
    );

    res.json({ message: "Order placed successfully" });
  } catch (err) {
    console.error("Order placement error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

/////////////////////////////////orders get/////////////////////////////////////////////////////
// POST /api/orders/search
app.post("/api/orders/search", async (req, res) => {
  const { name, cottage } = req.body;

  try {
    const result = await con.query(
      "SELECT * FROM orders WHERE name = $1 AND cottage = $2 ORDER BY id DESC LIMIT 1",
      [name, cottage]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Order not found" });
    }

    const order = result.rows[0];

    // ✅ Parse items safely
    let parsedItems;
    try {
      parsedItems =
        typeof order.items === "string" ? JSON.parse(order.items) : order.items;
    } catch (err) {
      return res.status(500).json({ message: "Error parsing order items" });
    }

    res.json({
      name: order.name,
      cottage: order.cottage,
      time: order.created_at,
      items: parsedItems,
      total: order.total,
    });
  } catch (err) {
    console.error("Error fetching order:", err.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
});
// Contact form API
const nodemailer = require("nodemailer");
app.post("/api/contact", async (req, res) => {
  const { name, email, message } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({ error: "All fields are required." });
  }

  try {
    // Configure your SMTP transporter
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_PASS, // use App Password if 2FA enabled
      },
    });

    const mailOptions = {
      from: email,
      to: "lawandaadesh2003@gmail.com",
      subject: `New Contact Form - ${name}`,
      text: `
From: ${name}
Email: ${email}

Message:
${message}
      `,
    };

    await transporter.sendMail(mailOptions);
    res.status(200).json({ success: true, message: "Email sent!" });
  } catch (err) {
    console.error("Error sending email:", err);
    res.status(500).json({ success: false, error: "Email sending failed." });
  }
});

//////////////////Start the server/////////////////////////////////////////////
const PORT = process.env.PORT || 3000;
// Start the server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`✅ Server running on http://0.0.0.0:${PORT}`);
});