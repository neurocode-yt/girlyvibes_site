// All rewards come from play. Remember milestones when the coin hunt restarts.
const Wardrobe = (() => {
  const looks = [
    { id: 'rose', name: 'Berry blush', ar: 'وردي التوت', colors: [0xed376c, 0xc72355, 0xff8fb6] },
    { id: 'lilac', name: 'Lilac dream', ar: 'حلم الليلك', colors: [0x9768ec, 0x6038b2, 0xf8baff] },
    { id: 'mint', name: 'Mint swirl', ar: 'نسمة النعناع', colors: [0x24bfa9, 0x137d8c, 0xffed95] },
    {
      id: 'blue',
      name: 'Bluebell',
      ar: 'زهرة الجرس',
      colors: [0x589cff, 0x4348bd, 0xc0f3ff],
      coins: 5,
    },
    {
      id: 'peach',
      name: 'Peach fizz',
      ar: 'خوخي مشرق',
      colors: [0xff894e, 0xe04a4c, 0xffec87],
      chest: true,
    },
    {
      id: 'midnight',
      name: 'Starlight',
      ar: 'ضوء النجوم',
      colors: [0x5345a6, 0x362166, 0xffce63],
      coins: 50,
    },
  ];
  const hats = ['bow', 'flowers', 'crown', 'ears'];
  function unlocked(style, look) {
    if (look.chest) return style.chest;
    return style.best >= (look.coins || 0);
  }
  function restore(saved, amount, chests) {
    const style = {
      best: Math.max(amount, Number.isSafeInteger(saved?.best) ? saved.best : 0),
      chest: saved?.chest === true || chests > 0,
      look: 'rose',
      hat: hats.includes(saved?.hat) ? saved.hat : 'bow',
      bunny: saved?.bunny !== false,
    };
    const chosen = looks.find((look) => look.id === saved?.look);
    if (chosen && unlocked(style, chosen)) style.look = chosen.id;
    return style;
  }
  function earn(style, amount, chests) {
    const previous = { ...style };
    style.best = Math.max(style.best, amount);
    if (chests) style.chest = true;
    return looks.filter((look) => !unlocked(previous, look) && unlocked(style, look));
  }
  function palette(id) {
    return (looks.find((look) => look.id === id) || looks[0]).colors;
  }
  return { looks, hats, restore, unlocked, earn, palette };
})();
