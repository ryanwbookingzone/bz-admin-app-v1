import React, { useState, FC, useEffect } from 'react';
import { Editor } from '@tinymce/tinymce-react';
import { useSnackbar } from 'notistack';

const RichEditor = (props) => {
  const { onChange, content, setContent, error, setError } = props;
  const { enqueueSnackbar } = useSnackbar();

  const maxWidthValidation = (val: string) => {
    const htmlString = val;
    const widthRegex = /width="(\d+)"/g;

    // Extract all width values
    const widths = [];
    let match;
    while ((match = widthRegex.exec(htmlString)) !== null) {
      widths.push(match[1]);
    }

    if (widths && widths.length) {
      console.log(`Width: ${widths}`);
      // check width for each image
      const invalidWidth = widths.find((width: string) => parseFloat(width) > 350);
        if (!invalidWidth) {
          setError(false);
          // handle editor change only if width is correct
          setContent(val);
          onChange(val);
        } else {
          console.log("Width exceeds limit");
          setError(true);
          // Show error message
          enqueueSnackbar("Image width exceeds limit of 350px.", {
            anchorOrigin: {
              horizontal: 'right',
              vertical: 'top'
            },
            variant: 'error'
          });
          
          return;
        }
    } else {
      console.log('Width attribute not found');
    }
  }

  const handleEditorChange = (value) => {
    //check image width
    if (value && value.includes('<img')) {
      maxWidthValidation(value);
    } else {
      setContent(value);
      onChange(value);
    }
  }

  return (
    <Editor
      apiKey="5wuqjl1lfyo069n5fy02gqunnqitwxfr8k92wwttwlhw4c58"
      value={content} // Bind the editor's value to the state
      init={{
        height: 500,
        menubar: true,
        plugins: ['link', 'image', 'media', 'fullscreen', 'lists'],
        toolbar1: 'undo redo fullscreen | bold italic underline strikethrough | forecolor backcolor | blocks fontfamily fontsize',
        toolbar2: 'link image media | alignleft aligncenter alignright alignjustify | bullist numlist outdent indent | lineheight removeformat',
        content_style: `
          body { 
            line-height: 1;
            font-size: 14pt;
          }
          // img {
          //   max-width: 350px; /* Set maximum width for images */
          //   height: auto; /* Maintain aspect ratio */
      }
        `
      }}
      onEditorChange={(value) => handleEditorChange(value)} // Handle content changes
    />
  );
};

export default RichEditor;