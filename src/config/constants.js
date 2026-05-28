const path = require('path');
const baseDir = path.join(__dirname, '../../data');

module.exports = {
  ROLES: {
    WARN1: '1372203042551758859',
    WARN2: '1372203139381465138',
    WARN3: '1372203165235282001',
    MODERATOR: '1372165858075480064',
    STUDENT: '1372165929198162011',
    PARENT: '1372165967169458279',
    ORDER_APPROVAL: '1372166811339980922',
    VERIFIED: '1442448610292924451',
    UNVERIFIED: '1429395594274668555',
    DEVELOPER: '1459290781423636692',
    QA: '1455990831969472562'
  },
  CHANNELS: {
    BAN: '1372199808093388900',
    WARN: '1372541753277677608',
    REVIEW: '1371911006619435029',
    CLEAR_LOGS: '1382067953771614279',
    TICKET_CATEGORY_HELP: '1385350384369008811',
    TICKET_CATEGORY_ORDERS: '1385350422197178509',
    TICKET_CATEGORY_PARTNERSHIPS: '1427912310806024202',
    TICKET_LOGS: '1382066761494433913',
    SHOP_LOGS: '1378655284859375726',
    VERIFICATION_LOGS: '1399731283214471318',
    VERIFICATION_CHANNEL: '1442849599219044383'
  },
  TICKET_SETTINGS: {
    HELP: {
      title: "Technical Support",
      description: "Describe your problem - our team will help you as soon as possible.",
      color: "#3498db"
    },
    ORDERS: {
      title: "Order",
      description: "Place an order for our services or products.",
      color: "#2ecc71"
    },
    PARTNERSHIPS: {
      title: "Partnership Proposal",
      description: "Propose cooperation or partnership with our company.",
      color: "#9b59b6"
    }
  },
  WARN_FILE: path.join(baseDir, 'warns.json'),
  BAN_FILE: path.join(baseDir, 'bans.json'),
  TEMP_BANS_FILE: path.join(baseDir, 'temp_bans.json'),
  TICKET_USERS_FILE: path.join(baseDir, 'ticket_users.json'),
  VERIFICATION_FILE: path.join(baseDir, 'verifications.json'),
  PENDING_VERIFICATION_FILE: path.join(baseDir, 'pending_verifications.json'),
  PRODUCTS_FILE: path.join(baseDir, 'products.json'),
  USER_PRODUCTS_FILE: path.join(baseDir, 'user_products.json'),
  API_KEY: process.env.API_KEY,
  UPLOAD: {
    ALLOWED_ROLE: '1459290781423636692',
    ALLOWED_CHANNEL: '1459290669070942220',
    LOG_CHANNEL: '1459291256172580937'
  }
};