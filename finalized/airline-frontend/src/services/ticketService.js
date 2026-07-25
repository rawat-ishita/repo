import { ticketsApi } from "../api/axios";

export async function generateTicketFromBooking(bookingId, passengers) {
  const { data } = await ticketsApi.post(`/api/tickets/from-booking/${bookingId}`, passengers);
  return data;
}

export async function getTicketsForBooking(bookingId) {
  const { data } = await ticketsApi.get(`/api/tickets/booking/${bookingId}`);
  return data;
}

export async function getTicketByPnr(pnr) {
  const { data } = await ticketsApi.get(`/api/tickets/pnr/${pnr}`);
  return data;
}

export async function cancelTicket(pnr) {
  const { data } = await ticketsApi.patch(`/api/tickets/pnr/${pnr}/cancel`);
  return data;
}

export async function downloadTicketPdf(ticketNumber) {
  const response = await ticketsApi.get(`/api/tickets/ticket-number/${ticketNumber}/pdf`, {
    responseType: "blob",
  });
  const url = window.URL.createObjectURL(new Blob([response.data], { type: "application/pdf" }));
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", `boarding-pass-${ticketNumber}.pdf`);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}
