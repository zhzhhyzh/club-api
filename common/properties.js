const uuidv1 = require('uuid/v1');

const poolQueryCB = require("./poolQueryCB")

async function getPropertyDetails(req, property_id) {
    return new Promise((resolve, reject) => {
        poolQueryCB("SELECT * FROM PROPERTIES WHERE Property_Id='" + property_id + "'", async (err, result) => {
            if (err) {
                console.log(err);
                resolve("");
            }
            if (result.length == 1) {
                let detail = {
                    id: result[0]["id"],
                    Property_Id: result[0]["Property_Id"],
                    Developer: result[0]["Developer"],
                    SPA_Price: result[0]["SPA_Price"],
                    Price_Per_SQFT: result[0]["Price_Per_SQFT"],
                    Type: result[0]["Type"],
                    Tenure: result[0]["Tenure"],
                    Land_Title: result[0]["Land_Title"],
                    Built_Up: result[0]["Built_Up"],
                    Furnishing: result[0]["Furnishing"],
                    Total_Blocks: result[0]["Total_Blocks"],
                    Total_Units: result[0]["Total_Units"],
                    Completion_Year: result[0]["Completion_Year"],
                    Maintenance_Fees: result[0]["Maintenance_Fees"],
                    Parking_Bay: result[0]["Parking_Bay"],
                    Storey_No: result[0]["Storey_No"],
                    Security_Tier: result[0]["Security_Tier"],
                    Maint_Id: result[0]["Maint_Id"],
                }
                req.collection = detail;
            } else req.collection = "";
            resolve(req.collection);
        });
    });

}

async function getPropertyImages(req, property_id) {
    return new Promise((resolve, reject) => {
        poolQueryCB("SELECT * FROM PROPERTY_IMAGES WHERE Property_Id='" + property_id + "'", async (err, result) => {
            if (err) {
                console.log(err);
                resolve("");
            }
            if (result.length > 0) {
                site_plans = []
                for(const r of result){
                    let site_plan = {
                        id: r.id,
                        Property_Id: r.Property_Id,
                        Image: r.Image,
                        Maint_Id: r.Maint_Id
                    }
                    site_plans.push(site_plan);
                }

                req.collection = site_plans;
            } else req.collection = "";
            resolve(req.collection);
        });
    });
}

async function getPropertyHighlights(req, property_id) {
    return new Promise((resolve, reject) => {
        poolQueryCB("SELECT * FROM HIGHLIGHTS WHERE Property_Id='" + property_id + "'", async (err, result) => {
            if (err) {
                console.log(err);
                resolve("");
            }
            if (result.length > 0) {
                highlights = []
                for(const r of result){
                    let highlight = {
                        id: r.id,
                        Property_Id: r.Property_Id,
                        Group_Title: r.Group_Title,
                        Group_Description: r.Group_Description,
                        Maint_Id: r.Maint_Id
                    }
                    highlights.push(highlight);
                }

                req.collection = highlights;
            } else req.collection = "";
            resolve(req.collection);
        });
    });
}

async function getPropertySalesPackages(req, property_id) {
    return new Promise((resolve, reject) => {
        poolQueryCB("SELECT * FROM SALES_PACKAGES WHERE Property_Id='" + property_id + "'", async (err, result) => {
            if (err) {
                console.log(err);
                resolve("");
            }
            if (result.length > 0) {
                packages = []
                for(const r of result){
                    let package = {
                        id: r.id,
                        Property_Id: r.Property_Id,
                        Group_Title: r.Group_Title,
                        Group_Description: r.Group_Description,
                        Maint_Id: r.Maint_Id
                    }
                    packages.push(package);
                }

                req.collection = packages;
            } else req.collection = "";
            resolve(req.collection);
        });
    });
}

async function getPropertyOverridingComm(req, property_id) {
    return new Promise((resolve, reject) => {
        poolQueryCB("SELECT * FROM SALES_PACKAGES WHERE Property_Id='" + property_id + "'", async (err, result) => {
            if (err) {
                console.log(err);
                resolve("");
            }
            if (result.length > 0) {
                overComms = []
                for(const r of result){
                    let overComm = {
                        id: r.id,
                        Property_Id: r.Property_Id,
                        Group_Title: r.Group_Title,
                        Group_Description: r.Group_Description,
                        Remarks: r.Remarks,
                        Maint_Id: r.Maint_Id
                    }
                    overComms.push(overComm);
                }

                req.collection = overComms;
            } else req.collection = "";
            resolve(req.collection);
        });
    });
}


module.exports = {
    getPropertyDetails: getPropertyDetails,
    getPropertyImages: getPropertyImages,
    getPropertyHighlights: getPropertyHighlights,
    getPropertySalesPackages: getPropertySalesPackages,
    getPropertyOverridingComm: getPropertyOverridingComm
}