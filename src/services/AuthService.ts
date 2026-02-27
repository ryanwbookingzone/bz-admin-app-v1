import { HttpService } from './HttpService';
import { StorageService } from './StorageService';
import { NavigationService } from './NavigationService';

export interface ILoginProps {
  // email: string;
  // password: string;
  request: any;
}

export interface ICognitoProps {
  email: string;
  userName: string;
  password: string;
  id: string;
}

export interface IForgotProps {
  email: string;
}

export class AuthService {
  private httpApi: HttpService;

  private storage: StorageService;

  private nav: NavigationService;

  constructor() {
    this.httpApi = new HttpService();
    this.storage = new StorageService();
    this.nav = new NavigationService();
  }

  public login(req: ILoginProps) {
    const url = this.storage.retrieve('LOGIN');
    return this.httpApi.postUser(url, req);
  }

  public cognitoSignUp(req: ICognitoProps) {
    console.log(req);
    const url = this.storage.retrieve('COGNITO_SIGNUP');
    console.log(url);
    return this.httpApi.postUser(url, req);
  }

  public logout(): void {
    // let url = Asf.storage.retrieve('LOGOUT');
    // this.httpApi.post(url, "").then(() => {
    //     Asf.storage.remove("AUTH_TOKEN");
    //     //Asf.nav.navTo('/login');
    //     window.location.href = '/login';
    //     //Asf.nav.go();
    // }).catch(e => {
    //     Asf.storage.remove("AUTH_TOKEN");
    //     //Asf.nav.navTo('/login');
    //     window.location.href = '/login';
    // });
    this.storage.remove('user');
    this.nav.navTo('/login');
  }

  public forgot(req: IForgotProps) {
    const url = this.storage.retrieve('FORGOT_PASSWORD');
    return this.httpApi.postUser(url, req);
  }

  public reset(token: string, password: string) {
    return this.httpApi.put(`/users/setNewPassword?token=${token}`, password);
  }

  public register(user: any) {
    return this.httpApi.postUser('/users/register', user);
  }
}
