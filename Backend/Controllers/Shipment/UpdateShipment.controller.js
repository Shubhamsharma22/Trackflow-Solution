import ApiError from "../../Utils/ApiError.Utils.js";
import AsyncHandler from "../../Utils/AsyncHandler.Utils.js";
import Shipment from "../../Models/Shipment.Model.js";
import Organization from "../../Models/Organization.Model.js";

const updateShipment = AsyncHandler(async (req, res) => {
    const { id } = req.params;

    if (!id) throw new ApiError(400, "Shipment id is required");

    // allowlist — prevent mass-assignment of sensitive fields
    const ALLOWED = ["origin", "destination", "currentStatus", "expectedDelivery", "carrier"];
    const updates = {};
    for (const key of ALLOWED) {
        if (req.body[key] !== undefined) updates[key] = req.body[key];
    }

    if (Object.keys(updates).length === 0) {
        throw new ApiError(400, "No shipment data provided for update");
    }

    // find first to verify ownership before mutating
    const shipment = await Shipment.findById(id);
    if (!shipment) throw new ApiError(404, "Shipment not found");

    const org = await Organization.findOne({
        _id: shipment.organization,
        $or: [{ Owner: req.user.id }, { Members: req.user.id }]
    });
    if (!org) throw new ApiError(403, "Access Denied");

    const updated = await Shipment.findByIdAndUpdate(
        id,
        { $set: updates },
        { new: true, runValidators: true }
    );

    res.status(200).json({
        message: "Shipment Updated Successfully",
        shipment: updated
    });
});

export default updateShipment;
