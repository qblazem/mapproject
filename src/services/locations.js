import { supabase } from '../lib/supabase';
import { getUser } from './auth';

// read
export async function getSavedLocations() {
    const { data, error } = await supabase
        .from('saved_locations')
        .select('*, location_amenities(amenity)')
        .order('created_at', { ascending: false });

    if (error) throw error;

    return data;
}

// create
export async function saveLocation(placeId, customName = null, rating = null) {
    const user = await getUser();

    const { data, error } = await supabase
        .from('saved_locations')
        .insert({
            user_id: user.id,
            place_id: placeId,
            custom_name: customName,
            rating: rating
        })
        .select()
        .single();

    if (error) throw error;

    return data;
}

// delete
export async function deleteLocation(id) {
    const { error } = await supabase
        .from('saved_locations')
        .delete()
        .eq('id', id)
        .select('id')
        .single();

    if (error) throw error;
}

// update
export async function updateLocation(id, customName, rating) {
    const { data, error } = await supabase
        .from('saved_locations')
        .update({
            custom_name: customName,
            rating: rating
        })
        .eq('id', id)
        .select()
        .single();

    if (error) throw error;

    return data;
}

// read amenities
export async function getAmenities(locationId) {
    const { data, error } = await supabase
        .from('location_amenities')
        .select('amenity')
        .eq('location_id', locationId);

    if (error) throw error;

    return data;
}

// create amenity
export async function addAmenity(locationId, amenity) {
    const { error } = await supabase
        .from('location_amenities')
        .insert({
            location_id: locationId,
            amenity: amenity
        });

    if (error) throw error;
}

// delete amenity
export async function deleteAmenity(locationId, amenity) {
    const { error } = await supabase
        .from('location_amenities')
        .delete()
        .eq('location_id', locationId)
        .eq('amenity', amenity);

    if (error) throw error;
}