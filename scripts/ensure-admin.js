const { sequelize } = require('../src/models');
const { ensureAdmin } = require('../src/services/admin-bootstrap.service');

async function main() {
  try {
    const created = await ensureAdmin();
    console.log(created ? 'Initial administrator created.' : 'Administrator already exists.');
  } finally {
    await sequelize.close();
  }
}

main().catch((error) => {
  console.error('Admin bootstrap failed:', error.message);
  process.exitCode = 1;
});
