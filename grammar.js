/**
 * @file CST grammar for tree-sitter
 * @author ObserverOfTime <chronobserver@disroot.org>
 * @license MIT
 */

/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

/**
 * A line of the output, with an optional range and indentation.
 *
 * @param {GrammarSymbols<string>} $
 * @param {RuleOrLiteral} rule
 */
const line = ($, rule) => seq(optional($._prefix), rule);

// The format is defined by `render_cst` in the tree-sitter CLI.
export default grammar({
  name: "cst",

  extras: _ => [],

  rules: {
    cst: $ => seq(
      optional($._eol),
      optional(seq(
        $._line,
        repeat(seq($._eol, $._line)),
        optional($._eol)
      ))
    ),

    _line: $ => choice(
      $.node,
      $.literal,
      $.missing,
      $.text_line
    ),

    // Named node
    node: $ => line($, seq(
      optional(seq(field("field", $.field_name), ":", $._space)),
      optional("\u2022"),
      field("kind", choice($.kind, alias("ERROR", $.error))),
      optional(seq($._space, field("text", $.text)))
    )),

    // Anonymous node
    literal: $ => line($, field("text", $.string)),

    // Missing anonymous node
    missing: $ => line($, seq(
      "MISSING",
      ":",
      $._space,
      field("text", alias($._raw_string, $.string))
    )),

    // Line of a multi-line node text
    text_line: $ => line($, field("text", $.text)),

    _prefix: $ => choice(
      $._space,
      seq(optional($._space), field("range", $.range), $._space)
    ),

    range: $ => seq(
      field("start", $.position),
      $._space,
      "-",
      $._space,
      field("end", $.position)
    ),

    position: _ => /\d+:\d+/,

    field_name: $ => $._identifier,

    kind: $ => $._identifier,

    text: $ => seq("`", repeat(choice($._chars, $.escape)), "`"),

    string: $ => seq("\"", repeat(choice($._chars, $.escape)), "\""),

    // The CLI does not escape the kind of missing nodes,
    // so only a quote at the end of the line is a delimiter.
    _raw_string: $ => seq(
      "\"",
      optional(choice(
        repeat1(choice($._chars, "\"", "`", /\\/)),
        $._eol
      )),
      "\""
    ),

    escape: _ => /\\[nrt0\\vf`"]/,

    _identifier: _ => /[A-Za-z_$-][\w$.-]*/,

    _chars: _ => /[^\\`"\r\n]+/,

    _space: _ => / +/,

    _eol: _ => / *[\r\n]+/
  }
});
