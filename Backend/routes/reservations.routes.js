import express from "express";
import { addReservation, removeReservation, getUserReservations, isReserved } from "../controllers/reservations.controller.js";
import { requireAuth } from "../middleware/requireAuth.js";

const router = express.Router();

// All routes require authentication
router.use(requireAuth);

router.post("/", addReservation);
router.delete("/:bookId", removeReservation);
router.get("/", getUserReservations);
router.get("/check/:bookId", isReserved);

export default router;