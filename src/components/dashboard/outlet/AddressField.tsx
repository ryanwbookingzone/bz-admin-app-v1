import { useRef, useState, useEffect } from 'react';
import type { FC } from 'react';
import {
  TextField
} from '@material-ui/core';
import gtm from '../../../lib/gtm';

declare const google: any;

const placeAddresCompoponent = {
  STREET: 'street_number',
  ZIP_CODE: 'postal_code',
  COUNTRY: 'country',
  STATE: 'administrative_area_level_1',
  CITY: 'locality',
  ROUTE: 'route'
};

interface AddressFieldProps {
  address?: any;
  onChange: any;
}

const AddressField: FC<AddressFieldProps> = (props: AddressFieldProps) => {
  const [query, setQuery] = useState('');
  const autoCompleteRef = useRef(null);
  const { onChange, address } = props;
  let autoComplete;

  useEffect(() => {
    gtm.push({ event: 'page_view' });
  }, []);

  useEffect(() => {
    if (address) {
      setQuery(address.fullAddress);
    } else {
      setQuery('');
    }
  }, [address]);

  const loadScript = (url, callback) => {
    const script: any = document.createElement('script');
    script.type = 'text/javascript';
    if (script.readyState) {
      script.onreadystatechange = () => {
        if (script.readyState === 'loaded' || script.readyState === 'complete') {
          script.onreadystatechange = null;
          callback();
        }
      };
    } else {
      script.onload = () => callback();
    }
    script.src = url;
    document.getElementsByTagName('head')[0].appendChild(script);
  };

  const getAddressComponent = (address_components, key) => {
    let value = '';
    const postalCodeType = address_components.filter((aComp) => aComp.types.some((typesItem) => typesItem === key));
    if (postalCodeType != null && postalCodeType.length > 0) {
      value = postalCodeType[0].long_name;
    }
    return value;
  };

  const handlePlaceSelect = async (updateQuery) => {
    const addressObject = autoComplete.getPlace();
    const updatedQuery = addressObject.formatted_address;
    updateQuery(updatedQuery);
    const newAddress = {
      street: getAddressComponent(addressObject.address_components, placeAddresCompoponent.STREET),
      route: getAddressComponent(addressObject.address_components, placeAddresCompoponent.ROUTE),
      city: getAddressComponent(addressObject.address_components, placeAddresCompoponent.CITY),
      state: getAddressComponent(addressObject.address_components, placeAddresCompoponent.STATE),
      country: getAddressComponent(addressObject.address_components, placeAddresCompoponent.COUNTRY),
      zip: getAddressComponent(addressObject.address_components, placeAddresCompoponent.ZIP_CODE),
      lat: addressObject.geometry.location.lat(),
      lon: addressObject.geometry.location.lng(),
      fullAddress: addressObject.formatted_address
    };
    onChange(newAddress);
  };

  const handleScriptLoad = (updateQuery, autoRef) => {
    const options = {
      componentRestrictions: { country: 'us' },
      fields: ['address_components', 'formatted_address', 'geometry'],
      types: ['establishment'],
    };
    autoComplete = new google.maps.places.Autocomplete(
      autoRef.current.children[1].children[0],
      options
    );
    // autoComplete.setFields(['address_components', 'formatted_address']);
    autoComplete.addListener('place_changed', () => handlePlaceSelect(updateQuery));
  };

  useEffect(() => {
    loadScript(
      `https://maps.googleapis.com/maps/api/js?key=${process.env.REACT_APP_GOOGLE_API_KEY}&libraries=places`,
      () => handleScriptLoad(setQuery, autoCompleteRef)
    );
  }, []);

  return (
    <TextField
      ref={autoCompleteRef}
      onChange={(event) => setQuery(event.target.value)}
      placeholder="Enter a address"
      label="Address"
      value={query}
      fullWidth
    />
  );
};

export default AddressField;
