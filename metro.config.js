const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);
// The 3D models ship inside the app, so they work with no network.
config.resolver.assetExts.push('glb');

module.exports = config;
