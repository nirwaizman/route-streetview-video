// The plan server lives under server/ with its own dependencies. Keep Metro
// from crawling it — it is Node code, never bundled into the app.
const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const config = getDefaultConfig(__dirname);
const serverDir = path.resolve(__dirname, 'server');

config.resolver.blockList = [new RegExp(`^${escapeForRegExp(serverDir)}[\\\\/].*`)];
config.watchFolders = [];

function escapeForRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

module.exports = config;
