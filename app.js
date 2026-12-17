(function () {
  'use strict';

  class DCLogic {
    constructor(props) { this.props = props || {}; this.state = {}; this.__render = null; }
    setState(patch) {
      const next = typeof patch === 'function' ? patch(this.state, this.props) : patch;
      this.state = Object.assign({}, this.state, next);
      if (this.__render) this.__render();
    }
    renderVals() { return {}; }
  }

  const HOLE = /\{\{\s*([^}]*?)\s*\}\}/g;
  const ONLY_HOLE = /^\s*\{\{\s*([^}]*?)\s*\}\}\s*$/;

  function lookup(expr, scope) {
    if (expr === 'true') return true;
    if (expr === 'false') return false;
    if (expr === 'null') return null;
    if (/^-?\d+(\.\d+)?$/.test(expr)) return Number(expr);
    if (/^(['"]).*\1$/.test(expr)) return expr.slice(1, -1);
    const parts = expr.split('.');
    let v = scope[parts[0]];
    for (let i = 1; i < parts.length && v != null; i++) v = v[parts[i]];
    return v;
  }

  function str(v) { return v == null || v === false ? '' : String(v); }

  function interpolate(text, scope) {
    return text.replace(HOLE, function (_, e) { return str(lookup(e, scope)); });
  }

  // Component registry: name -> { tpl, cls, defaults }
  const registry = {};
  function loadComponents() {
    document.querySelectorAll('template[data-component]').forEach(function (t) {
      const name = t.getAttribute('data-component');
      const logic = document.querySelector('script[data-logic="' + name + '"]');
      let cls = DCLogic, meta = {};
      if (logic) {
        try { meta = JSON.parse(logic.getAttribute('data-props') || '{}'); } catch (e) { meta = {}; }
        cls = new Function('DCLogic', logic.textContent + '\n;return Component;')(DCLogic);
      }
      const defaults = {};
      Object.keys(meta).forEach(function (k) {
        if (k.charAt(0) !== '$' && meta[k] && 'default' in meta[k]) defaults[k] = meta[k].default;
      });
      registry[name] = { tpl: t, cls: cls, defaults: defaults, meta: meta };
    });
  }

  function Instance(name, props) {
    const def = registry[name];
    this.def = def;
    this.logic = new def.cls(Object.assign({}, def.defaults, props));
    this.children = [];
    this.host = null;
  }

  Instance.prototype.mount = function (host) {
    this.host = host;
    const self = this;
    this.logic.__render = function () { self.render(); };
    this.render();
  };

  Instance.prototype.setProps = function (props) {
    this.logic.props = Object.assign({}, this.def.defaults, props);
    this.render();
  };

  Instance.prototype.render = function () {
    let vals = {};
    try { vals = this.logic.renderVals() || {}; } catch (e) { console.error(e); }
    const scope = Object.assign({}, vals);
    this.importIndex = 0;
    const frag = document.createDocumentFragment();
    renderChildren(this.def.tpl.content, scope, frag, this);
    this.host.replaceChildren(frag);
  };

  function renderChildren(parent, scope, out, inst) {
    parent.childNodes.forEach(function (n) { renderNode(n, scope, out, inst); });
  }

  function renderNode(node, scope, out, inst) {
    if (node.nodeType === 3) {
      const t = node.nodeValue;
      out.appendChild(document.createTextNode(t.indexOf('{{') < 0 ? t : interpolate(t, scope)));
      return;
    }
    if (node.nodeType !== 1) return;
    const tag = node.localName;

    if (tag === 'sc-for') {
      const m = ONLY_HOLE.exec(node.getAttribute('list') || '');
      const list = m ? lookup(m[1], scope) : null;
      const as = node.getAttribute('as') || 'item';
      if (Array.isArray(list)) {
        list.forEach(function (item, i) {
          const s = Object.create(scope);
          s[as] = item; s.$index = i;
          renderChildren(node, s, out, inst);
        });
      }
      return;
    }

    if (tag === 'sc-if') {
      const m = ONLY_HOLE.exec(node.getAttribute('value') || '');
      const v = m ? lookup(m[1], scope) : node.getAttribute('value');
      if (v && !(Array.isArray(v) && v.length === 0)) renderChildren(node, scope, out, inst);
      return;
    }

    if (tag === 'dc-import') {
      const name = node.getAttribute('name');
      if (!registry[name]) return;
      const props = {};
      let size = null;
      Array.from(node.attributes).forEach(function (a) {
        if (a.name === 'name') return;
        if (a.name === 'hint-size') { size = a.value; return; }
        if (a.name.indexOf('hint-') === 0) return;
        const key = a.name.replace(/-([a-z])/g, function (_, c) { return c.toUpperCase(); });
        const m = ONLY_HOLE.exec(a.value);
        props[key] = m ? lookup(m[1], scope) : interpolate(a.value, scope);
      });
      const host = document.createElement('div');
      host.style.display = 'block';
      if (size) {
        const wh = size.split(',');
        if (wh[0] && wh[0] !== 'auto') host.style.width = wh[0].trim();
        if (wh[1] && wh[1] !== 'auto') host.style.height = wh[1].trim();
      }
      const idx = inst.importIndex++;
      let child = inst.children[idx];
      if (!child || child.name !== name) {
        child = new Instance(name, props);
        child.name = name;
        inst.children[idx] = child;
        child.mount(host);
      } else {
        child.host = host;
        child.setProps(props);
      }
      out.appendChild(host);
      return;
    }

    const el = node.cloneNode(false);
    Array.from(node.attributes).forEach(function (a) {
      const name = a.name, val = a.value;
      if (name.indexOf('hint-') === 0) { el.removeAttribute(name); return; }
      if (val.indexOf('{{') < 0) return;
      const m = ONLY_HOLE.exec(val);
      const v = m ? lookup(m[1], scope) : interpolate(val, scope);
      if (/^on[a-z]+$/i.test(name)) {
        el.removeAttribute(name);
        if (typeof v === 'function') {
          el.addEventListener(name.slice(2).toLowerCase(), function (ev) {
            const href = el.getAttribute && el.getAttribute('href');
            if (el.localName === 'a' && (!href || href === '#')) ev.preventDefault();
            if (el.localName === 'button' && el.form) ev.preventDefault();
            v(ev);
          });
        }
        return;
      }
      if (v === false || v == null) { el.removeAttribute(name); return; }
      if (v === true) { el.setAttribute(name, ''); return; }
      el.setAttribute(name, String(v));
      if (name === 'value' && 'value' in el) el.value = String(v);
      if (name === 'checked') el.checked = true;
    });
    renderChildren(node, scope, el, inst);
    out.appendChild(el);
  }

  function start() {
    loadComponents();
    // Links to "#" never jump to the top of the page
    document.addEventListener('click', function (ev) {
      const a = ev.target.closest && ev.target.closest('a[href="#"]');
      if (a) ev.preventDefault();
    });
    // Forms are only for show
    document.addEventListener('submit', function (ev) { ev.preventDefault(); });
    const root = new Instance('__root', {});
    root.name = '__root';
    root.mount(document.getElementById('app'));
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
