import { Schema, model, models } from "mongoose";

// Singleton-style settings doc (key: "store") holding site-wide config.
// Currently just the announcement/campaign bar messages (text only).
const SettingSchema = new Schema(
  {
    key: { type: String, unique: true, default: "store" },
    announcements: { type: [String], default: [] },
    // Homepage promo banners: each an uploaded image + optional click link.
    // Absent (undefined) until first configured, so we can show a default.
    banners: {
      type: [
        {
          _id: false,
          image: { type: String, required: true },
          link: { type: String, default: "" },
        },
      ],
      default: undefined,
    },
  },
  { timestamps: true }
);

export const Setting = models.Setting || model("Setting", SettingSchema);
