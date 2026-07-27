import { Schema, model, models } from "mongoose";

// Singleton-style settings doc (key: "store") holding site-wide config.
// Currently just the announcement/campaign bar messages (text only).
const SettingSchema = new Schema(
  {
    key: { type: String, unique: true, default: "store" },
    announcements: { type: [String], default: [] },
  },
  { timestamps: true }
);

export const Setting = models.Setting || model("Setting", SettingSchema);
