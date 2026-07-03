import { Injectable } from '@angular/core';

declare var sqlite3InitModule: any;

@Injectable({
  providedIn: 'root'
})
export class CartSqlService {

  private db: any;
  private isInitialized = false;

  async init() {
    if (this.isInitialized) return;

    const sqlite3 = await sqlite3InitModule({
      locateFile: (file: string) => `assets/sqlite/${file}`
    });

    this.db = new sqlite3.oo1.DB('caps_cart.db', 'c');
    this.createTable();
    this.isInitialized = true;
  }

  private createTable() {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS cart_items (
        ID INTEGER PRIMARY KEY AUTOINCREMENT,
        SerialNo INTEGER,
        BrandID INTEGER,
        BrandName TEXT,
        ProductID INTEGER,
        Name TEXT,
        ProductVariantID TEXT,
        VariantName TEXT,
        PhotoImage TEXT,
        Qty INTEGER,
        Price REAL,
        Discount REAL,
        Total REAL,
        GST REAL,
        Amount REAL,
        CheckInDate TEXT,
        CheckOutDate TEXT,
        BookingStatus TEXT,
        NumberOfGuests INTEGER
      );
    `);
  }

  async addItem(item: any) {
    await this.init();

    const stmt = this.db.prepare(`
    INSERT INTO cart_items
    (SerialNo, BrandID, BrandName, ProductID, Name, ProductVariantID,
     VariantName, PhotoImage, Qty, Price, Discount, Total, GST, Amount,
     CheckInDate, CheckOutDate, BookingStatus, NumberOfGuests)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

    stmt.bind([
      item.SerialNo,
      item.BrandID,
      item.BrandName,
      item.ProductID,
      item.Name,
      item.ProductVariantID || '',
      item.VariantName || '',
      item.PhotoImage || '',
      item.Qty,
      item.Price,
      item.Discount,
      item.Total,
      item.GST,
      item.Amount,
      item.CheckInDate || null,
      item.CheckOutDate || null,
      item.BookingStatus || null,
      item.NumberOfGuests || null
    ]);

    stmt.step();        
    stmt.finalize();    
  }

  async updateItem(id: number, item: any) {
    await this.init();

    const stmt = this.db.prepare(`
    UPDATE cart_items SET
      Qty=?, Price=?, Discount=?, Total=?, GST=?, Amount=?
    WHERE ID=?
  `);

    stmt.bind([
      item.Qty,
      item.Price,
      item.Discount,
      item.Total,
      item.GST,
      item.Amount,
      id
    ]);

    stmt.step();
    stmt.finalize();
  }

  async getAllItems(): Promise<any[]> {
    await this.init();

    const rows: any[] = [];
    this.db.exec({
      sql: 'SELECT * FROM cart_items',
      rowMode: 'object',
      callback: (row: any) => rows.push(row)
    });

    return rows;
  }

  async deleteItem(id: number) {
    await this.init();
    this.db.exec(`DELETE FROM cart_items WHERE ID=${id}`);
  }

  async clearCart() {
    await this.init();
    this.db.exec('DELETE FROM cart_items');
  }
}
