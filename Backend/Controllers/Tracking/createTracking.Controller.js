import ApiError from "../../Utils/ApiError.Utils.js";
import AsyncHandler from "../../Utils/AsyncHandler.Utils.js";
import TrackingEvent from "../../Models/TrackingEvent.Model.js";
import Shipment from "../../Models/Shipment.Model.js";
import Organization from "../../Models/Organization.Model.js";

const createTracking = AsyncHandler(async (req, res) => {
    const { shipment, status, location, timestamp, description } = req.body;

    if (!shipment || !status || !location) {
        throw new ApiError(400, "Shipment, status and location are required");
    }

    // verify the caller belongs to the shipment's org before creating
    const parentShipment = await Shipment.findById(shipment);
    if (!parentShipment) throw new ApiError(404, "Shipment not found");

    const org = await Organization.findOne({
        _id: parentShipment.organization,
        $or: [{ Owner: req.user.id }, { Members: req.user.id }]
    });
    if (!org) throw new ApiError(403, "Access Denied");

    const tracking = await TrackingEvent.create({
        shipment,
        status,
        location,
        timestamp,
        description
    });

    res.status(201).json({
        message: "Tracking Event Created Successfully",
        tracking
    });
});

export default createTracking;