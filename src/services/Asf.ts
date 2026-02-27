import { UserService } from './UserService';
import { AuthService } from './AuthService';
import { LoggerService } from './LoggerService';
import { NavigationService } from './NavigationService';
import { ConfigurationService } from './ConfigurationService';
import { StorageService } from './StorageService';
import { HttpService } from './HttpService';
import Builder from './Builder';

export class AppServiceFactory {
  private loggerB: any;

  private navB: any;

  private userB: any;

  private authB: any;

  private storageB: any;

  private configB: any;

  private httpB: any;

  constructor() {
    this.loggerB = new Builder();
    this.navB = new Builder();
    this.userB = new Builder();
    this.authB = new Builder();
    this.storageB = new Builder();
    this.configB = new Builder();
    this.httpB = new Builder();
  }

  get logger() {
    return this.loggerB.build(() => new LoggerService());
  }

  get nav() {
    return this.navB.build(() => new NavigationService());
  }

  get user() {
    return this.userB.build(() => new UserService());
  }

  get auth() {
    return this.authB.build(() => new AuthService());
  }

  get storage() {
    return this.storageB.build(() => new StorageService());
  }

  get config() {
    return this.configB.build(() => new ConfigurationService());
  }

  get http() {
    return this.httpB.build(() => new HttpService());
  }
}

export const Asf = new AppServiceFactory();
