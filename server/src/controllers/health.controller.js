export const getHealth = (req, res) => {
  res.json({
    status: 'ok',
    service: 'pulseroom-api',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
};