import { createClient } from "@supabase/supabase-js/dist/index.cjs";
import dotenv from "dotenv";

dotenv.config();

const supaBase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_KEY
);

export default supaBase;