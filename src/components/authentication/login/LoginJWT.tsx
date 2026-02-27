import { FC } from 'react';
import * as Yup from 'yup';
import { Formik } from 'formik';
import {
  // Alert,
  Box,
  Button,
  FormHelperText,
  TextField,
  Radio,
  RadioGroup,
  FormControlLabel
} from '@material-ui/core';
import useAuth from '../../../hooks/useAuth';
import useIsMountedRef from '../../../hooks/useIsMountedRef';

const LoginJWT: FC = (props) => {
  const isMountedRef = useIsMountedRef();
  const { login } = useAuth() as any;
  // const [urole, setURole] = useState('');
  const userRole = [
    { value: 'USR', label: 'Admin' },
    { value: 'BIZ', label: 'Business' },
    { value: 'MGR', label: 'Manager' }
  ];
  return (
    <Formik
      initialValues={{
        user: 'USR',
        email: '',
        password: '',
        submit: null
      }}
      validationSchema={
        Yup
          .object()
          .shape({
            email: Yup
              .string()
              .email('Invalid email')
              .required('Email is required'),
            password: Yup
              .string()
              .max(255)
              .required('Password is required')
          })
      }
      onSubmit={async (values, {
        setErrors,
        setStatus,
        setSubmitting
      }): Promise<void> => {
        try {
          await login(values.user, values.email, values.password);
          if (isMountedRef.current) {
            setStatus({ success: true });
            setSubmitting(false);
          }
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
        // handleBlur,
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
          <RadioGroup
            row
            aria-label="position"
            defaultValue={values.user}
            onChange={handleChange}
          >
            {userRole.map((role) => (
              <FormControlLabel
                value={role.value}
                control={<Radio color="primary" />}
                label={role.label}
                onChange={() => {
                  values.user = role.value;
                }}
                labelPlacement="start"
                name="user"
              />
            ))}
          </RadioGroup>
          <TextField
            autoFocus
            error={Boolean(touched.email && errors.email)}
            fullWidth
            helperText={touched.email && errors.email}
            label="Email Address"
            margin="normal"
            name="email"
            // onBlur={handleBlur}
            onChange={handleChange}
            type="email"
            value={values.email}
            variant="outlined"
          />
          <TextField
            error={Boolean(touched.password && errors.password)}
            fullWidth
            helperText={touched.password && errors.password}
            label="Password"
            margin="normal"
            name="password"
            // onBlur={handleBlur}
            onChange={handleChange}
            type="password"
            value={values.password}
            variant="outlined"
          />
          {errors.submit && (
            <Box sx={{ mt: 3 }}>
              <FormHelperText error>
                {errors.submit}
              </FormHelperText>
            </Box>
          )}
          <Box sx={{ mt: 2 }}>
            <Button
              color="primary"
              disabled={isSubmitting}
              fullWidth
              size="large"
              type="submit"
              variant="contained"
            >
              Log In
            </Button>
          </Box>
        </form>
      )}
    </Formik>
  );
};

export default LoginJWT;
