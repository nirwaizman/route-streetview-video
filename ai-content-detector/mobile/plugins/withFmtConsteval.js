const { withDangerousMod } = require('expo/config-plugins');
const fs = require('fs');
const path = require('path');

// react-native pins fmt 11.0.2, whose FMT_STRING compile-time checks rely on
// consteval. clang from Xcode 16.3+ rejects those calls as non-constant
// expressions, so the pod fails to build. Defining the macro empty turns the
// checks back into ordinary runtime formatting and the pod compiles.
// This lives in a plugin rather than the Podfile itself because
// `expo prebuild` regenerates the Podfile on every run.
const SNIPPET = `
    installer.pods_project.targets.each do |target|
      if target.name == 'fmt'
        target.build_configurations.each do |config|
          defs = config.build_settings['GCC_PREPROCESSOR_DEFINITIONS'] || ['$(inherited)']
          defs = [defs] if defs.is_a?(String)
          config.build_settings['GCC_PREPROCESSOR_DEFINITIONS'] = defs + ['FMT_CONSTEVAL=']
        end
      end
    end
`;

module.exports = function withFmtConsteval(config) {
  return withDangerousMod(config, [
    'ios',
    async (cfg) => {
      const podfile = path.join(cfg.modRequest.platformProjectRoot, 'Podfile');
      const contents = fs.readFileSync(podfile, 'utf8');

      if (contents.includes('FMT_CONSTEVAL=')) return cfg;

      // Append inside the existing post_install block; a second top-level
      // post_install would silently replace Expo's own.
      const anchor = /post_install do \|installer\|\n/;
      if (!anchor.test(contents)) {
        throw new Error(
          'withFmtConsteval: no post_install block found in the generated Podfile',
        );
      }

      fs.writeFileSync(podfile, contents.replace(anchor, (m) => m + SNIPPET));
      return cfg;
    },
  ]);
};
