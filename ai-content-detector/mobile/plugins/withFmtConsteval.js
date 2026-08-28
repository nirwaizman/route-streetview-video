const { withDangerousMod } = require('expo/config-plugins');
const fs = require('fs');
const path = require('path');

// react-native pins fmt 11.0.2, which guards its compile-time format-string
// checks behind FMT_USE_CONSTEVAL. clang from Xcode 16.3+ rejects the
// resulting consteval calls in format-inl.h as non-constant expressions, so
// the fmt pod fails and xcodebuild exits 65 before the app is linked.
//
// Neither FMT_CONSTEVAL nor FMT_USE_CONSTEVAL can be set from the build
// settings: base.h defines both unconditionally, so a -D flag is overridden.
// The one lever that survives is the C++ standard — base.h turns consteval off
// when FMT_CPLUSPLUS (i.e. __cplusplus) is below 201709L. fmt supports C++11
// and up, and format.cc is the only translation unit that pulls in
// format-inl.h, so building just this pod as C++17 is contained.
//
// Lives in a plugin because prebuild regenerates the Podfile on every run.
const SNIPPET = `
    installer.pods_project.targets.each do |target|
      if target.name == 'fmt'
        target.build_configurations.each do |config|
          config.build_settings['CLANG_CXX_LANGUAGE_STANDARD'] = 'c++17'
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

      if (contents.includes("target.name == 'fmt'")) return cfg;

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
