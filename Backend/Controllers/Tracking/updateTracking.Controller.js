import ApiError from "../../Utils/ApiError.Utils.js";
import AsyncHandler from "../../Utils/AsyncHandler.Utils.js";
import TrackingEvent from "../../Models/TrackingEvent.Model.js";
import Shipment from "../../Models/Shipment.Model.js";
import Organization from "../../Models/Organization.Model.js";

const updateTracking = AsyncHandler(async (req, res) => {
    const { id } = req.params;
    const { status, location, timestamp, description } = req.body; // shipment removed — not updatable
    const updates = {};

    if (!id) throw new ApiError(400, "Tracking event id is required");

    if (status !== undefined) updates.status = status;
    if (location !== undefined) updates.location = location;
    if (timestamp !== undefined) updates.timestamp = timestamp;
    if (description !== undefined) updates.description = description;

    if (Object.keys(updates).length === 0) {
        throw new ApiError(400, "No tracking event data provided for update");
    }

    // find first to verify ownership before mutating
    const tracking = await TrackingEvent.findById(id);
    if (!tracking) throw new ApiError(404, "Tracking event not found");

    const parentShipment = await Shipment.findById(tracking.shipment);
    if (!parentShipment) throw new ApiError(404, "Parent shipment not found");

    const org = await Organization.findOne({
        _id: parentShipment.organization,
        $or: [{ Owner: req.user.id }, { Members: req.user.id }]
    });
    if (!org) throw new ApiError(403, "Access Denied");

    const updated = await TrackingEvent.findByIdAndUpdate(
        id,
        { $set: updates },
        { new: true, runValidators: true }
    );

    res.status(200).json({
        message: "Tracking Event Updated Successfully",
        tracking: updated
    });
});

export default updateTracking;