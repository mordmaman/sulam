/* Hebrew text helpers, shared by the app and tests/check.js.
 * Character ranges are built from code points so the file stays readable. */
var HEB = (function () {
  function ch(n) { return String.fromCharCode(n); }
  function rng(a, b) { return ch(a) + '-' + ch(b); }
  var TROP = rng(0x0591, 0x05AF);                    // cantillation marks
  var MARKS = TROP + rng(0x05B0, 0x05BD) + ch(0x05BF) + ch(0x05C1) + ch(0x05C2) + ch(0x05C7); // + nikud, meteg
  var MAQAF = ch(0x05BE), PASEQ = ch(0x05C0), SOF_PASUK = ch(0x05C3);
  var KAMATZ = ch(0x05B8), KAMATZ_KATAN = ch(0x05C7), METEG = ch(0x05BD);

  var reName = new RegExp('י[' + MARKS + ']*ה[' + MARKS + ']*ו[' + MARKS + ']*ה[' + MARKS + ']*', 'g');
  var reElokim = new RegExp('(א[' + MARKS + ']*ל[' + MARKS + ']*(?:ו[' + MARKS + ']*)?)ה(?=[' + MARKS + ']*י)', 'g');
  var reShadai = new RegExp('וְאֵ([' + TROP + ']*)ל שַׁדַּי', 'g');
  var reTrop = new RegExp('[' + TROP + METEG + PASEQ + SOF_PASUK + ']', 'g');
  var reKK = new RegExp(KAMATZ_KATAN, 'g');
  var reAllMarks = new RegExp('[' + MARKS + PASEQ + SOF_PASUK + ']', 'g');
  var reMaqaf = new RegExp(MAQAF, 'g');

  // Hashem's names as printed in the game: ה׳, אֱלֹקִים, קֵל שַׁ-דַּי
  function names(s) {
    return s.replace(reName, 'ה׳').replace(reElokim, '$1ק').replace(reShadai, 'וְקֵ$1ל שַׁ-דַּי');
  }
  // No trop (keeps nikud); kamatz katan shown as kamatz.
  function clean(s) { return names(s.replace(reTrop, '').replace(reKK, KAMATZ)).replace(/\s+/g, ' ').trim(); }
  // With trop, for the "show trop" setting.
  function withTrop(s) { return names(s.replace(reKK, KAMATZ)).replace(/\s+/g, ' ').trim(); }
  // No nikud at all (for Rashi script).
  function noNikud(s) { return s.replace(reAllMarks, ''); }
  // For comparing: maqaf becomes a space.
  function flat(s) { return s.replace(reMaqaf, ' ').replace(/\s+/g, ' ').trim(); }
  return { clean: clean, withTrop: withTrop, names: names, noNikud: noNikud, flat: flat };
})();
if (typeof module !== 'undefined') module.exports = HEB;
