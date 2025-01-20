
import 'dotenv/config';
import cors from 'cors';
import { connect } from 'mongoose';
import express, { json, static as expressStatic } from 'express';
import multer, { diskStorage } from 'multer';
import { existsSync, mkdirSync } from 'fs';
import path, { join, extname } from 'path';
import { fileURLToPath } from 'url';
import cartRouter from './routes/cart.js';
import checkoutRouter from './routes/checkout.js';
import usersRouter from './routes/users.js';
import booksRouter from './routes/books.js';
import pickupRouter from './routes/pickup.js';
import dashboardRouter from './routes/dashboard.js';
import adminDashboardRouter from './routes/adminDashboard.js';
import ordersRouter from './routes/orders.js';
import contactRoutes from './routes/contact.js';
import bodyParser from 'body-parser';
import orderStatusRouter from './routes/orderStatus.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(json());
app.use(bodyParser.json());

// Connect to MongoDB
connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true
})
.then(() => console.log('MongoDB connection established'))
.catch((error) => console.error('MongoDB connection failed:', error.message));

const uploadDir = join(__dirname, 'uploads');
if (!existsSync(uploadDir)) {
    mkdirSync(uploadDir);
}

const storage = diskStorage({
    destination: (req, file, cb) => cb(null, 'uploads/'),
    filename: (req, file, cb) => cb(null, `${Date.now()}${extname(file.originalname)}`)
});

const upload = multer({ storage });

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use(expressStatic(join(__dirname, 'build')));

// Image upload route
app.post('/api/upload', upload.single('image'), (req, res) => {
    if (!req.file) {
        console.error("File upload failed: No file provided");
        return res.status(400).json({ error: 'No file uploaded' });
    }
    // File URL to return to client for saving in database
    const fileUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
    res.json({ url: fileUrl });
});

// Define API routes
app.use('/api', cartRouter);
app.use('/api', checkoutRouter);
app.use('/api/users', usersRouter);
app.use('/api', booksRouter);
app.use('/api/pickup', pickupRouter);
app.use('/api/dashboard', dashboardRouter);
app.use('/api/admin', adminDashboardRouter);
app.use('/api/orders', ordersRouter);
app.use('/api/order', orderStatusRouter);
app.use('/api/contact', contactRoutes);

// Frontend catch-all route
app.get('*', (req, res) => {
    res.sendFile(join(__dirname, 'build', 'index.html'));
});

// Global error handler for unexpected issues
app.use((err, req, res, next) => {
    console.error('Server Error:', err.stack);
    res.status(500).json({ message: 'Internal server error' });
});

// Start server
app.listen(port, () => console.log(`Server running on port ${port}`));

export default app;
