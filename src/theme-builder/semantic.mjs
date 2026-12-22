// Semantic token rules. These apply on top of TextMate scopes when a language
// server provides semantic tokens (TypeScript, Python/Pylance, C/C++, Rust, Go, Java…).

export function buildSemanticTokenColors(p) {
  const c = p.syntax;
  return {
    // Declarations and references
    namespace: c.namespace,
    module: c.namespace,
    type: c.type,
    class: c.type,
    enum: c.type,
    interface: c.type,
    struct: c.type,
    typeParameter: c.type,
    typeAlias: c.type,
    builtinType: c.type,
    'type.defaultLibrary': c.type,
    'class.defaultLibrary': c.type,
    concept: c.type,

    function: c.function,
    method: c.function,
    'function.defaultLibrary': c.function,
    'method.defaultLibrary': c.function,
    macro: c.decorator,
    decorator: c.decorator,
    annotation: c.decorator,
    attribute: c.decorator,
    derive: c.decorator,

    variable: c.text,
    'variable.defaultLibrary': c.text,
    'variable.constant': c.number,
    'variable.readonly.defaultLibrary': c.number,
    'variable.static.readonly': c.number,
    parameter: { foreground: c.parameter, italic: true },
    selfParameter: c.keyword,
    clsParameter: c.keyword,
    selfKeyword: c.keyword,
    selfTypeKeyword: c.keyword,

    property: c.property,
    'property.defaultLibrary': c.property,
    'property.readonly': c.property,
    enumMember: c.number,
    event: c.property,

    label: c.keyword,
    lifetime: { foreground: c.keyword, italic: true },

    // Literals and lexical tokens
    keyword: c.keyword,
    comment: c.comment,
    string: c.string,
    escapeSequence: c.escape,
    formatSpecifier: c.escape,
    number: c.number,
    boolean: c.number,
    regexp: c.regexp,
    operator: c.operator,
    punctuation: c.punctuation,

    // Modifiers
    '*.deprecated': { strikethrough: true },
    '*.unsafe': { underline: true },
  };
}
