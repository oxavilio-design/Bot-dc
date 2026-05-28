const fs = require('fs');
const CONFIG = require('../config/constants');

function loadJSON(file) {
  if (!fs.existsSync(file)) fs.writeFileSync(file, JSON.stringify({}));
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}
function saveJSON(file, data) {
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

// Warns
function loadWarns() { return loadJSON(CONFIG.WARN_FILE); }
function saveWarns(w) { saveJSON(CONFIG.WARN_FILE, w); }
function addWarn(userId, modId, reason) {
  const warns = loadWarns();
  if (!warns[userId]) warns[userId] = [];
  warns[userId].push({ moderator: modId, reason, timestamp: new Date().toISOString() });
  saveWarns(warns);
  return warns[userId].length;
}
function removeLastWarn(userId) {
  const warns = loadWarns();
  if (!warns[userId]?.length) return 0;
  warns[userId].pop();
  if (!warns[userId].length) delete warns[userId];
  saveWarns(warns);
  return warns[userId]?.length || 0;
}
function getWarnCount(userId) { return loadWarns()[userId]?.length || 0; }
function getWarns(userId) { return loadWarns()[userId] || []; }

// Bans
function loadBans() { return loadJSON(CONFIG.BAN_FILE); }
function saveBans(b) { saveJSON(CONFIG.BAN_FILE, b); }
function addBan(userId, modId, reason) {
  const bans = loadBans();
  bans[userId] = { moderator: modId, reason, timestamp: new Date().toISOString() };
  saveBans(bans);
}
function removeBan(userId) {
  const bans = loadBans();
  if (!bans[userId]) return false;
  delete bans[userId];
  saveBans(bans);
  return true;
}

// Temp bans
function loadTempBans() { return loadJSON(CONFIG.TEMP_BANS_FILE); }
function saveTempBans(t) { saveJSON(CONFIG.TEMP_BANS_FILE, t); }
function addTempBan(userId, modId, reason, days, unbanDate) {
  const t = loadTempBans();
  t[userId] = { moderator: modId, reason, days, unbanDate: unbanDate.toISOString(), timestamp: new Date().toISOString() };
  saveTempBans(t);
}
function removeTempBan(userId) {
  const t = loadTempBans();
  if (!t[userId]) return false;
  delete t[userId];
  saveTempBans(t);
  return true;
}

// Ticket users
function loadTicketUsers() { return loadJSON(CONFIG.TICKET_USERS_FILE); }
function saveTicketUsers(t) { saveJSON(CONFIG.TICKET_USERS_FILE, t); }
function addTicketUser(userId, channelId) {
  const t = loadTicketUsers();
  t[userId] = channelId;
  saveTicketUsers(t);
}
function removeTicketUser(userId) {
  const t = loadTicketUsers();
  const ch = t[userId];
  delete t[userId];
  saveTicketUsers(t);
  return ch || null;
}
function hasOpenTicket(userId) { return !!loadTicketUsers()[userId]; }
function getTicketUserByChannelId(channelId) {
  const t = loadTicketUsers();
  for (const [uid, cid] of Object.entries(t)) if (cid === channelId) return uid;
  return null;
}

// Verifications
function loadVerifications() { return loadJSON(CONFIG.VERIFICATION_FILE); }
function saveVerifications(v) { saveJSON(CONFIG.VERIFICATION_FILE, v); }
function loadPendingVerifications() { return loadJSON(CONFIG.PENDING_VERIFICATION_FILE); }
function savePendingVerifications(p) { saveJSON(CONFIG.PENDING_VERIFICATION_FILE, p); }
function addPendingVerification(discordId, robloxUrl, word) {
  const p = loadPendingVerifications();
  p[discordId] = { robloxUrl, word, createdAt: Date.now() };
  savePendingVerifications(p);
  setTimeout(() => {
    const curr = loadPendingVerifications();
    if (curr[discordId]?.word === word) delete curr[discordId];
    savePendingVerifications(curr);
  }, 10 * 60 * 1000);
}
function getPendingVerification(discordId) { return loadPendingVerifications()[discordId] || null; }
function removePendingVerification(discordId) {
  const p = loadPendingVerifications();
  if (!p[discordId]) return false;
  delete p[discordId];
  savePendingVerifications(p);
  return true;
}
function findVerificationByDiscordId(discordId) {
  const v = loadVerifications();
  return Object.values(v).find(entry => entry.discordId === discordId && entry.verifiedAt);
}
function findVerificationByRobloxUsername(username) {
  const v = loadVerifications();
  return Object.values(v).find(entry => entry.robloxUsername?.toLowerCase() === username.toLowerCase() && entry.verifiedAt);
}
function findVerificationByRobloxUserId(robloxUserId) {
  const v = loadVerifications();
  return Object.values(v).find(entry => entry.robloxUserId == robloxUserId && entry.verifiedAt);
}

// Products
function loadProducts() { return loadJSON(CONFIG.PRODUCTS_FILE); }
function saveProducts(p) { saveJSON(CONFIG.PRODUCTS_FILE, p); }
function loadUserProducts() { return loadJSON(CONFIG.USER_PRODUCTS_FILE); }
function saveUserProducts(u) { saveJSON(CONFIG.USER_PRODUCTS_FILE, u); }
function generateProductCode() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code;
  const products = loadProducts();
  do { code = Array.from({ length: 8 }, () => chars[Math.floor(Math.random() * chars.length)]).join(''); }
  while (products[code]);
  return code;
}
function addProduct(name, price, description = '') {
  const code = generateProductCode();
  const products = loadProducts();
  products[code] = { name, price, description, createdAt: new Date().toISOString() };
  saveProducts(products);
  return code;
}
function addProductWithCode(code, name, price, description, scriptContent) {
  const products = loadProducts();
  if (products[code]) throw new Error('Product code already exists');
  products[code] = { name, price, description, scriptContent, createdAt: new Date().toISOString() };
  saveProducts(products);
  return code;
}
function getProductByCode(code) { return loadProducts()[code] || null; }
function assignProductToUsers(productCode, userIds) {
  const userProducts = loadUserProducts();
  for (const uid of userIds) {
    if (!userProducts[uid]) userProducts[uid] = [];
    if (!userProducts[uid].includes(productCode)) userProducts[uid].push(productCode);
  }
  saveUserProducts(userProducts);
}
function revokeProductFromUsers(productCode, userIds) {
  const userProducts = loadUserProducts();
  let changed = false;
  for (const uid of userIds) {
    if (userProducts[uid]?.includes(productCode)) {
      userProducts[uid] = userProducts[uid].filter(c => c !== productCode);
      if (!userProducts[uid].length) delete userProducts[uid];
      changed = true;
    }
  }
  if (changed) saveUserProducts(userProducts);
  return changed;
}
function getUserProducts(userId) {
  const userProducts = loadUserProducts();
  const codes = userProducts[userId] || [];
  const products = loadProducts();
  return codes.map(code => ({ code, ...products[code] })).filter(p => p.name);
}

module.exports = {
  loadWarns, saveWarns, addWarn, removeLastWarn, getWarnCount, getWarns,
  loadBans, saveBans, addBan, removeBan,
  loadTempBans, saveTempBans, addTempBan, removeTempBan,
  loadTicketUsers, saveTicketUsers, addTicketUser, removeTicketUser, hasOpenTicket, getTicketUserByChannelId,
  loadVerifications, saveVerifications, loadPendingVerifications, savePendingVerifications,
  addPendingVerification, getPendingVerification, removePendingVerification,
  findVerificationByDiscordId, findVerificationByRobloxUsername, findVerificationByRobloxUserId,
  loadProducts, saveProducts, loadUserProducts, saveUserProducts, generateProductCode,
  addProduct, addProductWithCode, getProductByCode, assignProductToUsers, revokeProductFromUsers, getUserProducts
};