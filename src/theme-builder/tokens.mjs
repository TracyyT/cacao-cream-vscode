// TextMate scope rules. Ordered from general to specific: later rules win when
// scope specificity ties, so language-specific refinements come last.

export function buildTokenColors(p) {
  const c = p.syntax;
  const rule = (name, scope, foreground, fontStyle) => ({
    name,
    scope,
    settings: fontStyle === undefined ? { foreground } : { foreground, fontStyle },
  });

  return [
    // ── Foundations ──────────────────────────────────────────────────
    rule('Plain text and variables', ['source', 'text', 'variable', 'variable.other', 'variable.other.readwrite', 'meta.definition.variable', 'entity.name.variable'], c.text),
    rule('Comments', ['comment', 'punctuation.definition.comment', 'comment.block.documentation', 'string.comment'], c.comment, 'italic'),
    rule('Documentation tags', ['comment.block.documentation storage.type.class', 'comment.block.documentation keyword', 'storage.type.class.jsdoc', 'keyword.other.phpdoc', 'storage.type.class.doxygen', 'keyword.other.documentation', 'comment keyword.codetag.notation'], c.keyword, 'italic'),
    rule('Documentation types and names', ['comment.block.documentation entity.name.type', 'comment.block.documentation variable', 'entity.name.type.instance.jsdoc', 'variable.other.jsdoc', 'variable.parameter.doxygen'], c.type, 'italic'),
    rule('Punctuation', ['punctuation', 'meta.brace', 'punctuation.separator', 'punctuation.terminator', 'punctuation.accessor', 'meta.delimiter'], c.punctuation),

    // ── Keywords and storage ─────────────────────────────────────────
    rule('Keywords', ['keyword', 'keyword.control', 'keyword.other', 'storage', 'storage.type', 'storage.modifier', 'keyword.control.flow', 'keyword.control.conditional', 'keyword.control.loop', 'keyword.control.import', 'keyword.control.export', 'keyword.control.from', 'keyword.control.as', 'keyword.other.using', 'keyword.other.import', 'keyword.other.package', 'variable.language.this', 'variable.language.self', 'variable.language.super', 'variable.language.special.self', 'variable.parameter.function.language.special.self', 'keyword.operator.new', 'keyword.operator.expression', 'keyword.operator.logical.python', 'keyword.operator.wordlike', 'keyword.operator.sizeof', 'keyword.operator.instanceof', 'keyword.operator.typeof', 'keyword.operator.delete', 'keyword.operator.in', 'keyword.operator.of', 'keyword.operator.void'], c.keyword),
    rule('Operators', ['keyword.operator', 'keyword.operator.assignment', 'keyword.operator.arithmetic', 'keyword.operator.comparison', 'keyword.operator.relational', 'keyword.operator.logical', 'keyword.operator.bitwise', 'keyword.operator.ternary', 'keyword.operator.optional', 'keyword.operator.spread', 'keyword.operator.rest', 'keyword.operator.type.annotation', 'keyword.operator.arrow', 'storage.type.function.arrow', 'punctuation.separator.key-value', 'keyword.operator.range', 'keyword.operator.borrow', 'keyword.operator.dereference', 'keyword.operator.pointer', 'punctuation.definition.annotation'], c.operator),

    // ── Literals ─────────────────────────────────────────────────────
    rule('Strings', ['string', 'string.quoted', 'string.template', 'string.unquoted', 'string.interpolated', 'punctuation.definition.string', 'meta.embedded.assembly', 'markup.inline.raw.string'], c.string),
    rule('Template expression delimiters', ['punctuation.definition.template-expression', 'punctuation.section.embedded', 'punctuation.definition.interpolation', 'punctuation.section.interpolation'], c.keyword),
    rule('Template expression contents', ['meta.template.expression', 'meta.embedded.line', 'source.string.embedded'], c.text),
    rule('Escape sequences', ['constant.character.escape', 'constant.character.format.placeholder', 'constant.other.placeholder', 'string.escape', 'constant.character.string.escape'], c.escape),
    rule('Numbers', ['constant.numeric', 'constant.numeric.integer', 'constant.numeric.float', 'constant.numeric.hex', 'constant.numeric.binary', 'constant.numeric.octal', 'keyword.other.unit', 'keyword.other.suffix', 'storage.type.number', 'constant.numeric.decimal'], c.number),
    rule('Language constants and booleans', ['constant.language', 'constant.language.boolean', 'constant.language.null', 'constant.language.undefined', 'constant.language.nil', 'constant.language.none', 'constant.language.python', 'support.constant', 'constant.other.boolean'], c.number),
    rule('User constants and enum members', ['constant', 'constant.other', 'constant.other.constant', 'variable.other.constant', 'variable.other.enummember', 'entity.name.constant', 'constant.other.caps', 'variable.other.constant.object'], c.number),
    rule('Character constants', ['constant.character', 'constant.other.symbol', 'constant.other.symbol.ruby'], c.number),
    rule('Regular expressions', ['string.regexp', 'string.regexp punctuation.definition.string', 'constant.other.character-class.regexp', 'constant.character.character-class.regexp', 'keyword.operator.quantifier.regexp', 'keyword.control.anchor.regexp', 'punctuation.definition.group.regexp', 'punctuation.definition.character-class.regexp', 'keyword.operator.or.regexp', 'support.other.parenthesis.regexp'], c.regexp),
    rule('Regular expression escapes', ['string.regexp constant.character.escape', 'constant.character.escape.backslash.regexp'], c.escape),

    // ── Functions ────────────────────────────────────────────────────
    rule('Function and method names', ['entity.name.function', 'support.function', 'meta.function-call entity.name.function', 'meta.function-call.generic', 'variable.function', 'entity.name.function.member', 'entity.name.method', 'meta.method-call entity.name.function', 'support.function.builtin', 'support.function.console', 'entity.name.function.macro', 'support.function.any-method', 'keyword.other.special-method'], c.function),
    rule('Constructors', ['entity.name.function.constructor', 'meta.class.constructor entity.name.function', 'new.expr entity.name.type'], c.function),
    rule('Parameters', ['variable.parameter', 'meta.parameter', 'variable.parameter.function', 'entity.name.variable.parameter', 'meta.function.parameters variable.other', 'variable.other.parameter'], c.parameter, 'italic'),

    // ── Types, classes and namespaces ────────────────────────────────
    rule('Types and classes', ['entity.name.type', 'entity.name.class', 'entity.name.type.class', 'entity.name.type.interface', 'entity.name.type.enum', 'entity.name.type.struct', 'entity.name.type.alias', 'entity.name.type.module.type', 'entity.other.inherited-class', 'support.class', 'support.type', 'storage.type.primitive', 'storage.type.built-in', 'storage.type.java', 'storage.type.generic', 'storage.type.object', 'storage.type.cs', 'storage.type.rust', 'entity.name.type.numeric', 'entity.name.type.primitive', 'support.type.primitive', 'support.type.builtin', 'storage.type.boolean', 'storage.type.string', 'storage.type.numeric.go', 'storage.type.byte.go', 'storage.type.error.go', 'storage.type.rune.go', 'storage.type.uintptr.go', 'entity.name.type.parameter', 'entity.name.type.trait', 'entity.name.type.type-parameter', 'meta.type.parameters entity.name.type', 'support.type.python', 'support.type.sys-types', 'meta.return.type', 'meta.type.annotation entity.name.type'], c.type),
    rule('Namespaces and modules', ['entity.name.namespace', 'entity.name.type.namespace', 'entity.name.module', 'entity.name.package', 'entity.name.scope-resolution', 'storage.modifier.import', 'storage.modifier.package', 'support.other.namespace', 'meta.import.qualifier', 'entity.name.type.package', 'support.module.node', 'support.type.object.module', 'entity.name.type.module'], c.namespace),

    // ── Properties and members ───────────────────────────────────────
    rule('Properties', ['variable.other.property', 'variable.other.object.property', 'support.variable.property', 'meta.property-name', 'support.type.property-name', 'variable.other.member', 'entity.name.variable.field', 'variable.other.field', 'meta.field.declaration entity.name.variable', 'variable.object.property', 'entity.other.attribute-name.class.member', 'meta.definition.property variable', 'variable.other.declaration-specifier', 'support.variable.object'], c.property),
    rule('Object references', ['variable.other.object', 'support.variable', 'variable.other.global', 'support.variable.dom'], c.text),

    // ── Decorators, annotations, macros ──────────────────────────────
    rule('Decorators and annotations', ['meta.decorator', 'entity.name.function.decorator', 'punctuation.decorator', 'meta.decorator variable.other.readwrite', 'meta.decorator entity.name.function', 'storage.type.annotation', 'punctuation.definition.decorator', 'meta.annotation', 'meta.attribute', 'entity.name.function.attribute', 'meta.attribute.rust', 'support.function.attribute', 'entity.name.function.decorator.python'], c.decorator),
    rule('Preprocessor', ['meta.preprocessor', 'keyword.control.directive', 'punctuation.definition.directive', 'keyword.other.preprocessor', 'meta.preprocessor.include string', 'entity.name.function.preprocessor', 'meta.preprocessor.macro'], c.keyword),
    rule('Macros', ['entity.name.function.macro.rust', 'support.macro', 'meta.macro.rust entity.name.function'], c.decorator),
    rule('Labels and lifetimes', ['entity.name.label', 'entity.name.type.lifetime', 'storage.modifier.lifetime', 'punctuation.definition.lifetime'], c.keyword, 'italic'),

    // ── Markup: HTML, XML, JSX ───────────────────────────────────────
    rule('Tags', ['entity.name.tag', 'meta.tag.sgml', 'entity.name.tag.html', 'entity.name.tag.xml', 'entity.name.tag.localname'], c.tag),
    rule('Component tags', ['support.class.component', 'entity.name.tag.component', 'meta.tag.custom entity.name.tag', 'entity.name.tag.tsx support.class.component', 'entity.name.tag.js support.class.component'], c.type),
    rule('Tag punctuation', ['punctuation.definition.tag', 'punctuation.definition.tag.begin', 'punctuation.definition.tag.end', 'punctuation.definition.tag.html', 'punctuation.definition.tag.xml'], c.punctuation),
    rule('Attributes', ['entity.other.attribute-name', 'entity.other.attribute-name.html', 'entity.other.attribute-name.jsx', 'entity.other.attribute-name.tsx', 'entity.other.attribute-name.localname'], c.attribute),
    rule('Entities', ['constant.character.entity', 'punctuation.definition.entity', 'constant.character.entity.named'], c.escape),
    rule('Doctype', ['meta.tag.metadata.doctype', 'meta.tag.sgml.doctype', 'entity.name.tag.doctype'], c.comment),

    // ── CSS, SCSS, Less ──────────────────────────────────────────────
    rule('CSS tag selectors', ['entity.name.tag.css', 'entity.name.tag.scss', 'entity.name.tag.less', 'entity.name.tag.wildcard.css'], c.tag),
    rule('CSS class selectors', ['entity.other.attribute-name.class.css', 'entity.other.attribute-name.class', 'entity.other.attribute-name.class.scss', 'entity.other.attribute-name.class.less'], c.type),
    rule('CSS ID selectors', ['entity.other.attribute-name.id.css', 'entity.other.attribute-name.id'], c.function),
    rule('CSS pseudo-classes and elements', ['entity.other.attribute-name.pseudo-class', 'entity.other.attribute-name.pseudo-element', 'entity.other.attribute-name.pseudo-class.css', 'entity.other.attribute-name.pseudo-element.css'], c.decorator),
    rule('CSS attribute selectors', ['meta.attribute-selector.css entity.other.attribute-name.attribute', 'entity.other.attribute-name.attribute.css'], c.attribute),
    rule('CSS property names', ['support.type.property-name.css', 'support.type.property-name.scss', 'support.type.property-name.less', 'support.type.vendored.property-name', 'meta.property-name.css', 'support.type.property-name.media.css'], c.property),
    rule('CSS property values', ['support.constant.property-value', 'support.constant.font-name', 'support.constant.media-type', 'support.constant.media', 'constant.other.color.rgb-value', 'constant.other.color', 'support.constant.color', 'support.constant.vendored.property-value'], c.number),
    rule('CSS units', ['keyword.other.unit.css', 'keyword.other.unit.scss', 'keyword.other.unit.less'], c.number),
    rule('CSS functions', ['support.function.misc.css', 'support.function.transform.css', 'support.function.gradient.css', 'support.function.url.css', 'support.function.calc.css', 'support.function.var.css'], c.function),
    rule('CSS custom properties and variables', ['variable.css', 'variable.argument.css', 'variable.scss', 'variable.other.less', 'support.type.custom-property', 'variable.parameter.misc.css', 'support.type.custom-property.name.css'], c.text),
    rule('CSS at-rules', ['keyword.control.at-rule', 'keyword.control.at-rule.css', 'keyword.control.at-rule.media', 'keyword.control.at-rule.import', 'punctuation.definition.keyword.css', 'keyword.control.at-rule.scss'], c.keyword),
    rule('CSS important', ['keyword.other.important', 'keyword.other.important.css'], c.keyword, 'bold'),

    // ── Data: JSON, YAML, TOML ───────────────────────────────────────
    rule('JSON keys', ['support.type.property-name.json', 'support.type.property-name.jsonc', 'meta.structure.dictionary.key.json string.quoted.double', 'support.type.property-name.json punctuation.support.type.property-name'], c.property),
    rule('JSON nested keys (level 2)', ['meta.structure.dictionary.value.json meta.structure.dictionary.json support.type.property-name.json'], c.function),
    rule('JSON nested keys (level 3)', ['meta.structure.dictionary.value.json meta.structure.dictionary.value.json meta.structure.dictionary.json support.type.property-name.json'], c.type),
    rule('YAML keys', ['entity.name.tag.yaml', 'meta.mapping.key.yaml string', 'meta.mapping.key string.unquoted.plain'], c.property),
    rule('YAML anchors and aliases', ['entity.name.type.anchor.yaml', 'variable.other.alias.yaml', 'punctuation.definition.anchor.yaml', 'punctuation.definition.alias.yaml', 'keyword.control.flow.alias.yaml'], c.decorator),
    rule('YAML tags and directives', ['storage.type.tag-handle.yaml', 'keyword.other.directive.yaml', 'punctuation.definition.directive.begin.yaml', 'entity.other.document.begin.yaml', 'entity.other.document.end.yaml'], c.keyword),
    rule('TOML tables and keys', ['support.type.property-name.table.toml', 'support.type.property-name.array.toml', 'entity.other.attribute-name.table.toml', 'entity.other.attribute-name.table.array.toml'], c.type),
    rule('TOML keys', ['keyword.key.toml', 'support.type.property-name.toml', 'variable.other.key.toml'], c.property),

    // ── Markdown ─────────────────────────────────────────────────────
    rule('Markdown headings', ['markup.heading', 'entity.name.section.markdown', 'markup.heading.setext', 'heading.1.markdown entity.name', 'heading.2.markdown entity.name'], c.heading, 'bold'),
    rule('Markdown heading punctuation', ['punctuation.definition.heading.markdown', 'markup.heading punctuation.definition.heading'], c.comment),
    rule('Markdown bold', ['markup.bold', 'punctuation.definition.bold'], c.text, 'bold'),
    rule('Markdown italic', ['markup.italic', 'punctuation.definition.italic'], c.text, 'italic'),
    rule('Markdown strikethrough', ['markup.strikethrough'], c.deprecated, 'strikethrough'),
    rule('Markdown underline', ['markup.underline'], c.text, 'underline'),
    rule('Markdown links', ['markup.underline.link', 'string.other.link', 'markup.underline.link.markdown', 'markup.underline.link.image.markdown'], c.link),
    rule('Markdown link text', ['string.other.link.title.markdown', 'string.other.link.description.markdown', 'meta.link.inline.markdown string.other.link'], c.function),
    rule('Markdown inline code', ['markup.inline.raw', 'markup.inline.raw.markdown', 'markup.fenced_code.block.markdown', 'markup.raw.block.markdown'], c.string),
    rule('Markdown fenced code language', ['fenced_code.block.language', 'fenced_code.block.language.markdown', 'punctuation.definition.markdown'], c.comment),
    rule('Markdown quotes', ['markup.quote', 'markup.quote.markdown', 'punctuation.definition.quote.begin.markdown'], c.comment, 'italic'),
    rule('Markdown lists', ['punctuation.definition.list.begin.markdown', 'beginning.punctuation.definition.list.markdown', 'markup.list.numbered.markdown punctuation.definition.list'], c.keyword),
    rule('Markdown separators', ['meta.separator.markdown', 'meta.separator'], c.comment),
    rule('Markdown front matter', ['meta.embedded.block.frontmatter', 'punctuation.definition.tag.begin.frontmatter'], c.comment),

    // ── LaTeX ────────────────────────────────────────────────────────
    rule('LaTeX commands', ['support.function.be.latex', 'support.function.general.tex', 'support.function.section.latex', 'support.function.textbf.latex', 'support.function.textit.latex', 'support.function.emph.latex', 'support.function.url.latex', 'support.function.footnote.latex', 'keyword.control.preamble.latex', 'keyword.control.include.latex', 'keyword.control.cite.latex', 'keyword.control.ref.latex', 'keyword.control.label.latex', 'punctuation.definition.function.latex', 'punctuation.definition.function.tex', 'keyword.control.newcommand.latex'], c.keyword),
    rule('LaTeX environments', ['variable.parameter.function.latex', 'entity.name.function.environment.latex', 'support.class.math.block.environment.latex'], c.type),
    rule('LaTeX section titles', ['entity.name.section.latex', 'meta.function.section.latex entity.name.section'], c.heading, 'bold'),
    rule('LaTeX math', ['support.class.math.block.tex', 'string.other.math', 'meta.math.block.latex', 'string.other.math.tex', 'punctuation.definition.string.begin.latex', 'punctuation.definition.string.end.latex'], c.string),
    rule('LaTeX math commands', ['constant.character.math.tex', 'support.function.math.tex', 'constant.other.math.tex', 'punctuation.math.operator.latex'], c.function),
    rule('LaTeX references and citations', ['constant.other.reference.citation.latex', 'constant.other.reference.label.latex', 'variable.parameter.definition.label.latex'], c.property),
    rule('LaTeX options', ['meta.function.environment.math.latex', 'variable.parameter.optional.latex', 'meta.preamble.latex variable.parameter'], c.number),

    // ── Shell ────────────────────────────────────────────────────────
    rule('Shell variables', ['variable.other.normal.shell', 'variable.other.special.shell', 'variable.other.positional.shell', 'variable.other.bracket.shell', 'punctuation.definition.variable.shell', 'variable.other.assignment.shell', 'variable.language.special.shell'], c.property),
    rule('Shell built-in commands', ['support.function.builtin.shell', 'entity.name.command.shell', 'support.function.external.shell'], c.function),
    rule('Shell options', ['constant.other.option', 'constant.other.option.dash.shell', 'string.unquoted.argument.shell constant.other.option'], c.number),
    rule('Shell interpolation', ['punctuation.definition.evaluation.backticks.shell', 'string.interpolated.dollar.shell', 'meta.scope.subshell'], c.keyword),
    rule('Shell heredoc', ['string.unquoted.heredoc', 'keyword.operator.heredoc'], c.string),

    // ── SQL ──────────────────────────────────────────────────────────
    rule('SQL keywords', ['keyword.other.DML.sql', 'keyword.other.DDL.create.II.sql', 'keyword.other.create.sql', 'keyword.other.sql', 'keyword.other.order.sql', 'keyword.other.alias.sql', 'keyword.other.data-integrity.sql'], c.keyword),
    rule('SQL types', ['storage.type.sql', 'support.type.sql'], c.type),
    rule('SQL functions', ['support.function.aggregate.sql', 'support.function.scalar.sql', 'support.function.string.sql', 'support.function.datetime.sql'], c.function),
    rule('SQL tables and columns', ['entity.name.function.sql', 'constant.other.table-name.sql', 'constant.other.database-name.sql', 'variable.other.column.sql'], c.property),
    rule('SQL operators', ['keyword.operator.star.sql', 'keyword.operator.comparison.sql', 'keyword.operator.math.sql'], c.operator),

    // ── Python refinements ───────────────────────────────────────────
    rule('Python magic and special names', ['support.function.magic.python', 'support.variable.magic.python', 'variable.language.special.cls'], c.keyword),
    rule('Python f-string braces', ['meta.fstring.python constant.character.format.placeholder.other.python', 'punctuation.definition.fstring.python'], c.keyword),
    rule('Python type hints', ['meta.function.parameters.python meta.typehint support.type', 'meta.function.return-type.python support.type'], c.type),
    rule('Python keyword arguments', ['variable.parameter.function-call.python'], c.parameter, 'italic'),

    // ── C, C++, Java, Go, Rust refinements ───────────────────────────
    rule('C/C++ storage and qualifiers', ['storage.modifier.static', 'storage.modifier.const', 'storage.modifier.specifier', 'storage.modifier.pointer', 'storage.modifier.reference', 'storage.type.modifier.access', 'storage.modifier.access'], c.keyword),
    rule('C/C++ include paths', ['string.quoted.other.lt-gt.include', 'meta.preprocessor.include string.quoted.double', 'string.quoted.other.lt-gt.include punctuation.definition.string'], c.string),
    rule('C/C++ scope resolution', ['punctuation.separator.namespace.access', 'punctuation.separator.scope-resolution', 'punctuation.separator.pointer-access'], c.operator),
    rule('Java annotations', ['storage.type.annotation.java', 'punctuation.definition.annotation.java', 'meta.declaration.annotation.java'], c.decorator),
    rule('Go packages', ['entity.name.package.go', 'entity.name.import.go'], c.namespace),
    rule('Go types', ['entity.name.type.go', 'storage.type.go'], c.type),
    rule('Rust modifiers', ['storage.modifier.mut.rust', 'storage.type.module.rust', 'storage.modifier.visibility.rust', 'keyword.other.crate.rust', 'keyword.other.unsafe.rust'], c.keyword),
    rule('Rust traits and generics', ['entity.name.type.trait.rust', 'entity.name.type.rust'], c.type),

    // ── JavaScript / TypeScript refinements ──────────────────────────
    rule('JS/TS built-in objects', ['support.class.builtin.js', 'support.class.builtin.ts', 'support.class.promise.js', 'support.class.promise.ts', 'support.class.error.js'], c.type),
    rule('JS/TS console and DOM functions', ['support.function.console.js', 'support.function.dom.js', 'support.function.json.js', 'support.function.math.js'], c.function),
    rule('JS/TS imports', ['variable.other.readwrite.alias', 'meta.import variable.other.readwrite', 'meta.export variable.other.readwrite'], c.text),
    rule('JS/TS object literal keys', ['meta.object-literal.key', 'meta.object-literal.key string.quoted', 'meta.object.member.property'], c.property),
    rule('JSX text', ['meta.jsx.children', 'JSXNested'], c.text),

    // ── Diff ─────────────────────────────────────────────────────────
    rule('Diff inserted', ['markup.inserted', 'meta.diff.header.to-file', 'punctuation.definition.inserted'], c.inserted),
    rule('Diff deleted', ['markup.deleted', 'meta.diff.header.from-file', 'punctuation.definition.deleted'], c.deleted),
    rule('Diff changed', ['markup.changed', 'punctuation.definition.changed'], c.changed),
    rule('Diff ranges and headers', ['meta.diff.range', 'meta.diff.header', 'meta.diff.index'], c.function),

    // ── Invalid and deprecated ───────────────────────────────────────
    rule('Invalid', ['invalid', 'invalid.illegal', 'invalid.broken', 'invalid.unimplemented'], c.invalid),
    rule('Deprecated', ['invalid.deprecated'], c.deprecated, 'strikethrough'),

    // ── Log files ────────────────────────────────────────────────────
    rule('Log error', ['token.error-token', 'log.error'], c.invalid),
    rule('Log warning', ['token.warn-token', 'log.warning'], c.number),
    rule('Log info', ['token.info-token', 'log.info'], c.function),
    rule('Log debug', ['token.debug-token', 'log.debug'], c.type),
  ];
}
