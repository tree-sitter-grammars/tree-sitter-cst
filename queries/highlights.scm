"-" @operator

":" @punctuation.delimiter

[
  "`"
  "\""
] @punctuation.delimiter

"•" @punctuation.special

"MISSING" @keyword

(error) @keyword

(position) @number

(kind) @type

(field_name) @attribute

(string) @string.special.symbol

(text) @string

(escape) @string.escape
