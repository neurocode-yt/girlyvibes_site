// Static copies and older deployments can always use the complete catalog.
let full;
function original() {
  return full ??= import("../dress-up/catalog.js?v=44").then(() => window.GIRLY_VIBES_CATALOG);
}

async function read(name) {
  const response = await fetch(new URL("./fits/" + name + ".json", import.meta.url));
  if (!response.ok) throw Error("Missing wardrobe data");
  return response.json();
}

export async function catalog() {
  try {
    const data = await read("index");
    if (!data?.layers?.length || !data.tones?.length) throw Error("Incomplete index");
    return data;
  } catch {
    return original();
  }
}

// Shelf cards, prices and inventory checks only require the small records.
// Coalesce simultaneous taps. Only a final, successful fit is cached.
const pending = new WeakMap();
export function fitted(item) {
  if (!item?.fit) return item;
  if (pending.has(item)) return pending.get(item);
  const request = read(item.fit)
    .then((paths) => {
      if (!paths?.clipPath && !paths?.bodyOcclusion) throw Error("Incomplete fit");
      return { ...item, ...paths };
    })
    .catch(async () => {
      const { layers } = await original();
      const match = layers.find((layer) => layer.id === item.id && layer.group === item.group);
      if (!match) throw Error("Missing fit " + item.id);
      return match;
    });
  pending.set(item, request);
  request.catch(() => pending.delete(item));
  return request;
}
