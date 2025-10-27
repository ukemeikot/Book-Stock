/**
 * the Product interface Defines the structure of a product (book) as retrieved
 *  from the database.
 * The 'id' is required because it's the 
 * unique primary key assigned upon creation.
 */

export interface Product {
    id: number;           
    name: string;         
    quantity: number;     
    price: number;        
    imagePath: string | null;
}

/**
 * the NewProduct interface defines the structure for creating a NEW product.
 * The 'id' is omitted or optional because the database assigns it automatically.
 */
export interface NewProduct {
  name: string;
  quantity: number;
  price: number;
  imagePath: string | null;
}