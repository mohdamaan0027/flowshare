import 'dotenv/config';
import express from "express";
import router from "./routes/routes.js";
import cors from "cors";
import pg from "pg";
import { Server } from "socket.io";
import { createServer } from "http";
import bodyParser from "body-parser";
const app = express();

const PORT = Number(process.env.PORT) || 3000;
const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:5173";

app.use(
  cors({
    origin: FRONTEND_URL,
    methods: ["GET", "POST"],
  })
);

app.use(express.json());
app.use(bodyParser.urlencoded({ extended: false }));

app.use("/", router);

const httpServer = createServer(app);
const { Client } = pg;

export const io = new Server(httpServer, {
  cors: {
    origin: FRONTEND_URL,
    methods: ["GET", "POST"],
  },
});

export const db = new Client({
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT) || 5432,
  database: process.env.DB_DATABASE,
});

db.connect()
  .then(() => {
    console.log("database connected");
  })
  .catch((error) => {
    console.log("error occurred: ", error);
  });


 io.on("connection", (socket) => {
  console.log("New connection:", socket.id);

  socket.on("getMail", async (email) => {
    try {
      if (!email) {
        console.log("No email received for socket registration");
        return;
      }

      await db.query("UPDATE users SET socket = $1 WHERE email = $2", [
        socket.id,
        email,
      ]);

      console.log(`Socket ${socket.id} registered for ${email}`);
    } catch (error) {
      console.log("Socket registration error:", error);
    }
  });

  socket.on("shareMessage", async ({ toBeShared, publicId }) => {
    try {
      if (!toBeShared?.mailVal || !publicId) {
        console.log("Missing share data");
        return;
      }

      const result = await db.query(
        "SELECT socket FROM users WHERE email = $1",
        [toBeShared.mailVal]
      );

      const newToBeShared = {
        mailVal: toBeShared.mailVal,
        shareData: publicId,
        mail: toBeShared.mail,
      };

      if (result.rows.length > 0 && result.rows[0].socket) {
        const recipientSocketId = result.rows[0].socket;

        console.log(`Routing to ${recipientSocketId}`);

        io.to(recipientSocketId).emit("myMessage", { newToBeShared });
      } else {
        console.log("Recipient not found or socket not available");
      }
    } catch (error) {
      console.log("Message routing error:", error);
    }
  });

  socket.on("disconnect", () => {
    console.log("Socket disconnected:", socket.id);
  });
});

db.on("error", (error) => {
  console.log("Database client error:", error);
});

process.on("SIGINT", async () => {
  try {
    await db.end();
    console.log("database disconnected");
  } catch (error) {
    console.log(error);
  } finally {
    process.exit(0);
  }
});

httpServer.listen(PORT, () => {
  console.log(`server started on http://localhost:${PORT} 😊`);
});