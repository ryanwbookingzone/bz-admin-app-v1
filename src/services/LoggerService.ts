export class LoggerService {
  static log(args: string) {
    console.log(args);
  }

  static warn(args: string) {
    console.warn(args);
  }

  static error(args: string) {
    console.error(args);
  }

  static info(args: string) {
    console.info(args);
  }

  static debug(args: string) {
    console.debug(args);
  }
}
