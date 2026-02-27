// const state = store.getState();
export const b64toFile = (byteString, fileName) => {
  const ia = new Uint8Array(byteString.length);
  for (let i = 0; i < byteString.length; i++) {
    ia[i] = byteString.charCodeAt(i);
  }
  const blob = new Blob([ia], { type: 'image/jpeg' });
  return new File([blob], fileName, { type: 'image/jpeg' });
};

export const getMultipartFormGroup = (file) => {
  const uploadForm : any = {
    profile: []
  };
  uploadForm.profile.push(file);
  return uploadForm.profile;
};

export const getByteStringFromDataURI = (dataUri) => {
  if (dataUri.split(',')[0].indexOf('base64') >= 0) {
    return atob(dataUri.split(',')[1]);
  }
  return unescape(dataUri.split(',')[1]);
};
