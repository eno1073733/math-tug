/* 注音破音字修正（搭配「芫荽注音 Bpmf Iansui」字體）
 *
 * 這套注音字體每個字只會顯示「最常見的讀音」，例如「個」一律標 ㄍㄜˋ、「子」一律標 ㄗˇ。
 * 字體另外內建其他讀音，只要在字後面加上「異體字選擇符」(U+E01E1、U+E01E2…) 就能切換。
 * 這個程式依照詞語自動加上選擇符，讓「一個」標 ˙ㄍㄜ、「籠子」標 ˙ㄗ、「媽媽」第二字標 ˙ㄇㄚ。
 *
 * 老師也可以在 CSV 題目裡手動指定讀音：在字後面加上 {1}、{2}…（字體裡第幾個替代讀音）。
 * 例如「長{2}」。沒開注音時，{n} 會自動隱藏。
 */
(function (global) {
  const ALT = n => String.fromCodePoint(0xE01E0 + n);   // 第 n 個替代讀音
  const isVS = c => c && c.codePointAt(0) >= 0xE0100 && c.codePointAt(0) <= 0xE01EF;
  const isHan = c => c && /[\u4E00-\u9FFF]/.test(c);

  // 疊字稱謂：第二個字讀輕聲（媽媽、爸爸、哥哥…）
  const KIN = '爸媽哥姊弟妹爺奶叔伯婆';
  // 「子」不讀輕聲的詞（前一個字）：原子筆、孔子、種子、瓜子、王子、電子…
  const ZI_KEEP = '原孔君母父女男電分粒種瓜蓮棋太天王弟莊孟老墨荀諸才卵精質離量光因獨';
  // 「個」讀 ㄍㄜˋ 的詞（後一個字）：個位、個人、個性、個別、個體、個子、個案
  const GE_KEEP = '位人性別體子案';
  // 兩字詞：第二字讀輕聲（字體第 1 個替代讀音）
  const PAIRS = ['葡萄', '東西', '石頭', '木頭', '骨頭', '饅頭', '舌頭', '拳頭', '指頭', '枕頭', '罐頭', '蘿蔔', '尾巴', '嘴巴', '下巴', '泥巴', '衣裳'];

  function fix(text) {
    if (!text) return text;
    // 1) 手動指定：字{n}
    let s = String(text).replace(/([\u4E00-\u9FFF])\{(\d)\}/g, (m, c, n) => c + ALT(+n));
    const ch = Array.from(s);
    const out = [];
    for (let i = 0; i < ch.length; i++) {
      const c = ch[i], prev = ch[i - 1], next = ch[i + 1];
      out.push(c);
      if (!isHan(c) || isVS(next)) continue;             // 已經指定過讀音就不動
      let alt = 0;
      if (KIN.includes(c) && prev === c) alt = 1;
      else if (c === '個' && !(next && GE_KEEP.includes(next))) alt = 1;
      else if (c === '子' && isHan(prev) && !ZI_KEEP.includes(prev)) alt = 1;
      else if (PAIRS.some(p => p[1] === c && p[0] === prev)) alt = 1;
      if (alt) out.push(ALT(alt));
    }
    return out.join('');
  }

  global.zhuyinFix = fix;
})(window);
