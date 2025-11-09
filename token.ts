export type TokenType = keyof typeof TokenType;
export const TokenType = {
  LEFT_BRACE_PIPE: 'LEFT_BRACE_PIPE',
  DOUBLE_LEFT_BRACES: 'DOUBLE_LEFT_BRACES',
  DOUBLE_RIGHT_BRACES: 'DOUBLE_RIGHT_BRACES',
  DOUBLE_LEFT_SQUARE: 'DOUBLE_LEFT_SQUARE',
  DOUBLE_RIGHT_SQUARE: 'DOUBLE_RIGHT_SQUARE',
  PIPE: 'PIPE',
  DOUBLE_PIPE: 'DOUBLE_PIPE',
  PIPE_RIGHT_BRACE: 'PIPE_RIGHT_BRACE',
  PIPE_DASH: 'PIPE_DASH',
  PIPE_PLUS: 'PIPE_PLUS',
  QUOTE_STRING: 'QUOTE_STRING',
  BANG: 'BANG',
  DOUBLE_BANG: 'DOUBLE_BANG',
  LESS: 'LESS',
  LESS_SLASH: 'LESS_SLASH',
  SLASH_GREATER: 'SLASH_GREATER',
  GREATER: 'GREATER',
  HASH_STRING: 'HASH_STRING',
  STAR_STRING: 'STAR_STRING',
  SEMICOLON: 'SEMICOLON',
  EQUAL: 'EQUAL',
  EQUAL_STRING: 'EQUAL_STRING',
  TEXT: 'TEXT',
  EOF: 'EOF'
} as const;

const LENGTHS: Record<TokenType, number> = {
  LEFT_BRACE_PIPE: 2,
  DOUBLE_LEFT_BRACES: 2,
  DOUBLE_RIGHT_BRACES: 2,
  DOUBLE_LEFT_SQUARE: 2,
  DOUBLE_RIGHT_SQUARE: 2,
  PIPE: 1,
  DOUBLE_PIPE: 2,
  PIPE_RIGHT_BRACE: 2,
  PIPE_DASH: 2,
  PIPE_PLUS: 2,
  BANG: 1,
  DOUBLE_BANG: 2,
  LESS: 1,
  LESS_SLASH: 2,
  SLASH_GREATER: 2,
  GREATER: 1,
  SEMICOLON: 1,
  EQUAL: 1,
  EOF: 1,
  HASH_STRING: 0,
  STAR_STRING: 0,
  QUOTE_STRING: 0,
  EQUAL_STRING: 0,
  TEXT: 0
};

export class Token {
  type: TokenType;
  lexeme: string;
  line: number;

  static getLength = (t: TokenType, literal?: string) =>
    [
      'QUOTE_STRING',
      'EQUAL_STRING',
      'HASH_STRING',
      'STAR_STRING',
      'TEXT'
    ].includes(t)
      ? LENGTHS[t]
      : literal?.length;

  constructor(type: TokenType, lexeme: string, line: number) {
    this.type = type;
    this.lexeme = lexeme;
    this.line = line;
  }

  public toString() {
    return `${this.type} -- ${this.lexeme}`;
  }
}
