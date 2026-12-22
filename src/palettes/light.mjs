// Cacao Cream Light — design tokens.
// `core` and `syntax` (first eight keys) are the approved palette and must not drift.

export default {
  name: 'Cacao Cream Light',
  type: 'light',

  core: {
    editorBg: '#F4EFEB',
    sidebarBg: '#594036',
    outerBg: '#E5DAD2',
    accent: '#684131',
    sidebarFg: '#F6E9DD',
    editorFg: '#211A17',
  },

  surface: {
    panelBg: '#EFE8E3', // terminal, output, problems
    widgetBg: '#FAF7F4', // hovers, suggest, find, quick input, menus
    inputBg: '#FCFAF8',
    raisedBg: '#EBE2DB', // settings rows, code blocks, sticky scroll
    sidebarRaised: '#4F382F', // sidebar section headers
    sidebarSunken: '#4A342B', // sidebar borders, sticky scroll
    shadow: '#3A28201F',
  },

  text: {
    muted: '#76645B', // descriptionForeground: ≥4.5:1 on light surfaces, as light as possible
    subtle: '#7D6B62', // placeholders, inactive labels on light surfaces
    outerFg: '#3F302A', // title bar / status bar text
    outerMuted: '#6F5D54', // inactive tabs and activity icons
    sidebarMuted: '#DCC8BA',
    onAccent: '#FBF6F2',
    lineNumber: '#968379',
    lineNumberActive: '#3F302A',
    link: '#1E69B6',
    linkActive: '#164D85',
    icon: '#98786A', // icon.foreground: ≥3:1 on light surfaces, lightest possible
  },

  border: {
    subtle: '#DCCFC6',
    strong: '#C9B7AB',
    widget: '#D6C7BC',
    input: '#968276',
    focus: '#8A5A44',
    sidebar: '#4A342B',
  },

  accentAlt: {
    hover: '#7A4F3D',
    soft: '#E9D9CE', // tinted backgrounds
    secondaryButton: '#E5DAD2',
    secondaryButtonHover: '#DBCDC3',
    badge: '#684131',
    highlight: '#9A4A1F', // matched characters in quick pick (bold)
    highlightOnSelection: '#F5C875',
  },

  editor: {
    currentLine: '#EEE8E3',
    currentLineBorder: '#00000000',
    selection: '#6841311F',
    selectionInactive: '#68413117',
    selectionHighlight: '#68413124',
    findMatch: '#E3A33E5C',
    findMatchBorder: '#A8650F',
    findMatchHighlight: '#E3A33E42',
    findRange: '#E5DAD266',
    wordHighlight: '#164D851C',
    wordHighlightBorder: '#164D8540',
    wordHighlightStrong: '#85204D1C',
    wordHighlightStrongBorder: '#85204D40',
    hoverHighlight: '#164D8514',
    rangeHighlight: '#E5DAD280',
    indentGuide: '#DDD1C8',
    indentGuideActive: '#B49D90',
    whitespace: '#C9B9AE',
    ruler: '#DDD1C8',
    bracketMatch: '#68413124',
    bracketMatchBorder: '#8A5A44',
    cursor: '#684131',
    foldBackground: '#E5DAD24D',
    inlayHintBg: '#E9E0D9',
    inlayHintFg: '#6A5A51',
    codeLens: '#7D6B62',
    ghostText: '#8C7A70',
    stickyScrollBg: '#EFE8E3',
    linkedEditing: '#85204D',
  },

  // Lists are shared by the brown side bar and light panels/widgets, so the
  // light theme uses translucent mid tones that work over both surfaces.
  list: {
    activeSelectionBg: '#3F2A22',
    activeSelectionFg: '#FBF6F2',
    // Dark translucent overlays: they deepen the brown side bar (helping its
    // cream and colored labels) and only lightly tint light panels.
    inactiveSelectionBg: '#1E120E40',
    hoverBg: '#1E120E24',
    focusOutline: '#B98A72',
    dropBg: '#1E120E40',
    highlight: '#9A4A1F',
    error: '#EC6C5A',
    warning: '#C98620',
    deemphasized: '#A39085',
    indentGuide: '#B89A8A80',
    quickFocusBg: '#684131',
    quickFocusFg: '#FBF6F2',
  },

  // Secondary side bar (Chat). VS Code paints it with sideBar.background, so
  // depth comes from a deeper title band and dark translucent bubbles, which
  // also read well if chat is opened in a light editor tab.
  chat: {
    titleBg: '#4E372E',
    requestBubble: '#1E120E38',
    requestBubbleHover: '#1E120E4D',
    requestBackground: '#1E120E1A',
    requestBorder: '#B89A8A59',
  },

  // Symbol icons appear both in the brown side bar (Outline) and light widgets.
  symbol: {
    keyword: '#C06B4E',
    function: '#528BBF',
    string: '#6E9D5E',
    property: '#BB6289',
    number: '#BD8C40',
    type: '#9772BB',
    namespace: '#9183A7',
    operator: '#A67A66',
    muted: '#A08C80',
  },

  testing: {
    passed: '#5FA052',
    failed: '#E2604F',
    queued: '#C98A2A',
    skipped: '#988479',
  },

  brackets: ['#9A5B2F', '#7A4196', '#1F6487', '#9A5B2F', '#7A4196', '#1F6487'],

  status: {
    error: '#B3261E',
    warning: '#8F5500',
    info: '#1B5C9E',
    hint: '#4E6B4C',
    success: '#2F6B2A',
    errorBg: '#F7DEDA',
    warningBg: '#F6E7CC',
    infoBg: '#DCE7F2',
  },

  // gitDecoration.* is shared by the brown side bar and the light tabs and
  // breadcrumbs. Each hue is the darkest that still reaches 3.1:1 on the side
  // bar, which keeps tab labels as legible as possible (see docs/ACCESSIBILITY.md).
  git: {
    added: '#5EA449',
    modified: '#C98620',
    deleted: '#EC6C5A',
    untracked: '#5EA449',
    renamed: '#489ADB',
    conflict: '#E8679F',
    ignored: '#A39085',
    submodule: '#A980E2',
    stageModified: '#C98620',
    stageDeleted: '#EC6C5A',
  },

  diff: {
    inserted: '#2F6B2A1A',
    insertedLine: '#2F6B2A0F',
    removed: '#B3261E17',
    removedLine: '#B3261E0D',
    gutterAdded: '#4F8F45',
    gutterModified: '#B07A1E',
    gutterDeleted: '#B3261E',
    mergeCurrent: '#2F6B2A24',
    mergeCurrentHeader: '#2F6B2A40',
    mergeIncoming: '#1B5C9E24',
    mergeIncomingHeader: '#1B5C9E40',
    mergeCommon: '#7D6B6224',
    mergeCommonHeader: '#7D6B6240',
  },

  syntax: {
    text: '#211A17',
    keyword: '#82301C',
    function: '#164D85',
    string: '#285D24',
    property: '#85204D',
    number: '#85500C',
    type: '#603582',
    comment: '#62594F',
    // Derived
    operator: '#684131',
    punctuation: '#4A3D37',
    parameter: '#211A17',
    regexp: '#0D6464',
    escape: '#82301C',
    decorator: '#0D6464',
    namespace: '#5A4A6E',
    tag: '#82301C',
    attribute: '#85500C',
    invalid: '#B3261E',
    deprecated: '#7D6B62',
    heading: '#82301C',
    link: '#164D85',
    inserted: '#285D24',
    deleted: '#B3261E',
    changed: '#85500C',
  },

  terminal: {
    background: '#EFE8E3',
    foreground: '#211A17',
    cursor: '#684131',
    selection: '#68413133',
    ansi: {
      black: '#211A17',
      red: '#A82C1D',
      green: '#2F6B2A',
      yellow: '#7F5409',
      blue: '#1B5C9E',
      magenta: '#8E2E62',
      cyan: '#0D6464',
      white: '#5C4E47',
      brightBlack: '#62594F',
      brightRed: '#B83A24',
      brightGreen: '#3A7633',
      brightYellow: '#8A5E0E',
      brightBlue: '#2366AA',
      brightMagenta: '#9C3A70',
      brightCyan: '#14706F',
      brightWhite: '#6E6058',
    },
  },
};
