import { createContext, useEffect, useReducer } from 'react';
import type { FC, ReactNode } from 'react';
import { Asf } from 'src/services/Asf';
import PropTypes from 'prop-types';
import { decodeFileBase64, encodeFileBase64 } from 'src/services/EncodingDecoding';
import Amplify, { Auth } from 'aws-amplify';
import { amplifyConfig } from '../config';
import type { User } from '../types/user';

Amplify.configure(amplifyConfig);

interface State {
  isInitialized: boolean;
  isAuthenticated: boolean;
  user: User | null;
}

interface AuthContextValue extends State {
  platform: 'Amplify';
  login: (userRole: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  verifyCode: (username: string, code: string) => Promise<void>;
  resendCode: (username: string) => Promise<void>;
  passwordRecovery: (username: string) => Promise<void>;
  passwordReset: (
    username: string,
    code: string,
    newPassword: string
  ) => Promise<void>;
  updateUser: (user: any) => void;
}

interface AuthProviderProps {
  children: ReactNode;
}

type InitializeAction = {
  type: 'INITIALIZE';
  payload: {
    isAuthenticated: boolean;
    user: User | null;
  };
};

type LoginAction = {
  type: 'LOGIN';
  payload: {
    user: User;
  };
};

type LogoutAction = {
  type: 'LOGOUT';
};

type RegisterAction = {
  type: 'REGISTER';
};

type VerifyCodeAction = {
  type: 'VERIFY_CODE';
};

type ResendCodeAction = {
  type: 'RESEND_CODE';
}
  ;
type PasswordRecoveryAction = {
  type: 'PASSWORD_RECOVERY';
};

type PasswordResetAction = {
  type: 'PASSWORD_RESET';
};

type UpdateUserAction = {
  type: 'UPDATE';
  payload: {
    user: User | null;
  };
};

type Action =
  | InitializeAction
  | LoginAction
  | LogoutAction
  | RegisterAction
  | VerifyCodeAction
  | ResendCodeAction
  | PasswordRecoveryAction
  | PasswordResetAction
  | UpdateUserAction;

const initialState: State = {
  isAuthenticated: false,
  isInitialized: false,
  user: null
};

const isValidToken = (accessToken: string): boolean => {
  if (!accessToken) {
    return false;
  }

  return true;
  // const decoded: any = jwtDecode(accessToken);
  // const currentTime = Date.now() / 1000;

  // return decoded.exp > currentTime;
};

const setSession = (accessToken: string | null): void => {
  if (accessToken) {
    Asf.storage.store('accessToken', accessToken);
    // axios.defaults.headers.common.Authorization = `Bearer ${accessToken}`;
  } else {
    Asf.storage.remove('accessToken');
    // delete axios.defaults.headers.common.Authorization;
  }
};

const handlers: Record<string, (state: State, action: Action) => State> = {
  INITIALIZE: (state: State, action: InitializeAction): State => {
    const { isAuthenticated, user } = action.payload;

    return {
      ...state,
      isAuthenticated,
      isInitialized: true,
      user
    };
  },
  LOGIN: (state: State, action: LoginAction): State => {
    const { user } = action.payload;

    return {
      ...state,
      isAuthenticated: true,
      user
    };
  },
  LOGOUT: (state: State): State => ({
    ...state,
    isAuthenticated: false,
    user: null
  }),
  REGISTER: (state: State): State => ({ ...state }),
  VERIFY_CODE: (state: State): State => ({ ...state }),
  RESEND_CODE: (state: State): State => ({ ...state }),
  PASSWORD_RECOVERY: (state: State): State => ({ ...state }),
  PASSWORD_RESET: (state: State): State => ({ ...state }),
  UPDATE: (state: State, action: UpdateUserAction): State => {
    const { user } = action.payload;

    return {
      ...state,
      user
    };
  }
};

const reducer = (state: State, action: Action): State => (
  handlers[action.type] ? handlers[action.type](state, action) : state
);

const AuthContext = createContext<AuthContextValue>({
  ...initialState,
  platform: 'Amplify',
  login: () => Promise.resolve(),
  logout: () => Promise.resolve(),
  register: () => Promise.resolve(),
  verifyCode: () => Promise.resolve(),
  resendCode: () => Promise.resolve(),
  passwordRecovery: () => Promise.resolve(),
  passwordReset: () => Promise.resolve(),
  updateUser: () => Promise.resolve()
});

export const AuthProvider: FC<AuthProviderProps> = (props) => {
  const { children } = props;
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    const initialize = async (): Promise<void> => {
      try {
        // const user = await Auth.currentAuthenticatedUser();
        const accessToken = Asf.storage.retrieve('accessToken');
        const encodedData = Asf.storage.retrieve('user');
        const user = decodeFileBase64(encodedData);
        console.log('User detail', user);
        // Here you should extract the complete user profile to make it
        // available in your entire app.
        // The auth state only provides basic information.
        if (accessToken && isValidToken(accessToken) && user) {
          setSession(accessToken);
          // const response = await axios.get<{ user: User }>('/api/identity/me');
          // const { user } = response.data;

          dispatch({
            type: 'INITIALIZE',
            payload: {
              isAuthenticated: true,
              user
            }
          });
        } else {
          dispatch({
            type: 'INITIALIZE',
            payload: {
              isAuthenticated: false,
              user: null
            }
          });
        }
      } catch (error) {
        dispatch({
          type: 'INITIALIZE',
          payload: {
            isAuthenticated: false,
            user: null
          }
        });
      }
    };

    initialize();
  }, []);

  const login = async (userRole: string, email: string, password: string): Promise<void> => {
    // const user = await Auth.signIn(email, password);
    // let user;
    const result = await Auth.signIn(email, password);
    console.log(result);
    const authData = await Auth.currentSession();
    console.log(authData);
    const tokenId = authData.getIdToken().getJwtToken();
    const cusId = result.attributes['custom:id'];
    console.log(cusId);
    const request = {
      provider: 'custom',
      type: userRole,
      id: cusId,
      token: tokenId
    };

    const userDetail = await Asf.auth.login(request);
    console.log(userDetail);
    var user = JSON.parse(JSON.stringify(userDetail.userInfo));
    if(user.role === "MGR" && user.isBAdmin) {
      user = {
        ...user,
        mgrId: user.id,
        mgrRole: user.role,
        id: user.businessId,
        role: "BIZ"
      }
    } else if(user.permissions) {
      user.permissions = user.permissions.filter((details) => details.view);
    }
    const encodedData = encodeFileBase64(user);
    Asf.storage.store('user', encodedData);
    console.log('user', user);

    setSession(user.token);
    // if (user.challengeName) {
    //   console.error(`Unable to login, because challenge "${user.challengeName}" is mandated and we did not handle this case.`);
    //   return;
    // }

    dispatch({
      type: 'LOGIN',
      payload: {
        user
      }
    });
  };

  const logout = async (): Promise<void> => {
    console.log('auth');
    localStorage.removeItem('user');
    sessionStorage.clear();
    await Auth.signOut();
    dispatch({
      type: 'LOGOUT'
    });
  };

  const updateUser = (user: any) => {
    console.log('auth', 'updating user info');
    dispatch({
      type: 'UPDATE',
      payload: {
        user
      }
    });
  };

  const register = async (email: string, password: string): Promise<void> => {
    console.log('email', email);
    await Auth.signUp({
      username: email,
      password,
      attributes: { email }
    });
    dispatch({
      type: 'REGISTER'
    });
  };

  const verifyCode = async (username: string, code: string): Promise<void> => {
    await Auth.confirmSignUp(username, code);
    dispatch({
      type: 'VERIFY_CODE'
    });
  };

  const resendCode = async (username: string): Promise<void> => {
    await Auth.resendSignUp(username);
    dispatch({
      type: 'RESEND_CODE'
    });
  };

  const passwordRecovery = async (username: string): Promise<void> => {
    console.log('username -', username);
    console.log(username);
    const response = await Auth.forgotPassword(username);
    console.log(response);
    dispatch({
      type: 'PASSWORD_RECOVERY'
    });
  };

  const passwordReset = async (
    username: string,
    code: string,
    newPassword: string
  ): Promise<void> => {
    await Auth.forgotPasswordSubmit(username, code, newPassword);
    dispatch({
      type: 'PASSWORD_RESET'
    });
  };

  return (
    <AuthContext.Provider
      value={{
        ...state,
        platform: 'Amplify',
        login,
        logout,
        register,
        verifyCode,
        resendCode,
        passwordRecovery,
        passwordReset,
        updateUser
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

AuthProvider.propTypes = {
  children: PropTypes.node.isRequired
};

export default AuthContext;
