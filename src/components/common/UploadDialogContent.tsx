import { FormControl, RadioGroup, Grid, FormControlLabel, Radio, Button, Paper, Typography, Divider, InputBase, Avatar, Box } from '@material-ui/core';
import React, { useState, useEffect } from 'react';
import Iframe from 'react-iframe';
import InsertPhotoOutlinedIcon from '@material-ui/icons/InsertPhotoOutlined';

const UploadDialogContent = (props: any) => {
  const { detail } = props;
  const [buyNowVideo, setBuyNowVideo] = useState<string>('');
  const [radioValue, setRadioValue] = useState('image');
  const [buyNowImg, setBuyNowImage] = useState<string>('');

  useEffect(() => {
    // setBuyNowImage(planDetail.imageUrl);
    // setBuyNowVideo(planDetail.videoURL);
    console.log('plan detail = ', detail);
  }, [detail]);

  const onRadioChange = (e) => {
    setRadioValue(e.currentTarget.value);
    setBuyNowImage('');
    setBuyNowVideo('');
  };

  const UploadImage = () => {
    if (buyNowImg) {
      console.log('buy now image = ', buyNowImg);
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
    } if (buyNowVideo) {
      return (
        <Box
          boxShadow={2}
          sx={{ width: '360px', height: '200px' }}
        >
          <Iframe
            url={buyNowVideo}
            width="400px"
            height="200px"
          />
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
  return (
    <>
      <FormControl component="fieldset">
        <RadioGroup
          value={radioValue}
          onChange={onRadioChange}
        // defaultValue="image"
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
                  onChange={(e) => setBuyNowImage(e.target.value)}
                />
                <Button
                  variant="contained"
                  color="primary"
                  component="span"
                  size="small"
                  disabled={radioValue !== 'image'}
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
                <Divider orientation="vertical" sx={{ mr: 1, height: 22 }} />
                <InputBase
                  placeholder="Enter video URL"
                  name="videoURL"
                  value={buyNowVideo}
                  onChange={(e) => setBuyNowVideo(e.target.value)}
                  disabled={radioValue !== 'video'}
                  sx={{ mr: 1 }}
                />
              </Paper>
            </Grid>
          </Grid>
        </RadioGroup>
      </FormControl>
      <Typography
        sx={{ my: 2 }}
        variant="body2"
        fontWeight="medium"
        color="textPrimary"
      >
        Preview
      </Typography>
      {UploadImage()}
    </>
  );
};

export default UploadDialogContent;
