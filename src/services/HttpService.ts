import { Auth } from 'aws-amplify';
import { useNavigate } from 'react-router-dom';
import useAuth from 'src/hooks/useAuth';
import axiosInstance from 'src/lib/axios';
import { decodeFileBase64 } from './EncodingDecoding';
import { StorageService } from './StorageService';

export interface IApiRes {
  body: any;
}

export class HttpService {
  private storage: StorageService;

  private logShow;

  constructor() {
    this.storage = new StorageService();
    this.logShow = 'static';
  }

  public postUser(path: string, body: any, headers?: any) {
    return this.send('POST', path, body, headers);
  }

  public get(path: string) {
    return this.sendWithToken('GET', path);
  }

  public post(url: string, body, formData?: any) {
    return this.sendWithToken('POST', url, body, formData);
  }

  public put(path: string, body: any) {
    return this.sendWithToken('PUT', path, body);
  }

  public delete(path: string, body?: any) {
    return this.sendWithToken('DELETE', path, body);
  }

  public readBody(response: any) {
    return new Promise((resolve, reject) => {
      if (!response.ok) {
        if (response.status === 500 || response.status === 404 || response.statusCode === 500) {
          if (response.statusText) {
            reject(new Error(response.statusText));
          } else if (response.message) {
            reject(new Error(response.message));
          } else if (response.url.includes('admin/addon-items/accounting/detail') || response.url.includes('admin/service-item/accounting/detail') && response.status === 404) {
            reject(new Error("No Data Found"))
          } else {
            reject(new Error('Internal Server Error'));
          }
        } else {
          response.json().then((body: any) => {
            const apiResp: any = {};
            apiResp.body = body;
            reject(apiResp.body);
          });
        }
      } else {
        response.text().then((body: any) => {
          const apiResp: any = {};
          if (body) {
            apiResp.body = JSON.parse(body);
            resolve(apiResp.body);
          } else {
            resolve(body);
          }
        });
      }
    });
  }

  public checkStatus(response: any) {
    if (response.status && (response.status !== 200 && response.status !== 201)) {
      throw response;
    }
    return response;
  }

  send(httpMethod: string, path: string, body?: any, headers?: object[], formData?: any) {
    const myHeaders = new Headers();
    // myHeaders.append('platform', 'browser');
    // myHeaders.append('device', 'browser');

    if (headers && headers.length) {
      headers.forEach((element: any) => {
        myHeaders.append(element.key, element.value);
      });
    }

    let bodyS;
    if (formData) {
      bodyS = body;
    } else {
      myHeaders.append('Content-Type', 'application/json');
      bodyS = JSON.stringify(body);
    }

    return fetch(path, {
      method: httpMethod,
      headers: myHeaders,
      body: body ? bodyS : undefined
    })
      .then(this.readBody)
      .then(this.checkStatus)
      .catch((err) => {
        console.log('send error =', err, err.message, err.status);
        if ((err.statusCode && err.statusCode === 401) || (err.status && err.status === 401)) {
          // const navigate = useNavigate();
          // const { user, logout } = useAuth();
          // logout(); 
          Object.keys(localStorage).forEach(key => {
            localStorage.removeItem(key);
          });
          Auth.signOut();
          window.location.href = '/';
          return;
        }
        throw err;
      });
  }

  sendWithToken = (httpMethod: string, path: string, body?: any, formData?: any) => {
    const encodedData = this.storage.retrieve('user');
    const user = encodedData ? decodeFileBase64(encodedData) : null;

    let token: any;
    if (user && user.token) {
      token = {
        key: 'authorization', value: `Bearer ${user.token}`
      };
    }
    return this.send(httpMethod, path, body, token !== undefined ? [token] : [], formData);
  };

  uploadAttachment(path: string, body: any) {
    const myHeaders = new Headers();

    // myHeaders.append('platform', 'browser');
    // myHeaders.append('device', 'browser');
    myHeaders.append('Content-Type', 'image/jpeg');

    return fetch(path, {
      method: 'PUT',
      headers: myHeaders,
      body
    })
      .then(this.readBody)
      .then(this.checkStatus)
      .catch((err) => {
        throw err;
      });
  }

  uploadPdfAttachment(path: string, body: any) {
    const myHeaders = new Headers();

    // myHeaders.append('platform', 'browser');
    // myHeaders.append('device', 'browser');
    myHeaders.append('Content-Type', 'application/pdf');

    return fetch(path, {
      method: 'PUT',
      headers: myHeaders,
      body
    })
      .then(this.readBody)
      .then(this.checkStatus)
      .catch((err) => {
        throw err;
      });
  }
}
