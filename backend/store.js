const { MarketError } = require("../src/lib/market");
function safeKey(id) {
  if (typeof id !== "string" || !/^[A-Za-z0-9_-]{1,128}$/.test(id))
    throw new MarketError("Invalid identifier.");
  return id;
}

// Isolate the new data model from existing collections and test runs.
function firestoreStore(db, prefix = "cx_v1_") {
  const collection = (table) => db.collection(prefix + table);
  const ref = (table, id) => collection(table).doc(safeKey(id));
  return {
    async list(table, field, value) {
      const rows = collection(table);
      const snap = await (field ? rows.where(field, "==", value) : rows).get();
      return snap.docs.map((doc) => doc.data());
    },
    transaction(fn) {
      return db.runTransaction(async (tx) =>
        fn({
          async get(table, id) {
            return (await tx.get(ref(table, id))).data();
          },
          put(table, row) {
            tx.set(ref(table, row.id), row);
          },
          remove(table, id) {
            tx.delete(ref(table, id));
          },
        }),
      );
    },
  };
}
const requireRow = async (tx, table, id) => {
  const row = await tx.get(table, id);
  if (!row) throw new MarketError("No longer available.", 404);
  return row;
};
module.exports = { firestoreStore, requireRow, safeKey };
