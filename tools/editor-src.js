import {EditorView, keymap, lineNumbers, highlightActiveLine, highlightActiveLineGutter, drawSelection, dropCursor, rectangularSelection, crosshairCursor, highlightSpecialChars} from '@codemirror/view';
import {EditorState} from '@codemirror/state';
import {defaultKeymap, history, historyKeymap, indentWithTab} from '@codemirror/commands';
import {closeBrackets, closeBracketsKeymap, autocompletion, completionKeymap} from '@codemirror/autocomplete';
import {searchKeymap, highlightSelectionMatches} from '@codemirror/search';
import {indentUnit, bracketMatching, indentOnInput, foldGutter, foldKeymap, syntaxHighlighting, HighlightStyle} from '@codemirror/language';
import {python} from '@codemirror/lang-python';
import {tags as t} from '@lezer/highlight';
import {indentationMarkers} from '@replit/codemirror-indentation-markers';

const hs = HighlightStyle.define([
  {tag: [t.keyword, t.controlKeyword, t.definitionKeyword, t.moduleKeyword, t.operatorKeyword], color: 'var(--sx-k)'},
  {tag: [t.function(t.variableName), t.function(t.definition(t.variableName)), t.function(t.propertyName), t.definition(t.className), t.className], color: 'var(--sx-f)'},
  {tag: [t.standard(t.variableName), t.special(t.variableName)], color: 'var(--sx-b)'},
  {tag: [t.string, t.special(t.string)], color: 'var(--sx-s)'},
  {tag: [t.number, t.bool, t.null], color: 'var(--sx-n)'},
  {tag: [t.operator, t.compareOperator, t.arithmeticOperator, t.logicOperator, t.updateOperator, t.definitionOperator], color: 'var(--sx-o)'},
  {tag: [t.self], color: 'var(--sx-p)'},
  {tag: [t.comment, t.lineComment], color: 'var(--sx-c)', fontStyle: 'italic'},
]);

const theme = EditorView.theme({
  '&': {color: 'var(--sx-fg)', backgroundColor: 'var(--sx-bg)', fontSize: '14.5px'},
  '&.cm-focused': {outline: 'none'},
  '.cm-scroller': {fontFamily: 'var(--font-mono)', lineHeight: '1.6'},
  '.cm-content': {caretColor: 'var(--sx-fg)', padding: '12px 0'},
  '.cm-cursor, .cm-dropCursor': {borderLeftColor: 'var(--sx-fg)', borderLeftWidth: '2px'},
  '&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground, ::selection': {backgroundColor: 'var(--sx-sel) !important'},
  '.cm-activeLine': {backgroundColor: 'var(--sx-hover)'},
  '.cm-gutters': {backgroundColor: 'var(--sx-bg)', color: 'var(--sx-ln)', border: 'none'},
  '.cm-activeLineGutter': {backgroundColor: 'var(--sx-hover)', color: 'var(--sx-fg)'},
  '.cm-lineNumbers .cm-gutterElement': {padding: '0 10px 0 14px', minWidth: '24px'},
  '.cm-foldGutter .cm-gutterElement': {padding: '0 6px 0 2px', cursor: 'pointer'},
  '&.cm-focused .cm-matchingBracket': {backgroundColor: 'var(--sx-sel)', outline: '1px solid var(--sx-ln)'},
  '&.cm-focused .cm-nonmatchingBracket': {outline: '1px solid var(--sx-p)'},
  '.cm-selectionMatch': {backgroundColor: 'var(--sx-sel)'},
  '.cm-tooltip': {backgroundColor: 'var(--sx-bg)', border: '1px solid var(--sx-line)', color: 'var(--sx-fg)', borderRadius: '6px', overflow: 'hidden'},
  '.cm-tooltip-autocomplete > ul > li': {padding: '2px 10px !important', fontFamily: 'var(--font-mono)'},
  '.cm-tooltip-autocomplete > ul > li[aria-selected]': {backgroundColor: 'var(--sx-sel)', color: 'var(--sx-fg)'},
  '.cm-completionDetail': {color: 'var(--sx-c)'},
  '.cm-panels': {backgroundColor: 'var(--sx-bg)', color: 'var(--sx-fg)', borderTop: '1px solid var(--sx-line)'},
  '.cm-panels input, .cm-panels button': {color: 'var(--sx-fg)'},
});

window.EDDEditor = function(parent, opts){
  const view = new EditorView({
    parent,
    state: EditorState.create({
      doc: opts.doc || '',
      extensions: [
        lineNumbers(), highlightActiveLineGutter(), foldGutter(), highlightSpecialChars(),
        history(), drawSelection(), dropCursor(), EditorState.allowMultipleSelections.of(true),
        indentOnInput(), indentUnit.of('    '), EditorState.tabSize.of(4),
        syntaxHighlighting(hs), bracketMatching(), closeBrackets(), autocompletion(),
        rectangularSelection(), crosshairCursor(), highlightActiveLine(), highlightSelectionMatches(),
        indentationMarkers({markerType: 'fullScope', thickness: 1, colors: {light: 'var(--sx-line)', dark: 'var(--sx-line)', activeLight: 'var(--sx-ln)', activeDark: 'var(--sx-ln)'}}),
        keymap.of([...closeBracketsKeymap, ...defaultKeymap, ...historyKeymap, ...foldKeymap, ...completionKeymap, ...searchKeymap, indentWithTab]),
        python(), theme,
        EditorView.contentAttributes.of({'aria-label': opts.label || 'Editor de código', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false'}),
        EditorView.updateListener.of(u => { if (u.docChanged && opts.onChange) opts.onChange(u.state.doc.toString()); }),
      ],
    }),
  });
  return {
    view,
    get value(){ return view.state.doc.toString(); },
    set value(v){ view.dispatch({changes: {from: 0, to: view.state.doc.length, insert: v}}); },
    focus(){ view.focus(); },
  };
};
