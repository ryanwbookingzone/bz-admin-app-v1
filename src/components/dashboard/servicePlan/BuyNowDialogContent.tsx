import { FormControl, RadioGroup, Grid, FormControlLabel, Radio, Button, Paper, Typography, Divider, InputBase, Avatar, Box } from '@material-ui/core';
import React, { useState, useEffect } from 'react';
import InsertPhotoOutlinedIcon from '@material-ui/icons/InsertPhotoOutlined';
import Iframe from 'react-iframe';

const BuyNowDialogContent = (props: any) => {
  const { setUploadImage, values, handleChange, setMediaType, mediaType } = props;
  const [buyNowImg, setBuyNowImage] = useState<string>('');
  const [buyNowVideo, setBuyNowVideo] = useState<string>('');
  const [invalidImg, setInvalidImg] = useState<boolean>(false);
  // const formRef = useRef(null);
  console.log(values);

  useEffect(() => {
    setMediaType('image');
  }, []);

  const uploadImg = () => {
    if (invalidImg) {
      return (
        <Box
          sx={{
            width: 400,
            height: 200,
            border: 1,
            // borderRadius: 1,
            borderColor: '#E0E0E0',
            display: 'table-cell',
            textAlign: 'center',
            verticalAlign: 'middle',
            backgroundColor: '#E0E0E0'
          }}
        >
          <InsertPhotoOutlinedIcon fontSize="large" opacity={0.5} />
          <Typography
            color="error"
            variant="h6"
          >
            Invalid File Format
          </Typography>
        </Box>
      );
    } if (buyNowVideo) {
      return (
        <Box
          boxShadow={2}
          sx={{ width: '400px', height: '200px' }}
        >
          <Iframe
            url={buyNowVideo}
            width="400px"
            height="200px"
          />
        </Box>
      );
    } if (buyNowImg) {
      return (
        <Box
          boxShadow={2}
          sx={{ width: '400px', height: '200px' }}
          borderRadius={1}
        >
          <Avatar
            variant="square"
            sx={{ width: '100%', height: '200px' }}
          >
            <img
              src={buyNowImg}
              alt="Buy Now"
              style={{ width: '100%', height: '200px' }}
            />
          </Avatar>
        </Box>
      );
    }
    return (
      <Box
        sx={{
          width: 400,
          height: 200,
          border: 1,
          // borderRadius: 1,
          borderColor: '#E0E0E0',
          display: 'table-cell',
          textAlign: 'center',
          verticalAlign: 'middle',
          backgroundColor: '#E0E0E0'
        }}
      >
        <InsertPhotoOutlinedIcon fontSize="large" opacity={0.5} />
        <Typography
          color="textSecondary"
          variant="h6"
        >
          No File Selected
        </Typography>
        <Typography
          color="textSecondary"
          variant="caption"
        >
          Upload a file format for Preview
        </Typography>
      </Box>
    );
  };

  const onRadioChange = (e) => {
    setMediaType(e.currentTarget.value);
    setBuyNowImage('');
    setBuyNowVideo('');
    if (invalidImg) {
      setInvalidImg(false);
    } else {
      setInvalidImg(true);
    }
  };

  const onMediaChange = (e) => {
    if (mediaType === 'image') {
      if (e.target.files[0].name.match(/\.(jpg|jpeg|png|gif)$/)) {
        const objectUrl = URL.createObjectURL(e.target.files[0]);
        setInvalidImg(false);
        setBuyNowImage(objectUrl);
        setUploadImage(objectUrl);
      } else {
        setInvalidImg(true);
        setBuyNowImage('');
        setUploadImage('');
      }
    } else if (mediaType === 'video') {
      setBuyNowVideo(e.target.value);
      console.log('video', setBuyNowVideo);
      handleChange(e);
      setUploadImage(e.target.value);
    }
  };
  return (
    <>
      <FormControl component="fieldset">
        <RadioGroup
          value={mediaType}
          onChange={onRadioChange}
        >
          <Grid
            container
            item
            md={12}
          >
            <Grid
              item
              md={5}
            >
              <FormControlLabel
                name="Image"
                control={<Radio color="primary" />}
                label="Upload Image"
                value="image"
              />
            </Grid>
            <Grid
              item
              md={7}
              sx={{ my: 1 }}
            >
              <label htmlFor="contained-button-file">
                <input
                  accept="image/*"
                  id="contained-button-file"
                  multiple
                  type="file"
                  style={{ display: 'none' }}
                  onChange={onMediaChange}
                />
                <Button
                  variant="contained"
                  color="primary"
                  component="span"
                  size="small"
                  disabled={mediaType !== 'image'}
                >
                  Browse
                </Button>
              </label>
            </Grid>
          </Grid>
          <Grid
            container
            item
            md={12}
          >
            <Grid
              item
              md={5}
            >
              <FormControlLabel
                name="video"
                control={<Radio color="primary" />}
                label="Upload Video"
                value="video"
              />
            </Grid>
            <Grid
              item
              md={7}
            >
              <Paper
                variant="outlined"
                component="form"
                sx={{
                  display: 'flex',
                  alignItems: 'center'
                }}
              >
                <Typography variant="body2" sx={{ m: 1 }}>URL</Typography>
                <Divider orientation="vertical" sx={{ mx: 1, height: 22 }} />
                <InputBase
                  placeholder="Enter video URL"
                  name="videoUrl"
                  value={values.videoUrl}
                  onChange={onMediaChange}
                  disabled={mediaType !== 'video'}
                />
              </Paper>
            </Grid>
          </Grid>
        </RadioGroup>
      </FormControl>
      <Typography
        sx={{ mt: 2, mb: 1 }}
        variant="h6"
      >
        Preview
      </Typography>
      {uploadImg()}
    </>
  );
};

export default BuyNowDialogContent;
