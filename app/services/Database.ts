import * as SQLite from 'expo-sqlite';
import { Product, NewProduct } from '../types/Product';

// Initialize the database variable, typed to the Expo SQLiteDatabase
let db: SQLite.SQLiteDatabase | null = null; 


// 1. DATABASE SETUP & INITIALIZATION

/**
 * Initializes the database by opening the 
 * connection and creating the table.
 * This MUST be called once when the app starts.
 */
export const initDB = async (): Promise<void> => {
  // Check if the database connection object is already set.
  // This helps prevent re-initialization issues during Fast Refresh.
  if (db) {
    return;
  }
  
  try {
    // Open the database asynchronously 
    db = await SQLite.openDatabaseAsync('bookstock.db'); 

    // Use execAsync to run schema setup commands
    await db.execAsync(`
      PRAGMA journal_mode = WAL;
      CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        quantity INTEGER NOT NULL,
        price REAL NOT NULL,
        imagePath TEXT
      );
    `);

  } catch (error) {
    console.error('Database initialization failed:', error);
    // Re-throw the error so the RootLayout can catch it and 
    // display the error screen
    throw error; 
  }
};

// Helper function to safely access the initialized database
const getDb = (): SQLite.SQLiteDatabase => {
  if (!db) {
    throw new Error("Database not initialized. Ensure initDB() was called.");
  }
  return db;
};



// 2. CRUD OPERATIONS (R: Read)


/**
 * Fetches all products (books) from the inventory.
 * @returns A promise that resolves to an array of 
 * Product objects.
 */


export const getProducts = async (): Promise<Product[]> => {
  const currentDb = getDb();
  
  // Retrieving multiple rows
  const products = await currentDb.getAllAsync<Product>(
    'SELECT * FROM products ORDER BY id DESC'
  );

  // The result is already typed to Product[] thanks to the <Product> generic
  return products;
};

/**
 * Fetches a single product by its ID.
 * @param id The ID of the product to fetch.
 * @returns A promise that resolves to a single 
 * Product object or undefined.
 */

export const getProductById = async (id: number): Promise<Product | null> => {
  const currentDb = getDb();

  const product = await currentDb.getFirstAsync<Product>(
    'SELECT * FROM products WHERE id = ?',
    [id]
  );
  
  return product; 
};


// 3. CRUD OPERATIONS (C: Create)


/**
 * Adds a new product to the inventory.
 * @param product The NewProduct object containing book details.
 * @returns A promise that resolves to 
 * the row ID of the newly inserted product.
 */
export const addProduct = async (product: NewProduct): Promise<number> => {
  const currentDb = getDb();
  // Ensure imagePath is converted to an empty string if it's null
  const { name, quantity, price, imagePath } = product;
  const path = imagePath ?? ""; // CRUCIAL FIX: Coerce null to empty string

  // **The correct runAsync call:**
  const correctResult = await currentDb.runAsync(
    'INSERT INTO products (name, quantity, price, imagePath) VALUES (?, ?, ?, ?)',
    name, quantity, price, path
  );


  if (correctResult.lastInsertRowId) {
    return correctResult.lastInsertRowId;
  }
  throw new Error("Failed to retrieve new product ID.");
};



// 4. CRUD OPERATIONS (U: Update)


/**
 * Updates an existing product in the inventory.
 * @param product The updated Product object (must include ID).
 * @returns A promise that resolves to 
 * the number of rows affected (should be 1).
 */
export const updateProduct = async (product: Product): Promise<number> => {
// Get the database instance
const currentDb = getDb();
// Destructure the product object to extract fields
const { id, name, quantity, price, imagePath } = product;
// Prepare the parameters for the SQL query
const params = [name, quantity, price, imagePath, id];
// Execute the UPDATE query with the parameters
const result = await currentDb.runAsync(
    'UPDATE products SET name = ?, quantity = ?, price = ?, imagePath = ? WHERE id = ?',
    params
  );

  return result.changes; 
};


// 5. CRUD OPERATIONS (D: Delete)


/**
 * Deletes a product from the inventory by its ID.
 * @param id The ID of the product to delete.
 * @returns A promise that resolves to the number of 
 * rows affected (should be 1 if successful).
 */
export const deleteProduct = async (id: number): Promise<number> => {
  const currentDb = getDb();
  
  const result = await currentDb.runAsync(
    'DELETE FROM products WHERE id = ?',
    [id]
  );
  
  return result.changes;
};