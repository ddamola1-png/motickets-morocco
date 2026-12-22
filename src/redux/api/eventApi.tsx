import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { decodeEventsResponse } from "../../utils/functions";

interface TicketCategory {
  id: string;
  currency: string;
  event_id: string;
  name: string;
  price: string;
  discount_price: string;
  wallet_discount: string;
  quantity: string;
  noofpeople: string;
}

interface Img {
  sn: string;
  eventId: string;
  img: string;
}

interface Event {
  sn: string;
  hostid: string;
  slug: string;
  title: string;
  currency: string;
  date: string;
  venue: string;
  paystack_bearer: string;
  event_cat: string;
  des: string;
  ticketCategories: TicketCategory[];
  // imgs: { img: string }[];
  start: { date: string; time: string }[];
  end: { date: string; time: string }[];
  from_date: string;
  from_time: string;
  to_date: string;
  to_time: string;
  images: string[];
  banner: File[];
  imgs: Img[];
}

interface EventResponse {
  data: Event[];
}

export const eventApi = createApi({
  reducerPath: "eventApi",
  baseQuery: fetchBaseQuery({
    baseUrl: `${process.env.REACT_APP_BASEURL}`,
    prepareHeaders: (headers) => {
      // Add any required headers here
      headers.set("Content-Type", "application/json");
      return headers;
    },
  }),
  endpoints: (builder) => ({
    updateHost: builder.mutation({
      query(body) {
        return {
          url: "eventhost/updateprofile",
          method: "POST",
          body,
        };
      },
    }),
    updateEvent: builder.mutation({
      query({ sn, eventData }) {
        const url = `/update/eventticket/${sn}`;
       
        return {
          url,
          method: "POST",
          body: eventData,
        };
      },
    }),

    getAllHostEvents: builder.query({
      query: () => `host/allevents`,
      transformResponse: (response: any) => decodeEventsResponse(response),
    }),
    getHostEventById: builder.query<EventResponse, string>({
      query: (id) => `/eventbyHostId/${id}`,
      // Hide events the host has removed when the server could not delete them
      transformResponse: (rawResponse: any) => {
        const response = decodeEventsResponse(rawResponse);
        try {
          const hidden: string[] = JSON.parse(
            localStorage.getItem("hiddenEvents") || "[]"
          );
          if (response && Array.isArray(response.data) && hidden.length) {
            return {
              ...response,
              data: response.data.filter(
                (e: any) => !hidden.includes(String(e.sn))
              ),
            };
          }
        } catch (e) {}
        return response;
      },
    }),
    deleteEvent: builder.mutation({
      query(sn) {
        const url = `/delete/eventticket/${sn}`;
       
        return {
          url,
          method: "DELETE",
        };
      },
    }),
  }),
});

export const {
  useUpdateHostMutation,
  useUpdateEventMutation,
  useGetAllHostEventsQuery,
  useGetHostEventByIdQuery,
  useDeleteEventMutation,
} = eventApi;
