const { withAppBuildGradle, withGradleProperties } = require('expo/config-plugins');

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
  if (!text.includes(from)) throw new Error(`withPlayRelease: android/app/build.gradle has no "${from}"`);
  return text.replace(from, () => to);
}

/** An app bundle signed with the debug key looks finished, but Google Play rejects it. Stop before that. */
const REFUSE_DEBUG_BUNDLE = `
gradle.taskGraph.whenReady { graph ->
    // Expo's build servers add their own signing.
    if (graph.hasTask(':app:bundleRelease') && !findProperty('PETAID_UPLOAD_STORE_FILE') && System.getenv('EAS_BUILD') != 'true') {
        throw new GradleException('No upload key. See step 1 of the Android release in BUILD_INSTRUCTIONS.md.')
    }
}
`;

function withUploadKey(config) {
  return withAppBuildGradle(config, (gradle) => {
    let text = gradle.modResults.contents;
    if (text.includes('PETAID_UPLOAD_STORE_FILE')) return gradle;
    text = replaceOnce(text, 'signingConfigs {', `signingConfigs {${RELEASE_CONFIG}`);
    const at = text.indexOf('release {', text.indexOf('buildTypes {'));
    text = text.slice(0, at) + replaceOnce(
      text.slice(at),
      'signingConfig signingConfigs.debug',
      "signingConfig findProperty('PETAID_UPLOAD_STORE_FILE') ? signingConfigs.release : signingConfigs.debug",
    );
    gradle.modResults.contents = text + REFUSE_DEBUG_BUNDLE;
    return gradle;
  });
}

/**
 * Shrinks and renames the Java and Kotlin code, which Google Play checks for.
 * Unused resources stay: the 3D models are looked up by name, so the shrinker would think they are unused.
 */
function withCodeShrinking(config) {
  return withGradleProperties(config, (gradle) => {
    const key = 'android.enableMinifyInReleaseBuilds';
    gradle.modResults = gradle.modResults.filter((item) => item.key !== key);
    gradle.modResults.push({ type: 'property', key, value: 'true' });
    return gradle;
  });
}

module.exports = (config) => withCodeShrinking(withUploadKey(config));
