import React, { FC, useState, useEffect, useRef } from 'react';
import * as Yup from 'yup';
import { Formik } from 'formik';
import {
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Divider,
  Grid,
  Skeleton,
  TextField,
  Typography
} from '@material-ui/core';
import { useTranslation } from 'react-i18next';
import { useLocation, useParams } from 'react-router';
import useAuth from '../../../hooks/useAuth';
import { Asf } from '../../../services';
import { LoadingButton } from '@material-ui/lab';
import PlusIcon from '@material-ui/icons/Add'
import { useSnackbar } from 'notistack';
import MetaTagTableList from './MetaTagTableList';

const iniValues = {
  tagName: "",
  tagDescription: "",
  tagImageUrl: "",
  enable: true
};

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

const MetaTagForm: FC = (props) => {
  const { user } = useAuth();
  const { t } = useTranslation();
  const location = useLocation();
  const params: any = useParams();
  const { enqueueSnackbar } = useSnackbar();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [initialValues, setInitialValues] = useState<any>(iniValues);
  const [addTag, setAddTag] = useState<boolean>(false);
  const [tagList, setTagList] = useState<any>(iniValues);

  useEffect(() => {
    console.log(params, location, user);
    getTagList();
    setInitialValues(iniValues);
  }, []);

  const getTagList = async (): Promise<void> => {
    setIsLoading(true);
    try {
      const response = await Asf.user.getTagList(user.id);
      setTagList(response.tagList);
    } catch (error) {
      console.log('Error', error);
    }
    setIsLoading(false);
  };

  const updateTag = async (data, status) => {
    try {
      const response = await Asf.user.updateMetaTag({ ...data, enable: status }, data.businessId, data.tagId);
      console.log(response);
      getTagList();
    } catch (error) {
      console.log(error);
    }
  }

  return (
    <>
      <Grid
        container
        spacing={3}
        {...props}
      >
        <Grid
          item
          lg={12}
          md={12}
          xl={12}
          xs={12}
        >
          <Formik
            enableReinitialize
            initialValues={initialValues}
            validationSchema={
              Yup
                .object()
                .shape({
                  tagName: Yup.string()
                    .trim('Name cannot include leading and trailing spaces')
                    .strict(true)
                    .min(2, 'Must be 2 characters or more')
                    .required('Tag Name is required'),
                  // tagDescription: Yup.string().required('Tag Description is required'),
                })
            }
            onSubmit={async (values, {
              setErrors,
              setStatus,
              setSubmitting
            }): Promise<void> => {
              // setIsLoading(true);
              if (addTag) {
                try {
                  console.log('values', values);
                  // API request
                  if (user) {
                    const response = await Asf.user.createMetaTag({ ...values, businessId: user.id });
                    console.log(response);
                    setStatus({ success: true });
                    setSubmitting(false);
                    enqueueSnackbar(response && response.message, {
                      anchorOrigin: {
                        horizontal: 'right',
                        vertical: 'top'
                      },
                      variant: 'success'
                    });
                    setAddTag(false);
                    getTagList();
                    setInitialValues(iniValues);
                  }
                } catch (err) {
                  console.error(err);
                  setStatus({ success: false });
                  setErrors({ submit: err.message });
                  setSubmitting(false);
                  enqueueSnackbar(err && err.message, {
                    anchorOrigin: {
                      horizontal: 'right',
                      vertical: 'top'
                    },
                    variant: 'error'
                  });
                }
              }
              // setIsLoading(false);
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
              <form onSubmit={handleSubmit}>
                {isLoading ? <Skeleton variant="rectangular" width='100%' height={300} />
                  :
                  <Card
                    sx={{
                      pb: 4
                    }}
                  >
                    {/* <CardHeader title={t('metatag.formTitle')} /> */}
                    <Box>
                      <Typography variant="h6" sx={{ m: 2, width: '80%', display: 'inline-block' }}>{t('metatag.formTitle')}</Typography>
                      {!addTag ?
                        <Box
                          sx={{ float: 'right', m: '12px', mb: 0 }}
                        >
                          <Button
                            color="primary"
                            variant="contained"
                            type="button"
                            startIcon={<PlusIcon />}
                            onClick={() => setAddTag(true)}
                          >
                            {t('button.add')} Tag
                          </Button>
                        </Box> : null}
                    </Box>
                    <Divider flexItem />
                    <CardContent>
                      {addTag ?
                        <Grid
                          container
                          spacing={4}
                          sx={{
                            mb: 2,
                            alignItems: 'center'
                          }}
                        >
                          <Grid
                            item
                            md={3}
                            xs={3}
                          >
                            <TextField
                              fullWidth
                              label="Tag Name"
                              onChange={handleChange}
                              name="tagName"
                              value={values.tagName}
                              onBlur={handleBlur}
                              helperText={touched.tagName && errors.tagName}
                              error={Boolean(touched.tagName && errors.tagName)}
                            />
                          </Grid>
                          <Grid
                            item
                            md={3}
                            xs={3}
                          >
                            <TextField
                              fullWidth
                              label="Tag Description"
                              onChange={handleChange}
                              name="tagDescription"
                              value={values.tagDescription}
                              onBlur={handleBlur}
                              helperText={touched.tagDescription && errors.tagDescription}
                              error={Boolean(touched.tagDescription && errors.tagDescription)}
                            />
                          </Grid>
                          <Grid
                            item
                            md={3}
                            xs={3}
                          >
                            <TextField
                              fullWidth
                              label="Status"
                              onChange={handleChange}
                              name="enable"
                              value={values.enable}
                              onBlur={handleBlur}
                              helperText={touched.enable && errors.enable}
                              error={Boolean(touched.enable && errors.enable)}
                              select
                              SelectProps={{ native: true }}
                            >
                              {statusOptions.map((status) => (
                                <option
                                  key={status.label}
                                  value={status.value}
                                >
                                  {status.label}
                                </option>
                              ))}
                            </TextField>
                          </Grid>
                          <Grid
                            item
                            md={3}
                            xs={3}
                          >
                            <LoadingButton
                              color="primary"
                              disabled={isSubmitting}
                              size="medium"
                              type="submit"
                              variant="contained"
                              pending={isSubmitting}
                            >
                              {t('button.save')}
                            </LoadingButton>
                            <Button
                              color="primary"
                              disabled={isSubmitting}
                              onClick={() => setAddTag(false)}
                              size="medium"
                              type="button"
                              variant="outlined"
                              sx={{ ml: 2 }}
                            >
                              {t('button.cancel')}
                            </Button>
                          </Grid>
                        </Grid>
                        :
                        <>
                          {tagList && tagList.length ?
                            <MetaTagTableList tagList={tagList} isLoading={isLoading} userRole={user.role} handleUpdateTag={(data, status) => updateTag(data, status)} />
                            :
                            <>
                              <Typography
                                color="textSecondary"
                                variant='h6'
                                sx={{ textAlign: 'center' }}
                              >
                                {t('noTagText')}
                              </Typography>
                              <Box
                                sx={{ textAlign: 'center', m: 2 }}
                              >
                                <Button
                                  color="primary"
                                  variant="contained"
                                  type="button"
                                  startIcon={<PlusIcon />}
                                  onClick={() => setAddTag(true)}
                                >
                                  {t('button.add')} Tag
                                </Button>
                              </Box>
                            </>}
                        </>
                      }
                    </CardContent>
                  </Card>
                }
              </form>
            )}
          </Formik>
        </Grid>
      </Grid>
    </>
  );
};

export default MetaTagForm;
