import { FC, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import * as Yup from 'yup';
import { Formik } from 'formik';
import {
  Box,
  Button,
  FormControlLabel,
  FormHelperText,
  Input,
  Radio,
  RadioGroup,
  TextField
} from '@material-ui/core';
import useAuth from '../../../hooks/useAuth';
import useIsMountedRef from '../../../hooks/useIsMountedRef';
import { Spinner } from 'src/components/common';
import { LoadingButton } from '@material-ui/lab';
import { Utils } from 'src/services/Utils';
import { useDispatch, useSelector } from 'src/store';
import { setIsIpad } from 'src/slices/calendar';
import LogRocket from 'logrocket';

const LoginAmplify: FC = (props) => {
  const isMountedRef = useIsMountedRef();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isIpad } = useSelector((state) => state.calendar);
  const [isLoading, setIsLoading] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const { login } = useAuth() as any;
  const userRole = [
    { value: 'ADM', label: 'Admin' },
    { value: 'BIZ', label: 'Business' },
    { value: 'MGR', label: 'Manager' }
  ];

  useEffect(() => {
    const isMobileDev = Utils.checkIsMobile();
    setIsMobile(isMobileDev);
    const iPad = Utils.checkIsTab();
    dispatch(setIsIpad(iPad));
    console.log('isMobileDev', isMobileDev)
  }, []);

  return (
    <>
      {/* <Spinner show={isLoading} /> */}
      <Formik
        initialValues={{
          email: '',
          password: '',
          user: 'ADM',
          submit: null
        }}
        validationSchema={
          Yup
            .object()
            .shape({
              email: Yup
                .string()
                .email('Must be a valid email')
                .max(255)
                .required('Email is required')
            })
        }
        onSubmit={async (values, {
          setErrors,
          setStatus,
          setSubmitting
        }): Promise<void> => {
          setIsLoading(true);
          try {
            await login(values.user, values.email, values.password);
            LogRocket.identify(values.email, {
              name: values.user,
              email: values.email,
            });
            if (isMountedRef.current) {
              setStatus({ success: true });
              setSubmitting(false);
              LogRocket.identify(values.email, {
                name: values.user,
                email: values.email,
              });
              if (isMobile) {
                navigate('/app/bookings');
              }
            }
          } catch (err) {
            console.error(err);
            LogRocket.identify(values.email, {
              name: values.user,
              email: values.email,
            });

            if (err.code === 'UserNotConfirmedException') {
              navigate('/authentication/verify-code', {
                state: {
                  username: values.email
                }
              });
              return;
            }

            if (isMountedRef.current) {
              setStatus({ success: false });
              setErrors({ submit: err.message });
              setSubmitting(false);
            }
          }
          setIsLoading(false);
        }}
      >
        {({
          errors,
          handleBlur,
          handleChange,
          handleSubmit,
          isSubmitting,
          touched,
          values
        }): JSX.Element => (
          <form
            noValidate
            onSubmit={handleSubmit}
            {...props}
          >
            {/* {!isIpad && */}
            <RadioGroup
              row
              aria-label="position"
              defaultValue={values.user}
              onChange={handleChange}
            >
              {userRole.map((role) => (
                <FormControlLabel
                  value={role.value ? role.value : ' '}
                  control={<Radio color="primary" />}
                  label={role.label}
                  onChange={() => {
                    values.user = role.value;
                  }}
                  labelPlacement="start"
                  name="user"
                  id="role"
                />
              ))}
            </RadioGroup>
            {/* } */}
            <TextField
              autoFocus
              error={Boolean(touched.email && errors.email)}
              fullWidth
              helperText={touched.email && errors.email}
              label="Email Address"
              margin="normal"
              name="email"
              onBlur={handleBlur}
              onChange={handleChange}
              type="email"
              value={values.email}
              variant="outlined"
              id="userEmail"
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
              id="password"
            />
            {errors.submit && (
              <Box sx={{ mt: 3 }}>
                <FormHelperText error>
                  {errors.submit}
                </FormHelperText>
              </Box>
            )}
            <Box sx={{ mt: 2, cursor: 'pointer' }}>
              {/* <Button
                color="primary"
                disabled={isSubmitting}
                fullWidth
                size="large"
                type="submit"
                variant="contained"
              >
                Log In
              </Button> */}
              {!isIpad ?
                <LoadingButton
                  color="primary"
                  // disabled={isSubmitting}
                  fullWidth
                  size="large"
                  type="submit"
                  variant="contained"
                  pending={isSubmitting}
                  id="loginbtn"
                >
                  Login
                </LoadingButton>
                :
                <>
                  {/* support for magneflexbrowser credentails store */}
                  <Input type="submit" disabled={isSubmitting} id="loginbtn" className='loginbtn' value="Login" />
                </>}
            </Box>
          </form>
        )}
      </Formik>
    </>
  );
};

export default LoginAmplify;
