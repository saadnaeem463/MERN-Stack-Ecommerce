const Product = require("../model/product");
const DeliveryOptions = require("../model/deliveryOptions");
const { check, validationResult } = require("express-validator");
const User = require("../model/user");
const Report = require("../model/report");
const Notification = require("../model/notification");
const { getIO } = require("../sockets/ioInstance");
const fs = require("fs/promises");
const path = require("path");
const cloudinary = require("../config/cloudinary");
const { getPublicIdFromUrl } = require("../utils/cloudinaryHelpers");
const { CatalogQueryError, parseCatalogQuery } = require("../utils/catalogQuery");

async function findCatalogProducts(parsedQuery) {
  let productQuery = Product.find(parsedQuery.filter);
  if (Object.keys(parsedQuery.sort).length > 0) {
    productQuery = productQuery.sort(parsedQuery.sort);
  }
  if (parsedQuery.pagination) {
    productQuery = productQuery
      .skip(parsedQuery.pagination.skip)
      .limit(parsedQuery.pagination.limit);
  }

  const [products, totalItems] = await Promise.all([
    productQuery.lean(),
    parsedQuery.pagination
      ? Product.countDocuments(parsedQuery.filter)
      : Promise.resolve(undefined),
  ]);
  const response = { data: products };

  if (parsedQuery.pagination) {
    response.pagination = {
      page: parsedQuery.pagination.page,
      limit: parsedQuery.pagination.limit,
      totalItems,
      totalPages: Math.ceil(totalItems / parsedQuery.pagination.limit),
    };
  }
  return response;
}

function handleCatalogError(res, error, message) {
  if (error instanceof CatalogQueryError) {
    return res.status(422).json({ errors: [{ msg: error.message }] });
  }
  console.error(message, error);
  return res.status(500).json({ errors: [{ msg: message }] });
}

const deleteFiles = async (filePaths = []) => {
  await Promise.all(
    filePaths.map(async (filePath) => {
      const publicId = getPublicIdFromUrl(filePath);

      if (publicId) {
        // New-style Cloudinary image, e.g.
        // https://res.cloudinary.com/.../ecommerce/products/abc123.jpg
        try {
          await cloudinary.uploader.destroy(publicId);
        } catch (err) {
          console.warn(`Could not delete Cloudinary image ${filePath}:`, err.message);
        }
        return;
      }

      // Fallback for any older images still stored as local '/uploads/...'
      // paths from before this project moved to Cloudinary.
      try {
        const absolutePath = path.join(
          __dirname,
          "..",
          filePath.replace(/^\//, ""),
        );
        await fs.unlink(absolutePath);
      } catch (err) {
        console.warn(`Could not delete file ${filePath}:`, err.message);
      }
    }),
  );
};



exports.getProduct = async (req, res) => {
  try {
    const parsedQuery = parseCatalogQuery(req.query);
    const response = await findCatalogProducts(parsedQuery);
    return res.status(200).json(response);
  } catch (error) {
    return handleCatalogError(res, error, "Failed to fetch products");
  }
};


exports.searchProducts = async (req, res) => {
  try {
    if (
      req.query.q === undefined ||
      (typeof req.query.q === "string" && !req.query.q.trim())
    ) {
      return res.status(200).json({ data: [] });
    }

    const parsedQuery = parseCatalogQuery(req.query, { defaultLimit: 20 });
    const response = await findCatalogProducts(parsedQuery);
    return res.status(200).json(response);
  } catch (error) {
    return handleCatalogError(res, error, "Failed to search products");
  }
};

exports.getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ errors: [{ msg: "Product not found" }] });
    }
    return res.status(200).json({ data: product });
  } catch (error) {
    console.log("Error While fetching product by id:", error);
    return res
      .status(500)
      .json({ errors: [{ msg: "Failed to fetch product" }] });
  }
};

exports.validateProduct = [
  check("name")
    .trim()
    .isLength({ min: 2 })
    .withMessage("Name should be at least 2 characters long")
    .matches(/^[A-Za-z\s]+$/)
    .withMessage("First name should contain only letters and spaces"),

  check("price")
    .isNumeric()
    .withMessage("Only Numeric values allowed for Price"),

  check("stock").isInt().withMessage("Only Int values allowed for stocks"),

  check("category")
    .isString()
    .trim()
    .notEmpty()
    .matches(/^[A-Za-z\s]+$/)
    .withMessage("Category must contain only letters and spaces"),
];

exports.postProduct = async (req, res) => {
  const errors = validationResult(req);
  const seller = req?.session?.user?._id;

  if (!errors.isEmpty()) {
    return res.status(422).json({ errors: errors.array() });
  }

  const { name, description, price, category, stock } = req.body;

  if (!req.files || req.files.length === 0) {
    return res.status(409).json({ errors: [{ msg: "Images Not Provided" }] });
  }

  // multer-storage-cloudinary sets `file.path` to the full Cloudinary
  // secure URL, so this is already an absolute link that works no matter
  // which domain the frontend is served from.
  const imagePaths = req.files.map((file) => file.path);

  const deliveryOptionn = new DeliveryOptions();
  await deliveryOptionn.save();

  const product = new Product({
    seller,
    name,
    description,
    price,
    image: imagePaths[0],
    images: imagePaths,
    category,
    stock: Number(stock),
    rating: {
      stars: 0,
      stock: Number(stock) || 0,
    },
    deliveryOption: deliveryOptionn._id,
    quantityOrdered: 0,
  });

  await product.save();

  return res
    .status(201)
    .json({ message: "Product uploaded successfully", product });
};

exports.getProductByCategory = async (req, res) => {
  try {
    const parsedQuery = parseCatalogQuery({
      ...req.query,
      category: req.params.cat,
    });
    const response = await findCatalogProducts(parsedQuery);
    return res.status(200).json(response);
  } catch (error) {
    return handleCatalogError(res, error, "Failed to fetch products");
  }
};

exports.updateProduct = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ errors: errors.array() });
    }

    const productId = req.params.id;
    const seller = req?.session?.user?._id;

    const { name, description, price, category, stock } = req.body;

    const existingProduct =
      await Product.findById(productId).select("images seller");
    if (!existingProduct) {
      return res.status(404).json({ message: "Product not found" });
    }

    // Frontend sends the paths of images the user KEPT (existingImages).
    // req.body.existingImages could be a string (one image) or array (many)
    // depending on how many were kept — normalize it either way.
    let keptImages = req.body.existingImages || [];
    if (!Array.isArray(keptImages)) keptImages = [keptImages];

    // Anything in the DB's current images that ISN'T in keptImages was removed by the user
    const removedImages = existingProduct.images.filter(
      (img) => !keptImages.includes(img),
    );

    const newImagePaths = req.files
      ? req.files.map((file) => file.path)
      : [];
    const finalImages = [...keptImages, ...newImagePaths];

    if (finalImages.length === 0) {
      return res
        .status(422)
        .json({ errors: [{ msg: "At least one product photo is required" }] });
    }

    const updateFields = {
      name,
      description,
      price,
      category,
      stock: Number(stock),
      images: finalImages,
      image: finalImages[0], // keep the "primary" image in sync with the gallery
    };

    const product = await Product.findOneAndUpdate(
      { _id: productId, seller },
      { $set: updateFields },
      { new: true, runValidators: true },
    );

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    // delete only the images the user actually removed
    if (removedImages.length > 0) {
      await deleteFiles(removedImages);
    }

    return res
      .status(200)
      .json({ message: "Product updated successfully", product });
  } catch (error) {
    console.error("Error updating product:", error);
    return res.status(500).json({ message: "Failed to update product" });
  }
};
exports.postReport = async (req, res) => {
  try {
    const { report, productId, userId } = req.body;
    const product = await Product.findById(productId);
    const admin = await User.findOne({ email: "admin@ecommerce.com" });
    console.log(admin);
    if (!product) {
      return res.status(402).json({ message: "product not found!!" });
    }

    const userReport = await Report.create({
      productId,
      userId,
      reason: report.reason,
      details: report.details,
    });

    const not = new Notification({
      recipient: admin._id,
      type: "product_report",
      message: `Product ${productId} has been reported by : ${userId}`,
    });
    await not.save();
    const io = getIO();
    if (io) {
      io.to(`user:${admin._id}`).emit("new_notification", not);
    }

    return res.status(200).json({ message: "Product Reported Sucessfully!!" });
  } catch (error) {
    return res.status(402).json({ message: "Error while reporting product" });
  }
};

exports.debounceSearch = (req, res) => {};
