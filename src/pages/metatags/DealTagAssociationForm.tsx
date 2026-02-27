import React, { useState, useEffect, useRef } from 'react';
import type { FC } from 'react';
import { Formik, useFormikContext } from 'formik';
import * as Yup from 'yup';
import { useSnackbar } from 'notistack';
import {
  Box,
  Button,
  Grid,
  TextField,
  Typography,
  Divider,
  IconButton
} from '@material-ui/core';
import { useDrop, useDrag } from 'react-dnd';
import update from 'immutability-helper';
import { LoadingButton } from '@material-ui/lab';
import { Asf } from 'src/services';
import PlusIcon from '@material-ui/icons/Add';
import TrashIcon from 'src/icons/Trash';
import { useTranslation } from 'react-i18next';
import { Utils } from 'src/services/Utils'

interface DealTagFormProps {
  planList: any;
  outletId: string;
  onClose: any;
  tagList?: any;
  dealTagList?: any;
  itemDetails?: any;
}

const iniValues = {
  tagId: "",
  status: true,
  flipUI: true,
  priority: 0,
  planList: [{ planId: '', planName: '', priority: 0 }]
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

const DealTagAssociationForm: FC<DealTagFormProps> = (props: DealTagFormProps) => {
  const { enqueueSnackbar } = useSnackbar();
  const { t } = useTranslation();
  const formRef = useRef(null);
  const { planList, outletId, onClose, tagList, dealTagList, itemDetails } = props;
  const [initialValues, setInitialValues] = useState<any>(iniValues);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [tagPriorityOptions, setTagPriorityOptions] = useState<any>([]);
  const [dealPriorityOptions, setDealPriorityOptions] = useState<any>([]);
  const [dealList, setDealList] = useState<any>([{ planId: '', planName: '', priority: 0 }]);
  const [isEdit, setIsEdit] = useState<boolean>(false);
  const [planListError, setPlanListError] = useState<boolean>(false);
  const [planListErrMsg, setPlanListErrMsg] = useState<string>("");

  const DragItem = ({ plan, i, values, handleBlur, handleChange, touched, errors }) => {
    const ref = useRef(null)
    const [{ handlerId }, drop] = useDrop({
      accept: "list",
      collect(monitor) {
        return {
          handlerId: monitor.getHandlerId(),
        }
      },
      hover(item: any, monitor) {
        if (!ref.current) {
          return
        }
        const dragIndex = item.index
        const hoverIndex = i;
        if (dragIndex === hoverIndex) {
          return
        }
        const hoverBoundingRect = ref.current?.getBoundingClientRect()
        const hoverMiddleY =
          (hoverBoundingRect.bottom - hoverBoundingRect.top) / 2
        const clientOffset = monitor.getClientOffset()
        const hoverClientY = clientOffset.y - hoverBoundingRect.top
        if (dragIndex < hoverIndex && hoverClientY < hoverMiddleY) {
          return
        }
        if (dragIndex > hoverIndex && hoverClientY > hoverMiddleY) {
          return
        }
        let formValues = { ...formRef.current.values }
        const planList = [...formValues.planList];
        let updatedPlanList = update(planList, {
          $splice: [
            [dragIndex, 1],
            [hoverIndex, 0, planList[dragIndex]],
          ],
        });
        updatedPlanList = updatedPlanList.map((plan, i) => {
          return {
            ...plan,
            priority: i + 1,
          }
        })
        setInitialValues({
          ...values,
          planList: updatedPlanList,
        })
        item.index = hoverIndex;
      },
    })
    const [{ isDragging }, drag] = useDrag({
      type: "list",
      item: () => {
        return { id: plan.planId, index: i }
      },
      collect: (monitor) => ({
        isDragging: monitor.isDragging(),
      }),
    })
    drag(drop(ref))

    return (
      <div ref={ref} style={{ opacity: isDragging ? 0 : 1, cursor: 'move', }} data-handler-id={handlerId}>
        <Grid
          container
          spacing={4}
          sx={{
            mb: 2,
            alignItems: 'center',
          }}
        >
          <Grid
            item
            md={6}
            xs={6}
          >
            <TextField
              fullWidth
              label="Select Plan"
              onChange={(e) => handlePlanChange(e, values, i, plan, handleChange)}
              name={`planList.${i}.planId`}
              value={plan.planId}
              onBlur={handleBlur}
              helperText={touched.planList && errors.planList && touched.planList[i] && errors.planList[i] && touched.planList[i].planId && errors.planList[i].planId}
              error={Boolean(touched.planList && errors.planList && touched.planList[i] && errors.planList[i] && touched.planList[i].planId && errors.planList[i].planId)}
              select
              SelectProps={{ native: true }}
            >
              <option
                key={0}
                value={0}
              >
                Select
              </option>
              {planList && planList.map((pl) => (
                <option
                  key={pl.title}
                  value={pl.value}
                  disabled={checkDisabledOptions(pl.value, values, 'deal')}
                >
                  {pl.title}
                </option>
              ))}
            </TextField>
          </Grid>
          <Grid
            item
            md={3}
            xs={3}
          >
            <TextField
              autoComplete="off"
              fullWidth
              label="Select Priority"
              name={`planList.${i}.priority`}
              onChange={(e) => handlePriorityChange(e, `planList.${i}.priority`, values, handleChange)}
              value={plan.priority}
              variant="outlined"
              onBlur={handleBlur}
              helperText={touched.planList && errors.planList && touched.planList[i] && errors.planList[i] && touched.planList[i].priority && errors.planList[i].priority}
              error={Boolean(touched.planList && errors.planList && touched.planList[i] && errors.planList[i] && touched.planList[i].priority && errors.planList[i].priority)}
              select
              SelectProps={{ native: true }}
            >
              <option
                key={0}
                value={0}
              >
                Select
              </option>
              {dealPriorityOptions && dealPriorityOptions.map((opt) => (
                <option
                  key={opt.key}
                  value={opt.value}
                  disabled={checkDisabledOptions(opt.value, values, 'dp')}
                >
                  {opt.key}
                </option>
              ))}
            </TextField>
          </Grid>
          {i === 0 ? (
            <Grid
              item
              md={2}
              xs={2}
            >
              <Button
                variant="contained"
                size="small"
                color="primary"
                type="button"
                onClick={() => handleAdd(values)}
                startIcon={<PlusIcon />}
              >
                {t('button.add')}
              </Button>

            </Grid>
          ) : null}
          {i !== 0 ? (
            <Grid
              item
              md={1}
              xs={1}
            >
              <IconButton
                onClick={() => handleDelete(i, values, handleChange)}
                color="secondary"
              >
                <TrashIcon fontSize="medium" />
              </IconButton>
            </Grid>
          ) : null}
        </Grid>
      </div>

    )
  }

  useEffect(() => {
    if (itemDetails) {
      if (planList && planList.length) {
        // if plans available in item detail, add to form
        if (itemDetails.planList && itemDetails.planList.length) {
          let plans = [];
          itemDetails.planList.forEach((plan) => {
            if (planList.findIndex((p) => p.value === plan.planId) !== -1) {
              plans.push(plan);
            } else {
              plans.push({ planId: '', planName: '', priority: plan.priority });
              setPlanListError(true);
              setPlanListErrMsg("Some plans are disabled! Either remove them or enable them to save changes.");
            }
          })
          itemDetails.planList = plans;
        } 
        // if no plans available, add dummy plan data to add new plans
        else {
          itemDetails.planList = [{ planId: '', planName: '', priority: 0 }];
          setPlanListError(true);
          setPlanListErrMsg("All associated plans are disabled! Please add new plans to save changes.");
        }
      }
      setInitialValues(itemDetails);
      setIsEdit(true);
    }
  }, [itemDetails]);

  useEffect(() => {

    // set tag priority options
    if (tagList) {
      const tp = [];
      for (let i = 1; i <= tagList.length; i++) {
        tp.push({ key: i, value: i });
      }
      setTagPriorityOptions(tp);
    }

    // set Deal priority options
    if (planList) {
      const dp = [];
      for (let i = 1; i <= planList.length; i++) {
        dp.push({ key: i, value: i });
      }
      setDealPriorityOptions(dp);
    }
  }, [planList, tagList]);

  const handleAdd = (values) => {
    const ini = values;
    setDealList([...dealList, { planId: '', planName: '', priority: 0 }]);
    ini.planList.push({ planId: '', planName: '', priority: 0 });
    setInitialValues(ini);
  };

  const handleDelete = (index, values, handleChange) => {
    const ini = values;
    let removedItems = values.removedPlanIds ? values.removedPlanIds : [];
    ini.planList[index].planId && removedItems.push(ini.planList[index].planId);
    handleChange({
      target: {
        name: `removedPlanIds`,
        value: removedItems
      }
    });
    dealList.splice(index, 1);
    setDealList([...dealList])
    ini.planList.splice(index, 1);;
    setInitialValues(ini);
  };

  const handlePlanChange = (e, values, i, plan, handleChange) => {
    let removedItems = values.removedPlanIds ? values.removedPlanIds : [];
    let addedItems = values.addedPlanIds ? values.addedPlanIds : [];
    if (e.target.value !== '0') {
      const index = values.planList.findIndex((plan) => plan.planId === e.target.value);
      const planIndex = planList.findIndex((plan) => plan.value === e.target.value);
      if (index === -1) {
        handleChange(e);
        handleChange({
          target: {
            name: `planList.${i}.planName`,
            value: planList[planIndex].title
          }
        });
        planList[planIndex].value && addedItems.push(planList[planIndex].value);
        values.planList[i].planId && removedItems.push(values.planList[i].planId);
        handleChange({
          target: {
            name: `removedPlanIds`,
            value: removedItems
          }
        });
        handleChange({
          target: {
            name: `addedPlanIds`,
            value: addedItems
          }
        });
        console.log('addedItems', addedItems, 'removedItems', removedItems);
      }

    } else {
      handleChange({
        target: {
          name: `planList.${i}.planName`,
          value: ''
        }
      });
      handleChange({
        target: {
          name: `planList.${i}.planId`,
          value: ''
        }
      });
    }
  };

  const handlePriorityChange = (e, name, values, handleChange) => {
    const value = parseInt(e.target.value);
    let index = -1;
    if (name === 'priority') {
      if (dealTagList) {
        index = dealTagList && dealTagList.findIndex((tag) => tag.priority === parseInt(e.target.value));
      }
    } else {
      index = values.planList.findIndex((plan) => plan.priority === parseInt(e.target.value));
    }

    if (index === -1) {
      handleChange({
        target: {
          name,
          value: value
        }
      });
    }

  };

  const checkDisabledOptions = (value, values, type) => {
    let index: number;
    if (type === 'deal') {
      index = values.planList && values.planList.findIndex((plan) => plan.planId === value);
    } else if (type === 'dp') {
      index = values.planList && values.planList.findIndex((plan) => plan.priority === parseInt(value));
    } else if (type === 'tag') {
      index = dealTagList && dealTagList.findIndex((tag) => tag.tagId === value);
    } else if (type === 'tp') {
      index = dealTagList && dealTagList.findIndex((tag) => tag.priority === parseInt(value));
    }
    if (index !== -1 && index !== undefined) {
      return true;
    }
    return false;
  };

  const getRequest = (values) => {
    values.planList && values.planList.map((plan) => { plan.priority = parseInt(plan.priority) });
    const req = {
      ...values,
      priority: parseInt(values.priority),
      flipUI: Utils.getBoolean(values.flipUI),
      status: Utils.getBoolean(values.status),
    };
    return req;
  };


  return (
    <>
      <Divider />
      <Grid
        container
        sx={{ my: 1 }}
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
            innerRef={formRef}
            validationSchema={
              Yup
                .object()
                .shape({
                  tagId: Yup.string().required('Tag is required'),
                  priority: Yup.number().test('priority', 'Priority is required', function (value) {
                    if (value === 0) {
                      return false;
                    }
                    return true;
                  }),
                  planList: Yup.array()
                    .min(1, 'At least one deal is required')
                    .of(
                      Yup.object().shape({
                        planId: Yup.string().required('Deal is required'),
                        priority: Yup.number().test('priority', 'Priority is required', function (value) {
                          if (value === 0) {
                            return false;
                          }
                          return true;
                        })
                      }))
                })
            }
            onSubmit={async (values, {
              setErrors,
              setStatus,
              setSubmitting
            }): Promise<void> => {
              try {
                setIsLoading(true);
                console.log('values', values);
                // API request
                let response: any;
                let req: any = getRequest(values);
                if (!values.id) {
                  response = await Asf.user.createDealTag({ ...req, outletId: outletId });
                  console.log(response);
                } else {
                  response = await Asf.user.updateDealTag(req, outletId, values.tagId);
                  console.log(response);
                }
                enqueueSnackbar(response && response.message, {
                  anchorOrigin: {
                    horizontal: 'right',
                    vertical: 'top'
                  },
                  variant: 'success'
                });
                onClose();
                setIsLoading(false);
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
                setIsLoading(false);
              }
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
                <Box width='700px'>
                  <Grid
                    container
                    spacing={3}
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
                        onChange={(value) => handleChange(value)}
                        name="tagId"
                        value={values.tagId}
                        onBlur={handleBlur}
                        helperText={touched.tagId && errors.tagId}
                        error={Boolean(touched.tagId && errors.tagId)}
                        select
                        disabled={isEdit}
                        SelectProps={{ native: true }}
                      >
                        <option
                          key={0}
                          value={0}
                        >
                          Select
                        </option>
                        {tagList && tagList.map((tag) => (
                          <option
                            key={tag.tagName}
                            value={tag.tagId}
                            disabled={checkDisabledOptions(tag.tagId, values, 'tag')}
                          >
                            {tag.tagName}
                          </option>
                        ))}
                      </TextField>
                    </Grid>
                    <Grid
                      item
                      md={3}
                      xs={3}
                    >
                      <TextField
                        fullWidth
                        label="Flip UI"
                        onChange={handleChange}
                        name="flipUI"
                        value={values.flipUI}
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
                      <TextField
                        fullWidth
                        label="Status"
                        onChange={handleChange}
                        name="status"
                        value={values.status}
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
                      <TextField
                        autoComplete="off"
                        fullWidth
                        label="Priority"
                        name="priority"
                        onChange={(e) => handlePriorityChange(e, `priority`, values, handleChange)}
                        value={values.priority}
                        variant="outlined"
                        onBlur={handleBlur}
                        helperText={touched.priority && errors.priority}
                        error={Boolean(touched.priority && errors.priority)}
                        select
                        SelectProps={{ native: true }}
                      >
                        <option
                          key={0}
                          value={0}
                        >
                          Select
                        </option>
                        {tagPriorityOptions.map((opt) => (
                          <option
                            key={opt.key}
                            value={opt.value}
                            disabled={checkDisabledOptions(opt.value, values, 'tp')}
                          >
                            {opt.key}
                          </option>
                        ))}
                      </TextField>
                    </Grid>
                  </Grid>
                  <Typography variant="h6" sx={{ m: 1 }}>Edit Deal and Priority</Typography>
                  <Divider sx={{ mb: 3 }} />
                  {planListError && (
                    <Box
                      sx={{
                        p: 2,
                        mb: 2,
                        borderRadius: 1,
                        backgroundColor: (theme) => 
                          theme.palette.mode === 'dark' 
                            ? 'rgba(255, 193, 7, 0.1)' 
                            : 'rgba(255, 193, 7, 0.08)',
                        border: '1px solid',
                        borderColor: (theme) => 
                          theme.palette.mode === 'dark' 
                            ? 'warning.main' 
                            : 'rgba(255, 193, 7, 0.6)',
                        color: (theme) => 
                          theme.palette.mode === 'dark' 
                            ? 'warning.light' 
                            : 'rgba(255, 152, 0, 0.87)',
                        boxShadow: (theme) => 
                          theme.palette.mode === 'dark' 
                            ? 'none' 
                            : '0 1px 3px rgba(255, 193, 7, 0.12)'
                      }}
                    >
                      <Typography 
                        variant="body2" 
                        sx={{ 
                          display: 'flex', 
                          alignItems: 'center',
                          gap: 1,
                          fontWeight: 500
                        }}
                      >
                        <span style={{ fontSize: '16px' }}>⚠️</span>
                        {planListErrMsg}
                      </Typography>
                    </Box>
                  )}
                  {values.planList && values.planList.map((plan, i) => (
                    <DragItem plan={plan} i={i} values={values} handleBlur={handleBlur} handleChange={handleChange} touched={touched} errors={errors} />
                  ))}
                  <Divider />
                  <Box
                    sx={{
                      float: 'right',
                      m: 2
                    }}
                  >
                    <LoadingButton
                      color="primary"
                      size="large"
                      type="submit"
                      variant="contained"
                      sx={{ width: '125px' }}
                      pending={isLoading}
                    >
                      {t('button.save')}
                    </LoadingButton>
                  </Box>
                </Box>
              </form>
            )}
          </Formik>
        </Grid>
      </Grid>
    </>
  );
};

export default DealTagAssociationForm;