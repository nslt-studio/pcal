(() => {
  // node_modules/delegate-it/delegate.js
  var ledger = /* @__PURE__ */ new WeakMap();
  function editLedger(wanted, baseElement, callback, setup) {
    if (!wanted && !ledger.has(baseElement)) {
      return false;
    }
    const elementMap = ledger.get(baseElement) ?? /* @__PURE__ */ new WeakMap();
    ledger.set(baseElement, elementMap);
    const setups = elementMap.get(callback) ?? /* @__PURE__ */ new Set();
    elementMap.set(callback, setups);
    const existed = setups.has(setup);
    if (wanted) {
      setups.add(setup);
    } else {
      setups.delete(setup);
    }
    return existed && wanted;
  }
  function safeClosest(event, selector) {
    let target = event.target;
    if (target instanceof Text) {
      target = target.parentElement;
    }
    if (target instanceof Element && event.currentTarget instanceof Node) {
      const closest = target.closest(selector);
      if (closest && event.currentTarget.contains(closest)) {
        return closest;
      }
    }
  }
  function delegate(selector, type, callback, options = {}) {
    const { signal, base = document } = options;
    if (signal?.aborted) {
      return;
    }
    const { once, ...nativeListenerOptions } = options;
    const baseElement = base instanceof Document ? base.documentElement : base;
    const capture = Boolean(typeof options === "object" ? options.capture : options);
    const listenerFunction = (event) => {
      const delegateTarget = safeClosest(event, String(selector));
      if (delegateTarget) {
        const delegateEvent = Object.assign(event, { delegateTarget });
        callback.call(baseElement, delegateEvent);
        if (once) {
          baseElement.removeEventListener(type, listenerFunction, nativeListenerOptions);
          editLedger(false, baseElement, callback, setup);
        }
      }
    };
    const setup = JSON.stringify({ selector, type, capture });
    const isAlreadyListening = editLedger(true, baseElement, callback, setup);
    if (!isAlreadyListening) {
      baseElement.addEventListener(type, listenerFunction, nativeListenerOptions);
    }
    signal?.addEventListener("abort", () => {
      editLedger(false, baseElement, callback, setup);
    });
  }
  var delegate_default = delegate;

  // node_modules/path-to-regexp/dist.es2015/index.js
  function lexer(str) {
    var tokens = [];
    var i2 = 0;
    while (i2 < str.length) {
      var char = str[i2];
      if (char === "*" || char === "+" || char === "?") {
        tokens.push({ type: "MODIFIER", index: i2, value: str[i2++] });
        continue;
      }
      if (char === "\\") {
        tokens.push({ type: "ESCAPED_CHAR", index: i2++, value: str[i2++] });
        continue;
      }
      if (char === "{") {
        tokens.push({ type: "OPEN", index: i2, value: str[i2++] });
        continue;
      }
      if (char === "}") {
        tokens.push({ type: "CLOSE", index: i2, value: str[i2++] });
        continue;
      }
      if (char === ":") {
        var name = "";
        var j2 = i2 + 1;
        while (j2 < str.length) {
          var code = str.charCodeAt(j2);
          if (
            // `0-9`
            code >= 48 && code <= 57 || // `A-Z`
            code >= 65 && code <= 90 || // `a-z`
            code >= 97 && code <= 122 || // `_`
            code === 95
          ) {
            name += str[j2++];
            continue;
          }
          break;
        }
        if (!name)
          throw new TypeError("Missing parameter name at ".concat(i2));
        tokens.push({ type: "NAME", index: i2, value: name });
        i2 = j2;
        continue;
      }
      if (char === "(") {
        var count = 1;
        var pattern = "";
        var j2 = i2 + 1;
        if (str[j2] === "?") {
          throw new TypeError('Pattern cannot start with "?" at '.concat(j2));
        }
        while (j2 < str.length) {
          if (str[j2] === "\\") {
            pattern += str[j2++] + str[j2++];
            continue;
          }
          if (str[j2] === ")") {
            count--;
            if (count === 0) {
              j2++;
              break;
            }
          } else if (str[j2] === "(") {
            count++;
            if (str[j2 + 1] !== "?") {
              throw new TypeError("Capturing groups are not allowed at ".concat(j2));
            }
          }
          pattern += str[j2++];
        }
        if (count)
          throw new TypeError("Unbalanced pattern at ".concat(i2));
        if (!pattern)
          throw new TypeError("Missing pattern at ".concat(i2));
        tokens.push({ type: "PATTERN", index: i2, value: pattern });
        i2 = j2;
        continue;
      }
      tokens.push({ type: "CHAR", index: i2, value: str[i2++] });
    }
    tokens.push({ type: "END", index: i2, value: "" });
    return tokens;
  }
  function parse(str, options) {
    if (options === void 0) {
      options = {};
    }
    var tokens = lexer(str);
    var _a = options.prefixes, prefixes = _a === void 0 ? "./" : _a, _b = options.delimiter, delimiter = _b === void 0 ? "/#?" : _b;
    var result = [];
    var key = 0;
    var i2 = 0;
    var path = "";
    var tryConsume = function(type) {
      if (i2 < tokens.length && tokens[i2].type === type)
        return tokens[i2++].value;
    };
    var mustConsume = function(type) {
      var value2 = tryConsume(type);
      if (value2 !== void 0)
        return value2;
      var _a2 = tokens[i2], nextType = _a2.type, index = _a2.index;
      throw new TypeError("Unexpected ".concat(nextType, " at ").concat(index, ", expected ").concat(type));
    };
    var consumeText = function() {
      var result2 = "";
      var value2;
      while (value2 = tryConsume("CHAR") || tryConsume("ESCAPED_CHAR")) {
        result2 += value2;
      }
      return result2;
    };
    var isSafe = function(value2) {
      for (var _i = 0, delimiter_1 = delimiter; _i < delimiter_1.length; _i++) {
        var char2 = delimiter_1[_i];
        if (value2.indexOf(char2) > -1)
          return true;
      }
      return false;
    };
    var safePattern = function(prefix2) {
      var prev = result[result.length - 1];
      var prevText = prefix2 || (prev && typeof prev === "string" ? prev : "");
      if (prev && !prevText) {
        throw new TypeError('Must have text between two parameters, missing text after "'.concat(prev.name, '"'));
      }
      if (!prevText || isSafe(prevText))
        return "[^".concat(escapeString(delimiter), "]+?");
      return "(?:(?!".concat(escapeString(prevText), ")[^").concat(escapeString(delimiter), "])+?");
    };
    while (i2 < tokens.length) {
      var char = tryConsume("CHAR");
      var name = tryConsume("NAME");
      var pattern = tryConsume("PATTERN");
      if (name || pattern) {
        var prefix = char || "";
        if (prefixes.indexOf(prefix) === -1) {
          path += prefix;
          prefix = "";
        }
        if (path) {
          result.push(path);
          path = "";
        }
        result.push({
          name: name || key++,
          prefix,
          suffix: "",
          pattern: pattern || safePattern(prefix),
          modifier: tryConsume("MODIFIER") || ""
        });
        continue;
      }
      var value = char || tryConsume("ESCAPED_CHAR");
      if (value) {
        path += value;
        continue;
      }
      if (path) {
        result.push(path);
        path = "";
      }
      var open = tryConsume("OPEN");
      if (open) {
        var prefix = consumeText();
        var name_1 = tryConsume("NAME") || "";
        var pattern_1 = tryConsume("PATTERN") || "";
        var suffix = consumeText();
        mustConsume("CLOSE");
        result.push({
          name: name_1 || (pattern_1 ? key++ : ""),
          pattern: name_1 && !pattern_1 ? safePattern(prefix) : pattern_1,
          prefix,
          suffix,
          modifier: tryConsume("MODIFIER") || ""
        });
        continue;
      }
      mustConsume("END");
    }
    return result;
  }
  function match(str, options) {
    var keys = [];
    var re = pathToRegexp(str, keys, options);
    return regexpToFunction(re, keys, options);
  }
  function regexpToFunction(re, keys, options) {
    if (options === void 0) {
      options = {};
    }
    var _a = options.decode, decode = _a === void 0 ? function(x2) {
      return x2;
    } : _a;
    return function(pathname) {
      var m2 = re.exec(pathname);
      if (!m2)
        return false;
      var path = m2[0], index = m2.index;
      var params = /* @__PURE__ */ Object.create(null);
      var _loop_1 = function(i3) {
        if (m2[i3] === void 0)
          return "continue";
        var key = keys[i3 - 1];
        if (key.modifier === "*" || key.modifier === "+") {
          params[key.name] = m2[i3].split(key.prefix + key.suffix).map(function(value) {
            return decode(value, key);
          });
        } else {
          params[key.name] = decode(m2[i3], key);
        }
      };
      for (var i2 = 1; i2 < m2.length; i2++) {
        _loop_1(i2);
      }
      return { path, index, params };
    };
  }
  function escapeString(str) {
    return str.replace(/([.+*?=^!:${}()[\]|/\\])/g, "\\$1");
  }
  function flags(options) {
    return options && options.sensitive ? "" : "i";
  }
  function regexpToRegexp(path, keys) {
    if (!keys)
      return path;
    var groupsRegex = /\((?:\?<(.*?)>)?(?!\?)/g;
    var index = 0;
    var execResult = groupsRegex.exec(path.source);
    while (execResult) {
      keys.push({
        // Use parenthesized substring match if available, index otherwise
        name: execResult[1] || index++,
        prefix: "",
        suffix: "",
        modifier: "",
        pattern: ""
      });
      execResult = groupsRegex.exec(path.source);
    }
    return path;
  }
  function arrayToRegexp(paths, keys, options) {
    var parts = paths.map(function(path) {
      return pathToRegexp(path, keys, options).source;
    });
    return new RegExp("(?:".concat(parts.join("|"), ")"), flags(options));
  }
  function stringToRegexp(path, keys, options) {
    return tokensToRegexp(parse(path, options), keys, options);
  }
  function tokensToRegexp(tokens, keys, options) {
    if (options === void 0) {
      options = {};
    }
    var _a = options.strict, strict = _a === void 0 ? false : _a, _b = options.start, start = _b === void 0 ? true : _b, _c = options.end, end = _c === void 0 ? true : _c, _d = options.encode, encode = _d === void 0 ? function(x2) {
      return x2;
    } : _d, _e = options.delimiter, delimiter = _e === void 0 ? "/#?" : _e, _f = options.endsWith, endsWith = _f === void 0 ? "" : _f;
    var endsWithRe = "[".concat(escapeString(endsWith), "]|$");
    var delimiterRe = "[".concat(escapeString(delimiter), "]");
    var route = start ? "^" : "";
    for (var _i = 0, tokens_1 = tokens; _i < tokens_1.length; _i++) {
      var token = tokens_1[_i];
      if (typeof token === "string") {
        route += escapeString(encode(token));
      } else {
        var prefix = escapeString(encode(token.prefix));
        var suffix = escapeString(encode(token.suffix));
        if (token.pattern) {
          if (keys)
            keys.push(token);
          if (prefix || suffix) {
            if (token.modifier === "+" || token.modifier === "*") {
              var mod = token.modifier === "*" ? "?" : "";
              route += "(?:".concat(prefix, "((?:").concat(token.pattern, ")(?:").concat(suffix).concat(prefix, "(?:").concat(token.pattern, "))*)").concat(suffix, ")").concat(mod);
            } else {
              route += "(?:".concat(prefix, "(").concat(token.pattern, ")").concat(suffix, ")").concat(token.modifier);
            }
          } else {
            if (token.modifier === "+" || token.modifier === "*") {
              throw new TypeError('Can not repeat "'.concat(token.name, '" without a prefix and suffix'));
            }
            route += "(".concat(token.pattern, ")").concat(token.modifier);
          }
        } else {
          route += "(?:".concat(prefix).concat(suffix, ")").concat(token.modifier);
        }
      }
    }
    if (end) {
      if (!strict)
        route += "".concat(delimiterRe, "?");
      route += !options.endsWith ? "$" : "(?=".concat(endsWithRe, ")");
    } else {
      var endToken = tokens[tokens.length - 1];
      var isEndDelimited = typeof endToken === "string" ? delimiterRe.indexOf(endToken[endToken.length - 1]) > -1 : endToken === void 0;
      if (!strict) {
        route += "(?:".concat(delimiterRe, "(?=").concat(endsWithRe, "))?");
      }
      if (!isEndDelimited) {
        route += "(?=".concat(delimiterRe, "|").concat(endsWithRe, ")");
      }
    }
    return new RegExp(route, flags(options));
  }
  function pathToRegexp(path, keys, options) {
    if (path instanceof RegExp)
      return regexpToRegexp(path, keys);
    if (Array.isArray(path))
      return arrayToRegexp(path, keys, options);
    return stringToRegexp(path, keys, options);
  }

  // node_modules/swup/dist/Swup.modern.js
  function i() {
    return i = Object.assign ? Object.assign.bind() : function(t) {
      for (var e2 = 1; e2 < arguments.length; e2++) {
        var i2 = arguments[e2];
        for (var s3 in i2) ({}).hasOwnProperty.call(i2, s3) && (t[s3] = i2[s3]);
      }
      return t;
    }, i.apply(null, arguments);
  }
  var s = (t, e2) => String(t).toLowerCase().replace(/[\s/_.]+/g, "-").replace(/[^\w-]+/g, "").replace(/--+/g, "-").replace(/^-+|-+$/g, "") || e2 || "";
  var n = ({ hash: t } = {}) => window.location.pathname + window.location.search + (t ? window.location.hash : "");
  var o = (t, e2 = {}) => {
    const s3 = i({ url: t = t || n({ hash: true }), random: Math.random(), source: "swup" }, e2);
    window.history.pushState(s3, "", t);
  };
  var r = (t = null, e2 = {}) => {
    t = t || n({ hash: true });
    const s3 = i({}, window.history.state || {}, { url: t, random: Math.random(), source: "swup" }, e2);
    window.history.replaceState(s3, "", t);
  };
  var a = (e2, s3, n3, o3) => {
    const r3 = new AbortController();
    return o3 = i({}, o3, { signal: r3.signal }), delegate_default(e2, s3, n3, o3), { destroy: () => r3.abort() };
  };
  var l = class _l extends URL {
    constructor(t, e2 = document.baseURI) {
      super(t.toString(), e2), Object.setPrototypeOf(this, _l.prototype);
    }
    get url() {
      return this.pathname + this.search;
    }
    static fromElement(t) {
      const e2 = t.getAttribute("href") || t.getAttribute("xlink:href") || "";
      return new _l(e2);
    }
    static fromUrl(t) {
      return new _l(t);
    }
  };
  var h = (t, i2) => {
    Array.isArray(t) && !t.length && (t = "");
    try {
      return match(t, i2);
    } catch (e2) {
      throw new Error(`[swup] Error parsing path "${String(t)}":
${String(e2)}`);
    }
  };
  var c = class extends Error {
    constructor(t, e2) {
      super(t), this.url = void 0, this.status = void 0, this.aborted = void 0, this.timedOut = void 0, this.name = "FetchError", this.url = e2.url, this.status = e2.status, this.aborted = e2.aborted || false, this.timedOut = e2.timedOut || false;
    }
  };
  async function u(t, e2 = {}) {
    var s3;
    t = l.fromUrl(t).url;
    const { visit: n3 = this.visit } = e2, o3 = i({}, this.options.requestHeaders, e2.headers), r3 = null != (s3 = e2.timeout) ? s3 : this.options.timeout, a3 = new AbortController(), { signal: h2 } = a3;
    e2 = i({}, e2, { headers: o3, signal: h2 });
    let u2, d2 = false, p2 = null;
    r3 && r3 > 0 && (p2 = setTimeout(() => {
      d2 = true, a3.abort("timeout");
    }, r3));
    try {
      u2 = await this.hooks.call("fetch:request", n3, { url: t, options: e2 }, (t2, { url: e3, options: i2 }) => fetch(e3, i2)), p2 && clearTimeout(p2);
    } catch (e3) {
      if (d2) throw this.hooks.call("fetch:timeout", n3, { url: t }), new c(`Request timed out: ${t}`, { url: t, timedOut: d2 });
      if ("AbortError" === (null == e3 ? void 0 : e3.name) || h2.aborted) throw new c(`Request aborted: ${t}`, { url: t, aborted: true });
      throw e3;
    }
    const { status: m2, url: w2 } = u2, f2 = await u2.text();
    if (500 === m2) throw this.hooks.call("fetch:error", n3, { status: m2, response: u2, url: w2 }), new c(`Server error: ${w2}`, { status: m2, url: w2 });
    if (!f2) throw new c(`Empty response: ${w2}`, { status: m2, url: w2 });
    const { url: g2 } = l.fromUrl(w2), v = { url: g2, html: f2 };
    return !n3.cache.write || e2.method && "GET" !== e2.method || t !== g2 || this.cache.set(v.url, v), v;
  }
  var d = class {
    constructor(t) {
      this.swup = void 0, this.pages = /* @__PURE__ */ new Map(), this.swup = t;
    }
    get size() {
      return this.pages.size;
    }
    get all() {
      const t = /* @__PURE__ */ new Map();
      return this.pages.forEach((e2, s3) => {
        t.set(s3, i({}, e2));
      }), t;
    }
    has(t) {
      return this.pages.has(this.resolve(t));
    }
    get(t) {
      const e2 = this.pages.get(this.resolve(t));
      return e2 ? i({}, e2) : e2;
    }
    set(t, e2) {
      e2 = i({}, e2, { url: t = this.resolve(t) }), this.pages.set(t, e2), this.swup.hooks.callSync("cache:set", void 0, { page: e2 });
    }
    update(t, e2) {
      t = this.resolve(t);
      const s3 = i({}, this.get(t), e2, { url: t });
      this.pages.set(t, s3);
    }
    delete(t) {
      this.pages.delete(this.resolve(t));
    }
    clear() {
      this.pages.clear(), this.swup.hooks.callSync("cache:clear", void 0, void 0);
    }
    prune(t) {
      this.pages.forEach((e2, i2) => {
        t(i2, e2) && this.delete(i2);
      });
    }
    resolve(t) {
      const { url: e2 } = l.fromUrl(t);
      return this.swup.resolveUrl(e2);
    }
  };
  var p = (t, e2 = document) => e2.querySelector(t);
  var m = (t, e2 = document) => Array.from(e2.querySelectorAll(t));
  var w = () => new Promise((t) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        t();
      });
    });
  });
  function f(t) {
    return !!t && ("object" == typeof t || "function" == typeof t) && "function" == typeof t.then;
  }
  function g(t, e2 = []) {
    return new Promise((i2, s3) => {
      const n3 = t(...e2);
      f(n3) ? n3.then(i2, s3) : i2(n3);
    });
  }
  function y(t, e2) {
    const i2 = null == t ? void 0 : t.closest(`[${e2}]`);
    return null != i2 && i2.hasAttribute(e2) ? (null == i2 ? void 0 : i2.getAttribute(e2)) || true : void 0;
  }
  var k = class {
    constructor(t) {
      this.swup = void 0, this.swupClasses = ["to-", "is-changing", "is-rendering", "is-popstate", "is-animating", "is-leaving"], this.swup = t;
    }
    get selectors() {
      const { scope: t } = this.swup.visit.animation;
      return "containers" === t ? this.swup.visit.containers : "html" === t ? ["html"] : Array.isArray(t) ? t : [];
    }
    get selector() {
      return this.selectors.join(",");
    }
    get targets() {
      return this.selector.trim() ? m(this.selector) : [];
    }
    add(...t) {
      this.targets.forEach((e2) => e2.classList.add(...t));
    }
    remove(...t) {
      this.targets.forEach((e2) => e2.classList.remove(...t));
    }
    clear() {
      this.targets.forEach((t) => {
        const e2 = t.className.split(" ").filter((t2) => this.isSwupClass(t2));
        t.classList.remove(...e2);
      });
    }
    isSwupClass(t) {
      return this.swupClasses.some((e2) => t.startsWith(e2));
    }
  };
  var b = class {
    constructor(t, e2) {
      this.id = void 0, this.state = void 0, this.from = void 0, this.to = void 0, this.containers = void 0, this.animation = void 0, this.trigger = void 0, this.cache = void 0, this.history = void 0, this.scroll = void 0, this.meta = void 0;
      const { to: i2, from: s3, hash: n3, el: o3, event: r3 } = e2;
      this.id = Math.random(), this.state = 1, this.from = { url: null != s3 ? s3 : t.location.url, hash: t.location.hash }, this.to = { url: i2, hash: n3 }, this.containers = t.options.containers, this.animation = { animate: true, wait: false, name: void 0, native: t.options.native, scope: t.options.animationScope, selector: t.options.animationSelector }, this.trigger = { el: o3, event: r3 }, this.cache = { read: t.options.cache, write: t.options.cache }, this.history = { action: "push", popstate: false, direction: void 0 }, this.scroll = { reset: true, target: void 0 }, this.meta = {};
    }
    advance(t) {
      this.state < t && (this.state = t);
    }
    abort() {
      this.state = 8;
    }
    get done() {
      return this.state >= 7;
    }
  };
  function S(t) {
    return new b(this, t);
  }
  var E = class {
    constructor(t) {
      this.swup = void 0, this.registry = /* @__PURE__ */ new Map(), this.hooks = ["animation:out:start", "animation:out:await", "animation:out:end", "animation:in:start", "animation:in:await", "animation:in:end", "animation:skip", "cache:clear", "cache:set", "content:replace", "content:scroll", "enable", "disable", "fetch:request", "fetch:error", "fetch:timeout", "history:popstate", "link:click", "link:self", "link:anchor", "link:newtab", "page:load", "page:view", "scroll:top", "scroll:anchor", "visit:start", "visit:transition", "visit:abort", "visit:end"], this.swup = t, this.init();
    }
    init() {
      this.hooks.forEach((t) => this.create(t));
    }
    create(t) {
      this.registry.has(t) || this.registry.set(t, /* @__PURE__ */ new Map());
    }
    exists(t) {
      return this.registry.has(t);
    }
    get(t) {
      const e2 = this.registry.get(t);
      if (e2) return e2;
      console.error(`Unknown hook '${t}'`);
    }
    clear() {
      this.registry.forEach((t) => t.clear());
    }
    on(t, e2, s3 = {}) {
      const n3 = this.get(t);
      if (!n3) return console.warn(`Hook '${t}' not found.`), () => {
      };
      const o3 = i({}, s3, { id: n3.size + 1, hook: t, handler: e2 });
      return n3.set(e2, o3), () => this.off(t, e2);
    }
    before(t, e2, s3 = {}) {
      return this.on(t, e2, i({}, s3, { before: true }));
    }
    replace(t, e2, s3 = {}) {
      return this.on(t, e2, i({}, s3, { replace: true }));
    }
    once(t, e2, s3 = {}) {
      return this.on(t, e2, i({}, s3, { once: true }));
    }
    off(t, e2) {
      const i2 = this.get(t);
      i2 && e2 ? i2.delete(e2) || console.warn(`Handler for hook '${t}' not found.`) : i2 && i2.clear();
    }
    async call(t, e2, i2, s3) {
      const [n3, o3, r3] = this.parseCallArgs(t, e2, i2, s3), { before: a3, handler: l2, after: h2 } = this.getHandlers(t, r3);
      await this.run(a3, n3, o3);
      const [c2] = await this.run(l2, n3, o3, true);
      return await this.run(h2, n3, o3), this.dispatchDomEvent(t, n3, o3), c2;
    }
    callSync(t, e2, i2, s3) {
      const [n3, o3, r3] = this.parseCallArgs(t, e2, i2, s3), { before: a3, handler: l2, after: h2 } = this.getHandlers(t, r3);
      this.runSync(a3, n3, o3);
      const [c2] = this.runSync(l2, n3, o3, true);
      return this.runSync(h2, n3, o3), this.dispatchDomEvent(t, n3, o3), c2;
    }
    parseCallArgs(t, e2, i2, s3) {
      return e2 instanceof b || "object" != typeof e2 && "function" != typeof i2 ? [e2, i2, s3] : [void 0, e2, i2];
    }
    async run(t, e2 = this.swup.visit, i2, s3 = false) {
      const n3 = [];
      for (const { hook: o3, handler: r3, defaultHandler: a3, once: l2 } of t) if (null == e2 || !e2.done) {
        l2 && this.off(o3, r3);
        try {
          const t2 = await g(r3, [e2, i2, a3]);
          n3.push(t2);
        } catch (t2) {
          if (s3) throw t2;
          console.error(`Error in hook '${o3}':`, t2);
        }
      }
      return n3;
    }
    runSync(t, e2 = this.swup.visit, i2, s3 = false) {
      const n3 = [];
      for (const { hook: o3, handler: r3, defaultHandler: a3, once: l2 } of t) if (null == e2 || !e2.done) {
        l2 && this.off(o3, r3);
        try {
          const t2 = r3(e2, i2, a3);
          n3.push(t2), f(t2) && console.warn(`Swup will not await Promises in handler for synchronous hook '${o3}'.`);
        } catch (t2) {
          if (s3) throw t2;
          console.error(`Error in hook '${o3}':`, t2);
        }
      }
      return n3;
    }
    getHandlers(t, e2) {
      const i2 = this.get(t);
      if (!i2) return { found: false, before: [], handler: [], after: [], replaced: false };
      const s3 = Array.from(i2.values()), n3 = this.sortRegistrations, o3 = s3.filter(({ before: t2, replace: e3 }) => t2 && !e3).sort(n3), r3 = s3.filter(({ replace: t2 }) => t2).filter((t2) => true).sort(n3), a3 = s3.filter(({ before: t2, replace: e3 }) => !t2 && !e3).sort(n3), l2 = r3.length > 0;
      let h2 = [];
      if (e2 && (h2 = [{ id: 0, hook: t, handler: e2 }], l2)) {
        const i3 = r3.length - 1, { handler: s4, once: n4 } = r3[i3], o4 = (t2) => {
          const i4 = r3[t2 - 1];
          return i4 ? (e3, s5) => i4.handler(e3, s5, o4(t2 - 1)) : e2;
        };
        h2 = [{ id: 0, hook: t, once: n4, handler: s4, defaultHandler: o4(i3) }];
      }
      return { found: true, before: o3, handler: h2, after: a3, replaced: l2 };
    }
    sortRegistrations(t, e2) {
      var i2, s3;
      return (null != (i2 = t.priority) ? i2 : 0) - (null != (s3 = e2.priority) ? s3 : 0) || t.id - e2.id || 0;
    }
    dispatchDomEvent(t, e2, i2) {
      if (null != e2 && e2.done) return;
      const s3 = { hook: t, args: i2, visit: e2 || this.swup.visit };
      document.dispatchEvent(new CustomEvent("swup:any", { detail: s3, bubbles: true })), document.dispatchEvent(new CustomEvent(`swup:${t}`, { detail: s3, bubbles: true }));
    }
    parseName(t) {
      const [e2, ...s3] = t.split(".");
      return [e2, s3.reduce((t2, e3) => i({}, t2, { [e3]: true }), {})];
    }
  };
  var C = (t) => {
    if (t && "#" === t.charAt(0) && (t = t.substring(1)), !t) return null;
    const e2 = decodeURIComponent(t);
    let i2 = document.getElementById(t) || document.getElementById(e2) || p(`a[name='${CSS.escape(t)}']`) || p(`a[name='${CSS.escape(e2)}']`);
    return i2 || "top" !== t || (i2 = document.body), i2;
  };
  var U = "transition";
  var P = "animation";
  async function $({ selector: t, elements: e2 }) {
    if (false === t && !e2) return;
    let i2 = [];
    if (e2) i2 = Array.from(e2);
    else if (t && (i2 = m(t, document.body), !i2.length)) return void console.warn(`[swup] No elements found matching animationSelector \`${t}\``);
    const s3 = i2.map((t2) => (function(t3) {
      const { type: e3, timeout: i3, propCount: s4 } = (function(t4) {
        const e4 = window.getComputedStyle(t4), i4 = A(e4, `${U}Delay`), s5 = A(e4, `${U}Duration`), n3 = x(i4, s5), o3 = A(e4, `${P}Delay`), r3 = A(e4, `${P}Duration`), a3 = x(o3, r3), l2 = Math.max(n3, a3), h2 = l2 > 0 ? n3 > a3 ? U : P : null;
        return { type: h2, timeout: l2, propCount: h2 ? h2 === U ? s5.length : r3.length : 0 };
      })(t3);
      return !(!e3 || !i3) && new Promise((n3) => {
        const o3 = `${e3}end`, r3 = performance.now();
        let a3 = 0;
        const l2 = () => {
          t3.removeEventListener(o3, h2), n3();
        }, h2 = (e4) => {
          e4.target === t3 && ((performance.now() - r3) / 1e3 < e4.elapsedTime || ++a3 >= s4 && l2());
        };
        setTimeout(() => {
          a3 < s4 && l2();
        }, i3 + 1), t3.addEventListener(o3, h2);
      });
    })(t2));
    s3.filter(Boolean).length > 0 ? await Promise.all(s3) : t && console.warn(`[swup] No CSS animation duration defined on elements matching \`${t}\``);
  }
  function A(t, e2) {
    return (t[e2] || "").split(", ");
  }
  function x(t, e2) {
    for (; t.length < e2.length; ) t = t.concat(t);
    return Math.max(...e2.map((e3, i2) => H(e3) + H(t[i2])));
  }
  function H(t) {
    return 1e3 * parseFloat(t);
  }
  function V(t, e2 = {}, s3 = {}) {
    if ("string" != typeof t) throw new Error("swup.navigate() requires a URL parameter");
    if (this.shouldIgnoreVisit(t, { el: s3.el, event: s3.event })) return void window.location.assign(t);
    const { url: n3, hash: o3 } = l.fromUrl(t), r3 = this.createVisit(i({}, s3, { to: n3, hash: o3 }));
    this.performNavigation(r3, e2);
  }
  async function I(t, e2 = {}) {
    if (this.navigating) {
      if (this.visit.state >= 6) return t.state = 2, void (this.onVisitEnd = () => this.performNavigation(t, e2));
      await this.hooks.call("visit:abort", this.visit, void 0), delete this.visit.to.document, this.visit.state = 8;
    }
    this.navigating = true, this.visit = t;
    const { el: i2 } = t.trigger;
    e2.referrer = e2.referrer || this.location.url, false === e2.animate && (t.animation.animate = false), t.animation.animate || this.classes.clear();
    const n3 = e2.history || y(i2, "data-swup-history");
    "string" == typeof n3 && ["push", "replace"].includes(n3) && (t.history.action = n3);
    const a3 = e2.animation || y(i2, "data-swup-animation");
    var h2, c2;
    "string" == typeof a3 && (t.animation.name = a3), t.meta = e2.meta || {}, "object" == typeof e2.cache ? (t.cache.read = null != (h2 = e2.cache.read) ? h2 : t.cache.read, t.cache.write = null != (c2 = e2.cache.write) ? c2 : t.cache.write) : void 0 !== e2.cache && (t.cache = { read: !!e2.cache, write: !!e2.cache }), delete e2.cache;
    try {
      await this.hooks.call("visit:start", t, void 0), t.state = 3;
      const i3 = this.hooks.call("page:load", t, { options: e2 }, async (t2, e3) => {
        let i4;
        return t2.cache.read && (i4 = this.cache.get(t2.to.url)), e3.page = i4 || await this.fetchPage(t2.to.url, e3.options), e3.cache = !!i4, e3.page;
      });
      i3.then(({ html: e3 }) => {
        t.advance(5), t.to.html = e3, t.to.document = new DOMParser().parseFromString(e3, "text/html");
      });
      const n4 = t.to.url + t.to.hash;
      if (t.history.popstate || ("replace" === t.history.action || t.to.url === this.location.url ? r(n4) : (this.currentHistoryIndex++, o(n4, { index: this.currentHistoryIndex }))), this.location = l.fromUrl(n4), t.history.popstate && this.classes.add("is-popstate"), t.animation.name && this.classes.add(`to-${s(t.animation.name)}`), t.animation.wait && await i3, t.done) return;
      if (await this.hooks.call("visit:transition", t, void 0, async () => {
        if (!t.animation.animate) return await this.hooks.call("animation:skip", void 0), void await this.renderPage(t, await i3);
        t.advance(4), await this.animatePageOut(t), t.animation.native && document.startViewTransition ? await document.startViewTransition(async () => await this.renderPage(t, await i3)).finished : await this.renderPage(t, await i3), await this.animatePageIn(t);
      }), t.done) return;
      await this.hooks.call("visit:end", t, void 0, () => this.classes.clear()), t.state = 7, this.navigating = false, this.onVisitEnd && (this.onVisitEnd(), this.onVisitEnd = void 0);
    } catch (e3) {
      if (!e3 || null != e3 && e3.aborted) return void (t.state = 8);
      t.state = 9, console.error(e3), this.options.skipPopStateHandling = () => (window.location.assign(t.to.url + t.to.hash), true), window.history.back();
    } finally {
      delete t.to.document;
    }
  }
  var L = async function(t) {
    await this.hooks.call("animation:out:start", t, void 0, () => {
      this.classes.add("is-changing", "is-animating", "is-leaving");
    }), await this.hooks.call("animation:out:await", t, { skip: false }, (t2, { skip: e2 }) => {
      if (!e2) return this.awaitAnimations({ selector: t2.animation.selector });
    }), await this.hooks.call("animation:out:end", t, void 0);
  };
  var q = function(t) {
    var e2;
    const i2 = t.to.document;
    if (!i2) return false;
    const s3 = (null == (e2 = i2.querySelector("title")) ? void 0 : e2.innerText) || "";
    document.title = s3;
    const n3 = m('[data-swup-persist]:not([data-swup-persist=""])'), o3 = t.containers.map((t2) => {
      const e3 = document.querySelector(t2), s4 = i2.querySelector(t2);
      return e3 && s4 ? (e3.replaceWith(s4.cloneNode(true)), true) : (e3 || console.warn(`[swup] Container missing in current document: ${t2}`), s4 || console.warn(`[swup] Container missing in incoming document: ${t2}`), false);
    }).filter(Boolean);
    return n3.forEach((t2) => {
      const e3 = t2.getAttribute("data-swup-persist"), i3 = p(`[data-swup-persist="${e3}"]`);
      i3 && i3 !== t2 && i3.replaceWith(t2);
    }), o3.length === t.containers.length;
  };
  var R = function(t) {
    const e2 = { behavior: "auto" }, { target: s3, reset: n3 } = t.scroll, o3 = null != s3 ? s3 : t.to.hash;
    let r3 = false;
    return o3 && (r3 = this.hooks.callSync("scroll:anchor", t, { hash: o3, options: e2 }, (t2, { hash: e3, options: i2 }) => {
      const s4 = this.getAnchorElement(e3);
      return s4 && s4.scrollIntoView(i2), !!s4;
    })), n3 && !r3 && (r3 = this.hooks.callSync("scroll:top", t, { options: e2 }, (t2, { options: e3 }) => (window.scrollTo(i({ top: 0, left: 0 }, e3)), true))), r3;
  };
  var T = async function(t) {
    if (t.done) return;
    const e2 = this.hooks.call("animation:in:await", t, { skip: false }, (t2, { skip: e3 }) => {
      if (!e3) return this.awaitAnimations({ selector: t2.animation.selector });
    });
    await w(), await this.hooks.call("animation:in:start", t, void 0, () => {
      this.classes.remove("is-animating");
    }), await e2, await this.hooks.call("animation:in:end", t, void 0);
  };
  var N = async function(t, e2) {
    if (t.done) return;
    t.advance(6);
    const { url: i2 } = e2;
    this.isSameResolvedUrl(n(), i2) || (r(i2), this.location = l.fromUrl(i2), t.to.url = this.location.url, t.to.hash = this.location.hash), await this.hooks.call("content:replace", t, { page: e2 }, (t2, {}) => {
      if (this.classes.remove("is-leaving"), t2.animation.animate && this.classes.add("is-rendering"), !this.replaceContent(t2)) throw new Error("[swup] Container mismatch, aborting");
      t2.animation.animate && (this.classes.add("is-changing", "is-animating", "is-rendering"), t2.animation.name && this.classes.add(`to-${s(t2.animation.name)}`));
    }), await this.hooks.call("content:scroll", t, void 0, () => this.scrollToContent(t)), await this.hooks.call("page:view", t, { url: this.location.url, title: document.title });
  };
  var O = function(t) {
    var e2;
    if (e2 = t, Boolean(null == e2 ? void 0 : e2.isSwupPlugin)) {
      if (t.swup = this, !t._checkRequirements || t._checkRequirements()) return t._beforeMount && t._beforeMount(), t.mount(), this.plugins.push(t), this.plugins;
    } else console.error("Not a swup plugin instance", t);
  };
  function D(t) {
    const e2 = this.findPlugin(t);
    if (e2) return e2.unmount(), e2._afterUnmount && e2._afterUnmount(), this.plugins = this.plugins.filter((t2) => t2 !== e2), this.plugins;
    console.error("No such plugin", e2);
  }
  function M(t) {
    return this.plugins.find((e2) => e2 === t || e2.name === t || e2.name === `Swup${String(t)}`);
  }
  function W(t) {
    if ("function" != typeof this.options.resolveUrl) return console.warn("[swup] options.resolveUrl expects a callback function."), t;
    const e2 = this.options.resolveUrl(t);
    return e2 && "string" == typeof e2 ? e2.startsWith("//") || e2.startsWith("http") ? (console.warn("[swup] options.resolveUrl needs to return a relative url"), t) : e2 : (console.warn("[swup] options.resolveUrl needs to return a url"), t);
  }
  function B(t, e2) {
    return this.resolveUrl(t) === this.resolveUrl(e2);
  }
  var j = { animateHistoryBrowsing: false, animationSelector: '[class*="transition-"]', animationScope: "html", cache: true, containers: ["#swup"], hooks: {}, ignoreVisit: (t, { el: e2 } = {}) => !(null == e2 || !e2.closest("[data-no-swup]")), linkSelector: "a[href]", linkToSelf: "scroll", native: false, plugins: [], resolveUrl: (t) => t, requestHeaders: { "X-Requested-With": "swup", Accept: "text/html, application/xhtml+xml" }, skipPopStateHandling: (t) => {
    var e2;
    return "swup" !== (null == (e2 = t.state) ? void 0 : e2.source);
  }, timeout: 0 };
  var _ = class {
    get currentPageUrl() {
      return this.location.url;
    }
    constructor(t = {}) {
      var e2, s3;
      this.version = "4.8.3", this.options = void 0, this.defaults = j, this.plugins = [], this.visit = void 0, this.cache = void 0, this.hooks = void 0, this.classes = void 0, this.location = l.fromUrl(window.location.href), this.currentHistoryIndex = void 0, this.clickDelegate = void 0, this.navigating = false, this.onVisitEnd = void 0, this.use = O, this.unuse = D, this.findPlugin = M, this.log = () => {
      }, this.navigate = V, this.performNavigation = I, this.createVisit = S, this.delegateEvent = a, this.fetchPage = u, this.awaitAnimations = $, this.renderPage = N, this.replaceContent = q, this.animatePageIn = T, this.animatePageOut = L, this.scrollToContent = R, this.getAnchorElement = C, this.getCurrentUrl = n, this.resolveUrl = W, this.isSameResolvedUrl = B, this.options = i({}, this.defaults, t), this.handleLinkClick = this.handleLinkClick.bind(this), this.handlePopState = this.handlePopState.bind(this), this.cache = new d(this), this.classes = new k(this), this.hooks = new E(this), this.visit = this.createVisit({ to: "" }), this.currentHistoryIndex = null != (e2 = null == (s3 = window.history.state) ? void 0 : s3.index) ? e2 : 1, this.enable();
    }
    async enable() {
      var t;
      const { linkSelector: e2 } = this.options;
      this.clickDelegate = this.delegateEvent(e2, "click", this.handleLinkClick), window.addEventListener("popstate", this.handlePopState), this.options.animateHistoryBrowsing && (window.history.scrollRestoration = "manual"), this.options.native = this.options.native && !!document.startViewTransition, this.options.plugins.forEach((t2) => this.use(t2));
      for (const [t2, e3] of Object.entries(this.options.hooks)) {
        const [i2, s3] = this.hooks.parseName(t2);
        this.hooks.on(i2, e3, s3);
      }
      "swup" !== (null == (t = window.history.state) ? void 0 : t.source) && r(null, { index: this.currentHistoryIndex }), await w(), await this.hooks.call("enable", void 0, void 0, () => {
        const t2 = document.documentElement;
        t2.classList.add("swup-enabled"), t2.classList.toggle("swup-native", this.options.native);
      });
    }
    async destroy() {
      this.clickDelegate.destroy(), window.removeEventListener("popstate", this.handlePopState), this.cache.clear(), this.options.plugins.forEach((t) => this.unuse(t)), await this.hooks.call("disable", void 0, void 0, () => {
        const t = document.documentElement;
        t.classList.remove("swup-enabled"), t.classList.remove("swup-native");
      }), this.hooks.clear();
    }
    shouldIgnoreVisit(t, { el: e2, event: i2 } = {}) {
      const { origin: s3, url: n3, hash: o3 } = l.fromUrl(t);
      return s3 !== window.location.origin || !(!e2 || !this.triggerWillOpenNewWindow(e2)) || !!this.options.ignoreVisit(n3 + o3, { el: e2, event: i2 });
    }
    handleLinkClick(t) {
      const e2 = t.delegateTarget, { href: i2, url: s3, hash: n3 } = l.fromElement(e2);
      if (this.shouldIgnoreVisit(i2, { el: e2, event: t })) return;
      if (this.navigating && s3 === this.visit.to.url) return void t.preventDefault();
      const o3 = this.createVisit({ to: s3, hash: n3, el: e2, event: t });
      t.metaKey || t.ctrlKey || t.shiftKey || t.altKey ? this.hooks.callSync("link:newtab", o3, { href: i2 }) : 0 === t.button && this.hooks.callSync("link:click", o3, { el: e2, event: t }, () => {
        var e3;
        const i3 = null != (e3 = o3.from.url) ? e3 : "";
        t.preventDefault(), s3 && s3 !== i3 ? this.isSameResolvedUrl(s3, i3) || this.performNavigation(o3) : n3 ? this.hooks.callSync("link:anchor", o3, { hash: n3 }, () => {
          r(s3 + n3), this.scrollToContent(o3);
        }) : this.hooks.callSync("link:self", o3, void 0, () => {
          "navigate" === this.options.linkToSelf ? this.performNavigation(o3) : (r(s3), this.scrollToContent(o3));
        });
      });
    }
    handlePopState(t) {
      var e2, i2, s3, o3;
      const r3 = null != (e2 = null == (i2 = t.state) ? void 0 : i2.url) ? e2 : window.location.href;
      if (this.options.skipPopStateHandling(t)) return;
      if (this.isSameResolvedUrl(n(), this.location.url)) return;
      const { url: a3, hash: h2 } = l.fromUrl(r3), c2 = this.createVisit({ to: a3, hash: h2, event: t });
      c2.history.popstate = true;
      const u2 = null != (s3 = null == (o3 = t.state) ? void 0 : o3.index) ? s3 : 0;
      u2 && u2 !== this.currentHistoryIndex && (c2.history.direction = u2 - this.currentHistoryIndex > 0 ? "forwards" : "backwards", this.currentHistoryIndex = u2), c2.animation.animate = false, c2.scroll.reset = false, c2.scroll.target = false, this.options.animateHistoryBrowsing && (c2.animation.animate = true, c2.scroll.reset = true), this.hooks.callSync("history:popstate", c2, { event: t }, () => {
        this.performNavigation(c2);
      });
    }
    triggerWillOpenNewWindow(t) {
      return !!t.matches('[download], [target="_blank"]');
    }
  };

  // node_modules/@swup/plugin/dist/index.modern.js
  function r2() {
    return r2 = Object.assign ? Object.assign.bind() : function(r3) {
      for (var n3 = 1; n3 < arguments.length; n3++) {
        var e2 = arguments[n3];
        for (var t in e2) Object.prototype.hasOwnProperty.call(e2, t) && (r3[t] = e2[t]);
      }
      return r3;
    }, r2.apply(this, arguments);
  }
  var n2 = (r3) => String(r3).split(".").map((r4) => String(parseInt(r4 || "0", 10))).concat(["0", "0"]).slice(0, 3).join(".");
  var e = class {
    constructor() {
      this.isSwupPlugin = true, this.swup = void 0, this.version = void 0, this.requires = {}, this.handlersToUnregister = [];
    }
    mount() {
    }
    unmount() {
      this.handlersToUnregister.forEach((r3) => r3()), this.handlersToUnregister = [];
    }
    _beforeMount() {
      if (!this.name) throw new Error("You must define a name of plugin when creating a class.");
    }
    _afterUnmount() {
    }
    _checkRequirements() {
      return "object" != typeof this.requires || Object.entries(this.requires).forEach(([r3, e2]) => {
        if (!(function(r4, e3, t) {
          const s3 = (function(r5, n3) {
            var e4;
            if ("swup" === r5) return null != (e4 = n3.version) ? e4 : "";
            {
              var t2;
              const e5 = n3.findPlugin(r5);
              return null != (t2 = null == e5 ? void 0 : e5.version) ? t2 : "";
            }
          })(r4, t);
          return !!s3 && ((r5, e4) => e4.every((e5) => {
            const [, t2, s4] = e5.match(/^([\D]+)?(.*)$/) || [];
            var o3, i2;
            return ((r6, n3) => {
              const e6 = { "": (r7) => 0 === r7, ">": (r7) => r7 > 0, ">=": (r7) => r7 >= 0, "<": (r7) => r7 < 0, "<=": (r7) => r7 <= 0 };
              return (e6[n3] || e6[""])(r6);
            })((i2 = s4, o3 = n2(o3 = r5), i2 = n2(i2), o3.localeCompare(i2, void 0, { numeric: true })), t2 || ">=");
          }))(s3, e3);
        })(r3, e2 = Array.isArray(e2) ? e2 : [e2], this.swup)) {
          const n3 = `${r3} ${e2.join(", ")}`;
          throw new Error(`Plugin version mismatch: ${this.name} requires ${n3}`);
        }
      }), true;
    }
    on(r3, n3, e2 = {}) {
      var t;
      n3 = !(t = n3).name.startsWith("bound ") || t.hasOwnProperty("prototype") ? n3.bind(this) : n3;
      const s3 = this.swup.hooks.on(r3, n3, e2);
      return this.handlersToUnregister.push(s3), s3;
    }
    once(n3, e2, t = {}) {
      return this.on(n3, e2, r2({}, t, { once: true }));
    }
    before(n3, e2, t = {}) {
      return this.on(n3, e2, r2({}, t, { before: true }));
    }
    replace(n3, e2, t = {}) {
      return this.on(n3, e2, r2({}, t, { replace: true }));
    }
    off(r3, n3) {
      return this.swup.hooks.off(r3, n3);
    }
  };

  // node_modules/@swup/js-plugin/dist/index.modern.js
  function o2() {
    return o2 = Object.assign ? Object.assign.bind() : function(t) {
      for (var n3 = 1; n3 < arguments.length; n3++) {
        var i2 = arguments[n3];
        for (var o3 in i2) Object.prototype.hasOwnProperty.call(i2, o3) && (t[o3] = i2[o3]);
      }
      return t;
    }, o2.apply(this, arguments);
  }
  var a2 = { from: "(.*)", to: "(.*)", out: (t) => t(), in: (t) => t() };
  var s2 = class extends e {
    constructor(t) {
      var i2, s3;
      super(), i2 = this, this.name = "SwupJsPlugin", this.requires = { swup: ">=4" }, this.defaults = { animations: [], matchOptions: {} }, this.options = void 0, this.animations = [], this.awaitOutAnimation = async function(t2, { skip: n3 }) {
        n3 || await i2.findAndRunAnimation(t2, "out");
      }, this.awaitInAnimation = async function(t2, { skip: n3 }) {
        n3 || await i2.findAndRunAnimation(t2, "in");
      }, Array.isArray(t) && (t = { animations: t }), this.options = o2({}, this.defaults, t), this.options.animations.push(a2), this.animations = (s3 = this.options.matchOptions, this.options.animations.map((t2) => (function(t3, i3) {
        return o2({}, t3, { matchesFrom: h(t3.from, i3), matchesTo: h(t3.to, i3) });
      })(t2, s3)));
    }
    mount() {
      this.replace("animation:out:await", this.awaitOutAnimation, { priority: -1 }), this.replace("animation:in:await", this.awaitInAnimation, { priority: -1 });
    }
    async findAndRunAnimation(t, n3) {
      const o3 = (function(t2, n4) {
        return (function(t3, n5, i2, o4) {
          let a3 = 0;
          const s3 = t3.reduceRight((t4, s4) => {
            const r3 = (function(t5, n6, i3, o5) {
              let a4 = 0;
              const s5 = t5.matchesFrom(n6);
              return s5 && (a4 += 1), t5.matchesTo(i3) && (a4 += 1), s5 && t5.to === o5 && (a4 += 2), a4;
            })(s4, n5, i2, o4);
            return r3 >= a3 ? (a3 = r3, s4) : t4;
          }, null);
          return s3;
        })(t2, n4.from.url, n4.to.url, n4.animation.name);
      })(this.animations, t);
      if (o3) {
        const a3 = (function(t2, n4, i2) {
          const o4 = t2.matchesFrom(n4.from.url), a4 = t2.matchesTo(n4.to.url);
          return { visit: n4, direction: i2, from: { url: n4.from.url, pattern: t2.from, params: o4 ? o4.params : {} }, to: { url: n4.to.url, pattern: t2.to, params: a4 ? a4.params : {} } };
        })(o3, t, n3);
        await (function(t2, n4) {
          const { direction: o4 } = n4, a4 = t2[o4];
          return a4 ? new Promise((t3) => {
            const o5 = a4(() => t3(), n4);
            f(o5) && o5.then(t3);
          }) : (console.warn(`Missing animation function for '${o4}' phase`), Promise.resolve());
        })(o3, a3);
      }
    }
  };

  // src/pages/home.js
  function initHome() {
    initTabs();
    initButtonScroll();
    initSectionFade();
    initSectionTransitions();
    initOverviewText();
    initVideoHero();
  }
  var CFG = {
    inDuration: 300,
    outDuration: 300,
    translateY: 10,
    ease: "ease"
  };
  var tabsSwitching = false;
  function initTabs() {
    const tabs = document.querySelectorAll("[data-tab]");
    const descriptions = document.querySelectorAll("[data-description]");
    if (!tabs.length) return;
    const firstKey = tabs[0].dataset.tab;
    tabs.forEach((t) => t.classList.toggle("active", t.dataset.tab === firstKey));
    const firstDesc = document.querySelector(`[data-description="${firstKey}"]`);
    if (firstDesc) {
      firstDesc.classList.add("active");
      firstDesc.style.opacity = "0";
      const obs = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        animateInDesc(firstDesc);
        obs.disconnect();
      }, { threshold: 0.3 });
      obs.observe(firstDesc);
    }
    tabs.forEach((tab) => {
      tab.addEventListener("click", async () => {
        const key = tab.dataset.tab;
        if (tabsSwitching || tab.classList.contains("active")) return;
        tabsSwitching = true;
        tabs.forEach((t) => t.classList.toggle("active", t.dataset.tab === key));
        const current = [...descriptions].find((d2) => d2.classList.contains("active"));
        const next = [...descriptions].find((d2) => d2.dataset.description === key);
        if (current) {
          await fadeOut(current);
          current.classList.remove("active");
        }
        if (next) await animateInDesc(next);
        tabsSwitching = false;
      });
    });
  }
  async function animateInDesc(container) {
    container.style.opacity = "0";
    container.style.transform = `translateY(${CFG.translateY}px)`;
    container.classList.add("active");
    await new Promise((r3) => requestAnimationFrame(r3));
    await container.animate(
      [
        { opacity: 0, transform: `translateY(${CFG.translateY}px)` },
        { opacity: 1, transform: "translateY(0)" }
      ],
      { duration: CFG.inDuration, easing: CFG.ease, fill: "forwards" }
    ).finished;
    container.style.opacity = "";
    container.style.transform = "";
  }
  async function fadeOut(el) {
    el.getAnimations().forEach((a3) => a3.cancel());
    await el.animate(
      [{ opacity: 1 }, { opacity: 0 }],
      { duration: CFG.outDuration, easing: CFG.ease, fill: "forwards" }
    ).finished;
    el.style.opacity = "";
  }
  function initButtonScroll() {
    document.querySelectorAll("[data-button]").forEach((btn) => {
      const target = document.querySelector(`[data-section="${btn.dataset.button}"]`);
      if (!target) return;
      btn.addEventListener("click", () => target.scrollIntoView({ behavior: "smooth" }));
    });
  }
  function initSectionFade() {
    const sections = Array.from(document.querySelectorAll("[data-section]"));
    if (sections.length < 2) return;
    const hero = sections.find((s3) => s3.dataset.section === "hero");
    const overview = sections.find((s3) => s3.dataset.section === "overview");
    if (!hero || !overview) return;
    const videoInner = hero.querySelector(".video-inner");
    const overlay = document.querySelector(".overlay");
    let naturalWFrac = 0;
    let initVideoBR = 0;
    if (videoInner) {
      naturalWFrac = videoInner.getBoundingClientRect().width / window.innerWidth;
      initVideoBR = parseFloat(getComputedStyle(videoInner).borderRadius) || 0;
    }
    window.addEventListener("resize", () => update(), { passive: true });
    let ticking = false;
    const tabsSection = document.querySelector('[data-section="tabs"]');
    function update() {
      hero.style.setProperty("opacity", "1", "important");
      hero.style.setProperty("transform", "none", "important");
      const overviewRect = overview.getBoundingClientRect();
      const overviewTop = overviewRect.top;
      if (videoInner) {
        const heroRect = hero.getBoundingClientRect();
        const isMobileTablet = window.innerWidth <= 991;
        const naturalW = naturalWFrac * window.innerWidth;
        const naturalH = naturalW * 9 / 16;
        const targetW = isMobileTablet ? window.innerHeight * 16 / 9 : window.innerWidth;
        const targetH = isMobileTablet ? window.innerHeight : window.innerWidth * 9 / 16;
        if (overviewTop >= 0) {
          const progress = Math.max(0, Math.min(1, (heroRect.bottom - overviewTop) / heroRect.height));
          const w2 = naturalW + (targetW - naturalW) * progress;
          const h2 = naturalH + (targetH - naturalH) * progress;
          videoInner.style.width = `${w2}px`;
          videoInner.style.height = `${h2}px`;
          videoInner.style.opacity = String(1 - 0.75 * progress);
          videoInner.style.borderRadius = `${initVideoBR * (1 - progress)}px`;
          if (overlay) overlay.style.opacity = String(progress);
        } else {
          videoInner.style.width = `${targetW}px`;
          videoInner.style.height = `${targetH}px`;
          videoInner.style.opacity = "0.25";
          videoInner.style.borderRadius = "0px";
          if (overlay) overlay.style.opacity = "1";
        }
      }
      if (tabsSection) {
        const tabsTop = tabsSection.getBoundingClientRect().top;
        const progress = Math.max(0, Math.min(1, (overviewRect.bottom - tabsTop) / (window.innerHeight * 0.5)));
        overview.style.opacity = String(1 - progress);
        overview.style.transform = `scale(${1 - 0.05 * progress})`;
      }
    }
    window.addEventListener("scroll", () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          update();
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
    update();
  }
  function initSectionTransitions() {
    const overviewSection = document.querySelector('[data-section="overview"]');
    const overviewBtn = document.querySelector('[data-button="overview"]');
    if (overviewBtn && overviewSection) {
      let overviewVisible = false;
      const btnObs = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting && !overviewVisible) {
          overviewVisible = true;
          overviewBtn.getAnimations().forEach((a3) => a3.cancel());
          overviewBtn.animate(
            [{ opacity: 1 }, { opacity: 0 }],
            { duration: CFG.outDuration, easing: CFG.ease, fill: "forwards" }
          );
        } else if (!entry.isIntersecting && overviewVisible) {
          overviewVisible = false;
          overviewBtn.getAnimations().forEach((a3) => a3.cancel());
          overviewBtn.animate(
            [{ opacity: 0 }, { opacity: 1 }],
            { duration: CFG.inDuration, easing: CFG.ease, fill: "forwards" }
          );
        }
      }, { threshold: 0.1 });
      btnObs.observe(overviewSection);
    }
  }
  function initOverviewText() {
    const section = document.querySelector('[data-section="overview"]');
    if (!section) return;
    const para = section.querySelector("p");
    if (!para) return;
    para.style.opacity = "0";
    para.style.transform = `translateY(${CFG.translateY}px)`;
    const obs = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      para.animate(
        [
          { opacity: 0, transform: `translateY(${CFG.translateY}px)` },
          { opacity: 1, transform: "translateY(0)" }
        ],
        { duration: CFG.inDuration, easing: CFG.ease, fill: "forwards" }
      ).finished.then(() => {
        para.style.opacity = "";
        para.style.transform = "";
      });
      obs.disconnect();
    }, { threshold: 0.9 });
    obs.observe(para);
  }
  function initVideoHero() {
    const hero = document.querySelector('[data-section="hero"]');
    if (!hero) return;
    const videoInner = hero.querySelector(".video-inner");
    if (!videoInner) return;
    const video = videoInner.querySelector("video");
    if (!video) return;
    video.preload = "auto";
    video.load();
    video.style.opacity = "0";
    let videoShown = false;
    const onFirstFrame = () => {
      if (videoShown) return;
      videoShown = true;
      video.removeEventListener("loadeddata", onFirstFrame);
      video.removeEventListener("canplay", onFirstFrame);
      const anim = video.animate(
        [{ opacity: 0 }, { opacity: 1 }],
        { duration: CFG.inDuration, easing: CFG.ease }
      );
      anim.finished.then(() => {
        anim.cancel();
        video.style.opacity = "";
      });
    };
    if (video.readyState >= 2) {
      onFirstFrame();
    } else {
      video.addEventListener("loadeddata", onFirstFrame);
      video.addEventListener("canplay", onFirstFrame);
    }
    let revealed = false;
    videoInner.addEventListener("click", () => {
      if (!revealed) {
        revealed = true;
        video.play();
        video.animate(
          [
            { filter: "blur(20px)", transform: "scale(1.25)" },
            { filter: "blur(0px)", transform: "scale(1)" }
          ],
          { duration: 800, easing: "ease", fill: "forwards" }
        );
      } else {
        video.paused ? video.play() : video.pause();
      }
    });
    const muteBtn = document.querySelector('[data-controls="muted"]');
    if (muteBtn) {
      muteBtn.addEventListener("click", (e2) => {
        e2.stopPropagation();
        video.muted = !video.muted;
        muteBtn.textContent = video.muted ? "unmute" : "mute";
      });
    }
    function autoPause() {
      video.pause();
      video.muted = true;
      if (muteBtn) muteBtn.textContent = "unmute";
    }
    const offHeroObs = new IntersectionObserver((entries) => {
      if (entries.some((e2) => e2.isIntersecting)) autoPause();
    }, { threshold: 0.1 });
    const overviewSection = document.querySelector('[data-section="overview"]');
    const tabsSection = document.querySelector('[data-section="tabs"]');
    if (overviewSection) offHeroObs.observe(overviewSection);
    if (tabsSection) offHeroObs.observe(tabsSection);
  }

  // src/pages/information.js
  function initInformation() {
    initHeadlineFade();
    initInfoButton();
  }
  function initHeadlineFade() {
    const headline = document.querySelector('[data-section="headline"]');
    if (!headline) return;
    let ticking = false;
    function update() {
      const scrollY = window.scrollY;
      const distance = window.innerHeight * 0.25;
      const progress = Math.max(0, Math.min(1, scrollY / distance));
      headline.style.opacity = String(1 - progress);
      headline.style.transform = `scale(${1 - 0.05 * progress})`;
    }
    window.addEventListener("scroll", () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          update();
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
    update();
  }
  function initInfoButton() {
    const btn = document.querySelector('[data-button="information"]');
    if (!btn) return;
    btn.addEventListener("click", () => {
      window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "smooth" });
    });
    let ticking = false;
    function update() {
      btn.classList.toggle("active", window.scrollY > 0);
    }
    window.addEventListener("scroll", () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          update();
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
    update();
  }

  // src/main.js
  var delay = (ms) => new Promise((r3) => setTimeout(r3, ms));
  var animEl = (el, from, to, duration, fill = "forwards") => el.animate([from, to], { duration, easing: "ease", fill }).finished;
  var loaderDone = false;
  var IN = { from: { opacity: 0, transform: "translateY(10px)" }, to: { opacity: 1, transform: "translateY(0px)" } };
  var OUT = { from: { opacity: 1 }, to: { opacity: 0 } };
  async function runLoader() {
    if (loaderDone) return;
    const loader = document.querySelector(".loader");
    if (!loader) {
      loaderDone = true;
      return;
    }
    const el01 = loader.querySelector('[data-loader="01"]');
    const el02 = loader.querySelector('[data-loader="02"]');
    document.body.style.overflow = "hidden";
    await delay(600);
    await animEl(el01, IN.from, IN.to, 300);
    await delay(1e3);
    animEl(el01, OUT.from, OUT.to, 300);
    await delay(300);
    await animEl(el02, IN.from, IN.to, 300);
    await delay(1e3);
    await animEl(el02, OUT.from, OUT.to, 300);
    await delay(300);
    await animEl(loader, { opacity: 1 }, { opacity: 0 }, 300);
    loader.remove();
    document.body.style.overflow = "";
    loaderDone = true;
  }
  function initPage() {
    const path = window.location.pathname;
    if (path === "/" || path.includes("home")) {
      initHome();
    } else if (path.includes("information")) {
      initInformation();
    }
  }
  function updateCurrentLinks() {
    const path = window.location.pathname;
    document.querySelectorAll("a[href]").forEach((a3) => {
      const href = a3.getAttribute("href");
      const match2 = href === path || href === "/" && (path === "/" || path.includes("home")) || href !== "/" && path.includes(href);
      a3.classList.toggle("w--current", match2);
    });
  }
  var FADE_DURATION = 300;
  var swup = new _({
    plugins: [
      new s2({
        animations: [
          {
            from: "(.*)",
            to: "(.*)",
            out: (done) => {
              const el = document.querySelector("#swup");
              if (!el) {
                done();
                return;
              }
              el.animate(
                [{ opacity: 1 }, { opacity: 0 }],
                { duration: FADE_DURATION, easing: "ease", fill: "forwards" }
              ).finished.then(done);
            },
            in: (done) => {
              const el = document.querySelector("#swup");
              if (!el) {
                done();
                return;
              }
              const anim = el.animate(
                [{ opacity: 0 }, { opacity: 1 }],
                { duration: FADE_DURATION, easing: "ease" }
              );
              anim.finished.then(() => {
                anim.cancel();
                done();
              });
            }
          }
        ]
      })
    ]
  });
  runLoader();
  initPage();
  updateCurrentLinks();
  swup.hooks.on("page:view", () => {
    initPage();
    updateCurrentLinks();
  });
})();
//# sourceMappingURL=main.js.map
