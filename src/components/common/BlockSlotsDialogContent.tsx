import { Box, Card, Grid, Typography, Table, TableHead, TableBody, TableRow, TableCell, Divider, FormControl, FormControlLabel, Radio, RadioGroup, Accordion, AccordionDetails, AccordionSummary, Checkbox, IconButton, Tooltip, Button, Skeleton, FormHelperText } from '@material-ui/core';
import { Formik } from 'formik';
import React, { useState, FC, useRef, useEffect } from 'react';
import moment from 'moment';
import { LoadingButton } from '@material-ui/lab';
import BlockSlotForm from './BlockSlotForm';
import { Asf } from 'src/services';
import { useSnackbar } from 'notistack';
import ExpandMoreIcon from '@material-ui/icons/ExpandMore';
import DeleteIcon from '@material-ui/icons/Delete';
import FilterListIcon from '@material-ui/icons/FilterList';
import { nanoid } from 'nanoid'
import * as Yup from 'yup';
import { blockInitialValues } from 'src/utils/InitialValues';
import { useSelector } from 'src/store';

const iniValues = blockInitialValues;

const BlockSlotsDialogContent: FC<any> = (props) => {
  const { venueList, blockedSlotList, outletId, getBlockedSlotList, date, isBlocksLoading } = props;
  const { enqueueSnackbar } = useSnackbar();
  const formRef = useRef(null);
  const [initialValues, setInitialValues] = useState<any>(iniValues);
  const [action, setAction] = useState<string>('view');
  const [expanded, setExpanded] = useState<string | false>(false);
  const [selectedRow, setSelectedRow] = useState<any>([]);
  const [selectedGroup, setSelectedGroup] = useState<any>([]);
  const [selectAll, setSelectAll] = useState<boolean>(false);
  const [groupedSlots, setGroupedSlots] = useState<any>([]);
  const [singleSlots, setSingleSlots] = useState<any>([]);
  const [groupList, setGroupList] = useState<any>(undefined);
  const [edit, setEdit] = useState<boolean>(false);
  const { isMobile } = useSelector((state) => state.calendar);

  useEffect(() => {
    if (blockedSlotList && blockedSlotList.length) {
      let gs = [];
      let ss = [];
      let group = [];
      blockedSlotList.map((slot) => {
        // if (slot.groupId) {
        //   if (gs[slot.groupId]) {
        //     gs[slot.groupId] = [...gs[slot.groupId], { ...slot }];
        //   } else {
        //     gs[slot.groupId] = [{ ...slot }];
        //     group.push({ title: slot.title, resource: slot.resource, from: slot.from, to: slot.to, groupId: slot.groupId, id: slot.blockId });
        //   }
        // } else {
        //   ss.push(slot);
        // }

        if (slot.groupId && slot.entityType === 'multi-block') {
          group.push(slot);
        } else {
          ss.push(slot);
        }

      });
      // setGroupedSlots(gs);
      setSingleSlots(ss);
      setGroupList(group);
    }
  }, [blockedSlotList]);

  const handleAccordionChange = (panel: string) => (event: React.SyntheticEvent, isExpanded: boolean) => {
    setExpanded(isExpanded ? panel : false);
  };

  const checkSelected = (id: string, group?: string) => {
    let index: number;
    if (group) {
      index = selectedGroup && selectedGroup.findIndex((row) => row === id);
    } else {
      index = selectedRow && selectedRow.findIndex((row) => row.id === id);
    }
    if (index !== -1) {
      return true;
    }
    return false;
  };

  const onSelectAll = (event) => {
    if (event.target.checked) {
      let ss = [];
      let ms = [];
      singleSlots && singleSlots.map((slot) => {
        ss.push({ date: slot.date, serviceCategory: slot.serviceCategory, resource: slot.resource, resourceId: slot.resourceId, id: slot.id });
      });
      groupList && groupList.length && groupList.map((slot) => {
        ms.push(slot.blockId);
      })
      setSelectedRow(ss);
      setSelectedGroup(ms);
      setSelectAll(true);
    } else {
      setSelectedRow([]);
      setSelectedGroup([]);
      setSelectAll(false);
    }
  };

  const onSelectRow = (event, slot) => {
    if (event.target.checked) {
      selectedRow.push({ date: slot.date, serviceCategory: slot.serviceCategory, resource: slot.resource, resourceId: slot.resourceId, id: slot.id });
      setSelectedRow([...selectedRow]);
      // setSelectedGroup([]);
    } else {
      const index = selectedRow.findIndex((row) => row.id === slot.id);
      if (index !== -1) {
        selectedRow.splice(index, 1);
        setSelectedRow([...selectedRow]);
      }
    }
  };

  const onSelectAccordion = (event: any, groupId: string, id: string) => {
    if (event.target.checked) {
      selectedGroup.push(id);
      // groupedSlots && groupedSlots[groupId] && groupedSlots[groupId].forEach((slot) => {
      //   selectedRow.push({ date: slot.date, serviceCategory: slot.serviceCategory, resourceId: slot.resourceId, resource: slot.resource, id: slot.blockId, groupId: slot.groupId });
      // });
      // setSelectedRow([]);
      setSelectedGroup([...selectedGroup]);
    } else {
      const index = selectedGroup.findIndex((row) => row === id);
      if (index !== -1) {
        selectedGroup.splice(index, 1);
        // setSelectedGroup([]);
        // let ind = selectedRow.findIndex((slot) => ((slot === id)));
        // selectedRow.splice(ind, 1);
        setSelectedGroup([...selectedGroup]);
      }
    }
  };

  const handleUnblockSlots = async () => {
    try {
      let response;
      let req = {
        //for single blocks
        blocks: selectedRow,
        //for N blocks
        blockIds: selectedGroup,
        outletId: outletId
      }
      response = await Asf.user.deleteMultipleBlockedSlot(req);
      console.log(response);
      setSelectedGroup([]);
      setSelectedRow([]);
      enqueueSnackbar(response && response.message, {
        anchorOrigin: {
          horizontal: 'right',
          vertical: 'top'
        },
        variant: 'success'
      });
      getBlockedSlotList(outletId);
    } catch (error) {
      console.log(error);
      enqueueSnackbar(error && error.message, {
        anchorOrigin: {
          horizontal: 'right',
          vertical: 'top'
        },
        variant: 'error'
      });
    }
  };

  const handleEdit = (id) => {
    setAction('add');
    setEdit(true);
    const tempSlot = blockedSlotList.find((sl) => sl.groupId === id);
    const parsed = JSON.parse(JSON.stringify(tempSlot));
    if (tempSlot) {
      setInitialValues({ blockedSlots: [parsed] });
    }
  };

  const handleViewChange = (name: string) => {
    setAction(name);
    setEdit(false);
    setInitialValues(iniValues);
  };

  const checkValidationForRepeat = (values, setErrors) => {
    let err: boolean = true;
    values.blockedSlots.forEach((block) => {
      if (block.isRepeat) {
        if (!block.repeat.days.length) {
          setErrors({ submit: "Days is required for Repeat Schedule." });
          err = false;
        } else if (!block.repeat.days.endDate && !block.repeat.endDate) {
          setErrors({ submit: "start date and end date is required for Repeat Schedule." });
          err = false;
        }
      }
    })
    return err;
  };

  return (
    <>
      <Formik
        enableReinitialize
        initialValues={initialValues}
        validationSchema={
          Yup
            .object()
            .shape({
              blockedSlots: Yup.array()
                .of(
                  Yup.object().shape({
                    date: Yup.date().typeError('Invalid Time'),
                    start: Yup.date().typeError('Invalid Time'),
                    end: Yup.date().typeError('Invalid Time'),
                    resource: Yup.string().test('resource', 'Resource is required', function (value) {
                      if (!value || value === "0") {
                        return false;
                      }
                      return true;
                    }),
                    serviceCategory: Yup.string().test('serviceCategory', 'Service Category is required', function (value) {
                      if (!value || value === "0") {
                        return false;
                      }
                      return true;
                    }),
                    from: Yup.string().test('from', 'Resource Range is required', function (value) {
                      if (!value || value === "0") {
                        return false;
                      }
                      return true;
                    }),
                    to: Yup.string().test('to', 'Resource Range is required', function (value) {
                      if (!value || value === "0") {
                        return false;
                      }
                      return true;
                    })
                  }))
            })
        }
        innerRef={formRef}
        onSubmit={async (values, {
          setStatus,
          setErrors,
          setSubmitting
        }): Promise<void> => {
          try {
            //api call
            if (values) {
              if (!checkValidationForRepeat(values, setErrors)) {
                return;
              } else {
                let response;
                let slots = values.blockedSlots;
                slots.map((slot) => {
                  slot.from = parseInt(slot.from);
                  slot.to = parseInt(slot.to);
                  slot.date = moment(slot.date).format('YYYYMMDD');
                  slot.groupId = nanoid();
                });
                const req = {
                  blocks: slots,
                  outletId
                };
                if (edit) {
                  response = await Asf.user.updateMultipleBlockedSlot(req, outletId, slots[0].blockId);
                } else {
                  response = await Asf.user.blockMultipleSlots(req);
                }
                console.log(response);
                getBlockedSlotList(outletId);
                setAction('view');
                enqueueSnackbar(response && response.message, {
                  anchorOrigin: {
                    horizontal: 'right',
                    vertical: 'top'
                  },
                  variant: 'success'
                });
              }
            }
          } catch (err) {
            console.error(err);
            enqueueSnackbar(err && err.message, {
              anchorOrigin: {
                horizontal: 'right',
                vertical: 'top'
              },
              variant: 'error'
            });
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
          handleSubmit,
          isSubmitting,
          setFieldValue,
          touched,
          values
        }): JSX.Element => (
          <form
            onSubmit={handleSubmit}
          // {...props}
          >

            <Box 
              width={isMobile ? "100%" : "60vw"} 
              height={isMobile ? "70vh" : "60vh"} 
              sx={{ mb: '16px' }}
            >
              <Divider />
              <Grid item md={10}>
                <FormControl>
                  <RadioGroup
                    row
                    aria-labelledby="demo-radio-buttons-group-label"
                    name="action"
                    value={action}
                    onChange={handleChange}
                  >
                    <FormControlLabel value={'view'} control={<Radio color='primary' onChange={() => handleViewChange('view')} />} label="View Blocked Slots" />
                    <FormControlLabel value={'add'} control={<Radio color='primary' onChange={() => handleViewChange('add')} />} label="Block Multiple Slots" />
                  </RadioGroup>
                </FormControl>
              </Grid>
              {action === 'add' ?
                <>
                  {errors.submit && (
                    <Box sx={{ mt: 3, ml: 2 }}>
                      <FormHelperText error>
                        {errors.submit}
                      </FormHelperText>
                    </Box>
                  )}
                  <BlockSlotForm values={values} handleChange={handleChange} venueOptions={venueList && venueList.venueOptions} serviceOptions={venueList && venueList.serviceCategory} bookingType={venueList && venueList.bookingType} isSubmitting={isSubmitting} date={date} handleblur={handleBlur} errors={errors} touched={touched} setFieldValue={setFieldValue} edit={edit} handleChangeValues={(values) => setInitialValues(values)} />
                </> : null}
              {action === 'view' ?
                <>
                  {!isBlocksLoading ?
                    <>
                      <Grid container item>
                        <Grid item md={10} sm={10}>
                          <Typography sx={{ mt: 2, mb: 2 }} variant="body1" color="textPrimary">
                            {blockedSlotList && blockedSlotList.length ? 'You can remove the slots you have blocked today' : 'No slots are blocked!'}
                          </Typography>
                        </Grid>
                        <Grid item md={2} sm={2}>
                          {selectedRow.length > 0 || selectedGroup.length > 0 ? (
                            <Tooltip title="Delete Selected">
                              <IconButton style={{ float: 'right' }} onClick={handleUnblockSlots}>
                                <DeleteIcon color="error" />
                              </IconButton>
                            </Tooltip>
                          ) : (
                            // <Tooltip title="Filter List">
                            //   <IconButton style={{ float: 'right'}}>
                            //     <FilterListIcon />
                            //   </IconButton>
                            // </Tooltip>
                            null
                          )}
                        </Grid>
                      </Grid>
                      <Table>
                        {blockedSlotList && blockedSlotList.length > 0 ? (
                          <TableHead sx={{ margin: 0 }}>
                            <TableCell padding="checkbox" className='no-border-bottom'>
                              <Checkbox
                                color="primary"
                                // indeterminate={selectedRow.length > 0 && selectedRow.len}
                                checked={selectAll}
                                onChange={(event) => onSelectAll(event)}
                                inputProps={{
                                  'aria-label': 'select all',
                                }}
                              />
                            </TableCell>
                            <TableCell width='20%' className='no-border-bottom'>Services</TableCell>
                            <TableCell width='15%' className='no-border-bottom'>Date</TableCell>
                            <TableCell width='15%' className='no-border-bottom'>From</TableCell>
                            <TableCell width='15%' className='no-border-bottom'>To</TableCell>
                            <TableCell width='30%' className='no-border-bottom'>Description</TableCell>
                            <TableCell width='5%' className='no-border-bottom'></TableCell>
                          </TableHead>
                        ) : null}
                      </Table>
                      {blockedSlotList && blockedSlotList.length > 0 ? (
                        <>
                          <Table>
                            <TableBody>
                              {singleSlots && singleSlots.length > 0 && singleSlots.map((slot, index) => (
                                <TableRow>
                                  <TableCell padding="checkbox" className='no-border-bottom'>
                                    <Checkbox
                                      color="primary"
                                      checked={checkSelected(slot.id)}
                                      onChange={(event) => onSelectRow(event, slot)}
                                    // inputProps={{
                                    //   'aria-labelledby': labelId,
                                    // }}
                                    />
                                  </TableCell>
                                  <TableCell width='20%' className='no-border-bottom'>{slot.resourceId} Blocked</TableCell>
                                  <TableCell width='15%' className='no-border-bottom'>{moment(slot.date).format('MM/DD/YYYY')}</TableCell>
                                  <TableCell width='15%' className='no-border-bottom'>{moment(slot.start).format('h:mm a')}</TableCell>
                                  <TableCell width='15%' className='no-border-bottom'>{moment(slot.end).format('h:mm a')}</TableCell>
                                  <TableCell width='30%' className='no-border-bottom'>{slot.title}</TableCell>
                                  <TableCell width='5%' className='no-border-bottom'></TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                          <Table>
                            <TableBody>
                              {groupList && groupList.length > 0 && groupList.map((slot, index) => (
                                <>
                                  <Accordion expanded={expanded === slot.groupId} onChange={handleAccordionChange(slot.groupId)}>
                                    <AccordionSummary
                                      expandIcon={<ExpandMoreIcon />}
                                    >
                                      <Checkbox
                                        color="primary"
                                        checked={checkSelected(slot.blockId, 'group')}
                                        onChange={(event) => onSelectAccordion(event, slot.groupId, slot.blockId)}
                                      />
                                      <Typography sx={{ width: '88%', flexShrink: 0, mt: '8px' }}>
                                        {slot.title ? slot.title : `${slot.resource} ${slot.from} - ${slot.to} Blocked`}
                                      </Typography>
                                      <Button variant="text" color="primary" onClick={() => { handleEdit(slot.groupId) }} sx={{ width: '5%', flexShrink: 0, float: 'right' }}>
                                        Edit
                                      </ Button>
                                    </AccordionSummary>
                                    {/* {groupedSlots[slot.groupId].map((sl) => (
                                        <TableRow sx={{ ml: '46px'}}>
                                          <TableCell padding="checkbox" className='no-border-bottom'>
                                            {/* <Checkbox
                                              color="primary"
                                              checked={checkSelected(sl.id)}
                                              onChange={(event) => onSelectRow(event, sl)}
                                            // inputProps={{
                                            //   'aria-labelledby': labelId,
                                            // }}
                                            /> */}
                                    {/* </TableCell>
                                    <TableCell width='20%' className='no-border-bottom'>{sl.resourceId} Blocked</TableCell>
                                    <TableCell width='15%' className='no-border-bottom'>{moment(sl.date).format('MM/DD/YYYY')}</TableCell>
                                    <TableCell width='15%' className='no-border-bottom'>{moment(sl.start).format('h:mm a')}</TableCell>
                                    <TableCell width='15%' className='no-border-bottom'>{moment(sl.end).format('h:mm a')}</TableCell>
                                    <TableCell width='30%' className='no-border-bottom'>{sl.title}</TableCell>
                                    <TableCell width='5%' className='no-border-bottom'></TableCell>
                                  </TableRow> */}
                                    {/* ))} */}

                                    <TableRow>
                                      <TableCell sx={{ pl: '46px' }} padding="checkbox" className='no-border-bottom'></TableCell>
                                      <TableCell width='20%' className='no-border-bottom'>{slot.resource} {slot.from}-{slot.to}</TableCell>
                                      <TableCell width='15%' className='no-border-bottom'>{moment(slot.date).format('MM/DD/YYYY')}</TableCell>
                                      <TableCell width='15%' className='no-border-bottom'>{moment(slot.start).format('h:mm a')}</TableCell>
                                      <TableCell width='15%' className='no-border-bottom'>{moment(slot.end).format('h:mm a')}</TableCell>
                                      <TableCell width='30%' className='no-border-bottom'>{slot.title}</TableCell>
                                      <TableCell width='5%' className='no-border-bottom'></TableCell>
                                    </TableRow>
                                    {slot.isRepeat ?
                                      <TableRow>
                                        <TableCell sx={{ pl: '46px' }} padding="checkbox" className='no-border-bottom'></TableCell>
                                        <TableCell width='5%' className='no-border-bottom'></TableCell>
                                        <TableCell width='5%' className='no-border-bottom'></TableCell>
                                        <TableCell width='5%' className='no-border-bottom'>{moment(slot.repeat.startDate).format('MM/DD/YYYY')}</TableCell>
                                        <TableCell width='5%' className='no-border-bottom'>{moment(slot.repeat.endDate).format('MM/DD/YYYY')}</TableCell>
                                        <TableCell width='5%' className='no-border-bottom'>{slot.repeat.days.map((day, i) => (`${i !== 0 ? ', ' : ''}` + day.title))}</TableCell>
                                      </ TableRow>
                                      : null}
                                  </Accordion>
                                </>
                              ))}
                            </TableBody>
                          </Table>
                        </>
                      ) : null}
                    </> 
                    : <Skeleton 
                      variant="rectangular" 
                      width={isMobile ? "100%" : "60vw"} 
                      height={isMobile ? "70vh" : "60vh"}  
                      style={{ 'marginBottom': '10px' }} 
                    />}
                </>
                : null}
            </Box>
          </form>
        )
        }
      </Formik >
    </>
  );
};

export default BlockSlotsDialogContent;