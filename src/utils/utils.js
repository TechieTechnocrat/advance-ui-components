// helper/utils.js
export function formatNowDDMMYYYYHHMM() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${pad(d.getDate())}-${pad(d.getMonth() + 1)}-${d.getFullYear()} ${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export const toLabel = (o) => (typeof o === "string" ? o : o?.label ?? "");

export const nodeHasOptions = (node) =>
  Array.isArray(node?.options) && node.options.length > 0;

export const buildDisplayEntitiesFromNode = (node) => {
  const blocks = [];
  if (node?.text)
    blocks.push({ typeofdiv: "text", data: node.text, options: [] });
  if (node?.answer)
    blocks.push({ typeofdiv: "answer", data: node.answer, options: [] });
  if (Array.isArray(node?.images) && node.images.length > 0)
    blocks.push({ typeofdiv: "images", imgs: node.images });

  if (nodeHasOptions(node)) {
    blocks.push({
      typeofdiv: node?.type === "mainoptions" ? "mainoptions" : "options",
      options: node.options,
    });
  }
  return blocks;
};

export function getNodeByPath(root, pathIds) {
  if (!root || !Array.isArray(pathIds) || pathIds.length === 0)
    return { node: null, pathNodes: [] };
  if (root.id !== pathIds[0]) return { node: null, pathNodes: [] };

  let node = root;
  const pathNodes = [node];
  for (let i = 1; i < pathIds.length; i++) {
    const targetId = pathIds[i];
    if (!Array.isArray(node.options)) return { node: null, pathNodes };
    const opt = node.options.find((o) => o?.next?.id === targetId);
    if (!opt) return { node: null, pathNodes };
    node = opt.next;
    pathNodes.push(node);
  }
  return { node, pathNodes };
}

export function findPathById(root, targetId) {
  const path = [];
  let found = false;

  function dfs(node, trail) {
    if (!node || found) return;
    const nextTrail = [...trail, node.id];
    if (node.id === targetId) {
      path.push(...nextTrail);
      found = true;
      return;
    }
    if (Array.isArray(node.options)) {
      for (const o of node.options) {
        if (o?.next) dfs(o.next, nextTrail);
        if (found) return;
      }
    }
  }

  dfs(root, []);
  return found ? path : null;
}

export function updateTreeWithPatch(tree, patch) {
  const { pathIds, key, value, op = "append" } = patch || {};
  if (!tree || !Array.isArray(pathIds) || pathIds.length === 0) return tree;
  if (!key) return tree;

  function recur(node, depth) {
    if (!node) return node;

    if (depth === pathIds.length - 1) {
      const nextNode = { ...node };
      const current = nextNode[key];

      switch (op) {
        case "replace":
          nextNode[key] = value;
          break;

        case "merge":
          if (Array.isArray(current) && Array.isArray(value)) {
            const seen = new Set(current.map((x) => JSON.stringify(x)));
            const merged = [...current];
            for (const v of value) {
              const s = JSON.stringify(v);
              if (!seen.has(s)) {
                seen.add(s);
                merged.push(v);
              }
            }
            nextNode[key] = merged;
          } else if (
            typeof current === "object" &&
            current !== null &&
            typeof value === "object" &&
            value !== null
          ) {
            nextNode[key] = { ...current, ...value };
          } else {
            nextNode[key] = value;
          }
          break;

        case "append":
        default:
          if (typeof current === "string" && typeof value === "string") {
            nextNode[key] = current ? `${current}\n${value}` : value;
          } else if (Array.isArray(current)) {
            nextNode[key] = [
              ...current,
              ...(Array.isArray(value) ? value : [value]),
            ];
          } else if (key === "options") {
            const base = Array.isArray(current) ? current : [];
            nextNode.options = [
              ...base,
              ...(Array.isArray(value) ? value : [value]),
            ];
          } else {
            nextNode[key] = value;
          }
          break;
      }
      return nextNode;
    }

    if (node.id !== pathIds[depth]) return node;
    const nextId = pathIds[depth + 1];
    if (!Array.isArray(node.options)) return node;

    let changed = false;
    const newOptions = node.options.map((opt) => {
      if (opt?.next?.id === nextId) {
        const newNext = recur(opt.next, depth + 1);
        if (newNext !== opt.next) {
          changed = true;
          return { ...opt, next: newNext };
        }
      }
      return opt;
    });

    return changed ? { ...node, options: newOptions } : node;
  }

  return recur(tree, 0);
}

export function addBranch(tree, pathIds, optionOrNode) {
  return updateTreeWithPatch(tree, {
    pathIds,
    key: "options",
    value: optionOrNode,
    op: "append",
  });
}
