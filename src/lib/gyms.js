import { supabase } from "./supabase.js";

async function createGym(name, address, amenities, rating) {
    const { data, error } = await supabase
        .from("gyms")
        .insert([
            {
                name: name,
                address: address,
                amenities: amenities,
                rating: rating
            }
        ]);

    if (error) {
        console.error(error);
        return;
    }

    console.log("Gym added:", data);
}