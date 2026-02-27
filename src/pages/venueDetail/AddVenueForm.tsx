import React, { useEffect, useState, useRef } from 'react';
import type { FC } from 'react';
import { useParams, useLocation } from 'react-router-dom';
import type { Location } from 'history';
import * as Yup from 'yup';
import { Formik, useFormikContext } from 'formik';
import { useSnackbar } from 'notistack';
import {
  Box,
  Button,
  Card,
  CardContent,
  FormHelperText,
  Grid,
  IconButton,
  TextField,
  Typography
} from '@material-ui/core';
import { Asf } from 'src/services';
import { Spinner } from 'src/components/common';
// import { venueCategoryJson } from 'src/utils/ServicesJson';
import PlusIcon from '../../icons/Plus';
import TrashIcon from '../../icons/Trash';
import PencilIcon from '../../icons/PencilAlt';
import DeleteDialog from '../../components/common/DeleteDialog';
import { LoadingButton } from '@material-ui/lab';
interface LocationState {
  venueDetail?: any
}

const iniValues = {
  venueCategory: [{
    serviceCategory: '',
    venueType: '',
    serviceDescription: ''
  }],
  totalCount: [{
    venue: '',
    count: 0
  }],
  bookingType: [{
    serviceCategory: '',
    venueType: '',
    serviceDescription: '',
    from: '',
    to: '',
    bookingType: ''
  }],
  submit: null
};

const bookingJson = {
  serviceCategory: '',
  venueType: '',
  serviceDescription: '',
  from: '',
  to: '',
  bookingType: ''
};

const totalCountJson = {
  venue: '',
  count: 0
};

// interface AddVenueFormProps {
//   membershipDetail?: any;
//   planDetail?: any;
// }

const AddVenueForm: FC<any> = () => {
  const { enqueueSnackbar } = useSnackbar();
  const [initialValues, setInitialValues] = useState<any>(iniValues);
  const formik = useFormikContext();
  const location = useLocation() as Location<LocationState>;
  const [isLoading, setIsLoading] = useState(false);
  const [venueCategory, setVenueCategory] = useState([]);
  const [venueTotalCount, setVenueTotalCount] = useState([]);
  const [assignBooking, setAssignBooking] = useState([]);
  const [serviceCategory, setServiceCategory] = useState<any>([]);
  const [serviceDescription, setServiceDescription] = useState<any>([]);
  const [venueType, setVenueType] = useState<any>([]);
  const [totalVenue, setTotalVenue] = useState<any>([]);
  const [isVenueRowDisabled, setIsVenueRowDisabled] = useState<any>([]);
  const [isCountRowDisabled, setIsCountRowDisabled] = useState<any>([]);
  const [isBookingRowDisabled, setIsBookingRowDisabled] = useState<any>([]);
  const [serviceDescriptionOptions, setServiceDescriptionOptions] = useState<any>({});
  const [venueOptions, setVenueOptions] = useState<any>({});
  const [openDialog, setOpenDialog] = useState(false);
  const [totalCountError, setTotalCountError] = useState('');
  const [openEditDialog, setOpenEditDialog] = useState(false);
  const [fromError, setFromError] = useState<boolean>(false);
  const [errorCount, setErrorCount] = useState<string>('');
  const [fromMsg, setFromMsg] = useState<string>('');
  const params: any = useParams();
  const formRef = useRef(null);
  const venueId = location.state?.venueDetail.venueList.id;
  let venueList = location.state?.venueDetail.venueList;
  console.log('venue id = ', venueId);

  useEffect(() => {
    console.log(isVenueRowDisabled);
  }, [isVenueRowDisabled]);

  const updateServiceDescriptionOptions = (serviceCat) => {
    const sdop = {};
    serviceCat.forEach((vc) => {
      if (sdop[vc.serviceCategory]) {
        const vpCat = sdop[vc.serviceCategory];
        if (vpCat.findIndex((v) => v.key.toLowerCase() === vc.serviceDescription.toLowerCase()) === -1) {
          sdop[vc.serviceCategory] = [...sdop[vc.serviceCategory], { key: vc.serviceDescription, value: vc.serviceDescription }];
        }
      } else {
        sdop[vc.serviceCategory] = [{ key: vc.serviceDescription, value: vc.serviceDescription }];
      }
      if (sdop[`${vc.serviceCategory}-${vc.venueType}`]) {
        const vpCat = sdop[`${vc.serviceCategory}-${vc.venueType}`];
        if (vpCat.findIndex((v) => v.key.toLowerCase() === vc.serviceDescription.toLowerCase()) === -1) {
          sdop[`${vc.serviceCategory}-${vc.venueType}`] = [...sdop[`${vc.serviceCategory}-${vc.venueType}`], { key: vc.serviceDescription, value: vc.serviceDescription }];
        }
      } else {
        sdop[`${vc.serviceCategory}-${vc.venueType}`] = [{ key: vc.serviceDescription, value: vc.serviceDescription }];
      }
    })
    return sdop;
  }

  const updateVenueOptions = (serviceCat) => {
    const vp = {};
    serviceCat.forEach((vc) => {
      if (vp[vc.serviceCategory]) {
        const vpCat = vp[vc.serviceCategory];
        if (vpCat.findIndex((v) => v.key.toLowerCase() === vc.venueType.toLowerCase()) === -1) {
          vp[vc.serviceCategory] = [...vp[vc.serviceCategory], { key: vc.venueType, value: vc.venueType }];
        }
      } else {
        vp[vc.serviceCategory] = [{ key: vc.venueType, value: vc.venueType }];
      }
    })
    return vp;
  }

  const updateTotalVenue = (venue) => {
    const tv = [];
    venue && venue.forEach((vc) => {
      if (tv.findIndex((v) => v.key.toLowerCase() === vc.value.toLowerCase()) === -1) {
        tv.push({ key: vc.value, value: vc.value });
      }
    })
    return tv
  }

  const updateVenueType = (serviceCat) => {
    const vt = [];
    serviceCat.forEach((vc) => {
      vt.push({ key: vc.venueType, value: vc.venueType, id: vt.length, type: vc.serviceCategory });
    })
    return vt;
  }

  const updateServiceDescription = (serviceCat) => {
    const sd = [];
    serviceCat.forEach((vc) => {
      sd.push({ key: vc.serviceDescription, value: vc.serviceDescription, id: sd.length, type: vc.serviceCategory, venue: vc.venueType })
    })
    return sd;
  }

  const updateServiceCategory = (serviceCat) => {
    const scat = [];
    serviceCat.forEach((sc, j) => {
      if (scat.findIndex((v) => v.key.toLowerCase() === sc.serviceCategory.toLowerCase()) === -1) {
        scat.push({ key: sc.serviceCategory, value: sc.serviceCategory, id: j });
      }
    })
    return scat;
  }

  const getCorrectDescriptionType = (venueList) => {
    const sdop = venueList.serviceDescriptionOptions;
    const sd = venueList.venueCategory.some((vc) => {
      console.log(sdop[`${vc.serviceCategory}-${vc.venueType}`], sdop[`${vc.serviceCategory}`]);
      if (!sdop[`${vc.serviceCategory}-${vc.venueType}`] || (sdop[`${vc.serviceCategory}`] === undefined)) {
        return true;
      }
    })
    return sd;
  }

  const checkCorrectServiceCategory = (venueList) => {
    const abc = venueList.venueCategory.some((vn, i) => {
      if (venueList.serviceCategory) {
        const ind = venueList.serviceCategory.findIndex((se) => se.key == vn.serviceCategory);
        if (ind === -1) {
          return true;
        }
      } else return true;
    })
    console.log('abc', abc);
    if (abc) {
      const sc = [], sd = [], vp = {};
      venueList.venueCategory.forEach((vc) => {
        if (sc.findIndex((ind) => ind.key === vc.serviceCategory) === -1) {
          sc.push({ key: vc.serviceCategory, value: vc.serviceCategory, id: sc.length });
        }
        if (sd.findIndex((ind) => ind.key === vc.serviceDescription)) {
          sd.push({ key: vc.serviceDescription, value: vc.serviceDescription, id: sd.length, type: vc.serviceCategory })
        }
        if (vp[vc.serviceCategory]) {
          const vpCat = vp[vc.serviceCategory];
          if (vpCat.findIndex((v) => v.key === vc.venueType) === -1) {
            vp[vc.serviceCategory] = [...vp[vc.serviceCategory], { key: vc.venueType, value: vc.venueType }];
          }
        } else {
          vp[vc.serviceCategory] = [{ key: vc.venueType, value: vc.venueType }];
        }
      })
      // setServiceCategory(sc);
      // setServiceDescription(sd);
      // setVenueOptions(vp);
      venueList.serviceCategory = sc;
      venueList.serviceDescription = sd;
      venueList.venueOptions = vp;
      const sdop = {};
      venueList.venueCategory.forEach((vc) => {
        if (sdop[`${vc.serviceCategory}-${vc.venueType}`]) {
          const vpCat = sdop[`${vc.serviceCategory}-${vc.venueType}`];
          if (vpCat.findIndex((v) => v.key === vc.serviceDescription) === -1) {
            sdop[`${vc.serviceCategory}-${vc.venueType}`] = [...sdop[`${vc.serviceCategory}-${vc.venueType}`], { key: vc.serviceDescription, value: vc.serviceDescription }];
          }
        } else {
          sdop[`${vc.serviceCategory}-${vc.venueType}`] = [{ key: vc.serviceDescription, value: vc.serviceDescription }];
        }
      })
      venueList.serviceDescriptionOptions = sdop;
      return venueList;
    } else if (!venueList.serviceDescriptionOptions || getCorrectDescriptionType(venueList)) {
      const sdop = {};
      venueList.venueCategory.forEach((vc) => {
        if (sdop[`${vc.serviceCategory}-${vc.venueType}`]) {
          const vpCat = sdop[`${vc.serviceCategory}-${vc.venueType}`];
          if (vpCat.findIndex((v) => v.key === vc.serviceDescription) === -1) {
            sdop[`${vc.serviceCategory}-${vc.venueType}`] = [...sdop[`${vc.serviceCategory}-${vc.venueType}`], { key: vc.serviceDescription, value: vc.serviceDescription }];
          }
        } else {
          sdop[`${vc.serviceCategory}-${vc.venueType}`] = [{ key: vc.serviceDescription, value: vc.serviceDescription }];
        }
      })
      venueList.venueCategory.forEach((vc) => {
        if (sdop[`${vc.serviceCategory}`]) {
          const vpCat = sdop[`${vc.serviceCategory}`];
          if (vpCat.findIndex((v) => v.key === vc.serviceDescription) === -1) {
            sdop[`${vc.serviceCategory}`] = [...sdop[`${vc.serviceCategory}`], { key: vc.serviceDescription, value: vc.serviceDescription }];
          }
        } else {
          sdop[`${vc.serviceCategory}`] = [{ key: vc.serviceDescription, value: vc.serviceDescription }];
        }
      })
      venueList.serviceDescriptionOptions = sdop;
      return venueList;
    }
    return;
  }

  useEffect(() => {
    console.log('params, formik = ', params, formik);
    console.log(location.state);
    if (venueList && venueList?.length !== 0) {
      // ['createdDate', 'sk', 'pk', 'provider', 'entityType', 'modifiedDate', 'outletId'].forEach((keys) => delete venueList[keys]);
      console.log(venueList);
      const isCorrect = checkCorrectServiceCategory(venueList);
      if (isCorrect) {
        venueList = isCorrect;
      }
      const vt = updateVenueType(venueList.venueCategory);
      const vp = updateVenueOptions(venueList.venueCategory);
      const tv = updateTotalVenue(vt);
      setServiceCategory(venueList.serviceCategory);
      setServiceDescription(venueList.serviceDescription);
      setVenueType(vt);
      setVenueOptions(vp);
      setTotalVenue(tv);
      setAssignBooking(venueList.bookingType);
      setVenueCategory(venueList.venueCategory);
      setVenueTotalCount(venueList.totalCount ? venueList.totalCount : [totalCountJson]);
      venueList.totalCount = venueList.totalCount ? venueList.totalCount : [totalCountJson];
      setServiceDescriptionOptions(venueList.serviceDescriptionOptions);
      setInitialValues(venueList);
    } else {
      iniValues.venueCategory[0].serviceCategory = '';
      setInitialValues(iniValues);
      setAssignBooking(iniValues.bookingType);
      setVenueCategory(iniValues.venueCategory);
      setVenueTotalCount(iniValues.totalCount);
    }
  }, []);

  const bookingTypeOptions = [
    {
      value: 'Reservation',
      label: 'Reservation'
    },
    {
      label: 'Walk-in/Waitlist',
      value: 'Walk-in/Waitlist'
    }
  ];

  const handleAddVenueDetail = async (values: any, setStatus, setSubmitting, setErrors) => {
    console.log(values);
    setIsLoading(true);
    try {
      let res;
      if (values.id) {
        if (values.venueResource) {
          delete values.venueResource;
        }
        res = await Asf.user.updateVenueDetail({ ...values, serviceCategory, serviceDescriptionOptions, venueOptions, serviceDescription, venueType }, params.outletId);
        console.log('response', res);
      } else {
        const val = { ...values, outletId: params.outletId, serviceCategory, serviceDescription, venueType, venueOptions, serviceDescriptionOptions };
        res = await Asf.user.addVenueDetail(val);
        console.log('response', res);
      }
      setIsLoading(false);
      setStatus({ success: true });
      setSubmitting(false);
      setIsLoading(false);
      enqueueSnackbar(res && res.message, {
        anchorOrigin: {
          horizontal: 'right',
          vertical: 'top'
        },
        variant: 'success'
      });
    } catch (error) {
      console.log('Error', error);
      setErrors({ submit: error.message });
      setSubmitting(false);
      setIsLoading(false);
    }
  };

  const handleAssignBooking = (values) => {
    if (!fromError) {
      const ini = values;
      const bookingJson = {
        serviceCategory: '',
        venueType: '',
        serviceDescription: '',
        from: '',
        to: '',
        bookingType: ''
      };
      setAssignBooking([...assignBooking, bookingJson]);
      ini.bookingType.push({
        serviceCategory: '',
        venueType: '',
        serviceDescription: '',
        from: '',
        to: '',
        bookingType: ''
      })
      setInitialValues(ini);
    }
  };

  const handleDeleteBooking = (j) => {
    const ini = formRef.current.values;
    assignBooking.splice(j, 1);
    ini.bookingType.splice(j, 1);
    setInitialValues(ini);
    setAssignBooking([...assignBooking]);
    const isTotalCount = checkTotalCount(ini);
    console.log(isTotalCount);
    if (!isTotalCount) {
      setFromError(false);
    }
  };

  const handleAddvenueCategory = (values) => {
    const ini = values;
    const venueJson = {
      serviceCategory: '',
      venueType: '',
      serviceDescription: ''
    };
    setVenueCategory([...venueCategory, venueJson]);
    ini.venueCategory.push({
      serviceCategory: '',
      venueType: '',
      serviceDescription: ''
    });
    setInitialValues(ini);
  };

  const handleAddVenueCount = (values) => {
    const ini = values;
    setVenueTotalCount([...venueTotalCount, totalCountJson]);
    ini.totalCount.push(totalCountJson);
    setInitialValues(ini);
  };

  const updateAllDetails = (venueCategory) => {
    const sdop = updateServiceDescriptionOptions(venueCategory);
    setServiceDescriptionOptions(sdop);
    const vp = updateVenueOptions(venueCategory);
    setVenueOptions(vp);
    const vt = updateVenueType(venueCategory);
    setVenueType(vt);
    const sd = updateServiceDescription(venueCategory);
    setServiceDescription(sd);
    const sc = updateServiceCategory(venueCategory);
    setServiceCategory(sc);
    const tv = updateTotalVenue(vt);
    setTotalVenue(tv);
  }

  const handleDeleteVenueCategory = (j, values, type) => {
    let key;
    let index;
    if (type === 'deleteVC') {
      key = values.venueCategory[j].serviceCategory;
      index = values.bookingType.findIndex((ind) => ind.serviceCategory === key);
    } else {
      key = values.totalCount[j].venue;
      index = values.bookingType.findIndex((ind) => ind.venueType === key);
    }
    if (key !== '') {
      const ini = values;
      console.log('index = ', index);
      if (index === -1) {
        handlePlanCheck(values.venueCategory[j], j, type);
      } else {
        setOpenDialog(true);
      }
    } else {
      handlePlanCheck(values.venueCategory[j], j, type);
    }
  };

  const handleVenueDelete = (j) => {
    const ini = formRef.current.values;
    venueCategory.splice(j, 1);
    ini.venueCategory.splice(j, 1);
    setInitialValues(ini);
    setVenueCategory([...venueCategory]);
    updateAllDetails(venueCategory);
  }

  const handleDeleteVenueTotalCount = (j) => {
    const ini = formRef.current.values;
    venueTotalCount.splice(j, 1);
    ini.totalCount.splice(j, 1);
    setInitialValues(ini);
    setVenueTotalCount([...venueTotalCount]);
  };

  const handleCancel = () => {
    setOpenDialog(false);
  };

  const handleEditCancel = () => {
    setOpenEditDialog(false);
  };

  const handleServiceCategory = (e, i, handleChange, values) => {
    handleChange(e);
    const val = e.target.value;
    // const temp = serviceCategory;
    const temp = [];
    values.venueCategory[i].serviceCategory = val;
    values.venueCategory.forEach((sc, j) => {
      if (temp.findIndex((v) => v.key.toLowerCase() === sc.serviceCategory.toLowerCase()) === -1) {
        temp.push({ key: sc.serviceCategory, value: sc.serviceCategory, id: j });
      }
    })
    // const index = temp.findIndex((ind) => ind.id === i);
    // if (index === -1) {
    //   temp.push({ key: val, value: val, id: i });
    // } else {
    //   temp[index] = { key: val, value: val, id: i };
    // }
    const pre = temp.findIndex((a) => a.value.toLowerCase() === val.toLowerCase());
    const count = temp.filter((a) => a.value.toLowerCase() === val.toLowerCase()).length;
    if (temp.length > 1 && pre !== -1 && count > 1) {
      console.log(pre);
      temp.splice(pre, 1);
    }
    setServiceCategory(temp);
    values.venueCategory[i].serviceCategory = val;
    const sdop = updateServiceDescriptionOptions(values.venueCategory);
    setServiceDescriptionOptions(sdop);
    const vp = updateVenueOptions(values.venueCategory);
    setVenueOptions(vp);
    const vt = updateVenueType(values.venueCategory);
    setVenueType(vt);
    const sd = updateServiceDescription(values.venueCategory);
    setServiceDescription(sd);
    const tv = updateTotalVenue(vt);
    setTotalVenue(tv);
    console.log(venueCategory);
    console.log('service category =', serviceCategory);
  };

  const handleServiceDescription = (e, i, handleChange, values) => {
    handleChange(e);
    const val = e.target.value;
    const temp = serviceDescription;
    // temp[i] = { key: val, value: val, id: i };
    const index = temp.findIndex((ind) => ind.id === i);
    if (index === -1) {
      temp.push({ key: val, value: val, id: i, type: values.venueCategory[i].serviceCategory, venue: values.venueCategory[i].venueType });
    } else {
      temp[index] = { key: val, value: val, id: i, type: values.venueCategory[i].serviceCategory, venue: values.venueCategory[i].venueType };
    }
    const pre = temp.findIndex((a) => a.value.toLowerCase() === val.toLowerCase());
    const count = temp.filter((a) => a.value.toLowerCase() === val.toLowerCase()).length;
    if (temp.length > 1 && pre !== -1 && count > 1) {
      console.log(pre);
      temp.splice(pre, 1);
    }
    setServiceDescription(temp);
    values.venueCategory[i].serviceDescription = val;
    const sd = updateServiceDescriptionOptions(values.venueCategory);
    setServiceDescriptionOptions(sd);
    console.log('service Description =', serviceDescription);
  };

  const handleVenueType = (e, i, handleChange, values) => {
    handleChange(e);
    const val = e.target.value;
    const temp = venueType;
    // temp[i] = { key: val, value: val };
    const index = temp.findIndex((ind) => ind.id === i);
    if (index === -1) {
      temp.push({ key: val, value: val, id: i, type: values.venueCategory[i].serviceCategory });
    } else {
      temp[index] = { key: val, value: val, id: i, type: values.venueCategory[i].serviceCategory };
    }
    const pre = temp.findIndex((a) => a.value.toLowerCase() === val.toLowerCase() && values.venueCategory[i].serviceCategory === a.type);
    const count = temp.filter((a) => a.value.toLowerCase() === val.toLowerCase() && values.venueCategory[i].serviceCategory === a.type).length;
    if (temp.length > 1 && pre !== -1 && count > 1) {
      console.log(pre);
      temp.splice(pre, 1);
    }
    setVenueType(temp);
    values.venueCategory[i].venueType = val;
    const vp = updateVenueOptions(values.venueCategory);
    setVenueOptions(vp);
    const sd = updateServiceDescriptionOptions(values.venueCategory);
    setServiceDescriptionOptions(sd);
    const tv = updateTotalVenue(temp);
    setTotalVenue(tv);
    console.log('venuetype =', venueType);
  };

  // const handleVenueOptions = (e, booking, i, handleChange) => {
  //   handleChange(e);
  //   setFromError(false);
  //   const venueArray = venueType.filter((ob) => ob.type === booking[i].serviceCategory);
  //   console.log('arr options = ', venueArray);
  //   setVenueOptions(venueArray);
  // };

  const handleTotalCountChange = (e, handleChange, values) => {
    const ini = values.totalCount;
    handleChange(e);
    const index = ini.findIndex((ind) => ind.venue === e.currentTarget.value);
    if (index !== -1) {
      setTotalCountError('duplicate');
    } else {
      setTotalCountError('');
    }
  };

  const checkVenueType = (type) => {
    if (venueType && venueType[0] && venueType[0].type) {
      return venueType;
    } else {
      const vt = updateVenueType(venueCategory);
      return vt;
    }
  };

  const checkVenueCount = (venueType) => {
    const totalCount = formRef.current.values.totalCount;
    const index = totalCount && totalCount.findIndex((ven) => ven.venue === venueType);
    if (totalCount.length && index === -1 && venueType !== "0") {
      setTotalCountError('noCount');
      return true;
    } else {
      setTotalCountError('');
      return false;
    }
  };

  const handleDuplicateRow = (e, booking, i, handleChange, type) => {
    handleChange(e);
    let cat, venue;
    if (type === 'cat') {
      cat = e.target.value;
      venue = booking[i].venueType;
    } else if (type === 'venue') {
      cat = booking[i].serviceCategory;
      venue = e.target.value;
    }
    const arr = booking.filter((ser) => ser.serviceCategory === cat && ser.venueType === venue);
    if (arr && arr.length) {
      arr.sort((a, b) => {
        return a.from - b.from;
      });
      const index = arr.findIndex((ind) => ind.from === booking[i].from);
      console.log(index);
      // if (index !== -1) {
      //   setFromError(true);
      //   setFromMsg(`For Service Category "${cat}" and Venue Type "${venue}", Lanes ${booking[i].from} - ${booking[i].to} are already assigned`);
      // } else {
      //   setFromError(false);
      // }
    }
    if (type === 'cat') {
      if (e.target.value !== '0') {
        // Venue Type Options
        const venueArr = checkVenueType(e.target.value);
        const venueArray = venueArr.filter((ob) => ob.type === e.target.value);
        console.log('arr options = ', venueArray);
        let temp = venueOptions ? venueOptions : [];
        let arr = [];
        venueArray.map((item) => {
          const ind = arr && arr.findIndex((venItem) => venItem.key === item.value);
          if (ind === -1) {
            arr.push({ key: item.value, value: item.value });
          }
        });
        const keys = e.target.value;
        if (temp && temp.length && temp.keys) {
          temp[keys] = [...temp.keys, arr];
        } else {
          temp[keys] = arr;
        }
        console.log(arr);
        setVenueOptions(temp);
        console.log('temp = ', temp.Bowling);
      }
    }
    // Service Description Options
    if (type === 'venue') {
      if (!checkVenueCount(venue)) {
        const descArray = serviceDescription.filter((ob) => ob.type === cat && ob.venue === venue);
        console.log('arr options = ', descArray);
        let tDesc = serviceDescriptionOptions ? serviceDescriptionOptions : {};
        let arrDesc = [];
        descArray.map((item) => {
          arrDesc.push({ key: item.value, value: item.value });
        });
        const keysDesc = cat;
        if (tDesc && tDesc.keysDesc) {
          tDesc[`${cat}-${venue}`] = [...tDesc.keysDesc, arrDesc];
        } else {
          tDesc[`${cat}-${venue}`] = arrDesc;
        }
        console.log(arrDesc);
        setServiceDescriptionOptions(tDesc);
        console.log('tDesc = ', tDesc.Bowling);
      }
    }
  };

  const handleRowDisabled = (row, i, type) => {
    let tempArray;
    if (type === 'cat') {
      tempArray = isVenueRowDisabled;
    } else if (type === 'count') {
      tempArray = isCountRowDisabled;
    } else if (type === 'book') {
      tempArray = isBookingRowDisabled;
    }
    const index = tempArray.findIndex((ind) => ind === i);
    if (index === -1) {
      handlePlanCheck(row, i, type);
    }
  };

  const checkRowDisabled = (i, type) => {
    let tempArray;
    if (type === 'cat') {
      tempArray = isVenueRowDisabled;
    } else if (type === 'count') {
      tempArray = isCountRowDisabled;
    } else if (type === 'book') {
      tempArray = isBookingRowDisabled;
    }
    if (tempArray.length) {
      const index = tempArray.findIndex((ind) => ind === i);
      if (index !== -1) {
        return false;
      } else {
        return true;
      }
    } else {
      return true;
    }
  };

  const checkTotalCount = (values) => {
    let isTotalCount = false;
    const totalCount = values.totalCount;
    const bookingType = values.bookingType;
    bookingType.forEach((booking, i) => {
      const count = totalCount.find((item) => item.venue === booking.venueType);
      if (booking.from > count.count || booking.to > count.count) {
        isTotalCount = true;
      }
    })
    if (isTotalCount) {
      return true;
    } else {
      return false;
    }
  };

  const handleFromChange = (e, booking, i, handleChange, name) => {
    const totalCountArr = formRef.current ? formRef.current.values.totalCount : [];
    const tcount = totalCountArr.find((co) => co.venue === booking[i].venueType);
    const cat = booking[i].serviceCategory;
    const venue = booking[i].venueType;
    const desc = booking[i].serviceDescription;
    if (parseInt(e.target.value) <= parseInt(tcount.count)) {
      const arr = booking.filter((ser) => ser.serviceCategory === cat && ser.venueType === venue);
      if (arr && arr.length > 1) {
        const len = arr.length - 1;
        const index = arr.findIndex((ind) => ind.serviceDescription === desc);
        arr && arr.map((a, i) => {
          if (i !== index) {
            if (a.from <= e.target.value && e.target.value <= a.to) {
              setFromError(true);
              // setErrorCount(name);
              handleChange(e);
              setFromMsg(`For Service Category "${cat}" and Venue Type "${venue}", Venue Type are already assigned`);
              // error = true;
            } else {
              handleChange(e);
              setFromError(false);
              // setErrorCount('');
            }
          }
        })
      } else {
        handleChange(e);
        setFromError(false);
        setErrorCount('');
      }
    } else {
      setFromError(true);
      // setErrorCount(name);
      handleChange(e);
      setFromMsg(`Total Count for venue exceeded`);
    }
  };

  const handlePlanCheck = async (row, i, type) => {
    setIsLoading(true);
    let response;
    let req;
    try {
      if (type === 'deleteTC' || type === 'count') {
        req = { venueCategory: [], venueCount: row.venue };
      } else {
        req = { venueCategory: [row], venueCount: '' };
      }
      response = await Asf.user.checkPlans(req, params.outletId);
      if (response.status === 400) {
        setOpenEditDialog(true);
      } else if (response.status === 200) {
        if (type === 'cat' || type === 'count' || type === 'book') {
          if (type === 'cat') {
            isVenueRowDisabled.push(i);
            setIsVenueRowDisabled(isVenueRowDisabled);
          } else if (type === 'count') {
            isCountRowDisabled.push(i);
            setIsCountRowDisabled(isCountRowDisabled);
          } else if (type === 'book') {
            isBookingRowDisabled.push(i);
            setIsCountRowDisabled(isCountRowDisabled);
          }
        } else if (type === 'deleteVC') {
          handleVenueDelete(i);
        } else if (type === 'deleteBT') {
          handleDeleteBooking(i);
        } else if (type === 'deleteTC') {
          handleDeleteVenueTotalCount(i);
        }
      }
    } catch (error) {
      console.log('Error', error);
      if (error.status === 400) {
        setOpenEditDialog(true);
      }
    }
    setIsLoading(false);
  };

  return (
    <>
      <DeleteDialog
        cancelText="OK"
        // color="error"
        // okText="OK"
        open={openDialog}
        title="Delete Venue Category"
        handleClose={handleCancel}
        // handleOk={handleConfirm}
        icon
      >
        <Grid>Please delete the associated "Booking Type" first to delete this row.</Grid>
      </DeleteDialog>
      <DeleteDialog
        cancelText="OK"
        // color="error"
        // okText="OK"
        open={openEditDialog}
        title="Venue Edit"
        handleClose={handleEditCancel}
        // handleOk={handleConfirm}
        icon
      >
        <Grid>You can not edit/delete the feilds which are associated with existing Buy Now Plan.</Grid>
      </DeleteDialog>
      <Spinner show={isLoading} />
      <Formik
        enableReinitialize
        initialValues={initialValues}
        innerRef={formRef}
        validateOnChange={false}
        validationSchema={
          Yup
            .object()
            .shape({
              venueCategory: Yup.array()
                .of(
                  Yup.object().shape({
                    serviceCategory: Yup.string().required('Required')
                      .matches(/^[aA-zZ0-9\s]+$/, "Special Characters are not allowed"),
                    venueType: Yup.string().required('Required')
                      .matches(/^[aA-zZ0-9\s]+$/, "Special Characters are not allowed"),
                    serviceDescription: Yup.string().required('Required')
                      .matches(/^[aA-zZ0-9\s]+$/, "Special Characters are not allowed"),
                  })
                )
            })
            .shape({
              bookingType: Yup.array()
                .of(
                  Yup.object().shape({
                    serviceCategory: Yup.string().required('Required'),
                    venueType: Yup.string().required('Required'),
                    from: Yup.number()
                      .min(1, 'Must be greater than zero').required('Required'),
                    to: Yup.number()
                      // .min(1, 'Must be greater than zero'),
                      .positive()
                      .min(Yup.ref('from'), "Must be greater than From")
                      .integer()
                      .required('Required'),
                    serviceDescription: Yup.string().required('Required'),
                    bookingType: Yup.string().required('Required'),
                  })
                )
            })
        }
        onSubmit={async (values, {
          setErrors,
          setStatus,
          setSubmitting
        }): Promise<void> => {
          if (fromError || totalCountError) {
            return;
          }
          try {
            console.log('values', values);
            // NOTE: Make API request
            handleAddVenueDetail(values, setStatus, setSubmitting, setErrors);
            setStatus({ success: true });
            setSubmitting(false);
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
          handleSubmit,
          isSubmitting,
          // setFieldValue,
          touched,
          values
        }): JSX.Element => (
          <form
            onSubmit={handleSubmit}
          // {...props}
          >
            <Card>
              <CardContent sx={{ p: 4, paddingBottom: 2 }}>
                {errors.submit && (
                  <Box sx={{ mt: 3 }}>
                    <FormHelperText error>
                      {errors.submit}
                    </FormHelperText>
                  </Box>
                )}
                <Box
                  sx={{
                    float: 'right',
                    // mb: 2
                  }}
                >
                  {/* <Button
                    color="primary"
                    disabled={isSubmitting}
                    size="medium"
                    type="submit"
                    variant="contained"
                  >
                    {venueId ? 'Update' : 'Save'}
                  </Button> */}
                  <LoadingButton
                    color="primary"
                    disabled={isSubmitting}
                    size="medium"
                    type="submit"
                    variant="contained"
                    pending={isLoading}
                  >
                    {venueId ? 'Update' : 'Save'}
                  </LoadingButton>
                </Box>
                <Box
                  sx={{
                    border: 1,
                    borderRadius: 1,
                    borderColor: '#E0E0E0',
                    mt: 6,
                    p: 2
                  }}
                >
                  <Grid
                    container
                    spacing={1}
                  >
                    <Grid
                      item
                      md
                    >
                      <Typography
                        color="textPrimary"
                        variant="subtitle1"
                      >
                        Add Venue Category
                      </Typography>
                    </Grid>
                    <Grid>
                      <Button
                        color="primary"
                        size="small"
                        startIcon={<PlusIcon />}
                        variant="contained"
                        type="button"
                        onClick={() => handleAddvenueCategory(values)}
                        sx={{
                          // ml: 2,
                          my: 1
                        }}
                      >
                        Add Category
                      </Button>
                    </Grid>
                  </Grid>
                  {values.venueCategory && values.venueCategory.map((cat, j) => (
                    <Grid
                      container
                      spacing={1}
                      item
                      md={12}
                      sx={{
                        my: 2
                      }}
                    >
                      <Grid
                        item
                        md={3}
                      // sx={{ ml: 1 }}
                      >
                        <TextField
                          label="Service Category"
                          name={`venueCategory.${j}.serviceCategory`}
                          fullWidth
                          onBlur={handleBlur}
                          error={(touched.venueCategory && errors.venueCategory && touched.venueCategory[j] && errors.venueCategory[j]) ? (Boolean(touched.venueCategory[j].serviceCategory && errors.venueCategory[j].serviceCategory)) : null}
                          helperText={(touched.venueCategory && errors.venueCategory && touched.venueCategory[j] && errors.venueCategory[j]) ? (touched.venueCategory[j].serviceCategory && errors.venueCategory[j].serviceCategory) : null}
                          disabled={checkRowDisabled(j, 'cat')}
                          value={cat.serviceCategory}
                          onChange={(e) => handleServiceCategory(e, j, handleChange, values)}
                        />
                      </Grid>
                      <Grid
                        item
                        md={3}
                      >
                        <TextField
                          fullWidth
                          disabled={checkRowDisabled(j, 'cat')}
                          name={`venueCategory.${j}.venueType`}
                          onBlur={handleBlur}
                          error={(touched.venueCategory && errors.venueCategory && touched.venueCategory[j] && errors.venueCategory[j]) ? (Boolean(touched.venueCategory[j].venueType && errors.venueCategory[j].venueType)) : null}
                          helperText={(touched.venueCategory && errors.venueCategory && touched.venueCategory[j] && errors.venueCategory[j]) ? (touched.venueCategory[j].venueType && errors.venueCategory[j].venueType) : null}
                          value={cat.venueType}
                          onChange={(e) => handleVenueType(e, j, handleChange, values)}
                          variant="outlined"
                          label="Venue Type"
                        />
                      </Grid>
                      <Grid
                        item
                        md={3}
                      >
                        <TextField
                          fullWidth
                          disabled={checkRowDisabled(j, 'cat')}
                          onBlur={handleBlur}
                          error={(touched.venueCategory && errors.venueCategory && touched.venueCategory[j] && errors.venueCategory[j]) ? (Boolean(touched.venueCategory[j].serviceDescription && errors.venueCategory[j].serviceDescription)) : null}
                          helperText={(touched.venueCategory && errors.venueCategory && touched.venueCategory[j] && errors.venueCategory[j]) ? (touched.venueCategory[j].serviceDescription && errors.venueCategory[j].serviceDescription) : null}
                          name={`venueCategory.${j}.serviceDescription`}
                          value={cat.serviceDescription}
                          onChange={(e) => handleServiceDescription(e, j, handleChange, values)}
                          variant="outlined"
                          label="Service Description"
                        />
                      </Grid>
                      <Grid
                        item
                        md={1}
                        sx={{ px: 0, mx: 0 }}
                        container
                      >
                        <Grid
                          md={6}
                        >
                          <IconButton
                            onClick={() => handleRowDisabled(cat, j, 'cat')}
                            color="primary"
                          >
                            <PencilIcon fontSize="medium" />
                          </IconButton>
                        </Grid>
                        {j !== 0 ? (
                          <Grid
                            item
                            md={6}
                            sx={{ px: 0, mx: 0 }}
                          >
                            <IconButton
                              onClick={() => handleDeleteVenueCategory(j, values, 'deleteVC')}
                              color="secondary"
                            >
                              <TrashIcon fontSize="medium" />
                            </IconButton>
                          </Grid>
                        ) : null}
                      </Grid>
                    </Grid>
                  ))}
                </Box>
                <Box
                  sx={{
                    border: 1,
                    borderRadius: 1,
                    borderColor: '#E0E0E0',
                    mt: 4,
                    p: 2
                  }}
                >
                  <Grid
                    container
                    spacing={1}
                  >
                    <Grid
                      item
                      md
                    >
                      <Typography
                        color="textPrimary"
                        variant="subtitle1"
                      >
                        Total Count
                      </Typography>
                      <div><Typography color="error">{totalCountError === 'duplicate' ? 'this Venue Type is already added' : null}</Typography></div>
                    </Grid>
                    <Grid>
                      <Button
                        color="primary"
                        size="small"
                        startIcon={<PlusIcon />}
                        variant="contained"
                        type="button"
                        onClick={() => handleAddVenueCount(values)}
                        sx={{
                          // ml: 2,
                          my: 1
                        }}
                      >
                        Add More
                      </Button>
                    </Grid>
                  </Grid>
                  {values.totalCount && values.totalCount.map((count, j) => (
                    <Grid
                      container
                      spacing={1}
                      item
                      md={12}
                      sx={{
                        my: 2
                      }}
                    >
                      <Grid
                        item
                        md={2}
                      >
                        <TextField
                          fullWidth
                          disabled={checkRowDisabled(j, 'count')}
                          name={`totalCount.${j}.venue`}
                          value={count.venue}
                          onChange={(e) => handleTotalCountChange(e, handleChange, values)}
                          onBlur={handleBlur}
                          error={(touched.totalCount && errors.totalCount && touched.totalCount[j] && errors.totalCount[j]) ? (Boolean(touched.totalCount[j].venue && errors.totalCount[j].venue)) : null}
                          helperText={(touched.totalCount && errors.totalCount && touched.totalCount[j] && errors.totalCount[j]) ? (touched.totalCount[j].venue && errors.totalCount[j].venue) : null}
                          variant="outlined"
                          label="Venue Type"
                          select
                          SelectProps={{ native: true }}
                        >
                          <option
                            key={0}
                            value={0}
                          >
                            Select
                          </option>
                          {totalVenue && totalVenue.map((cat) => (
                            <option
                              key={cat.key}
                              value={cat.value}
                            >
                              {cat.value}
                            </option>
                          ))}
                        </TextField>
                      </Grid>
                      <Grid
                        item
                        md={2}
                      >
                        <TextField
                          fullWidth
                          name={`totalCount.${j}.count`}
                          disabled={checkRowDisabled(j, 'count')}
                          value={count.count}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          error={(touched.totalCount && errors.totalCount && touched.totalCount[j] && errors.totalCount[j]) ? (Boolean(touched.totalCount[j].count && errors.totalCount[j].count)) : null}
                          helperText={(touched.totalCount && errors.totalCount && touched.totalCount[j] && errors.totalCount[j]) ? (touched.totalCount[j].count && errors.totalCount[j].count) : null}
                          variant="outlined"
                          label="Total Count"
                        />
                      </Grid>
                      <Grid
                        item
                        md={1}
                        sx={{ px: 0, mx: 0 }}
                        container
                      >
                        <Grid
                          md={6}
                        >
                          <IconButton
                            onClick={() => handleRowDisabled(count, j, 'count')}
                            color="primary"
                          >
                            <PencilIcon fontSize="medium" />
                          </IconButton>
                        </Grid>
                        <Grid
                          md={6}
                        >
                          {j !== 0 ? (
                            <Grid
                              item
                              md={1}
                              sx={{ px: 0, mx: 0 }}
                            >
                              <IconButton
                                onClick={() => handleDeleteVenueCategory(j, values, 'deleteTC')}
                                color="secondary"
                              >
                                <TrashIcon fontSize="medium" />
                              </IconButton>
                            </Grid>
                          ) : null}
                        </Grid>
                      </Grid>
                    </Grid>
                  ))}
                </Box>
                <Box
                  sx={{
                    border: 1,
                    borderRadius: 1,
                    borderColor: '#E0E0E0',
                    mt: 4,
                    p: 2
                  }}
                >
                  <Grid
                    container
                    spacing={1}
                  >
                    <Grid
                      item
                      md
                    >
                      <Typography
                        color="textPrimary"
                        variant="subtitle1"
                      >
                        Assign Booking Type
                      </Typography>
                      <div><Typography color="error">{fromError ? fromMsg : null}</Typography></div>
                      <div><Typography color="error">{totalCountError === 'noCount' ? 'Please enter the total count of the venue type selected' : null}</Typography></div>
                    </Grid>
                    <Grid>
                      <Button
                        color="primary"
                        size="small"
                        startIcon={<PlusIcon />}
                        variant="contained"
                        type="button"
                        onClick={() => handleAssignBooking(values)}
                        sx={{
                          // ml: 2,
                          my: 1
                        }}
                      >
                        Add More
                      </Button>
                    </Grid>
                  </Grid>
                  {values.bookingType && values.bookingType.map((book, j) => (
                    <Grid
                      container
                      spacing={1}
                      item
                      md={12}
                      sx={{
                        my: 2
                      }}
                    >
                      <Grid
                        item
                        md={2}
                      // sx={{ ml: 1 }}
                      >
                        <TextField
                          label="Service Category"
                          name={`bookingType.${j}.serviceCategory`}
                          // onChange={handleChange}
                          disabled={checkRowDisabled(j, 'book')}
                          onBlur={handleBlur}
                          error={(touched.bookingType && errors.bookingType && touched.bookingType[j] && errors.bookingType[j]) ? (Boolean(touched.bookingType[j].serviceCategory && errors.bookingType[j].serviceCategory)) : null}
                          helperText={(touched.bookingType && errors.bookingType && touched.bookingType[j] && errors.bookingType[j]) ? (touched.bookingType[j].serviceCategory && errors.bookingType[j].serviceCategory) : null}
                          onChange={(e) => handleDuplicateRow(e, values.bookingType, j, handleChange, 'cat')}
                          value={book.serviceCategory}
                          variant="outlined"
                          fullWidth
                          select
                          SelectProps={{ native: true }}
                        >
                          <option
                            key={0}
                            value={0}
                          >
                            Select
                          </option>
                          {serviceCategory && serviceCategory.map((cat) => (
                            <option
                              key={cat.key}
                              value={cat.value}
                            >
                              {cat.value}
                            </option>
                          ))}
                        </TextField>
                      </Grid>
                      <Grid
                        item
                        md={2}
                      >
                        <TextField
                          fullWidth
                          name={`bookingType.${j}.venueType`}
                          disabled={checkRowDisabled(j, 'book')}
                          value={book.venueType}
                          onChange={(e) => handleDuplicateRow(e, values.bookingType, j, handleChange, 'venue')}
                          onBlur={handleBlur}
                          error={(touched.bookingType && errors.bookingType && touched.bookingType[j] && errors.bookingType[j]) ? (Boolean(touched.bookingType[j].venueType && errors.bookingType[j].venueType)) : null}
                          helperText={(touched.bookingType && errors.bookingType && touched.bookingType[j] && errors.bookingType[j]) ? (touched.bookingType[j].venueType && errors.bookingType[j].venueType) : null}
                          variant="outlined"
                          label="Venue Type"
                          select
                          SelectProps={{ native: true }}
                        >
                          <option
                            key={0}
                            value={0}
                          >
                            Select
                          </option>
                          {venueOptions && venueOptions[book.serviceCategory] && venueOptions[book.serviceCategory].map((cat) => (
                            <option
                              key={cat.key}
                              value={cat.value}
                            >
                              {cat.value}
                            </option>
                          ))}
                        </TextField>
                      </Grid>
                      <Grid
                        item
                        md={1}
                      // sx={{ ml: 1 }}
                      >
                        <TextField
                          label="From"
                          name={`bookingType.${j}.from`}
                          fullWidth
                          disabled={totalCountError === 'noCount' || checkRowDisabled(j, 'book')}
                          type="number"
                          value={book.from}
                          onChange={(e) => handleFromChange(e, values.bookingType, j, handleChange, `bookingType.${j}.from`)}
                          onBlur={handleBlur}
                          error={(touched.bookingType && errors.bookingType && touched.bookingType[j] && errors.bookingType[j]) ? (Boolean(touched.bookingType[j].from && errors.bookingType[j].from)) : null}
                          helperText={(touched.bookingType && errors.bookingType && touched.bookingType[j] && errors.bookingType[j]) ? (touched.bookingType[j].from && errors.bookingType[j].from) : null}
                          InputProps={{
                            inputProps: {
                              min: 1
                            }
                          }}
                        />
                      </Grid>
                      <Grid
                        item
                        md={1}
                      // sx={{ ml: 1 }}
                      >
                        <TextField
                          label="To"
                          name={`bookingType.${j}.to`}
                          fullWidth
                          value={book.to}
                          type="number"
                          disabled={totalCountError === 'noCount' || checkRowDisabled(j, 'book')}
                          // onChange={handleChange}
                          onChange={(e) => handleFromChange(e, values.bookingType, j, handleChange, `bookingType.${j}.to`)}
                          onBlur={handleBlur}
                          error={(touched.bookingType && errors.bookingType && touched.bookingType[j] && errors.bookingType[j]) ? (Boolean(touched.bookingType[j].to && errors.bookingType[j].to)) : null}
                          helperText={(touched.bookingType && errors.bookingType && touched.bookingType[j] && errors.bookingType[j]) ? (touched.bookingType[j].to && errors.bookingType[j].to) : null}
                          InputProps={{
                            inputProps: {
                              min: 1
                            }
                          }}
                        />
                      </Grid>
                      <Grid
                        item
                        md={2}
                      >
                        <TextField
                          fullWidth
                          name={`bookingType.${j}.serviceDescription`}
                          value={book.serviceDescription}
                          onChange={handleChange}
                          disabled={checkRowDisabled(j, 'book')}
                          onBlur={handleBlur}
                          error={(touched.bookingType && errors.bookingType && touched.bookingType[j] && errors.bookingType[j]) ? (Boolean(touched.bookingType[j].serviceDescription && errors.bookingType[j].serviceDescription)) : null}
                          helperText={(touched.bookingType && errors.bookingType && touched.bookingType[j] && errors.bookingType[j]) ? (touched.bookingType[j].serviceDescription && errors.bookingType[j].serviceDescription) : null}
                          variant="outlined"
                          label="Service Description"
                          select
                          SelectProps={{ native: true }}
                        >
                          <option
                            key={0}
                            value={0}
                          >
                            Select
                          </option>
                          {serviceDescriptionOptions && serviceDescriptionOptions[`${book.serviceCategory}-${book.venueType}`] && serviceDescriptionOptions[`${book.serviceCategory}-${book.venueType}`].map((cat) => (
                            <option
                              key={cat.key}
                              value={cat.value}
                            >
                              {cat.value}
                            </option>
                          ))}
                        </TextField>
                      </Grid>
                      <Grid
                        item
                        md={2}
                      >
                        <TextField
                          fullWidth
                          name={`bookingType.${j}.bookingType`}
                          label="Booking Type"
                          value={book.bookingType}
                          onBlur={handleBlur}
                          disabled={checkRowDisabled(j, 'book')}
                          error={(touched.bookingType && errors.bookingType && touched.bookingType[j] && errors.bookingType[j]) ? (Boolean(touched.bookingType[j].bookingType && errors.bookingType[j].bookingType)) : null}
                          helperText={(touched.bookingType && errors.bookingType && touched.bookingType[j] && errors.bookingType[j]) ? (touched.bookingType[j].bookingType && errors.bookingType[j].bookingType) : null}
                          variant="outlined"
                          onChange={handleChange}
                          select
                          SelectProps={{ native: true }}
                        >
                          <option
                            key={0}
                            value={0}
                          >
                            Select
                          </option>
                          {bookingTypeOptions.map((option) => (
                            <option
                              key={option.value}
                              value={option.value}
                            >
                              {option.label}
                            </option>
                          ))}
                        </TextField>
                      </Grid>
                      <Grid
                        item
                        md={1}
                        sx={{ px: 0, mx: 0 }}
                        container
                      >
                        <Grid
                          md={6}
                        >
                          <IconButton
                            onClick={() => handleRowDisabled(book, j, 'book')}
                            color="primary"
                          >
                            <PencilIcon fontSize="medium" />
                          </IconButton>
                        </Grid>
                        {j !== 0 ? (
                          <Grid
                            item
                            md={6}
                            sx={{ px: 0, mx: 0 }}
                          >
                            <IconButton
                              onClick={() => handlePlanCheck(book, j, 'deleteBT')}
                              color="secondary"
                            >
                              <TrashIcon fontSize="medium" />
                            </IconButton>
                          </Grid>
                        ) : null}
                      </Grid>
                    </Grid>
                  ))}
                </Box>
              </CardContent>
            </Card>
          </form>
        )}
      </Formik>
    </>
  );
};
export default AddVenueForm;