// Turns each story bullet into a "sip": a leading emoji becomes an icon tile.
// Flag emojis (which Windows shows as two letters) become a neat country-code badge.
const LEAD = /^((?:[\u{1F1E6}-\u{1F1FF}]{2})|(?:\p{Extended_Pictographic}|[0-9#*]️?⃣)(?:️|‍\p{Extended_Pictographic}|[\u{1F3FB}-\u{1F3FF}])*)\s*/u;
const FLAG = /^[\u{1F1E6}-\u{1F1FF}]{2}$/u;

function flagCode(f) {
  return [...f].map((c) => String.fromCharCode(c.codePointAt(0) - 0x1f1e6 + 65)).join('');
}

function walk(node, fn) {
  fn(node);
  if (node.children) node.children.forEach((c) => walk(c, fn));
}

export default function rehypeSips() {
  return (tree) => {
    walk(tree, (node) => {
      if (node.type !== 'element' || node.tagName !== 'li') return;
      // markdown may wrap text in <p> for loose lists
      const host = node.children.find((c) => c.type === 'element' && c.tagName === 'p') || node;
      const first = host.children.find((c) => c.type === 'text' && c.value.trim());
      const m = first && first.value.trimStart().match(LEAD);
      let icon;
      if (m) {
        first.value = first.value.trimStart().slice(m[0].length);
        icon = FLAG.test(m[1])
          ? { type: 'element', tagName: 'span', properties: { className: ['e', 'flag'], ariaHidden: 'true' }, children: [{ type: 'text', value: flagCode(m[1]) }] }
          : { type: 'element', tagName: 'span', properties: { className: ['e'], ariaHidden: 'true' }, children: [{ type: 'text', value: m[1] }] };
      } else {
        icon = { type: 'element', tagName: 'span', properties: { className: ['e', 'dot'], ariaHidden: 'true' }, children: [{ type: 'text', value: '☕' }] };
      }
      const text = { type: 'element', tagName: 'span', properties: { className: ['t'] }, children: host === node ? node.children : host.children };
      node.children = [icon, text];
    });
  };
}
