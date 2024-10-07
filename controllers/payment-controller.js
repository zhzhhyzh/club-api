// Import
const db = require("../models");
const _ = require("lodash");

// Table File
const psmbrprf = db.psmbrprf;
const psodrmas = db.psodrmas;
const psodritm = db.psodritm;
const pspmtmas = db.pspmtmas;
const psmbrspt = db.psmbrspt; // Member Spending
const psprdpar = db.psprdpar; // Product Parameter
const pspympar = db.pspympar;
const psmbrapl = db.psmbrapl;
const pstiepar = db.pstiepar;

// Common Function
const Op = db.Sequelize.Op;
const returnError = require("../common/error");
const returnSuccess = require("../common/success");
const returnSuccessMessage = require("../common/successMessage");
const common = require("../common/common");
const { v4: uuidv4 } = require("uuid");
const file_common = require("../common/file_common");
const wallet_common = require("../common/wallet_common");
const product_common = require("../common/product_common");
const order_common = require("../common/order_common");
const notification_common = require("../common/notification_common");
const general = require("../common/general");

exports.list_payment = async (req, res) => {
    let limit = 10;
    if (req.query.limit) limit = req.query.limit;

    let from = 0;
    if (!req.query.page) from = 0;
    else from = parseInt(req.query.page) * parseInt(limit);

    let option = {};
    if (req.query.psodrtyp) option.psodrtyp = req.query.psodrtyp;
    if (req.query.psodrsts) option.psodrsts = req.query.psodrsts;
    if (req.query.from && !_.isEmpty(req.query.from)) {
        let from_date = new Date(req.query.from);
        from_date.setHours(0, 0, 0, 0);

        if (req.query.to && !_.isEmpty(req.query.to)) {
            let to = new Date(req.query.to);
            to.setHours(23, 59, 59, 999);
            option.psodrdat = {
                [Op.and]: [{ [Op.gte]: from_date }, { [Op.lte]: to }],
            };
        } else {
            option.psodrdat = { [Op.gte]: from_date };
        }
    } else if (req.query.to && !_.isEmpty(req.query.to)) {
        let to_date = new Date(req.query.to);
        to_date.setHours(23, 59, 59, 999);
        option.psodrdat = { [Op.lte]: to_date };
    }

    if (req.user.psmbruid) option.psmbruid = req.user.psmbruid;

    const { count, rows } = await psodrmas.findAndCountAll({
        limit: parseInt(limit),
        offset: from,
        where: option,
        order: [["id", "DESC"]],
        raw: true,
        attributes: [
            "psmbruid",
            "psodrref",
            "psodrnum",
            "psodrtyp",
            "psodramt",
            "psodrdat",
            "psodrsts",
        ],
    });

    let newRows = [];
    for (var i = 0; i < rows.length; i++) {
        let obj = rows[i];

        let description = await common.retrieveSpecificGenCodes(
            req,
            "ODRTYPE",
            obj.psodrtyp
        );
        if (description && !_.isEmpty(description.prgedesc))
            obj.psodrtypdsc = description.prgedesc;
        else obj.psodrtypdsc = obj.psodrtyp;

        description = await common.retrieveSpecificGenCodes(
            req,
            "APRV",
            obj.psodrsts
        );
        if (description && !_.isEmpty(description.prgedesc))
            obj.psodrstsdsc = description.prgedesc;
        else obj.psodrstsdsc = obj.psodrsts;
        let member = { psmbrnme: "" };
        let id_no = "";
        if (obj.psmbruid) {
            member = await psmbrprf.findOne({
                where: {
                    psmbruid: obj.psmbruid,
                },
                raw: true,
                attributes: ["psmbrnme", "psmbrfnm"],
            });

            let apl = await psmbrapl.findOne({
                where: { psmbruid: obj.psmbruid },
                raw: true,
            });

            if (apl) id_no = apl.psaplidn;
        }
        newRows.push({
            id_no,
            member_name: member.psmbrnme,
            order_number: obj.psodrnum,
            order_reference: obj.psodrref,
            order_type: obj.psodrtyp,
            type_description: obj.psodrtypdsc,
            order_amount: await common.formatDecimal(parseFloat(obj.psodramt)),
            order_date: obj.psodrdat,
            order_status: obj.psodrsts,
            application_no: obj.psodrerf,
            status_description: obj.psodrstsdsc,
        });
    }

    if (count > 0)
        return returnSuccess(200, { total: count, data: newRows, extra: {} }, res);
    else return returnSuccess(200, { total: 0, data: [] }, res);
};

exports.view_payment = async (req, res) => {
    let reference = req.query.order_reference ? req.query.order_reference : "";
    if (!reference || _.isEmpty("" + reference))
        return returnError(req, 500, "RECORDIDISREQUIRED", res);

    let order = await psodrmas.findOne({
        where: {
            psodrref: reference,
        },
        raw: true,
    });
    if (!order) return returnError(req, 500, "NORECORDFOUND", res);
    else {
        let formatted = {};
        let id_no = "";
        let member = { psmbrnme: "" };
        if (order.psmbruid) {
            member = await psmbrprf.findOne({
                where: {
                    psmbruid: order.psmbruid,
                },
                raw: true,
                attributes: ["psmbrnme", "psmbrfnm","psmbrtyp"],
            });

            let apl = await psmbrapl.findOne({
                where: { psmbruid: order.psmbruid },
                raw: true,
            });

            if (apl) {
                id_no = apl.psaplidn;

                let plan = await pstiepar.findOne({
                    where: {
                        pstiecde: apl.psapltyp
                    }, raw: true
                });
                if (plan && !_.isEmpty('' + plan.pstiedsc)) formatted.application_type = plan.pstiedsc;
                else formatted.application_type = apl.psapltyp;
            } else formatted.application_type = "";

            let tier = await pstiepar.findOne({where:{pstiecde:member.psmbrtyp},raw:true})
            if(tier) formatted.membership_type = tier.pstiedsc
            else formatted.membership_type = ""
        }
         formatted.id_no = id_no;
        formatted.member_name = member.psmbrnme;
        formatted.order_reference = order.psodrref;
        formatted.application_number = order.psodrerf ? order.psodrerf : "";
        formatted.order_number = order.psodrnum;
        formatted.order_amount = await common.formatDecimal(
            parseFloat(order.psodramt)
        );
        formatted.order_gross = await common.formatDecimal(
            parseFloat(order.psodrgmt)
        );
        formatted.sst_tax = await common.formatDecimal(parseFloat(order.psodrsst));
        formatted.service_tax = await common.formatDecimal(
            parseFloat(order.psodrstx)
        );
        formatted.discounted_amount = await common.formatDecimal(
            parseFloat(order.psodrdsa)
        );
        formatted.member_discount = await common.formatDecimal(
            parseFloat(order.psodrmds)
        );
        formatted.amount_paid = await common.formatDecimal(
            parseFloat(order.psodrpmt)
        );
        formatted.payment_method = order.psodrpmd;
        formatted.payment_document = order.psdocnme;
        formatted.order_status = order.psodrsts;
        formatted.receipt = order.psodrrcp;
        formatted.external_reference = order.psodrerf;
        formatted.sst_rate = await common.formatDecimal(order.psodrssr);
        formatted.service_rate = await common.formatDecimal(order.psodrstr);

        let description = await common.retrieveSpecificGenCodes(
            req,
            "APRV",
            order.psodrsts
        );
        if (description && !_.isEmpty("" + description.prgedesc))
            formatted.order_status_description = description.prgedesc;
        else formatted.order_status_description = order.psodrsts;

        description = await common.retrieveSpecificGenCodes(
            req,
            "PMTMTD",
            order.psodrpmt
        );
        if (description && !_.isEmpty("" + description.prgedesc))
            formatted.payment_method_description = description.prgedesc;
        else formatted.payment_method_description = order.psodrpmt;

        return returnSuccess(200, formatted, res);
    }
};
exports.payment_approval = async (req, res) => {
  let reference = req.body.order_reference ? req.body.order_reference : "";
  if (!reference || _.isEmpty("" + reference))
    return returnError(req, 500, "RECORDIDISREQUIRED", res);
  let action = req.body.action ? req.body.action : "";
  if (!action || _.isEmpty("" + action)) {
    return returnError(req, 400, { action: "FIELDISREQUIRED" }, res);
  } else {
    let description = await common.retrieveSpecificGenCodes(
      req,
      "APRV",
      action
    );
    if (!description || _.isEmpty("" + description.prgedesc))
      return returnError(req, 400, { action: "INVALIDDATAVALUE" }, res);
  }

  // Find Order
  let order = await psodrmas.findOne({
    where: {
      psodrref: reference,
    },
    raw: true,
  });

  if (order.psodrsts == "APV")
    return returnError(req, 500, "INVALIDSTATUS", res);

  await psodrmas.update(
    {
      psodrsts: action,
      psodrdsa: req.body.psodrdsa,
      psodramt: req.body.psodramt,
      psdocnme: req.body.psdocnme,
      psodrsts: action,
      psodrstd: new Date(),
    },
    {
      where: {
        id: order.id,
      },
    }
  )

  return returnSuccessMessage(req,200,"RECORDUPDATED",res)
};

exports.payment = async (req, res) => {
    let reference = req.body.order_reference ? req.body.order_reference : "";
    if (!reference || _.isEmpty("" + reference))
        return returnError(req, 500, "RECORDIDISREQUIRED", res);
    let payment_method = req.body.payment_method ? req.body.payment_method : "";

    let document = req.body.payment_document ? req.body.payment_document : "";
    if (!document || _.isEmpty("" + document)) {
        return returnError(req, 400, { document: "FIELDISREQUIRED" }, res);
    } else {
        // Find Document Existence
        let doc_obj = await file_common.retrieve_document(document).catch((err) => {
            return false;
        });
        if (!doc_obj)
            return returnError(req, 400, { document: "DOCUMENTNOTFOUND" }, res);
    }

    // if (!payment_method || _.isEmpty('' + payment_method)) {
    //     return returnError(req, 400, { payment_method: "FIELDISREQUIRED" }, res);
    // } else {
    //     let description = await common.retrieveSpecificGenCodes(req, "PMTMTD", payment_method);
    //     if (!description || _.isEmpty('' + description.prgedesc)) return returnError(req, 400, { payment_method: "INVALIDDATAVALUE" }, res);
    // }

    // Find Order
    let order = await psodrmas.findOne({
        where: {
            psodrref: reference,
        },
        raw: true,
    });
    if (order.psodrsts != "PPY" && order.psodrsts != "REJ")
        return returnError(req, 500, "INVALIDSTATUS", res);
    else if (order.psodrtyp != "M")
        return returnError(req, 500, "INVALIDORDER", res);
    else {
        await psodrmas.update(
            {
                psodrpmd: "TRNF",
                psdocnme: document,
                psodrsts: "PEN",
                psodrstd: new Date(),
            },
            {
                where: {
                    id: order.id,
                },
            }
        );

        // Check Order Type
        if (order.psodrtyp == "M") await complete_application_payment(order);
        else if (order.psodrtyp == "P") await complete_pass_payment(order);
        else {
            // Work in Progress
        }
        await file_common.move_document(document, 12);
        if (order.psdocnme && !_.isEmpty(order.psdocnme)) {
            // Delete Old Document
            await file_common.remove_document(order.psdocnme);
        }

        // await order_common.generate_receipt(order.psodrref);

        return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
    }
};

exports.payment_approval = async (req, res) => {
    let reference = req.body.order_reference ? req.body.order_reference : "";
    if (!reference || _.isEmpty("" + reference))
        return returnError(req, 500, "RECORDIDISREQUIRED", res);
    let action = req.body.action ? req.body.action : "";
    if (!action || _.isEmpty("" + action)) {
        return returnError(req, 400, { action: "FIELDISREQUIRED" }, res);
    } else {
        let description = await common.retrieveSpecificGenCodes(
            req,
            "APRV",
            action
        );
        if (!description || _.isEmpty("" + description.prgedesc))
            return returnError(req, 400, { action: "INVALIDDATAVALUE" }, res);
    }

    // Find Order
    let order = await psodrmas.findOne({
        where: {
            psodrref: reference,
        },
        raw: true,
    });

    if (order.psodrsts == "APV")
        return returnError(req, 500, "INVALIDSTATUS", res);

    if (action == 'APV') {
        await psodrmas.update(
            {
                psodrsts: action,
                psodrstd: new Date(),
                psodrpmt: action == 'APV' ? order.psodramt : 0
            },
            {
                where: {
                    id: order.id,
                },
            }
        );

        if (payment_method && !_.isEmpty(payment_method.prgedesc))
            payment_method = payment_method.prgedesc;
        else payment_method = order.psodrpmd;

        let receipt = await order_common
            .generate_receipt(reference, payment_method, res)
            .catch((err) => {
                console.log("Generate Receipt Error", err);
                return false;
            });

        if (receipt) {
            // Send Email -- template name ORDRCP
            let notipf = await notification_common.getTemplateInformation(
                "ORDRCP",
                "EML"
            );
            if (notipf) {
                let member = await psmbrprf.findOne({
                    where: {
                        psmbruid: order.psmbruid,
                    },
                    raw: true,
                    attributes: ["psmbreml", "psmbrfnm", "psmbrnme"],
                });
                let receivers = await common.formatReceiver([member.psmbreml], "EML");
                let members_with_lang =
                    receivers &&
                        receivers.members_lang &&
                        receivers.members_lang.length > 0
                        ? receivers.members_lang
                        : receivers.not_found;

                if (members_with_lang.length > 0) {
                    let toSend = await common.formatEmailRecvContent(
                        members_with_lang,
                        notipf,
                        {
                            psmbrnme: member.psmbrfnm ? member.psmbrfnm : member.psmbrnme,
                            psodrnum: order.psodrnum,
                            psodramt: order.psodramt,
                        },
                        "",
                        "",
                        receipt
                    );
                    await notification_common
                        .bulkSendEmail(toSend, "ADH", "SYS", "ALI", notipf.psnotcde)
                        .catch((err) => {
                            console.log("Send Email Error", err);
                        });
                    // return returnSuccessMessage(req, 200, "EMAILSENT", res);
                }
            }
        }

        // Send Approve Payment Notification
        // let notipf2 = await notification_common.getTemplateInformation(
        //     "PAYAPV",
        //     "EML"
        // );
        // if (notipf2) {
        //     let member = await psmbrprf.findOne({
        //         where: {
        //             psmbruid: order.psmbruid,
        //         },
        //         raw: true,
        //         attributes: ["psmbreml", "psmbrfnm", "psmbrnme"],
        //     });
        //     message = await common.formatTemplate(notipf2, 1, {
        //         // pstrcdsc: trc.pstrcdsc,
        //     });
        //     await general.sendEmail(
        //         req,
        //         member.psusreml,
        //         message.title,
        //         message.msg,
        //         "MBR",
        //         true,
        //         "",
        //         "",
        //         "",
        //         [],
        //         ""
        //     );
        // }

        let notipf = await notification_common.getTemplateInformation(
            "PAYAPV",
            "PSH"
        );
        if (notipf) {
            let member = await psmbrprf.findOne({
                where: {
                    psmbruid: order.psmbruid,
                },
                raw: true,
                attributes: ["psmbreml", "psmbrfnm", "psmbrnme"],
            });

            let receivers = await notification_common.formatReceiver([member.psmbreml], "PSH");
            let members_with_lang =
                receivers && receivers.members_lang && receivers.members_lang.length > 0
                    ? receivers.members_lang
                    : receivers.not_found;

            if (members_with_lang.length > 0) {
                let toSend = await notification_common.formatPushRecvContent(
                    members_with_lang,
                    notipf,
                    {
                        psmbrnme: member.psmbrfnm ? member.psmbrfnm : member.psmbrnme,
                        psodrnum: order.psodrnum,
                    }
                );

                await notification_common.expoSendPush(
                    toSend,
                    "",
                    "PAYAPV",
                    true,
                    "SYS",
                    "",
                    "ACTVTY",
                    "APL",
                    toSend.pskeybdy,
                    ""
                );
            }
        }
    } else if (action == "REJ") {
        // Send Approve Payment Notification
        // let notipf2 = await notification_common.getTemplateInformation(
        //     "PAYREJ",
        //     "EML"
        // );
        // if (notipf2) {
        //     let member = await psmbrprf.findOne({
        //         where: {
        //             psmbruid: order.psmbruid,
        //         },
        //         raw: true,
        //         attributes: ["psmbreml", "psmbrfnm", "psmbrnme"],
        //     });
        //     message = await common.formatTemplate(notipf2, 1, {
        //         // pstrcdsc: trc.pstrcdsc,
        //     });
        //     await general.sendEmail(
        //         req,
        //         member.psusreml,
        //         message.title,
        //         message.msg,
        //         "MBR",
        //         true,
        //         "",
        //         "",
        //         "",
        //         [],
        //         ""
        //     );
        // }
        // Send Reject Payment Notification
        let notipf = await notification_common.getTemplateInformation(
            "PAYREJ",
            "PSH"
        );
        if (notipf) {
            let member = await psmbrprf.findOne({
                where: {
                    psmbruid: order.psmbruid,
                },
                raw: true,
                attributes: ["psmbreml", "psmbrfnm", "psmbrnme"],
            });

            let receivers = await notification_common.formatReceiver([member.psmbreml], "PSH");
            let members_with_lang =
                receivers && receivers.members_lang && receivers.members_lang.length > 0
                    ? receivers.members_lang
                    : receivers.not_found;

            if (members_with_lang.length > 0) {
                let toSend = await notification_common.formatPushRecvContent(
                    members_with_lang,
                    notipf,
                    {
                        psmbrnme: member.psmbrfnm ? member.psmbrfnm : member.psmbrnme,
                        psodrnum: order.psodrnum,
                    }
                );

                await notification_common.expoSendPush(
                    toSend,
                    "",
                    "PAYREJ",
                    true,
                    "SYS",
                    "",
                    "ACTVTY",
                    "APL",
                    toSend.pskeybdy,
                    ""
                );
            }
        }
    }
    return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
};

function complete_application_payment(order) {
    return new Promise(async (resolve, reject) => {
        // Find Application
        let application = await psmbrapl.findOne({
            where: {
                psaplref: order.psodrerf,
            },
            raw: true,
            attributes: ["id"],
        });

        if (application) {
            await psmbrapl.update(
                {
                    psaplsts: "PEN",
                },
                {
                    where: {
                        id: application.id,
                    },
                }
            );
        } else {
            console.log("Exception, Have Order but Application is missing");
        }

        return resolve(true);
    });
}

function complete_pass_payment(order) {
    return new Promise(async (resolve, reject) => {
        // Find Application
        let application = await psmbrapl.findOne({
            where: {
                psaplref: order.psodrerf,
            },
            raw: true,
            attributes: ["id"],
        });
        await psmbrapl.update(
            {
                psaplsts: "PEN",
            },
            {
                where: {
                    id: application.id,
                },
            }
        );

        return resolve(true);
    });
}
