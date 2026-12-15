// Run from backend. Default is a preview. Use --apply or --restore.
const mongoose = require("mongoose");
const Resource = require("../models/Resource");

async function archivePyqs(collection, mode) {
  if (!["--preview", "--apply", "--restore"].includes(mode)) throw new Error("Invalid mode");
  const restore = mode === "--restore";
  const filter = restore
    ? { resourceType: "pyqs", isActive: false, archivedByPyqCleanup: true }
    : {
        resourceType: "pyqs", isActive: true,
        archivedByPyqCleanup: { $ne: true },
        cloudinaryPublicId: { $not: /^placeholder-/i },
        url: { $not: /\/placeholder-/i },
      };
  const matched = await collection.countDocuments(filter);
  if (mode === "--preview" || !matched) return { matched, modified: 0 };
  const update = restore
    ? { $set: { isActive: true }, $unset: { archivedByPyqCleanup: "" } }
    : { $set: { isActive: false, archivedByPyqCleanup: true } };
  const result = await collection.updateMany(filter, update);
  const remaining = await collection.countDocuments(filter);
  if (remaining) throw new Error("Cleanup incomplete. Run again to finish.");
  return { matched, modified: result.modifiedCount, remaining };
}

module.exports = archivePyqs;
if (require.main === module) {
  require("dotenv").config({ quiet: true });
  (async () => {
    await mongoose.connect(process.env.MONGO_URI, {
      autoIndex: false, autoCreate: false, serverSelectionTimeoutMS: 8000,
    });
    console.log(mongoose.connection.name, await archivePyqs(Resource.collection, process.argv[2] || "--preview"));
  })().catch(error => {
    console.error("PYQ cleanup failed", error.code || error.name);
    process.exitCode = 1;
  }).finally(() => mongoose.disconnect());
}
