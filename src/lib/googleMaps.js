import {
    setOptions,
    importLibrary
} from '@googlemaps/js-api-loader';

setOptions({
    key: import.meta.env.VITE_GOOGLE_MAPS_KEY,
    v: 'weekly'
});

export { importLibrary };