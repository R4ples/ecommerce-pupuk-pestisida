require('dotenv').config();
const app = require('./app');

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`=======================================================`);
  console.log(` 🌱 AGRO-COMMERCE BACKEND API RUNNING ON PORT ${PORT}`);
  console.log(` 🚀 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(` 📦 Ready to serve Pupuk & Pestisida E-Commerce Services`);
  console.log(`=======================================================`);
});
