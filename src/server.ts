import { createApp } from './app';
import config from './config';

const PORT = config.server.port;

createApp().listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

