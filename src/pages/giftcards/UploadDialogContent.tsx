import { FormControl, RadioGroup, Grid, FormControlLabel, Radio, Button, Paper, Typography, Divider, InputBase, Avatar, Box } from '@material-ui/core';
import React, { useState, useEffect } from 'react';
import InsertPhotoOutlinedIcon from '@material-ui/icons/InsertPhotoOutlined';


const GiftCardDialogContent = (props: any) => {
  const { setUploadImage, values, handleChange, setMediaType, mediaType, setUploadMedia, giftCardImgProp,fullgiftCardImgage, lastBrowsed, setLastBrowsed, showFullImage } = props;
  const [giftCardImg, setgiftCardImg] = useState<string>('');
  const [fullgiftCardImg, setFullgiftCardImg] = useState<string>('');
  const [invalidImg, setInvalidImg] = useState<boolean>(false);
  // const [mediaType, setMediaType] = useState(mediaType);
  
  // const formRef = useRef(null);
  console.log(values);


  useEffect(() => {
    if (giftCardImgProp) {
      setgiftCardImg(giftCardImgProp);
    }
  }, [giftCardImgProp]);

  useEffect(() => {
    if (fullgiftCardImgage) {
      setFullgiftCardImg(fullgiftCardImgage);
    }
  }, [fullgiftCardImgage]);

  const imagePreview = (invalid, giftCard,fullGiftCard) => {
      console.log("image preview")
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
          }if (giftCard && mediaType === 'image') {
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
                    src={giftCard}
                    alt="GiftCard"
                    style={{ width: '100%', height: '200px' }}
                  />
                </Avatar>
              </Box>
            );
          }
        if(fullGiftCard && mediaType === 'fullImage'){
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
                  src={fullGiftCard}
                  alt="GiftCard"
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
      console.log('radio value',e.target.value)
    setMediaType(e.target.value);
      if (e.target.value === 'image') {
        setFullgiftCardImg('');
        if(lastBrowsed && e.currentTarget.value === lastBrowsed.mediaType){
          console.log('lastBrowsed.mediaType',lastBrowsed.mediaType)
          setgiftCardImg(lastBrowsed.uploadMedia)
        }else{
          console.log('values.imageUrl',values.imageUrl)
          setgiftCardImg(values.imageUrl);
        }
    }else if(e.currentTarget.value === 'fullImage'){
if(lastBrowsed && e.currentTarget.value === lastBrowsed.mediaType){
  setFullgiftCardImg(lastBrowsed.uploadMedia)
}else{
  setFullgiftCardImg(values.fullImageUrl)
}
    }
    
    // setgiftCardImg({giftCardImg ? giftCardImg : values.imageUrl});
    setInvalidImg(false);
  };

  const onMediaChange = (e) => {
    if (mediaType === 'image' ||mediaType === 'fullImage' ) {
      if (e.target.files[0].name.match(/\.(jpg|jpeg|png|PNG|JPG|JPEG)$/)) {
        const objectUrl = URL.createObjectURL(e.target.files[0]);
        console.log('e.target.files[0]',e.target.files[0])
        setInvalidImg(false);
        if (mediaType === 'image') {
          setgiftCardImg(objectUrl);
          setFullgiftCardImg('')
        }else if(mediaType === 'fullImage'){
          setgiftCardImg('');
          setFullgiftCardImg(objectUrl)
        }
        setLastBrowsed({
          mediaType: mediaType,
          uploadImage:objectUrl,
          uploadMedia: objectUrl
        });
        setUploadMedia(objectUrl);
        setUploadImage(e.target.files[0]);

      } else {
        setInvalidImg(true);
        console.log(e.target.files[0].type);
        setgiftCardImg('');
        setUploadMedia('');
      }
    } 
  };
  return (
    <>
      <FormControl component="fieldset">
        <RadioGroup
          value={mediaType}
          onChange={(e)=>onRadioChange(e)}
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
                // checked={true}
                // disabled={mediaType === 'image'}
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
        </RadioGroup>
      </FormControl>
      <Typography
        sx={{ mt: 2, mb: 1 }}
        variant="h6"
      >
        Preview
      </Typography>
      {imagePreview(invalidImg, giftCardImg,fullgiftCardImg)}
    </>
  );
};

export default GiftCardDialogContent;
