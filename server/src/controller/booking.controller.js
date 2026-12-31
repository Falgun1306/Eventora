import { cancelUserBooking, createUserBooking, fetchUserBookingByReference, fetchUserBookings, fetchUserDashboardSummary } from "../services/booking.service.js";
import { sendSuccess } from "../utility/apiResponse.js";


export async function getMyDashboardSummary(req, res){
    const data  = await fetchUserDashboardSummary(req.user.id);

    return sendSuccess(res,{
        message: "Dashboard summary fetched successfully",
        data
    })
}

export async function listMyBooking(req, res){
    const {items, meta} = await fetchUserBookings(req.user.id, req.validated.query);

    return sendSuccess(res,{
        message: "Bookings fetched successfully",
        data: items, meta
    })
}

export async function getMyBookingreference(req, res){
    const {reference} = (req.validated.params);

    const booking = await fetchUserBookingByReference(req.user.id, reference);

    return sendSuccess(res, {
        message: "Booking fetched successfully",
        data: booking
    })
}

export async function createBooking(req, res){
    const booking = await createUserBooking(req.user.id, req.validated.body);

    return sendSuccess(res, {
        statusCode: 201,
        message: 'Booking created successfully',
        data: booking
    })
}

export async function cancleMyBooking(req, res){
    const {reference} = (req.validated.params);

    const booking = await cancelUserBooking(req.user.id, reference)
    
    return sendSuccess(res, {
        message: 'Booking cancelled successfully',
        data: booking
    })
}