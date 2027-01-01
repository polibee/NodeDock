const fs = require('fs');
const path = require('path');
const { withAppBuildGradle } = require('expo/config-plugins');

const BEGIN_MARKER = '// @generated begin nodedock-release-signing';
const END_MARKER = '// @generated end nodedock-release-signing';

function readEnvLocal(projectRoot) {
  const envPath = path.join(projectRoot, '.env.local');
  const values = {};
  if (!fs.existsSync(envPath)) {
    return values;
  }
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) {
      continue;
    }
    const separator = trimmed.indexOf('=');
    if (separator <= 0) {
      continue;
    }
    const key = trimmed.slice(0, separator).trim();
    const value = trimmed
      .slice(separator + 1)
      .trim()
      .replace(/^["']|["']$/g, '');
    values[key] = value;
  }
  return values;
}

function escapeGradleString(value) {
  return value.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

/**
 * Configure a release signingConfig (V1+V2+V3) from .env.local / env vars:
 *   NODEDOCK_KEYSTORE_FILE, NODEDOCK_KEYSTORE_PASSWORD, NODEDOCK_KEY_ALIAS, NODEDOCK_KEY_PASSWORD
 * Falls back to the Expo template's debug signing when not configured.
 */
function withReleaseSigning(config) {
  return withAppBuildGradle(config, (modConfig) => {
    if (modConfig.modResults.language !== 'groovy') {
      console.warn('[withReleaseSigning] Expected a Groovy build.gradle; skipping.');
      return modConfig;
    }

    const projectRoot = modConfig.modRequest.projectRoot;
    const env = readEnvLocal(projectRoot);
    const pick = (key, fallback) => process.env[key] || env[key] || fallback;

    const storeFile = pick('NODEDOCK_KEYSTORE_FILE', '');
    const storePassword = pick('NODEDOCK_KEYSTORE_PASSWORD', '');
    const keyAlias = pick('NODEDOCK_KEY_ALIAS', 'nodedock-release');
    const keyPassword = pick('NODEDOCK_KEY_PASSWORD', storePassword);
    const keystorePath = storeFile ? path.resolve(projectRoot, storeFile) : '';

    if (!keystorePath || !storePassword || !fs.existsSync(keystorePath)) {
      console.warn(
        '[withReleaseSigning] Release keystore not configured in .env.local; keeping template signing.'
      );
      return modConfig;
    }

    let contents = modConfig.modResults.contents;

    const stripRe = new RegExp(
      `\\n?[ \\t]*${BEGIN_MARKER.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[\\s\\S]*?${END_MARKER.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\n?`,
      'g'
    );
    contents = contents.replace(stripRe, '\n');

    const releaseBlock = [
      `        ${BEGIN_MARKER}`,
      '        release {',
      `            storeFile file('${escapeGradleString(keystorePath.replace(/\\/g, '/'))}')`,
      `            storePassword '${escapeGradleString(storePassword)}'`,
      `            keyAlias '${escapeGradleString(keyAlias)}'`,
      `            keyPassword '${escapeGradleString(keyPassword)}'`,
      '            enableV1Signing true',
      '            enableV2Signing true',
      '            enableV3Signing true',
      '        }',
      `        ${END_MARKER}`,
    ].join('\n');

    const signingConfigsRe = /(signingConfigs\s*\{[\s\S]*?debug\s*\{[\s\S]*?\n\s*\}\n)(\s*\})/;
    if (!signingConfigsRe.test(contents)) {
      console.warn('[withReleaseSigning] Could not locate signingConfigs block; skipping.');
      return modConfig;
    }
    contents = contents.replace(signingConfigsRe, `$1${releaseBlock}\n$2`);

    const releaseSigningRe =
      /(buildTypes\s*\{[\s\S]*?release\s*\{[\s\S]*?signingConfig\s+signingConfigs\.)debug/;
    if (!releaseSigningRe.test(contents)) {
      console.warn('[withReleaseSigning] Could not locate release signingConfig reference; skipping.');
      return modConfig;
    }
    contents = contents.replace(releaseSigningRe, '$1release');

    modConfig.modResults.contents = contents;
    return modConfig;
  });
}

module.exports = withReleaseSigning;
