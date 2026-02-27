import { FC, useEffect, useRef, useState } from 'react';
// import type { FC } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import type { Location } from 'history';
import * as Yup from 'yup';
import { Formik } from 'formik';
import {
  Box,
  Button,
  FormHelperText,
  TextField,
  // Typography
} from '@material-ui/core';
import { Asf } from 'src/services';
import { decodeFileBase64 } from 'src/services/EncodingDecoding';
import useIsMountedRef from '../../../hooks/useIsMountedRef';
// import useAuth from '../../../hooks/useAuth';

interface LocationState {
  username?: string;
  email: string;
  businessid: string;
}

interface UserDetail {
  email: string;
  id: string;
}

const PasswordCreateAmplify: FC = () => {
  const isMountedRef = useIsMountedRef();
  // const { passwordReset } = useAuth() as any;
  const location = useLocation() as Location<LocationState>;
  const navigate = useNavigate();
  const itemsRef = useRef([]);
  // const { user } = useAuth();
  const [user, setUser] = useState<UserDetail>();

  useEffect(() => {
    itemsRef.current = itemsRef.current.slice(0, 6);
    console.log(location.pathname);
    const encodedData = location.pathname.replace('/authentication/password-reset/', '');
    const userDetail = decodeFileBase64(encodedData);
    console.log(userDetail);
    setUser(userDetail);
  }, []);

  return (
    <Formik
      initialValues={{
        email: user?.email || '',
        password: '',
        passwordConfirm: '',
        submit: null
      }}
      validationSchema={
        Yup
          .object()
          .shape({
            password: Yup
              .string()
              .required('Please Enter your password')
              .matches(
                /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*#?&])[A-Za-z\d@$!%*#?&]{8,}$/,
                'Must Contain 8 Characters, One Uppercase, One Lowercase, One Number and one special case Character'
              ),
            passwordConfirm: Yup
              .string()
              .oneOf([Yup.ref('password'), null], 'Passwords must match')
              .required('Required')
          })

      }
      onSubmit={async (values, {
        setErrors,
        setStatus,
        setSubmitting
      }): Promise<void> => {
        try {
          console.log('email -', values.email);
          console.log(user);
          console.log(values);
          await Asf.auth.cognitoSignUp({ userName: user?.email, email: user?.email, password: values.password, id: user?.id });
          localStorage.removeItem('user');
          navigate('/authentication/login');
        } catch (err) {
          console.error(err);
          if (isMountedRef.current) {
            setStatus({ success: false });
            setErrors({ submit: err.message });
            setSubmitting(false);
          }
        }
      }}
    >
      {({
        errors,
        handleBlur,
        handleChange,
        handleSubmit,
        isSubmitting,
        // setFieldValue,
        touched,
        values
      }): JSX.Element => (
        <form
          noValidate
          onSubmit={handleSubmit}
        >
          <TextField
            disabled
            fullWidth
            margin="normal"
            value={user?.email}
            variant="outlined"
          />
          <TextField
            error={Boolean(touched.password && errors.password)}
            fullWidth
            helperText={touched.password && errors.password}
            label="Password"
            margin="normal"
            name="password"
            onBlur={handleBlur}
            onChange={handleChange}
            type="password"
            value={values.password}
            variant="outlined"
          />
          <TextField
            error={Boolean(touched.passwordConfirm && errors.passwordConfirm)}
            fullWidth
            helperText={touched.passwordConfirm && errors.passwordConfirm}
            label="Password Confirmation"
            margin="normal"
            name="passwordConfirm"
            onBlur={handleBlur}
            onChange={handleChange}
            type="password"
            value={values.passwordConfirm}
            variant="outlined"
          />
          {errors.submit && (
            <Box sx={{ mt: 0 }}>
              <FormHelperText error>
                {errors.submit}
              </FormHelperText>
            </Box>
          )}
          <Box sx={{ mt: 3 }}>
            <Button
              color="primary"
              disabled={isSubmitting}
              fullWidth
              size="large"
              type="submit"
              variant="contained"
            >
              Create Password
            </Button>
          </Box>
        </form>
      )}
    </Formik>
  );
};

export default PasswordCreateAmplify;
