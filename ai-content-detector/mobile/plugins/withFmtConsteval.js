const { withDangerousMod } = require('expo/config-plugins');
const fs = require('fs');
const path = require('path');

// react-native pins fmt 11.0.2, whose consteval-based format-string checks
// fail to compile under clang from recent Xcode, killing the fmt pod build.
//
// Three softer levers all proved dead ends on a real machine:
//  - -DFMT_CONSTEVAL= / -DFMT_USE_CONSTEVAL=0: base.h defines both
//    unconditionally, so compiler flags are overridden.
//  - CLANG_CXX_LANGUAGE_STANDARD=c++17 on the fmt target: still failed;
//    react_native_post_install runs after our hook and the fmt podspec sets
//    its own standard, so the setting does not stick.
//
// So patch base.h itself right after CocoaPods checks the source out:
// flip every `#  define FMT_USE_CONSTEVAL 1` to 0, which makes FMT_CONSTEVAL
// expand to nothing inside the header. Nothing can override file contents.
const SNIPPET = `
    fmt_base = File.join(installer.sandbox.root, 'fmt', 'include', 'fmt', 'base.h')
    if File.exist?(fmt_base)
      fmt_src = File.read(fmt_base)
      fmt_patched = fmt_src.gsub('#  define FMT_USE_CONSTEVAL 1', '#  define FMT_USE_CONSTEVAL 0')
      File.write(fmt_base, fmt_patched) if fmt_patched != fmt_src
    end
`;

module.exports = function withFmtConsteval(config) {
  return withDangerousMod(config, [
    'ios',
    async (cfg) => {
      const podfile = path.join(cfg.modRequest.platformProjectRoot, 'Podfile');
      const contents = fs.readFileSync(podfile, 'utf8');

      if (contents.includes('FMT_USE_CONSTEVAL')) return cfg;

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
