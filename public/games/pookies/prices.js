import { getWallet, updateWallet } from "./wallet.js";

// Both rooms' opening looks are part of the three starters in each category.
const starters = {
  tops: ["black-asymmetric", "blue-puff", "rose-sweater"],
  bottoms: ["denim-flares", "blue-plaid-mini", "pink-tiered-mini"],
  dresses: ["black-button-pinafore", "navy-sailor-pleated-dress", "mauve-bow-tie-flared-dress"],
  socks: ["white-ruffle-cuff-knee-socks", "opaque-white-tights", "opaque-burgundy-tights"],
  shoes: ["black-patent-strap-mary-janes", "burgundy-sneakers", "sandy-retro-trainers"],
};

const specialPrices = {
  "rose-fur-collar-coat-dress": 90,
  "piano-dress": 120,
  "pink-gown": 150,
  "ice-gown": 160,
  "evergreen-gown": 170,
  "champagne-lace-gown": 180,
  "lavender-fur-gown": 190,
  "midnight-sheer-gown": 195,
  "violet-gown": 210,
  "opal-gown": 220,
  "starfall-gown": 240,
  "lavender-peplum": 85,
  "sage-peplum": 85,
  "black-moto-jacket": 90,
  "black-collar": 55,
  "black-fishnet-tights": 25,
  "mint-pearl-bow-kitten-heels": 95,
};

// Price the design, so a different color or a translated label costs the same.
// New garments inherit a tier even before they have an individual price.
const tiers = {
  tops: [
    [125, /rhinestone|sequin|butterfly-pearl|fur.*(heart|bow)|heart.*fur|embroidered|renaissance/],
    [95, /fur|shearling|cape|leather|corset|crochet|pearl|applique|quilted|patchwork|holographic/],
    [75, /jacket|coat|blazer|bustier|lace|ruffle|balloon|chiffon|peplum|butterfly|tiered|sailor/],
    [55, /floral|ruched|satin|ribbon|bow|puff|cardigan|cable|bell-sleeve|hoodie|babydoll|smocked/],
    [40, /knit|sweater|blouse|striped|graphic|plaid|gingham|turtleneck|draped|wrap|print/],
  ],
  bottoms: [
    [90, /storybook|garden|draped|bow-flares/],
    [70, /satin|gingham|graphic|skull|bow|tiered/],
    [50, /cargos|wrap|corduroys|pleated|tulip/],
  ],
  dresses: [
    [175, /gown/],
    [120, /lace|satin|pearl|ruffle|floral/],
  ],
  socks: [
    [55, /butterfly|spiderweb|asymmetric|floral|lace.*fishnet/],
    [40, /lace|double-ruffle|bow|kitty|paw|rainbow|star|argyle/],
    [25, /ribbed|striped|fishnet|ruffle/],
  ],
  shoes: [
    [150, /butterfly|gladiator|wing|orchid|blossom|vine|starfish|celestial|crystal-fringe/],
    [
      120,
      /crystal|embroidery|corset|gothic|glitter-chain|fur.*bow|starry|crescent|leaf|rose|floral-ribbon/,
    ],
    [
      95,
      /glitter|holographic|iridescent|knee-boots|fur|heart|chain|ruffle|pearl-scallop|star-platform/,
    ],
    [75, /boots|daisy|bow|ribbon|floral|leopard|striped|stiletto|strawberry/],
    [55, /platform|buckle|strap|chunky/],
  ],
};
const everyday = { tops: 30, bottoms: 35, dresses: 85, socks: 15, shoes: 40 };

export function priceOf(item) {
  if (!item || !Object.hasOwn(starters, item.group)) return null;
  const { group, id } = item;
  if (starters[group].includes(id)) return 0;
  if (Object.hasOwn(specialPrices, id)) return specialPrices[id];
  const tier = tiers[group].find(([, pattern]) => pattern.test(id));
  return tier?.[0] ?? everyday[group];
}

export function wearable(item, wallet = getWallet()) {
  return !priceOf(item) || wallet.clothes.includes(item.id);
}

export function purchase(item) {
  const price = priceOf(item);
  return updateWallet((wallet) => {
    if (!price || wallet.clothes.includes(item.id) || wallet.balance < price) return wallet;
    return { ...wallet, balance: wallet.balance - price, clothes: [...wallet.clothes, item.id] };
  });
}
