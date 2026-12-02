const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const express = require("express");
const cors = require("cors");
const connectDB = require("./Config/db");
const userRoute = require("./Routing/userRouting");
const productRoute = require("./Routing/productRouter");
const cartRoute = require("./Routing/cartRouter");

const app = express();
const port = Number(process.env.PORT) || 5000;

app.use(express.json());
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
  }),
);

app.get("/health", (req, res) => {
  res.json({ status: "ok", database: "connected" });
});

app.use("/auth", userRoute);
app.use("/product", productRoute);
app.use("/cart", cartRoute);

const startServer = async () => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured.");
  }

  await connectDB();
  app.listen(port, () => {
    console.log(`API server listening on port ${port}`);
  });
};

startServer().catch((error) => {
  console.error("API startup failed:", error.message);
  process.exit(1);
});
