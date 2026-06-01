import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';

import authRoutes from './ROUTES/auth.routes';
import adminRoutes from './ROUTES/admin.routes';
import userRoutes from './ROUTES/user.routes';
import roomRoutes from './ROUTES/room.routes';
import callRoutes from './ROUTES/call.routes';
import uploadRoutes from './ROUTES/upload.routes';
import testMailRoutes from './ROUTES/testMailRoutes';

const app = express();

app.use(
  helmet({
    crossOriginResourcePolicy: {
      policy: 'cross-origin'
    }
  })
);
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true
  })
);

app.use(express.json({ limit: '10mb' }));

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  message: {
    message: 'Troppe richieste, riprova più tardi'
  }
});

app.get('/', (_req, res) => {
  res.json({ message: 'Backend MSN attivo' });
});

app.use('/auth/login', authLimiter);
app.use('/auth/register', authLimiter);

app.use('/auth', authRoutes);
app.use('/admin', adminRoutes);
app.use('/user', userRoutes);
app.use('/upload', uploadRoutes);
app.use('/', callRoutes);
app.use('/rooms', roomRoutes);
app.use('/api', testMailRoutes);

export default app;