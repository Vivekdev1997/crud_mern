import dns from "node:dns";
import mongoose from "mongoose";

export async function connectDB() {
  const mongoUri = process.env.MONGO_URI;
  const dnsServers = process.env.DNS_SERVERS?.split(",")
    .map((server) => server.trim())
    .filter(Boolean);

  if (!mongoUri) {
    throw new Error("MONGO_URI is missing. Add it to backend/.env.");
  }

  if (dnsServers?.length) {
    dns.setServers(dnsServers);
  }

  await mongoose.connect(mongoUri);
  console.log("MongoDB connected");
}
