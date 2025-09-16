import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./config/db.js";
import customerRoutes from "./routes/customerRoutes.js";
import statsRoutes from "./routes/statsRoutes.js";


dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());


// connect to MongoDB
connectDB();


// routes
app.use("/api/customers", customerRoutes); // customer CRUD + transactions
app.use("/api", statsRoutes); // stats endpoints (e.g. /api/customers/stats/all)


app.get("/", (req, res) => res.send("Bread Manager API is running"));


const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));