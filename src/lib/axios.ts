import axios from 'axios';
import useAuth from '../hooks/useAuth';
// import { useNavigate } from 'react-router-dom';

import AxiosMockAdapter from 'axios-mock-adapter';
import LogRocket from 'logrocket';

LogRocket.init('mzfyro/bz-admin-app', {
  network: {
    isEnabled: true,
    requestSanitizer: (request) => {
      return request;
    },
    responseSanitizer: (response) => {
      return response;
    },
  },
  console: {
    isEnabled: true,
  },
  dom: {
    isEnabled: true,
  },
});

//http://medicalalliance-alb-2128694225.us-west-2.elb.amazonaws.com/api/v1/'
// http://dev-api-alb-809920793.us-east-1.elb.amazonaws.com/api/v1/

const axiosMockInstance = axios.create();

const axiosInstance = axios.create({
  baseURL: process.env.REACT_APP_API_ENDPOINT
});

axiosInstance.interceptors.request.use(function (config) {
  const accessToken = sessionStorage.getItem('accessToken');
  if (accessToken) {
    config.headers.Authorization = 'Bearer ' + accessToken;
  }

  LogRocket.log('API Request:', {
    url: config.url,
    method: config.method,
    headers: config.headers,
    data: config.data,
  });

  return config;
});

axiosInstance.interceptors.response.use(
  (response) => {
    console.log('axios response', response);

    LogRocket.log('API Response:', {
      url: response.config.url,
      status: response.status,
      data: response.data,
    });

    // const { user, logout } = useAuth();
    if (response && (response.data[`statusCode`] == 401)) {
      // localStorage.clear();
      // logout();
      // sessionStorage.removeItem('loggedInUser');
      // sessionStorage.removeItem('accessToken');
      // window.location.href = '/';
      return;
    }
    return new Promise((resolve, reject) => {
      if (response.data.status === 200) {
        resolve(response);
      } else {
        reject(response);
      }
    })
  },
  (error) => {
    Promise.reject((
      error.response && error.response.data
    ) || 'Something went wrong')
    LogRocket.error('API Response Error:', error);
  }
);

export const mock = new AxiosMockAdapter(axiosMockInstance, { delayResponse: 0 });
export default axiosInstance;