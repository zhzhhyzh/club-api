// Import
const db = require("../models");
const _ = require("lodash");

// Table File
const psmbrprf = db.psmbrprf;
const psmbrprg = db.psmbrprg;
const psmbrchk = db.psmbrchk;
const psmbrvch = db.psmbrvch;
const psmbrnot = db.psmbrnot;
const psmbrths = db.psmbrths;
const psmbrqrc = db.psmbrqrc;
const psusrprf = db.psusrprf;

// Common Function
const Op = db.Sequelize.Op;
const returnError = require('../common/error');
const returnSuccess = require('../common/success');
const returnSuccessMessage = require('../common/successMessage');
const common = require('../common/common');
const connection = require("../common/db");
const general = require("../common/general");
const e = require("express");

// Input Validation
// const validatePsmbrtrxInput = require('../validation/psmbrtrx-validation');


exports.list = async (req, res) => {
    let limit = 10;
    if (req.query.limit) limit = req.query.limit;

    let from = 0;
    if (!req.query.page) from = 0;
    else from = parseInt(req.query.page) * parseInt(limit);

    let option = {};
    if (!req.query.search) req.query.search = ''
    if (req.query.search && !_.isEmpty(req.query.search)) {
        option.psprgref = {
            [Op.or]: [
                { [Op.eq]: req.query.search },
                { [Op.like]: '%' + req.query.search + '%' },
            ]
        }
    }

    if (req.query.psprgsts && !_.isEmpty(req.query.psprgsts)) {
        option.psprgsts = req.query.psprgsts;
    }

    if (req.query.psprgpic && !_.isEmpty(req.query.psprgpic)) {
        let pic = await psusrprf.findOne({
            where: {
                [Op.or]: [
                    { psusrunm: req.query.psprgpic },
                    { psusrunm: { [Op.like]: '%' + req.query.psprgpic + '%' } },
                    { psusrnam: req.query.psprgpic },
                    { psusrnam: { [Op.like]: '%' + req.query.psprgpic + '%' } },
                ],

                psusrtyp: "ADM"
            }, raw: true, attributes: ['psusrunm', 'psusrnam']
        });
        if (pic)
            option.psprgpic = req.query.psprgpic;
        else return returnSuccess(200, { total: 0, data: [] }, res);
    }

    if (req.query.psmbruid && !_.isEmpty(req.query.psmbruid)) {
        let mbr = await psmbrprf.findAll({
            where: {
                [Op.or]: [
                    { psmbruid: req.query.psmbruid },
                    { psmbruid: { [Op.like]: '%' + req.query.psmbruid + '%' } },
                    { psmbrnme: req.query.psmbruid },
                    { psmbrnme: { [Op.like]: '%' + req.query.psmbruid + '%' } },
                ]
            }, raw: true, attributes: ['psmbruid', 'psmbrnme']
        });
        if (mbr) {
            let member_list = [];
            for (var i = 0; i < mbr.length; i++) {
                member_list.push(mbr[i].psmbruid)
            }
            option.psmbruid = {
                [Op.in]: member_list
            };
        }
        else return returnSuccess(200, { total: 0, data: [] }, res);
    }

    const { count, rows } = await psmbrprg.findAndCountAll({
        limit: parseInt(limit),
        offset: from,
        where: option,
        order: [['id', 'DESC']],
        raw: true,
        attributes: [['psprgref', 'id'], 'psmbruid', 'psprgref', 'psprgrsn', 'psprgsts', 'psprgpic', 'createdAt']
    });

    let newRows = [];
    for (var i = 0; i < rows.length; i++) {
        let obj = rows[i];
        if (!_.isEmpty(obj.psmbruid)) {
            let member = await psmbrprf.findOne({
                where: {
                    psmbruid: obj.psmbruid
                }, raw: true, attributes: ['psmbruid', 'psmbrnme']
            });
            if (member) obj.psmbruiddsc = member.psmbrnme;
            else obj.psmbruiddsc = obj.psmbruid
        }

        if (!_.isEmpty(obj.psprgrsn)) {
            let description = await common.retrieveSpecificGenCodes(req, "DELRSN", obj.psprgrsn);
            if (description && !_.isEmpty(description.prgedesc)) obj.psprgrsndsc = description.prgedesc;
            else obj.psprgrsndsc = obj.psprgrsn;
        }

        if (!_.isEmpty(obj.psprgsts)) {
            let description = await common.retrieveSpecificGenCodes(req, "APRV", obj.psprgsts);
            if (description && !_.isEmpty(description.prgedesc)) obj.psprgstsdsc = description.prgedesc;
            else obj.psprgstsdsc = obj.psprgrsn;
        }

        if (!_.isEmpty(obj.psprgpic)) {
            let user = await psusrprf.findOne({
                where: {
                    psusrunm: obj.psprgpic
                }, raw: true, attributes: ['psusrunm', 'psusrnam']
            });
            if (user) obj.psprgpic = user.psusrnam;
        }

        newRows.push(obj);
    }

    if (count > 0) return returnSuccess(200, { total: count, data: newRows, extra: { file: 'psmbrprg', key: ['psprgref'] } }, res);
    else return returnSuccess(200, { total: 0, data: [] }, res);
}

exports.findOne = async (req, res) => {
    if (!req.query.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);
    else {
        psmbrprg.findOne({
            where: {
                psprgref: req.query.id
            }
            , raw: true
        }).then(async mbrprg => {
            if (mbrprg) {
                mbrprg.id = mbrprg.psprgref;
                if (mbrprg.psmbruid && !_.isEmpty(mbrprg.psmbruid)) {
                    // Find Member
                    let member = await psmbrprf.findOne({
                        where: {
                            psmbruid: mbrprg.psmbruid
                        }, raw: true, attributes: ['psmbruid', 'psmbrnme']
                    });
                    if (member) mbrprg.psmbruiddsc = member.psmbrnme;
                    else mbrprg.psmbruiddsc = mbrprg.psmbruid;
                }

                if (mbrprg.psprgrsn && !_.isEmpty(mbrprg.psprgrsn)) {
                    let description = await common.retrieveSpecificGenCodes(req, "DELRSN", mbrprg.psprgrsn);
                    if (description) mbrprg.psprgrsndsc = description.prgedesc;
                    else mbrprg.psprgrsndsc = mbrprg.psprgrsn;
                }

                // if (mbrprg.psprgsts && !_.isEmpty(mbrprg.psprgsts)) {
                //     let description = await common.retrieveSpecificGenCodes(req, "APRV", mbrprg.psprgsts);
                // }

                if (mbrprg.psprgpic && !_.isEmpty(mbrprg.psprgpic)) {
                    // Find PIC
                    let pic = await psusrprf.findOne({
                        where: {
                            psusrunm: mbrprg.psprgpic
                        }, raw: true, attributes: ['psusrunm', 'psusrnam']
                    });
                    if (pic) mbrprg.psprgpicdsc = pic.psusrnam;
                    else mbrprg.psprgpicdsc = mbrprg.psprgpic;
                }

                return returnSuccess(200, mbrprg, res);
            } else return returnError(req, 500, "NORECORDFOUND", res);
        }).catch(err => {
            console.log(err);
            return returnError(req, 500, "UNEXPECTEDERROR", res);
        });
    }
}

exports.update = async (req, res) => {
    let id = req.body.id;
    if (!id || _.isEmpty('' + id)) return returnError(req, 500, "RECORDIDISREQUIRED", res);

    await psmbrprg.findOne({
        where: {
            psprgref: id
        }, raw: true, attributes: { exclude: ['mntuser', 'updatedAt', 'createdAt'] }
    }).then(async mbrprg => {
        if (!mbrprg) return returnError(req, 500, "NORECORDFOUND", res);
        else {
            if (mbrprg.psprgsts == "A") return returnError(req, 400, { psprgsts: "INVALIDSTATUS" }, res);

            // Validation
            if (req.body.psprgsts && !_.isEmpty(req.body.psprgsts)) {
                let description = await common.retrieveSpecificGenCodes(req, "APRV", req.body.psprgsts);
                if (!description || _.isEmpty(description.prgedesc)) return returnError(req, 400, { psprgsts: "INVALIDDATAVALUE" }, res);
            }
            let member = await psmbrprf.findOne({
                where: {
                    psmbruid: mbrprg.psmbruid
                }, raw: true
            });
            if (!member) return returnError(req, 500, "UNEXPECTEDERROR", res);

            if (!req.body.psprgprm && !_.isEmpty(req.body.psprgprm) && req.body.psprgprm.length > 500) return returnError(req, 400, { psprgprm: "INVALIDVALUELENGTH&500" }, res);
            const t = await connection.sequelize.transaction();
            if (req.body.psprgsts == "CNL") {
                await psmbrprg.destroy({
                    where: {
                        id: mbrprg.id
                    }
                });

                let template = await common.formatTemplate("REMCANCEL", "EML", "MBR", "EML", {
                    psusrnam: member.psmbrnme,
                    psmbruid: member.psmbruid
                });
                if (template && !_.isEmpty(template.msg))
                    await general.sendEmail(req, member.psmbreml, template.title, template.msg, "MBR", true, "", "");

                common.writeMntLog('psmbrprg', mbrprg, await psmbrprg.findOne({ where: { id: mbrprg.id }, raw: true }), mbrprg.psprgref, "C", req.user.psusrunm, "");
                return returnSuccessMessage(req, 200, "RECORDDELETED", res);
            } else {
                await psmbrprg.update({
                    psprgsts: req.body.psprgsts,
                    psprgstd: new Date(),
                    psprgpic: req.user.psusrunm,
                    psprgprm: req.body.psprgprm,
                    mntuser: req.user.psusrunm
                }, {
                    where: {
                        id: mbrprg.id
                    }, transaction: t
                }).then(async () => {
                    let template = false;
                    if (req.body.psprgsts == "APV") {
                        await removeMember(mbrprg.psmbruid, t).catch(async err => {
                            console.log("Remove Member Error", err);
                            await t.rollback();
                            return returnError(req, 500, "UNEXPECTEDERROR", res);
                        });

                        template = await common.formatTemplate("REMSUCCESS", "EML", "MBR", "EML", {
                            psusrnam: member.psmbrnme,
                            psmbruid: member.psmbruid
                        });
                    } else {
                        template = await common.formatTemplate("REMREJECT", "EML", "MBR", "EML", {
                            psusrnam: member.psmbrnme,
                            psmbruid: member.psmbruid
                        });
                    }

                    await t.commit();
                    if (template && !_.isEmpty(template.msg))
                        await general.sendEmail(req, member.psmbreml, template.title, template.msg, "MBR", true, "", "");
                    common.writeMntLog('psmbrprg', mbrprg, await psmbrprg.findOne({ where: { id: mbrprg.id }, raw: true }), mbrprg.psprgref, "C", req.user.psusrunm, "");
                    return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
                }).catch(err => {
                    console.log("Update psmbrprg Error", err);
                    return returnError(req, 500, "UNEXPECTEDERROR", res);
                });
            }

        }
    });
}

// Local Function
function removeMember(member_id, transaction) {
    return new Promise(async (resolve, reject) => {
        // Find Member
        let member = await psmbrprf.findOne({
            where: {
                psmbruid: member_id
            }, raw: true
        });
        if (!member) return reject("NORECORDFOUND");

        // Find user
        let user = await psusrprf.findOne({
            where: {
                psusrunm: member.psmbrphn
            }, raw: true
        });
        if (!user) return reject("NORECORDFOUND");

        // await psmbrprf.update({
        //     psmbrnme: "Deleted User",
        //     psmbrphp: "-",
        //     psmbrpnm: "-",
        //     psmbrphn: "-",
        //     psmbreml: "-",
        //     psmbrdob: "-",
        //     psmbrtyp: "DEL",
        //     psmbrsts: "C"
        // }, {
        //     where: {
        //         id: member.id
        //     }, raw: true, transaction: transaction
        // }).then(async () => {

        // Remove Member Related File
        await psmbrprf.destroy({
            where: {
                psmbruid: member.psmbruid
            }, transaction: transaction
        }).catch(err => {
            console.log("Delete Member Profile Error", err);
            return reject(err);
        });

        await psusrprf.destroy({
            where: {
                id: user.id
            }, transaction: transaction
        }).catch(err => {
            console.log("Delete User Profile Error", err);
            return reject(err);
        });

        await psmbrchk.destroy({
            where: {
                psmbruid: member.psmbruid
            }, transaction: transaction
        }).catch(err => {
            console.log("Delete Check In Error", err);
            return reject(err);
        });

        await psmbrnot.destroy({
            where: {
                psmbruid: member.psmbruid
            }, transaction: transaction
        }).catch(err => {
            console.log("Delete Notification Error", err);
            return reject(err);
        });

        await psmbrqrc.destroy({
            where: {
                psmbruid: member.psmbruid
            }, transaction: transaction
        }).catch(err => {
            console.log("Delete QR Code Error", err);
            return reject(err);
        });

        await psmbrths.destroy({
            where: {
                psmbruid: member.psmbruid
            }, transaction: transaction
        }).catch(err => {
            console.log("Delete Tier History Error", err);
            return reject(err);
        });

        await psmbrvch.destroy({
            where: {
                psmbruid: member.psmbruid
            }, transaction: transaction
        }).catch(err => {
            console.log("Delete Member Voucher Error", err);
            return reject(err);
        });
        //})

        return resolve(true);
    });
}