import { Converter } from './converter.ts';
import { Token, TokenType } from './token.ts';

const VERBOSE = false;

const print = (...stuff: unknown[]) => {
  if (VERBOSE) console.log(...stuff);
};

export class Scanner {
  private source: string;
  private tokens: Token[] = [];
  private start = 0;
  private current = 0;
  private line = 1;
  private isText = false;

  constructor(source: string) {
    this.source = source;
  }

  private isAtEnd() {
    return this.current >= this.source.length;
  }

  private advance() {
    return this.source.charAt(this.current++);
  }

  private match(expected: string) {
    if (this.isAtEnd()) return false;
    if (this.source.charAt(this.current) !== expected) return false;

    this.current++;
    return true;
  }

  private peek() {
    if (this.isAtEnd()) return '\0';
    return this.source.charAt(this.current);
  }

  private addToken(type: TokenType) {
    if (this.isText) this.text();
    const text = this.source.substring(this.start, this.current);
    this.tokens.push(new Token(type, text, this.line));
  }

  private isOnLineStart() {
    return this.isText && this.source.at(this.current - 2) !== '\n';
  }

  private quotes() {
    this.text();

    while (this.match("'"));
    if (this.isAtEnd()) return;
    this.addToken(TokenType.QUOTE_STRING);
  }

  private equals() {
    if (this.peek() !== '=') return this.addToken(TokenType.EQUAL);

    this.text();
    while (this.match('='));
    if (this.isAtEnd()) return;
    this.addToken(TokenType.EQUAL_STRING);
  }

  private hash() {
    if (this.isOnLineStart()) return false;

    this.text();

    while (this.match('#'));
    if (this.isAtEnd()) return;
    this.addToken(TokenType.HASH_STRING);
    return true;
  }

  private star() {
    if (this.isOnLineStart()) return false;

    this.text();

    while (this.match('*'));
    if (this.isAtEnd()) return;
    this.addToken(TokenType.STAR_STRING);
  }

  private lessThan() {
    if (this.peek() === '/') {
      this.text();
      this.advance();
      this.addToken(TokenType.LESS_SLASH);
      return true;
    }
    if (/[a-z]/.test(this.peek())) {
      this.addToken(TokenType.LESS);
      return true;
    }
    return false;
  }

  private text() {
    if (!this.isText) return;
    this.isText = false;
    const text = this.source.substring(this.start, this.current - 1);
    this.tokens.push(new Token(TokenType.TEXT, text, this.line));

    print('Produced text token:', this.tokens.at(-1)?.toString());

    this.start = this.current - 1;
  }

  private scanToken() {
    do {
      const c = this.advance();

      print('');
      print('Current char', c.replace('\n', '\\n').replace(' ', '<space>'));
      print('Last token', this.tokens.at(-1)?.toString());
      print('Is consuming plain text?', this.isText);

      switch (c) {
        case '>':
          this.addToken(TokenType.GREATER);
          break;

        case ';':
          this.addToken(TokenType.SEMICOLON);
          break;

        case '{': {
          if (this.peek() === '{') {
            this.text();
            this.advance();
            this.addToken(TokenType.DOUBLE_LEFT_BRACES);
            break;
          }
          if (this.peek() === '|') {
            this.text();
            this.advance();
            this.addToken(TokenType.LEFT_BRACE_PIPE);
            break;
          }
          Converter.error(this.line, 'Single left brace.');
          break;
        }

        case '}': {
          if (this.peek() == '}') {
            this.text();
            this.advance();
            this.addToken(TokenType.DOUBLE_RIGHT_BRACES);
            break;
          }
          Converter.error(this.line, 'Single right brace.');
          break;
        }

        case '[': {
          if (this.peek() == '[') {
            this.text();
            this.advance();
            this.addToken(TokenType.DOUBLE_LEFT_SQUARE);
            break;
          }
          Converter.error(this.line, 'Single left square.');
          break;
        }

        case ']': {
          if (this.peek() == ']') {
            this.text();
            this.advance();
            this.addToken(TokenType.DOUBLE_RIGHT_SQUARE);
            break;
          }
          Converter.error(this.line, 'Single right square.');
          break;
        }

        case '|': {
          this.text();
          if (this.match('|')) {
            this.addToken(TokenType.DOUBLE_PIPE);
            break;
          }
          if (this.match('}')) {
            this.addToken(TokenType.PIPE_RIGHT_BRACE);
            break;
          }
          if (this.match('-')) {
            this.addToken(TokenType.PIPE_DASH);
            break;
          }
          if (this.match('+')) {
            this.addToken(TokenType.PIPE_PLUS);
            break;
          }
          this.addToken(TokenType.PIPE);
          break;
        }

        case '=':
          this.equals();
          break;

        case '#':
          this.hash();
          break;

        case '*':
          this.star();
          break;

        case "'":
          if (this.peek() === "'") this.quotes();
          break;
        // fallthrough for single quotes

        case '<':
          if (this.lessThan()) break;
        // fallthrough for regular < sign

        case '!':
          if (this.isText) {
            this.addToken(TokenType.BANG);
            break;
          }
          if (this.peek() === '!') {
            this.text();
            this.advance();
            this.addToken(TokenType.DOUBLE_BANG);
            break;
          }
        // fallthrough for plain text bangs

        case '/':
          if (this.peek() === '>') {
            this.text();
            this.advance();
            this.addToken(TokenType.SLASH_GREATER);
            break;
          }
        // fallthrough for single slash

        case '\n':
          this.line++;
        // fallthrough for newlines

        default:
          this.isText = true;
          break;
      }
    } while (this.isText);
  }

  scanTokens() {
    while (!this.isAtEnd()) {
      // We are at the beginning of the next lexeme.
      this.start = this.current;
      this.scanToken();
    }

    this.tokens.push(new Token(TokenType.EOF, '', this.line));
    return this.tokens;
  }
}
