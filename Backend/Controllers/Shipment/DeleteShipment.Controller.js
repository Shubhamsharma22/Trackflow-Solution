import ApiError from "../../Utils/ApiError.Utils.js";
import AsyncHandler from "../../Utils/AsyncHandler.Utils.js";
import Shipment from "../../Models/Shipment.Model.js";
import Organization from "../../Models/Organization.Model.js"

const deleteShipment = AsyncHandler(async (req, res) => {
    const { id } = req.params;

    if (!id) throw new ApiError(400, "Shipment id is required");

    // find first, delete only after ownership is confirmed
    const shipment = await Shipment.findById(id);

    if (!shipment) throw new ApiError(404, "Shipment not found");

    const org = await Organization.findOne({
        _id: shipment.organization,
        $or: [{ Owner: req.user.id }, { Members: req.user.id }]  // Members (plural)
    });

    if (!org) throw new ApiError(403, "Access Denied");

    await shipment.deleteOne();
    
    
    res.status(200).json({
        message: "Shipment Deleted Successfully",
        shipment
    });
});

export default deleteShipment;
