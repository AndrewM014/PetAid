const { withAppBuildGradle } = require('expo/config-plugins');

const RELEASE_CONFIG = `
        release {
            // Set in ~/.gradle/gradle.properties or with -P, never in this repository.
            if (findProperty('PETAID_UPLOAD_STORE_FILE')) {
                storeFile file(findProperty('PETAID_UPLOAD_STORE_FILE'))
                storePassword findProperty('PETAID_UPLOAD_STORE_PASSWORD')
                keyAlias findProperty('PETAID_UPLOAD_KEY_ALIAS')
                keyPassword findProperty('PETAID_UPLOAD_KEY_PASSWORD')
            }
        }`;

function replaceOnce(text, from, to) {
  if (!text.includes(from)) throw new Error(`withReleaseSigning: android/app/build.gradle has no "${from}"`);
  return text.replace(from, () => to);
}

/** Signs release builds with the upload key. Without the key, they use the debug key and Google Play rejects them. */
module.exports = (config) =>
  withAppBuildGradle(config, (gradle) => {
    let text = gradle.modResults.contents;
    if (text.includes('PETAID_UPLOAD_STORE_FILE')) return gradle;
    text = replaceOnce(text, 'signingConfigs {', `signingConfigs {${RELEASE_CONFIG}`);
    const at = text.indexOf('release {', text.indexOf('buildTypes {'));
    text = text.slice(0, at) + replaceOnce(
      text.slice(at),
      'signingConfig signingConfigs.debug',
      "signingConfig findProperty('PETAID_UPLOAD_STORE_FILE') ? signingConfigs.release : signingConfigs.debug",
    );
    gradle.modResults.contents = text;
    return gradle;
  });
