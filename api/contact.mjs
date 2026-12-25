// Vercel serverless function for POST /api/contact (dev and `npm run server` use server/ directly).
import { handleContact } from '../server/contact.mjs';

export default handleContact;
