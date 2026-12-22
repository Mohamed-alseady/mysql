const { error } = require("node:console");
const { connectDB } = require("./db");
async function bootStrap(app, express) {
  let db = undefined;
  db = await connectDB(db);
  app.use(express.json());

  // get  products by id
  app.get("/products/:id", async (req, res, next) => {
    try {
      const { id } = req.params;
      const [[reuslt]] = await db.execute(
        `SELECT * FROM products WHERE ProductID = ?;`,
        [id],
      );
      if (!reuslt)
        return res
          .status(404)
          .json({ success: "false", message: "products does not exist" });

      return res
        .status(200)
        .json({ success: "true", message: "products found", data: reuslt });
    } catch (error) {
      return res.status(500).json({ success: "false", message: error.message });
    }
  });
  // get all products
  app.get("/products", async (req, res, next) => {
    try {
      const [reuslt] = await db.query("SELECT * FROM products;");
      if (!reuslt.length)
        return res
          .status(404)
          .json({ success: "false", message: "products not found" });

      return res
        .status(200)
        .json({ success: "true", message: "products found", data: reuslt });
    } catch (error) {
      next(new Error(error.message));
    }
  });
  //Add a Category column to the Products table.
  app.post("/products/add-category", async (req, res, next) => {
    try {
      await db.execute(`ALTER TABLE products ADD COLUMN category varchar(150)`);

      res.status(200).json({
        success: "true",
        message: "category column added successfully",
      });
    } catch (error) {
      next(new Error(error.message));
    }
  });
  //Add a NOT NULL constraint to ProductName.
  app.post("/products/add-constraint", async (req, res, next) => {
    try {
      await db.execute(
        `ALTER TABLE products MODIFY COLUMN productName varchar(200) NOT null;`,
      );

      res.status(200).json({
        success: "true",
        message: "Not Null constraint added successfully",
      });
    } catch (error) {
      next(new Error(error.message));
    }
  });
  //create products
  app.post("/products", async (req, res, next) => {
    try {
      const { ProductName, Price, StockQuantity, SupplierID } = req.body;
      const [[reuslt]] = await db.execute(
        `SELECT * FROM products WHERE ProductName = ?;`,
        [ProductName],
      );
      if (reuslt)
        return res
          .status(409)
          .json({ success: "false", message: "this products aleardy exist" });

      await db.query(`INSERT INTO products VALUES (null,?,?,?,?);`, [
        ProductName,
        Price,
        StockQuantity,
        SupplierID,
      ]);
      return res
        .status(201)
        .json({ success: "true", message: "products created successfully" });
    } catch (error) {
      return res.status(500).json({ success: "false", message: error.message });
    }
  });
  //update products
  app.patch("/products/:id", async (req, res, next) => {
    try {
      const { id } = req.params;
      const {
        ProductName = null,
        Price = null,
        StockQuantity = null,
        SupplierID = null,
      } = req.body;

      if (ProductName) {
        const [[isProductExist]] = await db.execute(
          `SELECT productID FROM products WHERE productName = ? ;`,
          [ProductName],
        );

        if (isProductExist)
          return res.status(409).json({
            success: "false",
            message: `Product :${ProductName} is aleardy exist`,
          });
      }

      const [updateProduct] = await db.execute(
        `UPDATE  products set productName =COALESCE(?,productName),price=COALESCE(?,price),stockQuantity =COALESCE(?,stockQuantity) ,supplierID = COALESCE(?,supplierID) WHERE productID=${id};`,
        [ProductName, Price, StockQuantity, SupplierID],
      );

      if (updateProduct.affectedRows > 0) {
        return res.status(200).json({
          success: "true",
          message: "products updated successfully",
        });
      } else {
        return res.status(200).json({
          success: "true",
          message: "No products updated",
        });
      }
    } catch (error) {
      next(new Error(error.message));
    }
  });

  // Remove the Category column.
  app.delete("/products/remove-category", async (req, res, next) => {
    try {
      await db.execute(`ALTER TABLE products DROP COLUMN category`);
      res.status(200).json({ success: "true", message: "success" });
    } catch (error) {
      next(new Error(error.message));
    }
  });
  // delete product
  app.delete("/products/:id", async (req, res, next) => {
    try {
      const { id } = req.params;
      const [deleteProduct] = await db.execute(
        `DELETE FROM products WHERE productID = ?;`,
        [id],
      );

      if (deleteProduct.affectedRows == 1) {
        return res.status(200).json({
          success: "true",
          message: `product with id : ${id} is deleted successfully`,
        });
      } else {
        return res.status(404).json({
          success: "false",
          message: `product with id : ${id} is not found`,
        });
      }
    } catch (error) {
      next(new Error(error.message));
    }
  });

  ///////////////////////////////////////////////////////////////////

  //Suppliers

  //get all suppliers
  app.get("/suppliers", async (req, res, next) => {
    try {
      const [reuslt] = await db.query("SELECT * FROM suppliers;");
      if (!reuslt.length)
        return res
          .status(404)
          .json({ success: "false", message: "suppliers not found" });

      return res
        .status(200)
        .json({ success: "true", message: "suppliers found", data: reuslt });
    } catch (error) {
      next(new Error(error.message));
    }
  });
  //create a supplier
  app.post("/suppliers", async (req, res, next) => {
    try {
      const { supplierName, contactNumber } = req.body;
      const [[reuslt]] = await db.execute(
        `SELECT * FROM suppliers WHERE SupplierName = ?;`,
        [supplierName],
      );
      if (reuslt)
        return res
          .status(409)
          .json({ success: "false", message: "this supplier aleardy exist" });

      await db.query(`INSERT INTO suppliers VALUES (null,?,?);`, [
        supplierName,
        contactNumber,
      ]);
      return res
        .status(201)
        .json({ success: "true", message: "supplier created successfully" });
    } catch (error) {
      return res.status(500).json({ success: "false", message: error.message });
    }
  });

  //Change ContactNumber.
  app.patch("/suppliers/changeContactNumber", async (req, res, next) => {
    try {
      await db.execute(
        `ALTER TABLE suppliers MODIFY COLUMN contactNumber varchar(15)`,
      );

      res.status(200).json({
        success: "true",
        message: "contact number changed successfully",
      });
    } catch (error) {
      next(new Error(error.message));
    }
  });
  //update supplier
  app.patch("/suppliers/:id", async (req, res, next) => {
    try {
      const { id } = req.params;
      const { supplierName = null, contactNumber = null } = req.body;

      if (supplierName) {
        const [[isSupplierExist]] = await db.execute(
          `SELECT supplierID FROM suppliers WHERE supplierName = ? ;`,
          [supplierName],
        );

        if (isSupplierExist)
          return res.status(409).json({
            success: "false",
            message: `supplier :${supplierName} is aleardy exist`,
          });
      }

      const [updateSupplier] = await db.execute(
        `UPDATE  suppliers set supplierName =COALESCE(?,supplierName),contactNumber=COALESCE(?,contactNumber) WHERE supplierID=${id};`,
        [supplierName, contactNumber],
      );

      if (updateSupplier.affectedRows > 0) {
        return res.status(200).json({
          success: "true",
          message: "suppliers updated successfully",
        });
      } else {
        return res.status(200).json({
          success: "true",
          message: "No supplier updated",
        });
      }
    } catch (error) {
      next(new Error(error.message));
    }
  });
  //delete supplier
  app.delete("/suppliers/:id", async (req, res, next) => {
    try {
      const { id } = req.params;
      const [deletesupplier] = await db.execute(
        `DELETE FROM suppliers WHERE supplierID = ?;`,
        [id],
      );

      if (deletesupplier.affectedRows == 1) {
        return res.status(200).json({
          success: "true",
          message: `supplier with id : ${id} is deleted successfully`,
        });
      } else {
        return res.status(404).json({
          success: "false",
          message: `supplier with id : ${id} is not found`,
        });
      }
    } catch (error) {
      next(new Error(error.message));
    }
  });

  /////////////////////////////////////////////////////////////////
  //Sales

  //get all sales
  app.get("/sales", async (req, res, next) => {
    try {
      const [reuslt] = await db.query("SELECT * FROM sales;");
      if (!reuslt.length)
        return res
          .status(404)
          .json({ success: "false", message: "records not found" });

      return res
        .status(200)
        .json({ success: "true", message: "records found", data: reuslt });
    } catch (error) {
      next(new Error(error.message));
    }
  });
  //get record by productID
  app.get("/sales/:id", async (req, res, next) => {
    try {
      const { id } = req.params;
      const [[reuslt]] = await db.execute(
        `SELECT * FROM sales WHERE ProductID = ?;`,
        [id],
      );
      if (!reuslt)
        return res
          .status(404)
          .json({ success: "false", message: "record does not exist" });

      return res
        .status(200)
        .json({ success: "true", message: "record found", data: reuslt });
    } catch (error) {
      next(new Error(error.message));
    }
  });
  //record a sale
  app.post("/sales", async (req, res, next) => {
    try {
      const { productID, quantitySold, saleDate } = req.body;
      const [[reuslt]] = await db.execute(
        `SELECT * FROM sales WHERE productID = ?;`,
        [productID],
      );
      if (reuslt)
        return res
          .status(409)
          .json({ success: "false", message: "this record aleardy exist" });

      await db.query(`INSERT INTO sales VALUES (null,?,?,?);`, [
        productID,
        quantitySold,
        saleDate,
      ]);
      return res
        .status(201)
        .json({ success: "true", message: "record created successfully" });
    } catch (error) {
      return res.status(500).json({ success: "false", message: error.message });
    }
  });

  ///////////////////////////////////////////////////////////////////////////////

  //6. Create an API endpoint or initialization script to insert the following data
  app.post("/seed", async (req, res, next) => {
    try {
      const [isSupplierExist] = await db.execute(
        `SELECT * FROM suppliers WHERE supplierName = ?;`,
        ["FreshFoods"],
      );
      if (isSupplierExist.length > 0)
        return res
          .status(400)
          .json({ success: false, message: "database already seeded" });

      await db.execute(
        `INSERT INTO suppliers (supplierName , contactNumber) VALUES(?,?);`,
        ["FreshFoods", "01001234567"],
      );

      const [[supplier]] = await db.execute(
        `SELECT supplierID FROM suppliers WHERE supplierName =?;`,
        ["FreshFoods"],
      );
      await db.execute(
        `INSERT INTO products (productName,price,stockQuantity,supplierID) VALUES(?,?,?,?),(?,?,?,?),(?,?,?,?);`,
        [
          "Milk",
          15.0,
          50,
          supplier.supplierID,
          "Bread",
          10.0,
          30,
          supplier.supplierID,
          "Eggs",
          20.0,
          40,
          supplier.supplierID,
        ],
      );

      const [[product]] = await db.execute(
        `SELECT productID FROM products WHERE productName =?;`,
        ["Milk"],
      );

      await db.execute(
        `INSERT INTO sales (productID, quantitySold,saleDate) VALUES (?,?,?);`,
        [product.productID, 2, "2025-05-20"],
      );

      res
        .status(201)
        .json({ success: true, message: "database seeded successfully" });
    } catch (error) {
      next(new Error(error.message));
    }
  });

  //7. Create an API endpoint to update the price of 'Bread' to 25.00.
  app.patch("/products/update-bread-price", async (req, res, next) => {
    try {
      const [result] = await db.execute(
        `UPDATE products SET price = ? WHERE productName = ?;`,
        [25.0, "Bread"],
      );

      if (result.length == 0)
        return res
          .status(404)
          .json({ success: false, message: "Bread not found" });

      return res
        .status(200)
        .json({ success: true, message: "Bread price updated successfully" });
    } catch (error) {
      next(new Error(error));
    }
  });

  //8. Create an API endpoint to delete the product 'Eggs'.
  app.delete("/products/delete-eggs", async (req, res, next) => {
    try {
      const [result] = await db.execute(
        `DELETE FROM products  WHERE productName = ?;`,
        ["Eggs"],
      );

      if (result.length == 0)
        return res
          .status(404)
          .json({ success: false, message: "eggs not found" });

      return res
        .status(200)
        .json({ success: true, message: "eggs deleted successfully" });
    } catch (error) {
      next(new Error(error));
    }
  });

  //9. Create a reporting endpoint to retrieve the total quantity sold for each product using SQL aggregate functions.
  app.get("/reports/total-quantity-sold", async (req, res, next) => {
    try {
      const [result] = await db.execute(
        `SELECT p.productName , SUM(s.quantitySold) AS totalQuantitySold FROM products p JOIN sales s ON p.productID = s.productID GROUP BY p.productID , p.productName`,
      );

      return res.status(200).json({ success: true, message: result });
    } catch (error) {
      next(new Error(error));
    }
  });

  //10. Create a reporting endpoint to retrieve the product with the highest stock quantity.
  app.get("/reports/highest-stock", async (req, res, next) => {
    try {
      const [result] = await db.execute(
        `SELECT * FROM products ORDER BY stockQuantity DESC`,
      );

      return res.status(200).json({ success: true, message: result });
    } catch (error) {
      next(new Error(error));
    }
  });

  //11. Create a reporting endpoint to retrieve suppliers whose names start with 'F'.
  app.get("/reports/suppliers-start-with-f", async (req, res, next) => {
    try {
      const [result] = await db.execute(
        `SELECT * FROM suppliers WHERE supplierName LIKE 'f%'`,
      );
      return res.status(200).json({ success: true, message: result });
    } catch (error) {
      next(new Error(error));
    }
  });

  //12. Create a reporting endpoint to retrieve all products that have never been sold.
  app.get("/reports/unsold-products", async (req, res, next) => {
    try {
      const [result] = await db.execute(
        `SELECT p.* FROM products p LEFT JOIN sales s ON p.productID = s.productID WHERE s.productID IS NULL`,
      );
      return res.status(200).json({ success: true, message: result });
    } catch (error) {
      next(new Error(error));
    }
  });

  //13. Create a reporting endpoint to retrieve all sales including: (0.5 Grade)
  //Product name
  //Quantity sold
  // Sale date using SQL JOIN operations.
  app.get("/reports/all-sales", async (req, res, next) => {
    try {
      const [result] = await db.execute(
        `SELECT p.productName , s.quantitySold ,  s.saleDate  FROM sales s JOIN products p ON s.productID = p.productID`,
      );
      return res.status(200).json({ success: true, message: result });
    } catch (error) {
      next(new Error(error));
    }
  });

  app.use((error, req, res, next) => {
    return res.status(500).json({
      success: "false",
      message: error.message ?? "Internal server error",
    });
  });
}

module.exports = { bootStrap };
