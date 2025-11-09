import { Scanner } from './scanner.ts';

export class Converter {
  static hadError = false;

  static error(line: number, message: string) {
    this.report(line, '', message);
  }

  private static report(line: number, where: string, message: string) {
    console.error('[line ' + line + '] Error' + where + ': ' + message);
    Converter.hadError = true;
  }

  main(source: string) {
    const tokens = new Scanner(source).scanTokens();
    return tokens; 
  }
}
