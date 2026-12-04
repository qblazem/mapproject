import { importLibrary } from '../lib/googleMaps';

// search for a location
export async function searchLocation(query) {
    const { Place } = await importLibrary('places');

    const { places } = await Place.searchByText({
        textQuery: query,
        fields: [
            'id',
            'displayName',
            'formattedAddress',
            'location'
        ]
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