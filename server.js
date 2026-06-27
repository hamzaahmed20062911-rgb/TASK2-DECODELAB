

const express = require("express");
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware to parse incoming JSON request bodies
app.use(express.json());

// ---------------------------------------------------
// In-memory "database" (simple array, resets on restart)
// ---------------------------------------------------
let users = [
  { id: 1, name: "Aisha Khan", email: "aisha@example.com" },
  { id: 2, name: "Bilal Ahmed", email: "bilal@example.com" }
];
let nextId = 3;

// ---------------------------------------------------
// Root route - simple health check
// ---------------------------------------------------
app.get("/", (req, res) => {
  res.status(200).json({
    message: "DecodeLabs Project 2 API is running.",
    endpoints: {
      "GET /users": "Get all users",
      "GET /users/:id": "Get a single user by ID",
      "POST /users": "Create a new user (requires name & email in body)"
    }
  });
});

// ---------------------------------------------------
// GET /users  -> Retrieve all users
// ---------------------------------------------------
app.get("/users", (req, res) => {
  res.status(200).json({
    success: true,
    count: users.length,
    data: users
  });
});

// ---------------------------------------------------
// GET /users/:id -> Retrieve a single user
// ---------------------------------------------------
app.get("/users/:id", (req, res) => {
  const id = parseInt(req.params.id);

  // Validation: ID must be a number
  if (isNaN(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid ID format. ID must be a number."
    });
  }

  const user = users.find((u) => u.id === id);

  // 404 if not found
  if (!user) {
    return res.status(404).json({
      success: false,
      message: `User with ID ${id} not found.`
    });
  }

  res.status(200).json({
    success: true,
    data: user
  });
});

// ---------------------------------------------------
// POST /users -> Create a new user
// ---------------------------------------------------
app.post("/users", (req, res) => {
  const { name, email } = req.body;

  // ---- Basic Data Validation ----
  if (!name || typeof name !== "string" || name.trim() === "") {
    return res.status(400).json({
      success: false,
      message: "Field 'name' is required and must be a non-empty string."
    });
  }

  if (!email || typeof email !== "string" || !email.includes("@")) {
    return res.status(400).json({
      success: false,
      message: "Field 'email' is required and must be a valid email address."
    });
  }

  // Check for duplicate email
  const existing = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (existing) {
    return res.status(400).json({
      success: false,
      message: "A user with this email already exists."
    });
  }

  // Create the new user
  const newUser = {
    id: nextId++,
    name: name.trim(),
    email: email.trim()
  };

  users.push(newUser);

  // 201 Created -> resource successfully created
  res.status(201).json({
    success: true,
    message: "User created successfully.",
    data: newUser
  });
});

// ---------------------------------------------------
// Catch-all for undefined routes -> 404
// ---------------------------------------------------
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found."
  });
});

// ---------------------------------------------------
// Global error handler -> 500
// ---------------------------------------------------
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: "Internal Server Error."
  });
});

// ---------------------------------------------------
// Start the server
// ---------------------------------------------------
app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});
