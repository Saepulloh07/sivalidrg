const { connect } = require("../shared/rabbitmq/producer");

connect()
  .then((ch) => {
    console.log("KONEKSI RABBITMQ BERHASIL!");
    process.exit(0);
  })
  .catch((err) => {
    console.error("GAGAL:", err.message);
    process.exit(1);
  });
