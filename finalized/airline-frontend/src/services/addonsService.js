import { addonsApi } from "../api/axios";

// AdditionalService is now keyed on (bookingId, seatNumber) - a group
// booking shares one bookingId across passengers, so seatNumber identifies
// which passenger this specific set of add-ons belongs to.
export async function submitAddons(bookingId, seatNumber, addons) {
  const { data } = await addonsApi.post("/services", {
    bookingId,
    seatNumber,
    mealType: addons.mealType,
    drinks: addons.drinks,
    extraBaggage: addons.extraBaggage,
    travelInsurance: addons.travelInsurance,
    special_aids: addons.specialAids,
    lounge_access: addons.loungeAccess,
    priorityBoarding: addons.priorityBoarding,
  });
  return data;
}

export async function getAddonsForPassenger(bookingId, seatNumber) {
  const { data } = await addonsApi.get(`/services/${bookingId}/${encodeURIComponent(seatNumber)}`);
  return data;
}

export async function getAddonsForBooking(bookingId) {
  const { data } = await addonsApi.get(`/services/${bookingId}`);
  return data;
}
