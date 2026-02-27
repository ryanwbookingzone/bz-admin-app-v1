export default class Builder {
  private instance: any;

  public build(creator: any) {
    if (!this.instance) {
      this.instance = creator();
    }
    return this.instance;
  }
}
