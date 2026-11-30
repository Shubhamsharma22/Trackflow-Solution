import ApiError from "../../Utils/ApiError.Utils.js";
import AsyncHandler from "../../Utils/AsyncHandler.Utils.js";
import TrackingEvent from "../../Models/TrackingEvent.Model.js";
import Shipment from "../../Models/Shipment.Model.js";
import Organization from "../../Models/Organization.Model.js";

const deleteTracking = AsyncHandler(async (req, res) => {
    const { id } = req.params;

    if (!id) throw new ApiError(400, "Tracking event id is required");

    // find first to verify ownership before deleting
    const tracking = await TrackingEvent.findById(id);
    if (!tracking) throw new ApiError(404, "Tracking event not found");

    const parentShipment = await Shipment.findById(tracking.shipment);
    if (!parentShipment) throw new ApiError(404, "Parent shipment not found");

    const org = await Organization.findOne({
        _id: parentShipment.organization,
        $or: [{ Owner: req.user.id }, { Members: req.user.id }]
    });
    if (!org) throw new ApiError(403, "Access Denied");

    await tracking.deleteOne();

    res.status(200).json({
        message: "Tracking Event Deleted Successfully",
        tracking
    });
});

export default deleteTracking;