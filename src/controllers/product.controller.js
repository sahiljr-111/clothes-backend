const Product = require('../models/Product');
const ProductVariant = require('../models/ProductVariant');

// @desc    Create product with variants
// @route   POST /api/products
// @access  Private/Admin
exports.createProduct = async (req, res, next) => {
    try {
        const { variants, ...productData } = req.body;

        // Create product
        const product = await Product.create(productData);

        // Create variants if provided
        if (variants && variants.length > 0) {
            const variantsWithProductId = variants.map(v => ({
                ...v,
                productId: product._id
            }));

            await ProductVariant.insertMany(variantsWithProductId);
        }

        res.status(201).json({
            success: true,
            message: 'Product created successfully',
            data: product
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Update product
// @route   PUT /api/products/:id
// @access  Private/Admin
exports.updateProduct = async (req, res, next) => {
    try {
        const product = await Product.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        res.json({
            success: true,
            message: 'Product updated successfully',
            data: product
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Delete product
// @route   DELETE /api/products/:id
// @access  Private/Admin
exports.deleteProduct = async (req, res, next) => {
    try {
        const product = await Product.findByIdAndDelete(req.params.id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        // Delete associated variants
        await ProductVariant.deleteMany({ productId: req.params.id });

        res.json({
            success: true,
            message: 'Product deleted successfully'
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get all products with filters
// @route   GET /api/products
// @access  Public
exports.getAllProducts = async (req, res, next) => {
    try {
        const {
            category,
            brand,
            styleType,
            minPrice,
            maxPrice,
            color,
            size,
            page = 1,
            limit = 20
        } = req.query;

        // Build filter
        const filter = { status: 'active' };

        if (category) filter.categoryId = category;
        if (brand) filter.brandId = brand;
        if (styleType) filter.styleType = styleType;
        if (minPrice || maxPrice) {
            filter.baseSellingPrice = {};
            if (minPrice) filter.baseSellingPrice.$gte = Number(minPrice);
            if (maxPrice) filter.baseSellingPrice.$lte = Number(maxPrice);
        }
        if (color) filter['attributes.valueId'] = color;
        if (size) filter['attributes.valueId'] = size;

        // Pagination
        const skip = (page - 1) * limit;

        // Sorting
        let sortOption = { createdAt: -1 };
        if (req.query.sort === 'price_asc') sortOption = { baseSellingPrice: 1 };
        if (req.query.sort === 'price_desc') sortOption = { baseSellingPrice: -1 };
        if (req.query.sort === 'name_asc') sortOption = { name: 1 };

        const products = await Product.find(filter)
            .populate('brandId', 'name slug')
            .populate('categoryId', 'name slug')
            .skip(skip)
            .limit(Number(limit))
            .sort(sortOption);

        const total = await Product.countDocuments(filter);

        res.json({
            success: true,
            count: products.length,
            total,
            page: Number(page),
            pages: Math.ceil(total / limit),
            data: products
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get product by SLUG with variants
// @route   GET /api/products/slug/:slug
// @access  Public
exports.getProductBySlug = async (req, res, next) => {
    try {
        const product = await Product.findOne({ slug: req.params.slug, status: 'active' })
            .populate('brandId', 'name slug logoUrl')
            .populate('categoryId', 'name slug')
            .populate('subcategoryId', 'name slug');

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        // Get variants
        const variants = await ProductVariant.find({
            productId: product._id,
            isActive: true
        });

        res.json({
            success: true,
            data: {
                ...product.toObject(),
                variants
            }
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get product by ID with variants
// @route   GET /api/products/:id
// @access  Public
exports.getProductById = async (req, res, next) => {
    try {
        const product = await Product.findById(req.params.id)
            .populate('brandId', 'name slug logoUrl')
            .populate('categoryId', 'name slug')
            .populate('subcategoryId', 'name slug');

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        // Get variants
        const variants = await ProductVariant.find({
            productId: product._id,
            isActive: true
        });

        res.json({
            success: true,
            data: {
                ...product.toObject(),
                variants
            }
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Search products
// @route   GET /api/products/search
// @access  Public
exports.searchProducts = async (req, res, next) => {
    try {
        const { q, page = 1, limit = 20 } = req.query;

        if (!q) {
            return res.status(400).json({
                success: false,
                message: 'Search query is required'
            });
        }

        const skip = (page - 1) * limit;

        const products = await Product.find({
            $text: { $search: q },
            status: 'active'
        })
            .populate('brandId', 'name slug')
            .populate('categoryId', 'name slug')
            .skip(skip)
            .limit(Number(limit));

        const total = await Product.countDocuments({
            $text: { $search: q },
            status: 'active'
        });

        res.json({
            success: true,
            count: products.length,
            total,
            page: Number(page),
            pages: Math.ceil(total / limit),
            data: products
        });
    } catch (error) {
        next(error);
    }
};
