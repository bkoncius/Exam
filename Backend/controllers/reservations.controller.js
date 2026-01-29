import { pool } from "../config/db.js";
import logger from "../config/logger.js";

export const addReservation = async (req, res) => {
  try {
    const userId = req.user.id;
    const { bookId } = req.body;

    if (!bookId) {
      return res.status(400).json({
        success: false,
        message: "Book ID is required",
      });
    }

    // Check if book exists
    const bookCheck = await pool.query("SELECT * FROM books WHERE id = $1", [
      bookId,
    ]);
    if (bookCheck.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Book not found",
      });
    }

    // Add to favorites
    try {
      const result = await pool.query(
        "INSERT INTO reservations (user_id, book_id) VALUES ($1, $2) RETURNING *",
        [userId, bookId],
      );

      res.status(201).json({
        success: true,
        message: "Book added to reservation",
        data: result.rows[0],
      });
    } catch (err) {
      if (err.code === "23505") {
        return res.status(409).json({
          success: false,
          message: "Book is already reserved",
        });
      }
      throw err;
    }
  } catch (error) {
    logger.error(`Error reserving: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Failed to reserve",
      error: error.message,
    });
  }
};

export const removeReservation = async (req, res) => {
  try {
    const userId = req.user.id;
    const { bookId } = req.params;

    const result = await pool.query(
      "DELETE FROM favorites WHERE user_id = $1 AND book_id = $2 RETURNING *",
      [userId, parseInt(bookId)],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Favorite not found",
      });
    }

    res.json({
      success: true,
      message: "Book removed from favorites",
    });
  } catch (error) {
    logger.error(`Error removing favorite: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Failed to remove favorite",
      error: error.message,
    });
  }
};

export const getUserReservations = async (req, res) => {
  try {
    const userId = req.user.id;

    const result = await pool.query(
      `SELECT b.*, 
              MAX(r.created_at) as reserved_at
       FROM books b
       INNER JOIN reservations r ON b.id = r.book_id
       WHERE r.user_id = $1
       GROUP BY b.id
       ORDER BY reserved_at DESC`,
      [userId],
    );

    res.json({
      success: true,
      data: result.rows,
    });
  } catch (error) {
    logger.error(`Error fetching reservations: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Failed to fetch reservations",
      error: error.message,
    });
  }
};

export const isReserved = async (req, res) => {
  try {
    const userId = req.user.id;
    const { bookId } = req.params;

    const result = await pool.query(
      "SELECT * FROM reservations WHERE user_id = $1 AND book_id = $2",
      [userId, parseInt(bookId)],
    );

    res.json({
      success: true,
      isFavorite: result.rows.length > 0,
    });
  } catch (error) {
    logger.error(`Error checking reservation: ${error.message}`);
    res.status(500).json({
      success: false,
      message: "Failed to check reservation",
      error: error.message,
    });
  }
};