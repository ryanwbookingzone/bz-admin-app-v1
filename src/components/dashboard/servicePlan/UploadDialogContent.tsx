import { FormControl, RadioGroup, Grid, FormControlLabel, Radio, Button, Paper, Typography, Divider, InputBase, Avatar, Box } from '@material-ui/core';
import React, { useState, useEffect } from 'react';
import InsertPhotoOutlinedIcon from '@material-ui/icons/InsertPhotoOutlined';
import Iframe from 'react-iframe';

const BuyNowDialogContent = (props: any) => {
  const { setUploadImage, values, handleChange, setMediaType, mediaType, setUploadMedia, buyNowImage, fullBuyNowImage, lastBrowsed, setLastBrowsed, showFullImage } = props;
  const [buyNowImg, setBuyNowImg] = useState<string>('');
  const [fullBuyNowImg, setFullBuyNowImg] = useState<string>('');
  const [buyNowVideo, setBuyNowVideo] = useState<string>('');
  const [invalidImg, setInvalidImg] = useState<boolean>(false);
  // const [mediaType, setMediaType] = useState(mediaType);
  
  // const formRef = useRef(null);
  console.log(values);

  useEffect(() => {
    
    if (values.videoUrl) {
      // setMediaType('video');
      setBuyNowVideo(values.videoUrl);
    }
  }, []);

  useEffect(() => {
    if (buyNowImage) {
      setBuyNowImg(buyNowImage);
    }
  }, [buyNowImage]);

  useEffect(() => {
    if (fullBuyNowImage) {
      setFullBuyNowImg(fullBuyNowImage);
    }
  }, [fullBuyNowImage]);

  const imagePreview = (invalid, buyNowVid, buyNow, fullBuyNow) => {
    if (invalid) {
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
    } if (buyNowVid && mediaType === 'video') {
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
    } if (buyNow && mediaType === 'image') {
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
              src={buyNow}
              alt="Buy Now"
              style={{ width: '100%', height: '200px' }}
            />
          </Avatar>
        </Box>
      );
    }
    if (fullBuyNow && mediaType === 'fullImage') {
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
              src={fullBuyNow}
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
    // setBuyNowImg('');
    if (e.currentTarget.value === 'video') {
      if (values.videoUrl) {
        setBuyNowVideo(values.videoUrl);
      } else {
        setBuyNowVideo('');
      }
      setBuyNowImg('');
    } else {
      // if (buyNowImg) {
      //   setBuyNowImg(buyNowImg);
      // } else if (mediaType === 'image' && values.imageUrl ) {
      if (e.currentTarget.value === 'image') {
        setFullBuyNowImg('');
        if (lastBrowsed && e.currentTarget.value === lastBrowsed.mediaType) {
          setBuyNowImg(lastBrowsed.uploadMedia);
        } else {
          setBuyNowImg(values.imageUrl);
        }
      } else if (e.currentTarget.value === 'fullImage') {
        setBuyNowImg('');
        if (lastBrowsed && e.currentTarget.value === lastBrowsed.mediaType) {
          setFullBuyNowImg(lastBrowsed.uploadMedia);
        } else {
          setFullBuyNowImg(values.fullImageUrl);
        }
      }
    }
    
    // setBuyNowImg({buyNowImg ? buyNowImg : values.imageUrl});
    setInvalidImg(false);
  };

  const onMediaChange = (e) => {
    if (mediaType === 'image' || mediaType === 'fullImage') {
      if (e.target.files[0].name.match(/\.(jpg|jpeg|png|PNG|JPG|JPEG)$/)) {
        const objectUrl = URL.createObjectURL(e.target.files[0]);
        setInvalidImg(false);
        setBuyNowVideo('');
        if (mediaType === 'image') {
          setBuyNowImg(objectUrl);
          setFullBuyNowImg('');
        } else if (mediaType === 'fullImage') {
          setBuyNowImg('');
          setFullBuyNowImg(objectUrl);
        }
        setLastBrowsed({
          mediaType: mediaType,
          uploadImage: e.target.files[0],
          uploadMedia: objectUrl
        });
        setUploadMedia(objectUrl);
        setUploadImage(e.target.files[0]);

      } else {
        setInvalidImg(true);
        console.log(e.target.files[0].type);
        setBuyNowImg('');
        setUploadMedia('');
      }
    } else if (mediaType === 'video') {
      // setInvalidImg(false);
      setBuyNowVideo(e.target.value);
      console.log('video', setBuyNowVideo);
      handleChange(e);
      setUploadMedia(e.target.value);
      setLastBrowsed({
        mediaType: mediaType,
        uploadImage: '',
        uploadMedia: e.target.value
      });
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
              md={6}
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
              md={6}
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
              md={6}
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
              md={6}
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
                <Divider orientation="vertical" sx={{ height: 22 }} />
                <InputBase
                  autoComplete="off"
                  sx={{ mx: 1 }}
                  placeholder="Enter video URL"
                  name="videoUrl"
                  value={values.videoUrl}
                  onChange={onMediaChange}
                  disabled={mediaType !== 'video'}
                />
              </Paper>
            </Grid>
          </Grid>
          {showFullImage ? <Grid
            container
            item
            md={12}
          >
            <Grid
              item
              md={6}
            >
              <FormControlLabel
                name="fullImage"
                control={<Radio color="primary" />}
                label="Upload Full Image"
                value="fullImage"
              />
            </Grid>
            <Grid
              item
              md={6}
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
                  disabled={mediaType !== 'fullImage'}
                >
                  Browse
                </Button>
              </label>
            </Grid>
          </Grid> : null}
        </RadioGroup>
      </FormControl>
      <Typography
        sx={{ mt: 2, mb: 1 }}
        variant="h6"
      >
        Preview
      </Typography>
      {imagePreview(invalidImg, buyNowVideo, buyNowImg, fullBuyNowImg)}
    </>
  );
};

export default BuyNowDialogContent;
