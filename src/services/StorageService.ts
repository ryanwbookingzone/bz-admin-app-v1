export class StorageService {
  private storage: any;

  private loStorage: any;

  auditData = {};

  constructor() {
    this.storage = sessionStorage; // localStorage;
    this.loStorage = localStorage;
  }

  public retrieve(key: string): any {
    const item = this.loStorage.getItem(key);
    if (item && item !== 'undefined') {
      return JSON.parse(this.loStorage.getItem(key));
    }
    return null;
  }

  public sessionRetrieve(key: string): any {
    const item = this.storage.getItem(key);
    if (item && item !== 'undefined') {
      return JSON.parse(this.storage.getItem(key));
    }
    return null;
  }

  public store(key: string, value: any) {
    this.loStorage.setItem(key, JSON.stringify(value));
  }

  public sessionStore(key: string, value: any) {
    this.storage.setItem(key, JSON.stringify(value));
  }

  public clear() {
    this.loStorage.clear();
  }

  public remove(key: string) {
    this.loStorage.removeItem(key);
  }
}
