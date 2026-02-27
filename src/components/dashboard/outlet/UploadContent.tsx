import { FormControl, RadioGroup, Grid, FormControlLabel, Radio, Button, Paper, Typography, Divider, InputBase, Avatar, Box, Link } from '@material-ui/core';
import React, { useState, useEffect } from 'react';
import InsertPhotoOutlinedIcon from '@material-ui/icons/InsertPhotoOutlined';
import Iframe from 'react-iframe';
import { Asf } from 'src/services';
import { useSnackbar } from 'notistack';
import { LoadingButton } from '@material-ui/lab';
import RefreshIcon from '@material-ui/icons/RefreshOutlined';
import { flushSync } from 'react-dom';

const UploadContent = (props: any) => {
  const { outletId, detail, handleClose } = props;
  const { enqueueSnackbar } = useSnackbar();
  const [isLoading, setIsLoading] = useState(false);
  const [isImgUpload, setImgUpload] = useState(false);
  const [tnc, setTnc] = useState<string>('');
  const [privacyPolicy, setPrivacyPolicy] = useState<string>('');
  const [refundPolicy, setRefundPolicy] = useState<string>('');
  const [tcUrl, setTcUrl] = useState<string>('');
  const [ppUrl, setPpUrl] = useState<string>('');
  const [rpUrl, setRpUrl] = useState<string>('');
  const [isTcUpload, setIsTcUpload] = useState(false);
  const [isRpUpload, setIsRpUpload] = useState(false);
  const [isPpUpload, setIsPpUpload] = useState(false);

  useEffect(() => {
    if (detail && detail.tnc) {
      setTcUrl(detail.tnc);
      setTnc('Terms & Conditions.pdf');
    }
    if (detail && detail.refundPolicy) {
      setRpUrl(detail.refundPolicy);
      setRefundPolicy('Refund Policy.pdf');
    }
    if (detail && detail.privacyPolicy) {
      setPpUrl(detail.privacyPolicy);
      setPrivacyPolicy('Privacy Policy.pdf');
    }
  }, [])

  const handleUpload = (type, event) => {
    if (type === 'tnc') {
      if (event.target.files[0].type !== 'application/pdf') {
        setTnc('invalid format');
      } else {
        setTnc(event.target.files[0].name);
      }
    } else if (type === 'rp') {
      if (event.target.files[0].type !== 'application/pdf') {
        setRefundPolicy('invalid format');
      } else {
        setRefundPolicy(event.target.files[0].name);
      }
    } else if (type === 'pp') {
      if (event.target.files[0].type !== 'application/pdf') {
        setRefundPolicy('invalid format');
      } else {
        setPrivacyPolicy(event.target.files[0].name);
      }
    }
    if (event.target.files[0].type === 'application/pdf') {
      handleAttachmentUpload(type, event.target.files[0]);
    }
  };

  const handleDelete = (type) => {
    if (type === 'tnc') {
      setTnc('');
      setTcUrl('');
    } else if (type === 'rp') {
      setRefundPolicy('');
      setRpUrl('');
    } else if (type === 'pp') {
      setPrivacyPolicy('');
      setPpUrl('');
    }
  }

  const handleAttachmentUpload = async (type, val) => {
    setImgUpload(true);
    let res;
    try {
      if (type === 'tnc') {
        setIsTcUpload(true);
        res = await Asf.user.getUploadUrl({ fileName: `tc_${outletId}_${new Date().getTime()}.pdf` });
        await Asf.http.uploadPdfAttachment(res.uploadUrl, val);
        setTcUrl(res.targetUrl);
        setIsTcUpload(false);
      }
      if (type === 'rp') {
        setIsRpUpload(true);
        res = await Asf.user.getUploadUrl({ fileName: `rp_${outletId}_${new Date().getTime()}.pdf` });
        await Asf.http.uploadPdfAttachment(res.uploadUrl, val);
        setRpUrl(res.targetUrl);
        setIsRpUpload(false);
      }
      if (type === 'pp') {
        setIsPpUpload(true);
        res = await Asf.user.getUploadUrl({ fileName: `pp_${outletId}_${new Date().getTime()}.pdf` });
        await Asf.http.uploadPdfAttachment(res.uploadUrl, val);
        setPpUrl(res.targetUrl);
        setIsPpUpload(false);
      }
    } catch (error) {
      console.log('Error', error);
      setIsTcUpload(false);
      setIsRpUpload(false);
      setIsPpUpload(false);
    }
    setImgUpload(false);
  };

  const handleUpdateOutlet = async () => {
    setIsLoading(true);
    try {
      if (tnc !== 'invalid format' && privacyPolicy !== 'invalid format' && refundPolicy !== 'invalid format') {
        const response = await Asf.user.updateOutlet({ ...detail, tnc: tcUrl, refundPolicy: rpUrl, privacyPolicy: ppUrl }, detail.businessId, detail.id);
        // setOpenDialog(true);
        enqueueSnackbar(response && response.message, {
          anchorOrigin: {
            horizontal: 'right',
            vertical: 'top'
          },
          variant: 'success'
        });
        handleClose();
      }
    } catch (error) {
      console.log('Error', error);
    }
    setIsLoading(false);
  };

  function showpdf(directory) {
    window.open(directory);
  }

  return (
    <>
      <Box minWidth='550px'>
        <Typography variant="body2" color="textSecondary" sx={{ mb: 1 }}>Please Upload these documents below</Typography>
        <Divider />
        <Grid container spacing={1} md={12} sx={{ my: 2 }} >
          <Grid item md={5}>
            <Typography>Terms and Conditions</Typography>
          </Grid>
          <Grid item md={7}>
            {tnc !== '' ? (
              <>
                <div>
                  {tnc === 'invalid format' ? (
                    <Typography color="error" onClick={() => showpdf(tcUrl)} variant="body1" sx={{ fontSize: '18px', textAlign: 'right', cursor: 'pointer' }}>
                      Only .pdf format supported
                    </Typography>
                  ) : (
                    <>
                      {isTcUpload ? <RefreshIcon color="primary" className="refresh-start" sx={{ float: 'right', ml: 2 }} /> : null}
                      <Typography color="primary" onClick={() => showpdf(tcUrl)} variant="body1" sx={{ fontStyle: "italic", fontSize: '18px', textAlign: 'right', cursor: 'pointer' }}>
                        {tnc}
                      </Typography>
                    </>
                  )}
                </div>
                <div>
                  <Button variant="text" onClick={() => handleDelete('tnc')} sx={{ color: "red", float: 'right' }}>Delete</Button>
                  {/* <Button variant="text" onClick={(event) => handleUpload(event, 'tnc')} color="primary" sx={{ float: 'right' }}>Replace Document</Button> */}
                  <>
                    <label
                      htmlFor="tnc-button"
                      style={{ width: '100%' }}
                    >
                      <input
                        accept="application/pdf"
                        id="tnc-button"
                        multiple
                        type="file"
                        style={{ display: 'none', width: '100%' }}
                        onChange={(event) => handleUpload('tnc', event)}
                      />
                      <Button
                        variant="text"
                        color="primary"
                        component="span"
                        // fullWidth
                        sx={{ float: 'right' }}
                      >
                        Replace Document
                      </Button>
                    </label>
                  </>
                </div>
              </>
            )
              : (
                <>
                  <label
                    htmlFor="tnc-button"
                    style={{ width: '100%' }}
                  >
                    <input
                      accept="application/pdf"
                      id="tnc-button"
                      multiple
                      type="file"
                      style={{ display: 'none', width: '100%' }}
                      onChange={(event) => handleUpload('tnc', event)}
                    />
                    <Button
                      variant="text"
                      color="primary"
                      component="span"
                      // fullWidth
                      sx={{ float: 'right' }}
                    >
                      Upload
                    </Button>
                  </label>
                </>
              )}
          </Grid>
        </Grid>
        <Divider />
        <Grid container spacing={1} md={12} sx={{ my: 2 }} >
          <Grid item md={4}>
            <Typography>Refund Policy</Typography>
          </Grid>
          <Grid item md={8}>
            {refundPolicy !== '' ? (
              <>
                {refundPolicy === 'invalid format' ? (
                  <Typography color="error" onClick={() => showpdf(rpUrl)} variant="body1" sx={{ fontSize: '18px', textAlign: 'right', cursor: 'pointer' }}>
                    Only .pdf format supported
                  </Typography>
                ) : (
                  <>
                    {isRpUpload ? <RefreshIcon color="primary" className="refresh-start" sx={{ float: 'right', ml: 2 }} /> : null}
                    <Typography color="primary" onClick={() => showpdf(rpUrl)} variant="body1" sx={{ fontStyle: "italic", fontSize: '18px', textAlign: 'right', cursor: 'pointer' }}>
                      {refundPolicy}
                    </Typography>
                  </>
                )}
                <div>
                  <Button variant="text" onClick={() => handleDelete('rp')} sx={{ color: "red", float: 'right' }}>Delete</Button>
                  {/* <Button variant="text" color="primary" sx={{ float: 'right' }}>Replace Document</Button> */}
                  <>
                    <label
                      htmlFor="refund-button"
                      style={{ width: '100%' }}
                    >
                      <input
                        accept="application/pdf"
                        id="refund-button"
                        multiple
                        type="file"
                        style={{ display: 'none', width: '100%' }}
                        onChange={(event) => handleUpload('rp', event)}
                      />
                      <Button
                        variant="text"
                        color="primary"
                        component="span"
                        // fullWidth
                        sx={{ float: 'right' }}
                      >
                        Replace Document
                      </Button>
                    </label>
                  </>
                </div>
              </>
            )
              : (
                <>
                  <label
                    htmlFor="refund-button"
                    style={{ width: '100%' }}
                  >
                    <input
                      accept="application/pdf"
                      id="refund-button"
                      multiple
                      type="file"
                      style={{ display: 'none', width: '100%' }}
                      onChange={(event) => handleUpload('rp', event)}
                    />
                    <Button
                      variant="text"
                      color="primary"
                      component="span"
                      // fullWidth
                      sx={{ float: 'right' }}
                    >
                      Upload
                    </Button>
                  </label>
                </>
              )}
          </Grid>
        </Grid>
        <Divider />
        <Grid container spacing={1} md={12} sx={{ my: 2 }} >
          <Grid item md={4}>
            <Typography>Privacy Policy</Typography>
          </Grid>
          <Grid item md={8}>
            {privacyPolicy !== '' ? (
              <>
                {privacyPolicy === 'invalid format' ? (
                  <Typography color="error" onClick={() => showpdf(ppUrl)} variant="body1" sx={{ fontSize: '18px', textAlign: 'right', cursor: 'pointer' }}>
                    Only .pdf format supported
                  </Typography>
                ) : (
                  <>
                    {isPpUpload ? <RefreshIcon color="primary" className="refresh-start" sx={{ float: 'right', ml: 2 }} /> : null}
                    <Typography color="primary" onClick={() => showpdf(ppUrl)} variant="body1" sx={{ fontStyle: "italic", fontSize: '18px', textAlign: 'right', cursor: 'pointer' }}>
                      {privacyPolicy}
                    </Typography>
                  </>
                )}
                <div>
                  <Button
                    variant="text"
                    onClick={() => handleDelete('pp')}
                    sx={{ color: "red", float: 'right' }}
                  >
                    Delete
                  </Button>
                  {/* <Button variant="text" color="primary" sx={{ float: 'right' }}>Replace Document</Button> */}
                  <>
                    <label
                      htmlFor="privacy-button"
                      style={{ width: '100%' }}
                    >
                      <input
                        accept="application/pdf"
                        id="privacy-button"
                        multiple
                        type="file"
                        style={{ display: 'none', width: '100%' }}
                        onChange={(event) => handleUpload('pp', event)}
                      />
                      <Button
                        variant="text"
                        color="primary"
                        component="span"
                        // fullWidth
                        sx={{ float: 'right' }}
                      >
                        Replace Document
                      </Button>
                    </label>
                  </>
                </div>
              </>
            )
              : (
                <>
                  <label
                    htmlFor="privacy-button"
                    style={{ width: '100%' }}
                  >
                    <input
                      accept="application/pdf"
                      id="privacy-button"
                      multiple
                      type="file"
                      style={{ display: 'none', width: '100%' }}
                      onChange={(event) => handleUpload('pp', event)}
                    />
                    <Button
                      variant="text"
                      color="primary"
                      component="span"
                      // fullWidth
                      sx={{ float: 'right' }}
                    >
                      Upload
                    </Button>
                  </label>
                </>
              )}
          </Grid>
        </Grid>
        <Divider />
        <Box
          sx={{
            m: 1, mb: 3
          }}
        >
          <LoadingButton
            color="primary"
            size="medium"
            type="button"
            disabled={isImgUpload}
            onClick={handleUpdateOutlet}
            variant="contained"
            sx={{
              float: 'right'
            }}
            pending={isLoading}
          >
            Save
          </LoadingButton>
        </Box>
      </Box>
    </>
  );
};

export default UploadContent;
