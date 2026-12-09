import { importLibrary } from '../lib/googleMaps';

// search for a location
export async function searchLocation(query) {
    const { Place } = await importLibrary('places');


    const { places } = await Place.searchByText({
        textQuery: query,
        fields: ['id', 'displayName', 'formattedAddress', 'location'],

        includedType: 'gym',
        locationBias: {
            center: { lat: 41.5868, lng: -93.6250 },
            radius: 50000
        },
        maxResultCount: 20
    });

    return places;
}

// get information about a saved location
export async function getPlaceDetails(placeId) {
    const { Place } = await importLibrary('places');

    const place = new Place({
        id: placeId
    });

    await place.fetchFields({
        fields: [
            'displayName',
            'formattedAddress',
            'location'
        ]
    });

    return place;
}

//gmaps query

//function searchIntersection() {
//   return true
//}