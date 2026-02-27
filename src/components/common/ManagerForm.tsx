import { FC, useEffect, useState, forwardRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import * as Yup from 'yup';
import { Formik } from 'formik';
// import type { Location } from 'history';
import { useSnackbar } from 'notistack';
import {
  Box,
  Button,
  FormHelperText,
  Grid,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  OutlinedInput,
  Chip,
  Checkbox,
  FormControlLabel
} from '@material-ui/core';
import { Asf } from 'src/services';
import { useTranslation } from 'react-i18next';
import useAuth from '../../hooks/useAuth';
import Spinner from './Spinner';
import { LoadingButton } from '@material-ui/lab';
import MultiSelect from "src/components/MultiSelect";
// import { useSelector } from 'react-redux';

const statusOptions = [
  {
    value: 'true',
    label: 'Active'
  },
  {
    label: 'Inactive',
    value: 'false'
  }
];

interface OutletTabDetais {
  inivalue?: any;
  isEdit?: boolean;
  handleClose?: () => void;
  managerData?: any;
  isPermission?: boolean;
  saveButtonRef?: any;
  outletList?: any;
}
// interface LocationState {
//   businessId: string;
// }

const ITEM_HEIGHT = 48;
const ITEM_PADDING_TOP = 8;
const MenuProps = {
  PaperProps: {
    style: {
      maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP,
      width: 250,
    },
  },
};

const ManagerForm: FC<OutletTabDetais> = (props: any) => {
  const { inivalue, isEdit, handleClose, managerData, isPermission, outletList } = props;
  const { enqueueSnackbar } = useSnackbar();
  const params = useParams();
  const navigate = useNavigate();
  // const location = useLocation() as Location<LocationState>;
  const { t } = useTranslation();
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [outletSelect, setOutletSelect] = useState<any>([]);
  const [outletError, setOutletError] = useState(false);
  const [removeOutlet, setRemoveOutlet] = useState([]);
  const [addedOutlet, setAddedOutlet] = useState([]);
  // const { businessId } = location.state.businessId;

  useEffect(() => {
    // console.log('params = ', params.outletId);
    // console.log('params manager form = ', location.state.businessId);
    if (isEdit && inivalue && inivalue.outletIds && outletList && outletList.length > 0) {
      var updateOutlet = [];
      inivalue.outletIds.forEach((id: any) => {
        const found = outletList.find((outlet: any) => outlet.id === id);
        if (found) {
          updateOutlet.push(found);
        }
      });
      setOutletSelect(updateOutlet);
    }
  }, [isEdit, inivalue, outletList]);

  useEffect(() => {
    if (inivalue && !inivalue.id) {
      inivalue.toAddressesList = [];
    }
  }, []);

  function formatPhoneNumber(value) {
    if (!value) return value;
    const phoneNumber = value.replace(/[^\d]/g, "");
    const phoneNumberLength = phoneNumber.length;
    if (phoneNumberLength < 4) return phoneNumber;
    if (phoneNumberLength < 7) {
      return `(${phoneNumber.slice(0, 3)}) ${phoneNumber.slice(3)}`;
    }
    return `(${phoneNumber.slice(0, 3)}) ${phoneNumber.slice(
      3,
      6
    )}-${phoneNumber.slice(6, 10)}`;
  }

  const handlePhoneNum = (e, setFieldValue) => {
    const formattedPhoneNumber = formatPhoneNumber(e.target.value);
    const event = {
      name: 'phone',
      value: formattedPhoneNumber
    };
    setFieldValue('phone', formattedPhoneNumber);
  };

  const handleAddManager = async (values: any, setStatus, setSubmitting, setErrors) => {
    try {
      if (outletSelect.length === 0) {
        setOutletError(true);
        setIsLoading(false);
        return;
      }
      setIsLoading(true);
      let response;
      let updatedValues = { ...values };
      if (isPermission) {
        updatedValues = {
          ...updatedValues,
          permissions: managerData.permissionAccess,
          withPermission: true,
          outletIds: [...new Set(outletSelect.map((outlet: any) => outlet.id))],
          businessId: user.id,
        }
        if (isEdit) {
          updatedValues = {
            ...updatedValues,
            removedOutletIds: updatedValues.isBAdmin ? [] : [...new Set(removeOutlet.map((outlet: any) => outlet.id))],
            addedOutletIds: updatedValues.isBAdmin ? [] : [...new Set(addedOutlet.map((outlet: any) => outlet.id))],
          }
        }
      }
      console.log('updatedValues', updatedValues)
      if (values.id) {
        response = await Asf.user.updateManager(updatedValues, values.id);
      } else if (isPermission) {
        response = await Asf.user.addManager(updatedValues);
      } else {
        response = await Asf.user.addManager({ ...updatedValues, businessId: user.id, outletId: params.outletId });
      }
      handleClose();
      setStatus({ success: true });
      setSubmitting(false);
      enqueueSnackbar(response.message || "Manager Added", {
        anchorOrigin: {
          horizontal: 'right',
          vertical: 'top'
        },
        variant: 'success'
      });
      if (isPermission) {
        navigate('/app/useraccess');
      }
    } catch (error) {
      setStatus({ success: false });
      setErrors({ submit: error.message });
      setSubmitting(false);
    }
    setIsLoading(false);
  };

  const handleMutlipleChange = (event: any) => {
    const {
      target: { value },
    } = event;
    console.log('outlet value ===>>', value)
    var isRemoved = false;
    var isAdded = false;
    if (isEdit) {
      // If the outlet is in outlet select but not in value means the outlet is removed 
      outletSelect.forEach((outlet: any) => {
        const found = value.find((out: any) => out.id === outlet.id);
        if (!found) {
          setRemoveOutlet([...removeOutlet, outlet]);
          setOutletSelect(value);
          isRemoved = true;
        }
      });
      if (isRemoved) {
        return;
      }
      // If the outlet is in value but not in outlet select means the outlet is added
      value.forEach((outlet: any) => {
        const found = outletSelect.find((out: any) => out.id === outlet.id);
        if (!found) {
          setAddedOutlet([...addedOutlet, outlet]);
          setOutletSelect(value);
          isAdded = true;
        }
      });
      if (isAdded) {
        return;
      }
    } else {
      setOutletSelect(value);
    }
  };
  return (
    <Formik
      initialValues={inivalue}
      enableReinitialize={true}
      validationSchema={
        Yup
          .object()
          .shape({
            firstName: Yup.string()
              .trim('Name cannot include leading and trailing spaces')
              .strict(true)
              .min(2, 'Must be 2 characters or more')
              .required('firstName is required'),
            email: Yup.string()
              .strict(true)
              .min(2, 'Must be 2 characters or more')
              .required('Email is required'),
            phone: Yup.string()
              .min(14, 'Must be 10 digits')
              .max(14, 'Number can not be more than 10 digit')
              .required('Contact number is required'),
            lastName: Yup.string()
              .trim('Lastname cannot include leading and trailing spaces')
              .strict(true)
              .min(2, 'Must be 2 characters or more')
              .required('Lastname is required'),
          })
      }
      onSubmit={async (values, {
        setErrors,
        setStatus,
        setSubmitting
      }): Promise<void> => {
        setIsLoading(true);
        try {
          // values.toAddressesList.push(values.email);
          if (values.id || (user.id && params.outletId)) {
            if (!values.id) {
              values.toAddressesList.push(values.email);
            }
            handleAddManager(values, setStatus, setSubmitting, setErrors);
          } else if (isPermission) {
            if (!values.id) {
              values.toAddressesList.push(values.email);
            }
            handleAddManager(values, setStatus, setSubmitting, setErrors);
          } else {
            throw new Error('Missing required ids');
          }
        } catch (err) {
          console.error(err);
          setStatus({ success: false });
          setErrors({ submit: err.message });
          setSubmitting(false);
        }
      }}
    >
      {({
        errors,
        handleBlur,
        handleChange,
        setFieldValue,
        handleSubmit,
        isSubmitting,
        touched,
        values
      }): JSX.Element => (
        <>
          {/* <Spinner show={isLoading} /> */}
          <form
            onSubmit={handleSubmit}
            {...props}
          >
            {errors.submit && (
              <Box sx={{ mt: 3 }}>
                <FormHelperText error>
                  {errors.submit}
                </FormHelperText>
              </Box>
            )}
            <Box
              sx={{
                my: 2
              }}
            >
              {/* <Button
                color="primary"
                disabled={isSubmitting}
                type="submit"
                size="medium"
                variant="contained"
                sx={{
                  float: 'right'
                }}
              >
                {isEdit ? t('button.update') : t('button.save')}
              </Button> */}
              <LoadingButton
                color="primary"
                disabled={isSubmitting}
                size="medium"
                type="submit"
                variant="contained"
                sx={{
                  float: 'right'
                }}
                pending={isLoading}
              >
                {isEdit ? t('button.update') : t('button.save')}
              </LoadingButton>
            </Box>
            <Grid
              container
              spacing={2}
              sx={{
                my: 2
              }}
            >
              <Grid
                item
                sm={6}
              >
                <TextField
                  error={Boolean(touched.firstName && errors.firstName)}
                  fullWidth
                  autoComplete="off"
                  helperText={touched.firstName && errors.firstName}
                  label="First Name"
                  name="firstName"
                  onBlur={handleBlur}
                  onChange={handleChange}
                  value={values.firstName}
                  variant="outlined"
                />
                <Box sx={{ mt: 2 }}>
                  <TextField
                    error={Boolean(touched.email && errors.email)}
                    fullWidth
                    autoComplete="off"
                    helperText={touched.email && errors.email}
                    label="Email"
                    name="email"
                    onBlur={handleBlur}
                    onChange={handleChange}
                    value={values.email}
                    variant="outlined"
                    disabled={isPermission && isEdit}
                  />
                </Box>
                <Box sx={{ mt: 2 }}>
                  <TextField
                    fullWidth
                    label="Status"
                    name="status"
                    onChange={handleChange}
                    select
                    SelectProps={{ native: true }}
                    value={values.status}
                    variant="outlined"
                  >
                    {statusOptions.map((status) => (
                      <option
                        key={status.value}
                        value={status.value}
                      >
                        {status.label}
                      </option>
                    ))}
                  </TextField>
                </Box>
                <Box sx={{ mt: 2 }}>
                  <FormControlLabel
                    control={(
                      <Checkbox
                        checked={values.isBAdmin}
                        color="primary"
                        onChange={(event: any) => {
                          const { target: { checked } } = event;
                          setFieldValue("isBAdmin", checked);
                        }}
                        value={values.isBAdmin}
                      />
                    )}
                    sx={{ marginLeft: 0, marginRight: 0 }}
                    label={"Is Admin"}
                  />
                </Box>
              </Grid>
              <Grid
                item
                sm={6}
              >
                <TextField
                  error={Boolean(touched.lastName && errors.lastName)}
                  fullWidth
                  autoComplete="off"
                  helperText={touched.lastName && errors.lastName}
                  label="Last Name"
                  name="lastName"
                  onBlur={handleBlur}
                  onChange={handleChange}
                  value={values.lastName}
                  variant="outlined"
                />
                <Box sx={{ mt: 2 }}>
                  <TextField
                    error={Boolean(touched.phone && errors.phone)}
                    fullWidth
                    autoComplete="off"
                    helperText={touched.phone && errors.phone}
                    label="Phone"
                    name="phone"
                    onBlur={handleBlur}
                    onChange={(e) => handlePhoneNum(e, setFieldValue)}
                    value={values.phone}
                    variant="outlined"
                  />
                </Box>
                {isPermission && outletList.length > 0 &&
                  <Box sx={{ mt: 2 }}>
                    <TextField
                      error={outletError}
                      fullWidth
                      autoComplete="off"
                      helperText={outletError ? "Atleast one outlet is required" : ""}
                      label="Outlet"
                      name="outlet"
                      onBlur={() => {
                        if (values.isBAdmin) {
                          setOutletError(false)
                        } else if (outletSelect.length === 0) {
                          setOutletError(true);
                        } else {
                          setOutletError(false);
                        }
                      }}
                      onChange={handleMutlipleChange}
                      value={outletSelect}
                      variant="outlined"
                      select
                      SelectProps={{
                        multiple: true,
                      }}
                      disabled={values.isBAdmin}
                    >
                      {outletList.map((outlet: any) => (
                        <MenuItem
                          key={outlet.id}
                          value={outlet}
                        >
                          {outlet.name}
                        </MenuItem>
                      ))}
                    </TextField>
                  </Box>
                }
              </Grid>
            </Grid>
          </form>
        </>
      )}
    </Formik>
  );
};

export default ManagerForm;
