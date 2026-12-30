const app = require('./src/app');
const env = require('./src/config/env');

app.listen(env.PORT, '0.0.0.0', () => {
  console.log(`The City Developments Full-Stack (Supabase) running on port ${env.PORT}`);
  console.log(`Admin Dashboard: http://localhost:${env.PORT}/admin`);
});
