import dotenv from 'dotenv';
dotenv.config();

import { createApp } from './app';
import { db } from './db/database';

const PORT = process.env.PORT || 4000;
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';

const app = createApp(db, JWT_SECRET);

app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Car Dealership API listening on http://localhost:${PORT}`);
});
